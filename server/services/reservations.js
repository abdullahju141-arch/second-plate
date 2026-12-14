import { CITIES } from '../data/seed-data.js';
/**
 * Reserving bags. Stock is taken with one atomic update that only succeeds if
 * enough bags are left, so two people can never get the last bag.
 */

import crypto from 'node:crypto';
import { HttpError, ok } from '../lib/http.js';
import { requireUser } from './auth.js';
import { fresh } from './offers.js';

export const MAX_PER_BAG = 2;

function newCode() {
	// No 0/O or 1/I, so codes are easy to read out at the counter.
	const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
	const bytes = crypto.randomBytes(5);
	return `SP-${[...bytes].map((b) => alphabet[b % alphabet.length]).join('')}`;
}

function view(r, now = new Date()) {
	const start = new Date(r.pickupStart).getTime();
	const end = new Date(r.pickupEnd).getTime();
	const t = now.getTime();
	let state = r.status === 'cancelled' ? 'cancelled' : 'upcoming';
	if (state === 'upcoming' && t >= end) state = 'past';
	else if (state === 'upcoming' && t >= start) state = 'ready';
	return {
		id: r.id,
		code: r.code,
		offerId: r.offerId,
		qty: r.qty,
		total: r.total,
		value: r.value,
		city: r.city,
		currency: r.currency || 'USD',
		timezone: CITIES[r.city]?.timezone || 'America/Chicago',
		photo: r.photo,
		title: r.title,
		businessName: r.businessName,
		address: r.address,
		art: r.art,
		pickupStart: r.pickupStart,
		pickupEnd: r.pickupEnd,
		createdAt: r.createdAt,
		state,
		canCancel: state === 'upcoming',
	};
}

export async function create(ctx, { body, user }) {
	requireUser(user);
	const { store } = ctx;
	const now = new Date();
	await fresh(ctx, now);
	const qty = Number(body.qty) || 1;
	if (!Number.isInteger(qty) || qty < 1 || qty > MAX_PER_BAG) throw new HttpError(400, `You can reserve 1 or ${MAX_PER_BAG} bags.`);

	const offer = await store.offers.findById(String(body.offerId || ''));
	if (!offer) throw new HttpError(404, 'This bag is no longer listed.');
	if (new Date(offer.pickupEnd) <= now) throw new HttpError(409, 'The pickup time for this bag has ended.');

	const mine = await store.reservations.find({ userId: user.id, offerId: offer.id, status: 'reserved' });
	const already = mine.reduce((n, r) => n + r.qty, 0);
	if (already + qty > MAX_PER_BAG) {
		throw new HttpError(409, already ? `You already have ${already} of this bag. The limit is ${MAX_PER_BAG} per person.` : `The limit is ${MAX_PER_BAG} per person.`);
	}

	const taken = await store.offers.increment(offer.id, 'left', -qty, { left: { $gte: qty } });
	if (!taken) {
		const current = await store.offers.findById(offer.id);
		throw new HttpError(409, current?.left ? `Only ${current.left} left. Please reserve ${current.left}.` : 'Sorry, this bag just sold out.');
	}

	let reservation;
	try {
		let code = newCode();
		while (await store.reservations.findOne({ code })) code = newCode();
		reservation = await store.reservations.create({
			code,
			userId: user.id,
			offerId: offer.id,
			qty,
			city: offer.city,
			currency: offer.currency,
			photo: offer.photo,
			total: Math.round(offer.price * qty * 100) / 100,
			value: offer.value * qty,
			status: 'reserved',
			title: offer.title,
			businessName: offer.businessName,
			address: offer.address,
			art: offer.art,
			pickupStart: offer.pickupStart,
			pickupEnd: offer.pickupEnd,
			expiresAt: new Date(new Date(offer.pickupEnd).getTime() + 14 * 86400_000),
		});
	} catch (error) {
		// Put the stock back if saving the reservation failed.
		await store.offers.increment(offer.id, 'left', qty);
		throw error;
	}
	return ok({ reservation: view(reservation, now) }, 201);
}

export async function list({ store }, { user }) {
	requireUser(user);
	const now = new Date();
	const rows = await store.reservations.find({ userId: user.id }, { sort: { pickupStart: -1 }, limit: 50 });
	const items = rows.map((r) => view(r, now));
	const order = { ready: 0, upcoming: 1, past: 2, cancelled: 3 };
	items.sort((a, b) => order[a.state] - order[b.state] || (a.state === 'upcoming' || a.state === 'ready' ? new Date(a.pickupStart) - new Date(b.pickupStart) : new Date(b.pickupStart) - new Date(a.pickupStart)));
	// Savings are kept per currency, so £ and Rs are never added together.
	const kept = rows.filter((r) => r.status === 'reserved');
	const saved = {};
	for (const r of kept) {
		const cur = r.currency || 'USD';
		saved[cur] = Math.round(((saved[cur] || 0) + (r.value || 0) - (r.total || 0)) * 100) / 100;
	}
	return ok({ items, impact: { bags: kept.reduce((n, r) => n + r.qty, 0), saved } });
}

export async function cancel({ store }, { params, user }) {
	requireUser(user);
	const r = await store.reservations.findById(params.id);
	if (!r || r.userId !== user.id) throw new HttpError(404, 'Reservation not found.');
	if (r.status === 'cancelled') return ok({ reservation: view(r) });
	if (new Date(r.pickupStart) <= new Date()) throw new HttpError(409, 'The pickup window has started, so this can no longer be cancelled.');
	// Only the request that actually flips the status returns the stock, so a
	// double tap on Cancel cannot put the bag back twice.
	const updated = await store.reservations.updateWhere(r.id, { status: 'reserved' }, { status: 'cancelled' });
	if (updated) await store.offers.increment(r.offerId, 'left', r.qty);
	return ok({ reservation: view(updated || (await store.reservations.findById(r.id))) });
}
