import assert from 'node:assert/strict';
import test from 'node:test';
import { createHarness } from './harness.js';

async function guest(h) {
	const r = await h.call('POST', '/api/auth/guest');
	assert.equal(r.status, 201);
	return r.body.token;
}

/** An offer whose pickup window has not ended, with stock. */
async function openOffer(h, extra = {}) {
	const offers = await h.store.offers.find({ pickupEnd: { $gt: new Date() }, left: { $gt: 1 }, ...extra });
	assert.ok(offers.length, 'expected an available offer');
	return offers[0];
}

test('listings exist for today and tomorrow, and search only returns available bags', async () => {
	const h = await createHarness();
	const all = await h.store.offers.count({});
	assert.ok(all >= 40);
	const r = await h.call('GET', '/api/offers?dietary=vegan');
	assert.equal(r.status, 200);
	assert.ok(r.body.items.length > 0);
	for (const item of r.body.items) {
		assert.ok(item.dietary.includes('vegan'));
		assert.ok(new Date(item.pickupEnd) > new Date());
		assert.ok(item.left > 0);
	}
	const meta = await h.call('GET', '/api/meta');
	assert.equal(meta.body.city, 'Riverton');
	assert.ok(meta.body.available > 0);
});

test('reserve takes stock, enforces the limit, and cancel returns it once', async () => {
	const h = await createHarness();
	const token = await guest(h);
	const offer = await openOffer(h);
	const future = new Date(Date.now() + 3 * 3600_000);
	await h.store.offers.update(offer.id, { pickupStart: future, pickupEnd: new Date(future.getTime() + 3600_000) });

	assert.equal((await h.call('POST', '/api/reservations', { body: { offerId: offer.id, qty: 1 } })).status, 401);

	const r1 = await h.call('POST', '/api/reservations', { token, body: { offerId: offer.id, qty: 2 } });
	assert.equal(r1.status, 201);
	assert.match(r1.body.reservation.code, /^SP-[A-Z2-9]{5}$/);
	assert.equal((await h.store.offers.findById(offer.id)).left, offer.left - 2);

	const r2 = await h.call('POST', '/api/reservations', { token, body: { offerId: offer.id, qty: 1 } });
	assert.equal(r2.status, 409);

	const id = r1.body.reservation.id;
	const [c1, c2] = await Promise.all([
		h.call('POST', `/api/reservations/${id}/cancel`, { token }),
		h.call('POST', `/api/reservations/${id}/cancel`, { token }),
	]);
	assert.equal(c1.status, 200);
	assert.equal(c2.status, 200);
	assert.equal((await h.store.offers.findById(offer.id)).left, offer.left, 'stock returned exactly once');

	const list = await h.call('GET', '/api/reservations', { token });
	assert.equal(list.body.items[0].state, 'cancelled');
});

test('two people cannot both get the last bag', async () => {
	const h = await createHarness();
	const offer = await openOffer(h);
	await h.store.offers.update(offer.id, { left: 1 });
	const [a, b] = await Promise.all([guest(h), guest(h)]);
	const results = await Promise.all([
		h.call('POST', '/api/reservations', { token: a, body: { offerId: offer.id, qty: 1 } }),
		h.call('POST', '/api/reservations', { token: b, body: { offerId: offer.id, qty: 1 } }),
	]);
	assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
	assert.equal((await h.store.offers.findById(offer.id)).left, 0);
});

test('cannot reserve after pickup ends, or cancel once pickup started', async () => {
	const h = await createHarness();
	const token = await guest(h);
	const offer = await openOffer(h);
	await h.store.offers.update(offer.id, { pickupStart: new Date(Date.now() - 7200_000), pickupEnd: new Date(Date.now() - 3600_000) });
	assert.equal((await h.call('POST', '/api/reservations', { token, body: { offerId: offer.id } })).status, 409);

	const other = await openOffer(h);
	await h.store.offers.update(other.id, { pickupStart: new Date(Date.now() - 600_000), pickupEnd: new Date(Date.now() + 3600_000) });
	const r = await h.call('POST', '/api/reservations', { token, body: { offerId: other.id } });
	assert.equal(r.status, 201);
	assert.equal(r.body.reservation.state, 'ready');
	assert.equal((await h.call('POST', `/api/reservations/${r.body.reservation.id}/cancel`, { token })).status, 409);
});

test('accounts: register, login, guest', async () => {
	const h = await createHarness();
	const reg = await h.call('POST', '/api/auth/register', { body: { name: 'Sara', email: 'sara@example.com', password: 'longpassword' } });
	assert.equal(reg.status, 201);
	assert.equal((await h.call('POST', '/api/auth/register', { body: { name: 'Sara', email: 'SARA@example.com', password: 'longpassword' } })).status, 409);
	assert.equal((await h.call('POST', '/api/auth/login', { body: { email: 'sara@example.com', password: 'wrong-password' } })).status, 401);
	const login = await h.call('POST', '/api/auth/login', { body: { email: 'sara@example.com', password: 'longpassword' } });
	assert.equal(login.status, 200);
	const me = await h.call('GET', '/api/auth/me', { token: login.body.token });
	assert.equal(me.body.user.name, 'Sara');
	const g = await h.call('POST', '/api/auth/guest');
	assert.equal(g.body.user.guest, true);
	assert.equal(g.body.user.email, null);
});

test('Pip (keyword mode) searches real bags and never widens a diet', async () => {
	const h = await createHarness();
	const r = await h.call('POST', '/api/chat', { body: { message: 'vegan food please' } });
	assert.equal(r.status, 200);
	assert.equal(r.body.mode, 'basic');
	for (const o of r.body.offers) assert.ok(o.dietary.includes('vegan'));

	// Nothing vegan in University Hill: Pip may widen the area but keeps "vegan".
	const r2 = await h.call('POST', '/api/chat', { body: { message: 'vegan near campus' } });
	assert.ok(r2.body.offers.length > 0);
	for (const o of r2.body.offers) assert.ok(o.dietary.includes('vegan'));
	assert.deepEqual(r2.body.filters.dietary, ['vegan']);
	assert.match(r2.body.reply, /dietary/);

	const faq = await h.call('POST', '/api/chat', { body: { message: 'how do I pay?' } });
	assert.match(faq.body.reply, /pay at pickup/);
	assert.equal(faq.body.offers.length, 0);

	const refine = await h.call('POST', '/api/chat', { body: { message: 'only under $5', context: { dietary: ['vegetarian'] } } });
	for (const o of refine.body.offers) {
		assert.ok(o.dietary.includes('vegetarian'));
	}
});
