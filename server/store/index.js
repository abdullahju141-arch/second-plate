/**
 * Pick the data store, and keep today's and tomorrow's listings in place in every city.
 */

import { BUSINESSES, CITIES, PHOTOS } from '../data/seed-data.js';
import { addDays, dateKey, zonedDate } from '../lib/time.js';
import { createMemoryStore } from './memory.js';

export async function createStore(config) {
	if (config.mongoUri) {
		// Imported only when needed, so the app can run without Mongoose installed.
		const { createMongoStore } = await import('./mongo.js');
		return createMongoStore(config.mongoUri, config.mongoDb);
	}
	return createMemoryStore();
}

/** Build the listing for one bag template on one day (city time). */
export function offerFor(business, bag, date) {
	const city = CITIES[business.city];
	const pickupStart = zonedDate(date, bag.start, city.timezone);
	const pickupEnd = zonedDate(date, bag.end, city.timezone);
	return {
		bagKey: `${business.city}/${business.slug}/${bag.key}`,
		city: business.city,
		currency: city.currency,
		date,
		businessSlug: business.slug,
		businessName: business.name,
		category: business.category,
		neighbourhood: business.neighbourhood,
		address: business.address,
		about: business.about,
		title: bag.title,
		photo: PHOTOS[bag.photo] || '',
		art: bag.art,
		contents: bag.contents,
		allergens: bag.allergens,
		dietary: bag.dietary,
		price: bag.price,
		value: bag.value,
		discount: Math.round((1 - bag.price / bag.value) * 100),
		quantity: bag.qty,
		left: bag.qty,
		pickupStart,
		pickupEnd,
		startHour: bag.start,
		search: [business.name, bag.title, bag.contents, business.about].join(' ').toLowerCase(),
		// Old listings are removed two days after pickup.
		expiresAt: new Date(pickupEnd.getTime() + 2 * 86400_000),
	};
}

/**
 * Make sure every bag in every city has a listing for that city's today and
 * tomorrow. Safe to call often: it only adds what is missing.
 *
 * @returns {Promise<number>} How many listings were added.
 */
export async function ensureOffers(store, config, now = new Date()) {
	const wanted = [];
	const dates = new Set();
	for (const business of BUSINESSES) {
		const today = dateKey(now, CITIES[business.city].timezone);
		for (const date of [today, addDays(today, 1)]) {
			dates.add(date);
			for (const bag of business.bags) wanted.push([business, bag, date]);
		}
	}
	const current = await store.offers.find({ date: { $in: [...dates] } });
	const existing = new Set(current.map((o) => `${o.bagKey}@${o.date}`));
	// Keep photos in step with the data file when a photo is swapped.
	const photoOf = new Map(BUSINESSES.flatMap((b) => b.bags.map((bag) => [`${b.city}/${b.slug}/${bag.key}`, PHOTOS[bag.photo] || ''])));
	for (const o of current) {
		const photo = photoOf.get(o.bagKey);
		if (photo !== undefined && o.photo !== photo) await store.offers.update(o.id, { photo });
	}
	const missing = wanted.filter(([b, bag, date]) => !existing.has(`${b.city}/${b.slug}/${bag.key}@${date}`)).map(([b, bag, date]) => offerFor(b, bag, date));
	if (missing.length) await store.offers.insertMany(missing);
	// The memory store has no TTL index, so tidy up old days here. Listings from
	// before cities existed (no city field) are removed too.
	await store.offers.removeMany({ expiresAt: { $lt: now } });
	await store.offers.removeMany({ city: { $exists: false } });
	return missing.length;
}
