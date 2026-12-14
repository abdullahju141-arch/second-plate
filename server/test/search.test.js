import assert from 'node:assert/strict';
import test from 'node:test';
import { parseSearch } from '../lib/parse.js';
import { buildQuery, normalizeFilters, stem } from '../lib/search.js';
import { addDays, dateKey, localHours, zonedDate } from '../lib/time.js';

test('time zone helpers place pickup windows in city time', () => {
	const tz = 'America/Chicago';
	const d = zonedDate('2026-07-01', 18.5, tz); // CDT, UTC-5
	assert.equal(d.toISOString(), '2026-07-01T23:30:00.000Z');
	const w = zonedDate('2026-12-01', 18.5, tz); // CST, UTC-6
	assert.equal(w.toISOString(), '2026-12-02T00:30:00.000Z');
	assert.equal(dateKey(w, tz), '2026-12-01');
	assert.equal(localHours(w, tz), 18.5);
	assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('keyword parser understands a typical request in each currency', () => {
	const f = parseSearch('vegan food in Shoreditch under £5 tonight', 'london');
	assert.deepEqual(f.dietary, ['vegan']);
	assert.equal(f.neighbourhood, 'Shoreditch');
	assert.equal(f.maxPrice, 5);
	assert.equal(f.when, 'tonight');
	assert.equal(parseSearch('mithai under 500 rupees', 'lahore').maxPrice, 500);
	assert.equal(parseSearch('biryani below Rs 1,000', 'lahore').maxPrice, 1000);
	assert.equal(parseSearch('pizza under $7.50', 'new-york').maxPrice, 7.5);
	assert.equal(parseSearch('dinner $6 or less', 'toronto').maxPrice, 6);
});

test('keyword parser: foods, categories, hours and local nicknames', () => {
	assert.equal(parseSearch('any sushi?').q, 'sushi');
	assert.equal(parseSearch('cheap bagels in brooklyn', 'new-york').neighbourhood, 'Williamsburg');
	assert.equal(parseSearch('cheap bagels in brooklyn', 'new-york').sort, 'cheapest');
	assert.equal(parseSearch('chai in defence', 'lahore').neighbourhood, 'DHA');
	assert.equal(parseSearch('nihari in the old city', 'lahore').neighbourhood, 'Anarkali');
	assert.equal(parseSearch('shawarma near uoft', 'toronto').neighbourhood, 'The Annex');
	// A neighbourhood from another city is not recognised.
	assert.equal(parseSearch('food in Soho', 'lahore').neighbourhood, undefined);
	assert.equal(parseSearch('bakery bags').category, 'bakery');
	assert.equal(parseSearch('pickup after 7:30pm').after, 19.5);
	assert.equal(parseSearch('something before 8').before, 20);
	assert.equal(parseSearch('halal dinner').dietary[0], 'halal');
	assert.equal(parseSearch('food right now').when, 'now');
	assert.equal(parseSearch('doughnuts').category, 'dessert');
});

test('filters are validated before they reach the database', () => {
	const f = normalizeFilters({ category: 'casino', dietary: ['vegan', '$where'], maxPrice: '-3', neighbourhood: 'camden', when: 'yesterday', q: '.*{$gt:1}', after: 99 }, 'london');
	assert.deepEqual(f, { dietary: ['vegan'], neighbourhood: 'Camden' });
	assert.deepEqual(normalizeFilters({ neighbourhood: 'Camden' }, 'lahore'), {});
	assert.equal(stem('Bagels'), 'bagel');
	assert.equal(stem('sandwiches'), 'sandwich');
	const q = buildQuery({ q: 'pizza', dietary: ['vegan'] }, new Date(), 'toronto');
	assert.equal(q.city, 'toronto');
	assert.deepEqual(q.dietary, { $all: ['vegan'] });
	assert.equal(q.search.$regex, 'pizza');
});
