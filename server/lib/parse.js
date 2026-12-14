/**
 * Keyword parser: turns a message like "vegan food in Old Town under $5 tonight"
 * into search filters without any AI. Pip uses it when no Gemini key is set or
 * when the AI is busy.
 */

import { FOOD_WORDS } from '../data/seed-data.js';
import { cityOf } from './cities.js';
import { FAQ } from '../data/faq.js';
import { stem } from './search.js';

const CATEGORY_WORDS = [
	['bakery', /\b(bakery|bakeries|baked goods)\b/],
	['cafe', /\b(caf[eé]s?|coffee shops?)\b/],
	['grocery', /\b(grocer(y|ies)|groceries|supermarket|produce|fruit|veg(etables?|gies)?)\b/],
	['dessert', /\b(desserts?|sweets?|sweet treats?|cakes?|donuts?|doughnuts?)\b/],
	['restaurant', /\b(restaurants?|dinner|meals?|takeaways?|take-out|takeout)\b/],
];

/** Local nicknames for neighbourhoods. */
const ALIASES = {
	london: [[/\b(east london|brick lane)\b/, 'Shoreditch'], [/\b(west end|covent garden)\b/, 'Soho']],
	'new-york': [[/\bbrooklyn\b/, 'Williamsburg'], [/\bqueens\b/, 'Astoria'], [/\b(manhattan|times square)\b/, 'Midtown'], [/\b(nyu|lower east side)\b/, 'East Village']],
	toronto: [[/\b(u of t|uoft|university)\b/, 'The Annex'], [/\bkensington\b/, 'Kensington Market']],
	lahore: [[/\b(defence|defense)\b/, 'DHA'], [/\b(old city|walled city|lohari)\b/, 'Anarkali'], [/\bjohar\b/, 'Johar Town'], [/\bmodel\b/, 'Model Town']],
};

const DIET_WORDS = [
	['vegan', /\b(vegan|plant[- ]based)\b/],
	['vegetarian', /\b(vegetarian|veggie|no meat|meat[- ]free)\b/],
	['halal', /\bhalal\b/],
	['gluten-free', /\b(gluten[- ]free|coeliac|celiac|no gluten)\b/],
];

/** "7", "7pm", "7:30pm", "19:00" → decimal hour (assumes pm for 1–11 without am). */
function parseHour(text) {
	const m = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/.exec(text.trim());
	if (!m) return undefined;
	let h = Number(m[1]);
	const min = Number(m[2] || 0);
	if (m[3] === 'pm' && h < 12) h += 12;
	if (m[3] === 'am' && h === 12) h = 0;
	if (!m[3] && h >= 1 && h <= 11) h += 12;
	return h > 24 ? undefined : h + min / 60;
}

/**
 * @returns {{category?:string, dietary?:string[], maxPrice?:number, neighbourhood?:string,
 *   when?:string, after?:number, before?:number, q?:string, sort?:string}}
 */
export function parseSearch(message, citySlug) {
	const city = cityOf(citySlug);
	const text = String(message || '').toLowerCase();
	const f = {};

	for (const [key, re] of CATEGORY_WORDS) {
		if (re.test(text)) {
			f.category = key;
			break;
		}
	}

	const dietary = DIET_WORDS.filter(([, re]) => re.test(text)).map(([key]) => key);
	if (dietary.length) f.dietary = dietary;

	// "under £5", "below 500 rupees", "max rs 400", "$6 or less", "c$7"
	const cur = '(?:£|\\$|c\\$|ca\\$|rs\\.?|pkr|usd|cad|gbp)?';
	const price = new RegExp(`(?:under|below|less than|max(?:imum)?|up to|no more than|within)\\s*${cur}\\s*(\\d[\\d,]*(?:\\.\\d{1,2})?)`).exec(text) || new RegExp(`${cur}\\s*(\\d[\\d,]*(?:\\.\\d{1,2})?)\\s*(?:rupees|rs|pounds|dollars|bucks)?\\s*(?:or less|max|tops)`).exec(text);
	if (price) f.maxPrice = Number(price[1].replace(/,/g, ''));
	else if (/\b(cheap|cheapest|budget|lowest price|sasta)\b/.test(text)) f.sort = 'cheapest';

	const hood = city.neighbourhoods.find((n) => text.includes(n.name.toLowerCase()));
	if (hood) f.neighbourhood = hood.name;
	else {
		const alias = (ALIASES[city.slug] || []).find(([re]) => re.test(text));
		if (alias) f.neighbourhood = alias[1];
	}

	if (/\b(right now|now|asap|soon|next hour|immediately)\b/.test(text)) f.when = 'now';
	else if (/\btomorrow\b/.test(text)) f.when = 'tomorrow';
	else if (/\b(tonight|this evening|for dinner|dinner tonight)\b/.test(text)) f.when = 'tonight';
	else if (/\btoday\b/.test(text)) f.when = 'today';

	const after = /\bafter\s+(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/.exec(text);
	if (after) f.after = parseHour(after[1]);
	const before = /\b(?:before|by)\s+(\d{1,2}(?::\d{2})?\s*(?:am|pm)?)/.exec(text);
	if (before) f.before = parseHour(before[1]);
	if (/\b(morning|breakfast)\b/.test(text)) f.before = f.before ?? 12;

	if (/\b(biggest discount|best deal|best value|most off)\b/.test(text)) f.sort = 'discount';

	// A food word becomes a keyword, unless it only restates the category.
	const words = text.match(/[a-z]+/g) || [];
	const food = words.map(stem).find((w) => FOOD_WORDS.some((fw) => stem(fw) === w));
	if (food && !(f.category === 'grocery' && /^(fruit|vegetable|veg|produce|sabzi)$/.test(food)) && !(f.category === 'dessert' && /^(cake|donut)$/.test(food))) {
		f.q = { veg: 'vegetable', doughnut: 'donut', chip: 'chips', sabzi: 'sabzi' }[food] || food;
	}
	return f;
}

/** Did the parser find anything to search on? */
export function isSearch(f) {
	return Boolean(f.category || f.dietary?.length || f.maxPrice || f.neighbourhood || f.when || f.after || f.before || f.q || f.sort);
}

/** Best FAQ answer for a question, or null. */
export function matchFaq(message) {
	const text = String(message || '').toLowerCase();
	let best = null;
	let bestScore = 0;
	for (const item of FAQ) {
		// Longer (more specific) matches count for more than short ones.
		const score = item.keys.filter((k) => text.includes(k)).reduce((n, k) => n + k.length, 0);
		if (score > bestScore) {
			best = item;
			bestScore = score;
		}
	}
	return bestScore > 0 ? best : null;
}
