import { BUSINESSES, CATEGORIES, CITY, DIETARY, NEIGHBOURHOODS } from '../data/seed-data.js';
import { HttpError, ok } from '../lib/http.js';
import { SORTS, buildQuery, normalizeFilters } from '../lib/search.js';
import { dateKey, localHours } from '../lib/time.js';
import { ensureOffers } from '../store/index.js';

/** Public shape of a listing. */
export function card(offer, now = new Date()) {
	const start = new Date(offer.pickupStart).getTime();
	const end = new Date(offer.pickupEnd).getTime();
	const t = now.getTime();
	let state = 'later';
	if (offer.left <= 0) state = 'sold-out';
	else if (t >= end) state = 'ended';
	else if (t >= start) state = 'open';
	else if (start - t <= 60 * 60_000) state = 'soon';
	return {
		id: offer.id,
		title: offer.title,
		businessName: offer.businessName,
		businessSlug: offer.businessSlug,
		category: offer.category,
		neighbourhood: offer.neighbourhood,
		art: offer.art,
		price: offer.price,
		value: offer.value,
		discount: offer.discount,
		left: offer.left,
		dietary: offer.dietary || [],
		date: offer.date,
		pickupStart: offer.pickupStart,
		pickupEnd: offer.pickupEnd,
		state,
	};
}

export function detail(offer, now) {
	return { ...card(offer, now), address: offer.address, about: offer.about, contents: offer.contents, allergens: offer.allergens, quantity: offer.quantity };
}

/** Keep listings topped up: at most once a minute per data store. */
const lastEnsure = new WeakMap();
export async function fresh({ store, config }, now = new Date()) {
	if (now.getTime() - (lastEnsure.get(store) || 0) > 60_000) {
		lastEnsure.set(store, now.getTime());
		await ensureOffers(store, config, now);
	}
}

export async function meta(ctx) {
	const { store, config } = ctx;
	const now = new Date();
	await fresh(ctx, now);
	const today = dateKey(now, config.timezone);
	const weekAgo = new Date(now.getTime() - 7 * 86400_000);
	const [open, reservations] = await Promise.all([
		store.offers.find(buildQuery({}, now, config.timezone)),
		store.reservations.find({ status: 'reserved', createdAt: { $gte: weekAgo } }),
	]);
	const bagsSaved = reservations.reduce((n, r) => n + r.qty, 0);
	const moneySaved = reservations.reduce((n, r) => n + (r.value || 0) - (r.total || 0), 0);
	return ok({
		city: CITY,
		timezone: config.timezone,
		today,
		localHour: localHours(now, config.timezone),
		neighbourhoods: NEIGHBOURHOODS,
		categories: CATEGORIES,
		dietary: DIETARY,
		available: open.length,
		shops: BUSINESSES.length,
		avgDiscount: open.length ? Math.round(open.reduce((n, o) => n + o.discount, 0) / open.length) : 0,
		week: { bagsSaved, moneySaved: Math.round(moneySaved) },
	});
}

export async function search(ctx, { query }) {
	const { store, config } = ctx;
	const now = new Date();
	await fresh(ctx, now);
	const filters = normalizeFilters(query);
	const sort = SORTS[query.sort] || SORTS.soonest;
	const limit = Math.min(Math.max(Number(query.limit) || 60, 1), 100);
	const q = buildQuery(filters, now, config.timezone);
	const [items, total] = await Promise.all([store.offers.find(q, { sort, limit }), store.offers.count(q)]);
	return ok({ items: items.map((o) => card(o, now)), total, filters });
}

export async function getOne(ctx, { params }) {
	const now = new Date();
	await fresh(ctx, now);
	const offer = await ctx.store.offers.findById(params.id);
	if (!offer) throw new HttpError(404, 'This bag is no longer listed.');
	const more = await ctx.store.offers.find({ businessSlug: offer.businessSlug, date: offer.date, left: { $gt: 0 }, pickupEnd: { $gt: now } }, { sort: SORTS.soonest });
	return ok({ offer: detail(offer, now), more: more.filter((o) => o.id !== offer.id).map((o) => card(o, now)) });
}
