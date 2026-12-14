import { BUSINESSES, CATEGORIES, CITIES, DIETARY } from '../data/seed-data.js';
import { cityOf } from '../lib/cities.js';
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
		city: offer.city,
		currency: offer.currency,
		timezone: CITIES[offer.city]?.timezone,
		title: offer.title,
		businessName: offer.businessName,
		businessSlug: offer.businessSlug,
		category: offer.category,
		neighbourhood: offer.neighbourhood,
		photo: offer.photo,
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

/** The cities the app covers, with how many bags each has right now. */
export async function cities(ctx) {
	const now = new Date();
	await fresh(ctx, now);
	const list = await Promise.all(
		Object.values(CITIES).map(async (c) => ({
			slug: c.slug,
			name: c.name,
			country: c.country,
			flag: c.flag,
			currency: c.currency,
			timezone: c.timezone,
			available: await ctx.store.offers.count(buildQuery({}, now, c.slug)),
		})),
	);
	return ok({ cities: list });
}

export async function meta(ctx, { query }) {
	const { store } = ctx;
	const city = cityOf(query.city);
	const now = new Date();
	await fresh(ctx, now);
	const weekAgo = new Date(now.getTime() - 7 * 86400_000);
	const [open, saved] = await Promise.all([
		store.offers.find(buildQuery({}, now, city.slug)),
		store.reservations.count({ city: city.slug, status: 'reserved', createdAt: { $gte: weekAgo } }),
	]);
	return ok({
		city: city.slug,
		cityName: city.name,
		country: city.country,
		flag: city.flag,
		currency: city.currency,
		locale: city.locale,
		timezone: city.timezone,
		today: dateKey(now, city.timezone),
		localHour: localHours(now, city.timezone),
		neighbourhoods: city.neighbourhoods,
		categories: CATEGORIES,
		dietary: DIETARY,
		available: open.length,
		shops: BUSINESSES.filter((b) => b.city === city.slug).length,
		avgDiscount: open.length ? Math.round(open.reduce((n, o) => n + o.discount, 0) / open.length) : 0,
		reservationsThisWeek: saved,
	});
}

export async function search(ctx, { query }) {
	const { store } = ctx;
	const city = cityOf(query.city);
	const now = new Date();
	await fresh(ctx, now);
	const filters = normalizeFilters(query, city.slug);
	const sort = SORTS[query.sort] || SORTS.soonest;
	const limit = Math.min(Math.max(Number(query.limit) || 60, 1), 100);
	const q = buildQuery(filters, now, city.slug);
	const [items, total] = await Promise.all([store.offers.find(q, { sort, limit }), store.offers.count(q)]);
	return ok({ items: items.map((o) => card(o, now)), total, filters, city: city.slug });
}

export async function getOne(ctx, { params }) {
	const now = new Date();
	await fresh(ctx, now);
	const offer = await ctx.store.offers.findById(params.id);
	if (!offer) throw new HttpError(404, 'This bag is no longer listed.');
	const more = await ctx.store.offers.find({ city: offer.city, businessSlug: offer.businessSlug, date: offer.date, left: { $gt: 0 }, pickupEnd: { $gt: now } }, { sort: SORTS.soonest });
	return ok({ offer: detail(offer, now), more: more.filter((o) => o.id !== offer.id).map((o) => card(o, now)) });
}
