/**
 * City lookup and money formatting.
 */

import { CITIES } from '../data/seed-data.js';

export const DEFAULT_CITY = 'london';

/** The city for a slug, or the default city if the slug is unknown. */
export function cityOf(slug) {
	return CITIES[String(slug || '').toLowerCase()] || CITIES[DEFAULT_CITY];
}

/** "£3.50", "$4.99", "CA$4.99" (server-side wording), "Rs 450". */
export function money(amount, city) {
	const c = cityOf(city?.slug || city);
	const whole = c.currency === 'PKR';
	const n = Number(amount || 0);
	if (whole) return `Rs ${Math.round(n).toLocaleString('en-US')}`;
	const symbol = { GBP: '£', USD: '$', CAD: '$' }[c.currency] || '';
	return `${symbol}${n.toFixed(2)}`;
}
