/**
 * What Pip may say about how Second Plate works. Pip answers questions only
 * from this text, and the keyword mode matches questions against it.
 */

export const APP = {
	name: 'Second Plate',
	email: 'hello@secondplate.example',
};

export const FAQ = [
	{
		keys: ['how does', 'how it works', 'work', 'what is second plate', 'what is this'],
		q: 'How does Second Plate work?',
		a: 'Cafés, bakeries, restaurants and grocers list the food they have left at the end of the day as surprise bags at about a third of the usual price. You reserve a bag in the app and pick it up in the time window shown.',
	},
	{
		keys: ['inside', 'contents', 'get', 'choose', 'what will'],
		q: 'What will be in my bag?',
		a: 'It depends on what is left that day, so each bag is a surprise. Every listing shows what the bag usually contains and its value.',
	},
	{
		keys: ['pay', 'payment', 'card', 'cash', 'money'],
		q: 'How do I pay?',
		a: 'You reserve in the app and pay at pickup, by card or cash at the shop. Prices are in the local currency.',
	},
	{
		keys: ['pickup', 'pick up', 'collect', 'code', 'late', 'miss'],
		q: 'How does pickup work?',
		a: 'Go to the shop during the pickup window and show your pickup code from the Orders tab. If you miss the window, the business may not be able to keep your bag.',
	},
	{
		keys: ['cancel', 'change', 'refund'],
		q: 'Can I cancel?',
		a: 'Yes. You can cancel any time before the pickup window starts, from the Orders tab. The bag goes back on sale for someone else.',
	},
	{
		keys: ['allergy', 'allergies', 'allergen', 'nut', 'gluten', 'diet', 'dietary', 'halal', 'vegan'],
		q: 'What about allergies and diets?',
		a: 'Each listing shows its dietary labels and likely allergens, but bags are a surprise, so if you have a serious allergy, check with the staff at pickup before eating anything.',
	},
	{
		keys: ['city', 'cities', 'country', 'countries', 'where', 'available in', 'london', 'new york', 'toronto', 'lahore', 'uk', 'usa', 'canada', 'pakistan'],
		q: 'Which cities is Second Plate in?',
		a: 'London, New York, Toronto and Lahore. Switch city with the city button at the top of the app.',
	},
	{
		keys: ['how many', 'limit', 'more than'],
		q: 'How many bags can I reserve?',
		a: 'Up to 2 of the same bag, so there is enough for everyone.',
	},
	{
		keys: ['business', 'restaurant join', 'sell', 'partner', 'list my', 'sign up my'],
		q: 'Can my business join?',
		a: 'Cafés, bakeries, restaurants and grocers in London, New York, Toronto and Lahore can email hello@secondplate.example to start listing their surplus food.',
	},
];

export function faqText() {
	return FAQ.map((f) => `Q: ${f.q}\nA: ${f.a}`).join('\n\n');
}
