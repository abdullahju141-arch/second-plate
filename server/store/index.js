/**
 * Pick the data store, and keep today's and tomorrow's listings in place.
 */

import { BUSINESSES } from '../data/seed-data.js';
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

/** Build the listing for one bag template on one day. */
export function offerFor(business, bag, date, tz) {
	const pickupStart = zonedDate(date, bag.start, tz);
	const pickupEnd = zonedDate(date, bag.end, tz);
	return {
		bagKey: `${business.slug}/${bag.key}`,
		date,
		businessSlug: business.slug,
		businessName: business.name,
		category: business.category,
		neighbourhood: business.neighbourhood,
		address: business.address,
		about: business.about,
		title: bag.title,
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
 * Make sure every bag has a listing for today and tomorrow (city time).
 * Safe to call often: it only adds what is missing.
 *
 * @returns {Promise<number>} How many listings were added.
 */
export async function ensureOffers(store, config, now = new Date()) {
	const today = dateKey(now, config.timezone);
	const days = [today, addDays(today, 1)];
	const existing = new Set((await store.offers.find({ date: { $in: days } })).map((o) => `${o.bagKey}@${o.date}`));
	const missing = [];
	for (const date of days) {
		for (const business of BUSINESSES) {
			for (const bag of business.bags) {
				if (!existing.has(`${business.slug}/${bag.key}@${date}`)) {
					missing.push(offerFor(business, bag, date, config.timezone));
				}
			}
		}
	}
	if (missing.length) await store.offers.insertMany(missing);
	// The memory store has no TTL index, so tidy up old days here.
	await store.offers.removeMany({ expiresAt: { $lt: now } });
	return missing.length;
}

