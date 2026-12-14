/**
 * Pip, the food assistant.
 *
 * 1. Work out what the user wants: with Gemini if a key is set, otherwise
 *    (or if Gemini fails) with the keyword parser.
 * 2. For searches, run a real database query with validated filters, so Pip can
 *    only ever show bags that exist and still have stock.
 * 3. Write the reply from the real results. If nothing matches, loosen the
 *    least important filters, but never a dietary requirement.
 */

import { APP } from '../data/faq.js';
import { HttpError, cleanText, ok } from '../lib/http.js';
import { interpret, llmConfigured } from '../lib/llm.js';
import { isSearch, matchFaq, parseSearch } from '../lib/parse.js';
import { cityOf, money } from '../lib/cities.js';
import { SORTS, buildQuery, describeFilters, normalizeFilters, toQueryString } from '../lib/search.js';
import { localHours } from '../lib/time.js';
import { card, fresh } from './offers.js';

const REFINE = /^(and|also|what about|how about|instead|cheaper|only|with|without|but|any(?:thing)? (?:in|with|under|cheaper)|same)\b/i;

const EXAMPLES = {
	london: '“vegan food tonight”, “pastries in Shoreditch under £4” or “fish and chips”',
	'new-york': '“bagels in the East Village”, “halal dinner under $8” or “pizza tonight”',
	toronto: '“poutine tonight”, “bakery bags in Leslieville” or “vegan under $6”',
	lahore: '“biryani tonight”, “mithai under 500 rupees” or “nihari in the old city”',
};
const help = (city) => `Tell me what you feel like and I’ll find a bag in ${city.name}. Try ${EXAMPLES[city.slug]}. I can also answer questions about pickup, paying and cancelling.`;

function cleanHistory(history) {
	if (!Array.isArray(history)) return [];
	return history
		.slice(-8)
		.map((t) => ({ role: t?.role === 'assistant' ? 'assistant' : 'user', text: cleanText(t?.text, 600) }))
		.filter((t) => t.text);
}

function clockText(now, tz) {
	return new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'long', hour: 'numeric', minute: '2-digit' }).format(now);
}

async function runSearch({ store }, city, filters, sortKey, now) {
	const sort = SORTS[sortKey] || SORTS.soonest;
	const attempt = async (f) => {
		const query = buildQuery(f, now, city.slug);
		const [items, total] = await Promise.all([store.offers.find(query, { sort, limit: 4 }), store.offers.count(query)]);
		return { items, total };
	};

	const exact = await attempt(filters);
	if (exact.total > 0) return { ...exact, relaxed: null, used: filters };

	// Loosen in this order. Dietary needs are never loosened.
	const steps = [];
	if (filters.when === 'now') steps.push(['time', (f) => ({ ...f, when: 'today' })]);
	if (filters.after !== undefined || filters.before !== undefined) steps.push(['hours', (f) => ({ ...f, after: undefined, before: undefined })]);
	if (filters.when === 'today' || filters.when === 'tonight') steps.push(['day', (f) => ({ ...f, when: undefined })]);
	if (filters.neighbourhood) steps.push(['area', (f) => ({ ...f, neighbourhood: undefined })]);
	if (filters.maxPrice) steps.push(['budget', (f) => ({ ...f, maxPrice: Math.ceil(f.maxPrice * 1.3) })]);
	if (filters.q) steps.push(['food', (f) => ({ ...f, q: undefined })]);
	if (filters.category) steps.push(['category', (f) => ({ ...f, category: undefined })]);

	let current = filters;
	const relaxed = [];
	for (const [label, change] of steps) {
		current = normalizeFilters(change(current), city.slug);
		relaxed.push(label);
		const result = await attempt(current);
		if (result.total > 0) return { ...result, relaxed, used: current };
	}
	return { items: [], total: 0, relaxed: null, used: filters };
}

function searchReply(result, asked, city) {
	const wanted = describeFilters(asked, city.slug);
	if (result.total === 0) {
		const diet = asked.dietary?.length ? ' I only show bags that match your dietary needs, so I didn’t widen those.' : '';
		return `I couldn’t find any ${wanted} right now.${diet} New bags are listed every day, so check back later or browse everything on Discover.`;
	}
	if (result.relaxed) {
		const what = {
			time: 'later today',
			hours: 'at other pickup times',
			day: 'on another day',
			area: 'in other neighbourhoods',
			budget: `a little over your budget (up to ${money(result.used.maxPrice, city)})`,
			food: 'with other kinds of food',
			category: 'from other kinds of shops',
		};
		const keptDiet = asked.dietary?.length ? ' They all still match your dietary needs.' : '';
		return `Nothing matches ${wanted} exactly, so here are the closest bags ${result.relaxed.map((r) => what[r]).join(' and ')}.${keptDiet}`;
	}
	const count = result.total === 1 ? 'one bag' : `${result.total} bags`;
	const lead = result.total > result.items.length ? ` Here are the first ${result.items.length}:` : '';
	return `I found ${count}: ${wanted}.${lead}`;
}

export async function chat(ctx, { body, ip }) {
	const { store, config, chatLimiter } = ctx;
	const message = cleanText(body.message, 500);
	if (!message) throw new HttpError(400, 'Type a message first.');
	if (chatLimiter && !chatLimiter(ip || 'unknown')) {
		throw new HttpError(429, 'You are sending messages very quickly. Please wait a minute and try again.');
	}
	const city = cityOf(body.city);
	const now = new Date();
	await fresh(ctx, now);
	const history = cleanHistory(body.history);
	const previous = normalizeFilters(body.context || {}, city.slug);

	let mode = 'basic';
	let intent;
	let rawFilters = {};
	let reply = '';
	let notice = '';
	let sortKey;

	if (llmConfigured(config)) {
		try {
			const result = await interpret(config, message, history, clockText(now, city.timezone), city.slug);
			({ intent, reply } = result);
			rawFilters = result.filters;
			sortKey = result.filters?.sort;
			mode = 'ai';
		} catch (error) {
			console.warn('[chat] Gemini unavailable, using keyword search:', error.message);
			notice = error.status === 429 ? 'The AI is busy right now, so I’m using basic search.' : '';
		}
	}

	if (mode === 'basic') {
		const parsed = parseSearch(message, city.slug);
		sortKey = parsed.sort;
		if (isSearch(parsed)) {
			intent = 'search';
			rawFilters = REFINE.test(message) ? { ...previous, ...parsed, dietary: [...new Set([...(previous.dietary || []), ...(parsed.dietary || [])])] } : parsed;
		} else {
			const faq = matchFaq(message);
			if (faq) {
				intent = 'question';
				reply = faq.a;
			} else if (/^(hi|hello|hey|salam|good (morning|afternoon|evening))\b/i.test(message)) {
				intent = 'chat';
				reply = `Hi! I’m Pip, the ${APP.name} assistant. ${help(city)}`;
			} else if (/^(thanks|thank you|thx|great|perfect|cool)\b/i.test(message)) {
				intent = 'chat';
				reply = 'You’re welcome. Enjoy your food, and thanks for saving it from the bin!';
			} else if (/\b(food|eat|hungry|bags?|deals?|show|anything|what.?s (left|available))\b/i.test(message)) {
				intent = 'search';
				rawFilters = previous;
			} else {
				intent = 'chat';
				reply = help(city);
			}
		}
	}

	if (intent !== 'search') {
		return ok({ reply: [notice, reply || help(city)].filter(Boolean).join(' '), offers: [], filters: previous, total: 0, searchUrl: null, mode });
	}

	const filters = normalizeFilters(rawFilters, city.slug);
	if (!Object.keys(filters).length) {
		const query = buildQuery({}, now, city.slug);
		const [items, total] = await Promise.all([store.offers.find(query, { sort: SORTS[sortKey] || SORTS.soonest, limit: 4 }), store.offers.count(query)]);
		const hour = localHours(now, city.timezone);
		const lead = total
			? `There are ${total} bags available in ${city.name}. Here are the ${sortKey === 'cheapest' ? 'cheapest' : 'soonest'} ones.`
			: `Everything has sold out for ${hour >= 18 ? 'tonight' : 'now'}. New bags are listed every day.`;
		return ok({ reply: [notice, `${lead} Tell me a food, a budget, a neighbourhood or a diet and I’ll narrow it down.`].filter(Boolean).join(' '), offers: items.map((o) => card(o, now)), filters: {}, total, searchUrl: '/discover', mode });
	}

	const result = await runSearch(ctx, city, filters, sortKey, now);
	const qs = toQueryString({ ...result.used, sort: sortKey && SORTS[sortKey] ? sortKey : undefined });
	return ok({
		reply: [notice, searchReply(result, filters, city)].filter(Boolean).join(' '),
		offers: result.items.map((o) => card(o, now)),
		filters: result.used,
		total: result.total,
		searchUrl: result.total ? `/discover${qs ? `?${qs}` : ''}` : '/discover',
		mode,
	});
}

export function status({ config }) {
	return ok({ ai: llmConfigured(config), model: llmConfigured(config) ? config.geminiModel : null });
}
