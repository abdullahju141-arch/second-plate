/**
 * Turning search filters into a safe database query, and back into words.
 * Every filter is checked against a fixed list or clamped to a number, so
 * nothing a visitor (or the AI) sends can reach the database unchecked.
 */

import { CATEGORIES, DIETARY } from '../data/seed-data.js';
import { cityOf, money } from './cities.js';
import { addDays, dateKey } from './time.js';

export const SORTS = {
	soonest: { pickupStart: 1, price: 1 },
	cheapest: { price: 1, pickupStart: 1 },
	discount: { discount: -1, pickupStart: 1 },
};

export const WHEN = {
	now: 'available now',
	today: 'today',
	tonight: 'tonight',
	tomorrow: 'tomorrow',
};

function hour(value) {
	const n = Number(value);
	return Number.isFinite(n) && n >= 0 && n <= 24 ? Math.round(n * 2) / 2 : undefined;
}

/** Lower-case keyword, reduced to its stem so "bagels" also finds "bagel". */
export function stem(word) {
	let w = String(word || '').toLowerCase().replace(/[^a-z ]/g, ' ').trim().split(/\s+/)[0] || '';
	if (w === 'doughnut' || w === 'doughnuts') w = 'donut';
	if (w.endsWith('ies') && w.length > 4) w = `${w.slice(0, -3)}`;
	else if (w.endsWith('es') && /(ches|shes|xes|oes)$/.test(w)) w = w.slice(0, -2);
	else if (w.endsWith('s') && w.length > 3 && !w.endsWith('ss')) w = w.slice(0, -1);
	return w.slice(0, 30);
}

/** Validate raw filters (from the URL, the keyword parser or the AI) for one city. */
export function normalizeFilters(raw = {}, citySlug) {
	const city = cityOf(citySlug);
	const f = {};
	const category = String(raw.category || '').toLowerCase();
	if (CATEGORIES[category]) f.category = category;

	const dietary = (Array.isArray(raw.dietary) ? raw.dietary : String(raw.dietary || '').split(','))
		.map((d) => String(d).trim().toLowerCase())
		.filter((d) => DIETARY[d]);
	if (dietary.length) f.dietary = [...new Set(dietary)];

	const maxPrice = Number(raw.maxPrice);
	if (Number.isFinite(maxPrice) && maxPrice > 0) f.maxPrice = Math.min(Math.round(maxPrice * 100) / 100, 100000);

	const hood = city.neighbourhoods.map((n) => n.name).find((n) => n.toLowerCase() === String(raw.neighbourhood || '').trim().toLowerCase());
	if (hood) f.neighbourhood = hood;

	const when = String(raw.when || '').toLowerCase();
	if (WHEN[when]) f.when = when;

	const after = hour(raw.after);
	if (after !== undefined && after > 0) f.after = after;
	const before = hour(raw.before);
	if (before !== undefined && before > 0) f.before = before;

	const q = stem(raw.q);
	if (q.length >= 3) f.q = q;

	return f;
}

/**
 * The database query for a set of filters in one city. Only bags that still
 * have stock and whose pickup window has not ended are ever returned.
 */
export function buildQuery(filters, now, citySlug) {
	const city = cityOf(citySlug);
	const today = dateKey(now, city.timezone);
	const tomorrow = addDays(today, 1);
	const query = { city: city.slug, left: { $gt: 0 }, pickupEnd: { $gt: now }, date: { $in: [today, tomorrow] } };

	if (filters.when === 'now') query.pickupStart = { $lte: new Date(now.getTime() + 60 * 60_000) };
	if (filters.when === 'today') query.date = today;
	if (filters.when === 'tonight') {
		query.date = today;
		query.startHour = { $gte: 17 };
	}
	if (filters.when === 'tomorrow') query.date = tomorrow;

	if (filters.after !== undefined || filters.before !== undefined) {
		query.startHour = { ...(query.startHour || {}) };
		if (filters.after !== undefined) query.startHour.$gte = Math.max(query.startHour.$gte || 0, filters.after);
		if (filters.before !== undefined) query.startHour.$lt = filters.before;
	}

	if (filters.category) query.category = filters.category;
	if (filters.dietary?.length) query.dietary = { $all: filters.dietary };
	if (filters.maxPrice) query.price = { $lte: filters.maxPrice };
	if (filters.neighbourhood) query.neighbourhood = filters.neighbourhood;
	if (filters.q) query.search = { $regex: filters.q.replace(/[^a-z ]/g, '') };
	return query;
}

function hourLabel(h) {
	const hh = Math.floor(h);
	const mm = Math.round((h - hh) * 60);
	const suffix = hh >= 12 && hh < 24 ? 'pm' : 'am';
	const twelve = hh % 12 === 0 ? 12 : hh % 12;
	return mm ? `${twelve}:${String(mm).padStart(2, '0')}${suffix}` : `${twelve}${suffix}`;
}

/** "vegan bakery bags in Shoreditch under £5, tonight" */
export function describeFilters(f, citySlug) {
	const words = [];
	if (f.dietary?.length) words.push(f.dietary.map((d) => DIETARY[d].toLowerCase()).join(' and '));
	if (f.q) words.push(f.q);
	words.push(f.category ? `${CATEGORIES[f.category].toLowerCase()} bags` : 'bags');
	let text = words.join(' ');
	if (f.neighbourhood) text += ` in ${f.neighbourhood}`;
	if (f.maxPrice) text += ` under ${money(f.maxPrice, citySlug)}`;
	const times = [];
	if (f.when) times.push(WHEN[f.when]);
	if (f.after !== undefined) times.push(`picked up after ${hourLabel(f.after)}`);
	if (f.before !== undefined) times.push(`picked up before ${hourLabel(f.before)}`);
	if (times.length) text += `, ${times.join(', ')}`;
	return text;
}

/** Filters → "?category=bakery&dietary=vegan" for the Discover page. */
export function toQueryString(f) {
	const params = new URLSearchParams();
	for (const [key, value] of Object.entries(f)) {
		if (value === undefined || value === null || value === '') continue;
		params.set(key, Array.isArray(value) ? value.join(',') : String(value));
	}
	return params.toString();
}
