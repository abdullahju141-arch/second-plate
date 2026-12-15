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

test('every city gets listings, and search stays inside one city', async () => {
	const h = await createHarness();
	for (const city of ['london', 'new-york', 'toronto', 'lahore']) {
		assert.ok((await h.store.offers.count({ city })) >= 20, city);
		const r = await h.call('GET', `/api/offers?city=${city}&limit=100`);
		assert.equal(r.status, 200);
		for (const item of r.body.items) {
			assert.equal(item.city, city);
			assert.ok(new Date(item.pickupEnd) > new Date());
			assert.ok(item.left > 0);
			assert.match(item.photo, /^\d+-[0-9a-f]+$/);
		}
	}
	const vegan = await h.call('GET', '/api/offers?city=london&dietary=vegan&when=tomorrow');
	assert.ok(vegan.body.items.length > 0);
	for (const item of vegan.body.items) assert.ok(item.dietary.includes('vegan'));

	const meta = await h.call('GET', '/api/meta?city=lahore');
	assert.equal(meta.body.cityName, 'Lahore');
	assert.equal(meta.body.currency, 'PKR');
	assert.equal(meta.body.timezone, 'Asia/Karachi');
	assert.equal((await h.call('GET', '/api/meta?city=atlantis')).body.city, 'london');
	const cities = await h.call('GET', '/api/cities');
	assert.deepEqual(cities.body.cities.map((c) => c.slug), ['london', 'new-york', 'toronto', 'lahore']);
});

test('savings are kept per currency', async () => {
	const h = await createHarness();
	const token = await guest(h);
	const future = new Date(Date.now() + 3 * 3600_000);
	for (const city of ['london', 'lahore']) {
		const offer = await openOffer(h, { city });
		await h.store.offers.update(offer.id, { pickupStart: future, pickupEnd: new Date(future.getTime() + 3600_000) });
		assert.equal((await h.call('POST', '/api/reservations', { token, body: { offerId: offer.id, qty: 1 } })).status, 201);
	}
	const list = await h.call('GET', '/api/reservations', { token });
	assert.deepEqual(Object.keys(list.body.impact.saved).sort(), ['GBP', 'PKR']);
	assert.ok(list.body.impact.saved.PKR > 100);
	assert.ok(list.body.impact.saved.GBP < 50);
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
	const r = await h.call('POST', '/api/chat', { body: { message: 'vegan food please', city: 'london' } });
	assert.equal(r.status, 200);
	assert.equal(r.body.mode, 'basic');
	for (const o of r.body.offers) assert.ok(o.dietary.includes('vegan'));

	// Nothing vegan in Camden: Pip may widen the area but keeps "vegan".
	const r2 = await h.call('POST', '/api/chat', { body: { message: 'vegan food in camden tomorrow', city: 'london' } });
	assert.ok(r2.body.offers.length > 0);
	for (const o of r2.body.offers) {
		assert.ok(o.dietary.includes('vegan'));
		assert.equal(o.city, 'london');
	}
	assert.deepEqual(r2.body.filters.dietary, ['vegan']);
	assert.match(r2.body.reply, /dietary/);

	const lahore = await h.call('POST', '/api/chat', { body: { message: 'biryani under 1000 rupees tomorrow', city: 'lahore' } });
	assert.ok(lahore.body.offers.length > 0);
	for (const o of lahore.body.offers) assert.equal(o.city, 'lahore');

	const where = await h.call('POST', '/api/chat', { body: { message: 'which cities are you in?' } });
	assert.match(where.body.reply, /Toronto/);

	const faq = await h.call('POST', '/api/chat', { body: { message: 'how do I pay?' } });
	assert.match(faq.body.reply, /pay at pickup/);
	assert.equal(faq.body.offers.length, 0);

	const refine = await h.call('POST', '/api/chat', { body: { message: 'only under $5', city: 'new-york', context: { dietary: ['vegetarian'] } } });
	for (const o of refine.body.offers) {
		assert.ok(o.dietary.includes('vegetarian'));
	}
});

test('a swapped photo reaches listings that already exist', async () => {
	const h = await createHarness();
	const offer = (await h.store.offers.find({ city: 'lahore', businessSlug: 'anarkali-biryani' }))[0];
	await h.store.offers.update(offer.id, { photo: 'old-photo' });
	const { ensureOffers } = await import('../store/index.js');
	await ensureOffers(h.store, h.config);
	assert.equal((await h.store.offers.findById(offer.id)).photo, '1631515243349-e0cb75fb8d3a');
});
