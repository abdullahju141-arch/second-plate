/**
 * Demo data for Second Plate. Riverton, its neighbourhoods and every business
 * are fictional. Each bag template becomes a fresh listing every day.
 */

export const CITY = 'Riverton';

export const NEIGHBOURHOODS = [
	{ name: 'Old Town', blurb: 'Cobbled streets, family bakeries and late cafés.' },
	{ name: 'Riverside', blurb: 'Waterfront restaurants and the weekend market.' },
	{ name: 'Market District', blurb: 'Grocers, delis and the city’s food hall.' },
	{ name: 'Northside', blurb: 'Neighbourhood spots and takeaways.' },
	{ name: 'University Hill', blurb: 'Student cafés and cheap eats.' },
];

export const CATEGORIES = {
	bakery: 'Bakery',
	cafe: 'Café',
	restaurant: 'Restaurant',
	grocery: 'Grocery',
	dessert: 'Desserts',
};

export const DIETARY = {
	vegetarian: 'Vegetarian',
	vegan: 'Vegan',
	halal: 'Halal',
	'gluten-free': 'Gluten-free',
};

/**
 * start/end are local pickup hours (17.5 = 5:30pm). qty is how many bags the
 * business offers each day. value is the usual shop price of the contents.
 */
export const BUSINESSES = [
	{
		slug: 'crumb-and-co',
		name: 'Crumb & Co. Bakery',
		category: 'bakery',
		neighbourhood: 'Old Town',
		address: '12 Baker Lane, Old Town',
		about: 'A family bakery baking sourdough, croissants and cinnamon buns since 1998.',
		bags: [
			{ key: 'pastry', title: 'Pastry Surprise Bag', art: 'croissant', price: 4.99, value: 15, qty: 6, start: 17.5, end: 18.5, dietary: ['vegetarian'], contents: 'Usually 4–6 of today’s croissants, pain au chocolat, danishes or cinnamon buns.', allergens: 'Wheat (gluten), milk, eggs. May contain nuts.' },
			{ key: 'bread', title: 'Bread Bag', art: 'bread', price: 3.99, value: 12, qty: 5, start: 17.5, end: 18.5, dietary: ['vegan'], contents: 'One or two sourdough loaves plus rolls or a baguette.', allergens: 'Wheat (gluten). May contain sesame.' },
		],
	},
	{
		slug: 'morning-glory-bagels',
		name: 'Morning Glory Bagels',
		category: 'bakery',
		neighbourhood: 'University Hill',
		address: '88 College Ave, University Hill',
		about: 'Hand-rolled bagels and schmears near campus.',
		bags: [
			{ key: 'bagels', title: 'Yesterday’s Bagels', art: 'bagel', price: 3.49, value: 11, qty: 8, start: 8, end: 10, dietary: ['vegetarian'], contents: 'Half a dozen of yesterday’s bagels: plain, sesame, everything or cinnamon raisin.', allergens: 'Wheat (gluten). May contain sesame and milk.' },
			{ key: 'lunch', title: 'Bagel Sandwich Bag', art: 'sandwich', price: 5.49, value: 16, qty: 4, start: 15, end: 16, dietary: [], contents: 'Two filled bagel sandwiches from the lunch counter, with turkey, egg or veggie fillings.', allergens: 'Wheat (gluten), milk, eggs, mustard.' },
		],
	},
	{
		slug: 'golden-crust',
		name: 'Golden Crust Patisserie',
		category: 'dessert',
		neighbourhood: 'Riverside',
		address: '4 Quay Street, Riverside',
		about: 'French-style cakes, tarts and macarons by the river.',
		bags: [
			{ key: 'cakes', title: 'Cake & Tart Bag', art: 'cupcake', price: 5.99, value: 20, qty: 4, start: 18, end: 19, dietary: ['vegetarian'], contents: 'Two or three slices of cake, a fruit tart or a box of macarons.', allergens: 'Wheat (gluten), milk, eggs, almonds.' },
		],
	},
	{
		slug: 'sugar-ring',
		name: 'Sugar Ring Donuts',
		category: 'dessert',
		neighbourhood: 'Northside',
		address: '210 Elm Road, Northside',
		about: 'Glazed, filled and vegan donuts made fresh every morning.',
		bags: [
			{ key: 'donuts', title: 'Donut Dozen Bag', art: 'donut', price: 4.49, value: 16, qty: 6, start: 19, end: 20, dietary: ['vegetarian'], contents: 'About 8–12 of today’s donuts, glazed and filled.', allergens: 'Wheat (gluten), milk, eggs, soy.' },
			{ key: 'vegan', title: 'Vegan Donut Bag', art: 'donut', price: 4.49, value: 14, qty: 3, start: 19, end: 20, dietary: ['vegan'], contents: 'Six of today’s vegan donuts.', allergens: 'Wheat (gluten), soy.' },
		],
	},
	{
		slug: 'bean-and-leaf',
		name: 'Bean & Leaf Café',
		category: 'cafe',
		neighbourhood: 'Old Town',
		address: '30 Church Street, Old Town',
		about: 'Specialty coffee, salads and toasties.',
		bags: [
			{ key: 'cafe', title: 'Café Surprise Bag', art: 'coffee', price: 3.99, value: 13, qty: 5, start: 16, end: 17, dietary: ['vegetarian'], contents: 'A mix of sandwiches, salads, muffins or cookies from today’s counter.', allergens: 'Varies. Ask staff at pickup.' },
		],
	},
	{
		slug: 'campus-grind',
		name: 'Campus Grind',
		category: 'cafe',
		neighbourhood: 'University Hill',
		address: '2 Library Walk, University Hill',
		about: 'Study-friendly café with wraps, bowls and cold brew.',
		bags: [
			{ key: 'wraps', title: 'Wrap & Bowl Bag', art: 'sandwich', price: 3.99, value: 12, qty: 6, start: 18, end: 19, dietary: ['halal'], contents: 'Two wraps or a grain bowl and a wrap: chicken tikka, falafel or halloumi.', allergens: 'Wheat (gluten), milk, sesame.' },
		],
	},
	{
		slug: 'saffron-house',
		name: 'Saffron House',
		category: 'restaurant',
		neighbourhood: 'Riverside',
		address: '55 Riverwalk, Riverside',
		about: 'Home-style Pakistani and North Indian cooking.',
		bags: [
			{ key: 'curry', title: 'Curry Night Bag', art: 'curry', price: 5.99, value: 18, qty: 5, start: 21, end: 22, dietary: ['halal'], contents: 'Two portions of tonight’s curries with rice or naan: chicken karahi, daal, chana or biryani.', allergens: 'Milk, wheat (gluten). May contain nuts.' },
			{ key: 'veg', title: 'Vegetarian Thali Bag', art: 'curry', price: 5.49, value: 16, qty: 3, start: 21, end: 22, dietary: ['vegetarian', 'halal', 'gluten-free'], contents: 'Daal, a vegetable curry, rice and raita.', allergens: 'Milk.' },
		],
	},
	{
		slug: 'nami-sushi',
		name: 'Nami Sushi Bar',
		category: 'restaurant',
		neighbourhood: 'Market District',
		address: '7 Fish Market Row, Market District',
		about: 'Sushi rolls and poke bowls made to order.',
		bags: [
			{ key: 'sushi', title: 'Sushi Rescue Box', art: 'sushi', price: 6.99, value: 22, qty: 4, start: 20.5, end: 21.5, dietary: [], contents: 'A box of 12–16 pieces of today’s rolls and nigiri.', allergens: 'Fish, shellfish, soy, sesame, wheat (gluten).' },
			{ key: 'veg-sushi', title: 'Veggie Sushi Box', art: 'sushi', price: 5.99, value: 18, qty: 2, start: 20.5, end: 21.5, dietary: ['vegan'], contents: 'Avocado, cucumber and sweet potato rolls.', allergens: 'Soy, sesame, wheat (gluten).' },
		],
	},
	{
		slug: 'forno-pizza',
		name: 'Forno Pizza Kitchen',
		category: 'restaurant',
		neighbourhood: 'Northside',
		address: '140 Elm Road, Northside',
		about: 'Wood-fired pizza by the slice and by the pie.',
		bags: [
			{ key: 'slices', title: 'Pizza Slice Bag', art: 'pizza', price: 4.99, value: 15, qty: 6, start: 21.5, end: 22.5, dietary: [], contents: 'Four to six slices from tonight’s pizzas.', allergens: 'Wheat (gluten), milk.' },
			{ key: 'veg-slices', title: 'Veggie Pizza Bag', art: 'pizza', price: 4.49, value: 13, qty: 3, start: 21.5, end: 22.5, dietary: ['vegetarian'], contents: 'Four slices of margherita and veggie pizza.', allergens: 'Wheat (gluten), milk.' },
		],
	},
	{
		slug: 'green-fork',
		name: 'Green Fork',
		category: 'restaurant',
		neighbourhood: 'Old Town',
		address: '9 Mill Yard, Old Town',
		about: 'Plant-based bowls, salads and soups.',
		bags: [
			{ key: 'bowls', title: 'Plant Bowl Bag', art: 'bowl', price: 4.99, value: 17, qty: 5, start: 19.5, end: 20.5, dietary: ['vegan', 'gluten-free'], contents: 'Two of today’s grain bowls or salads, plus a soup when available.', allergens: 'May contain sesame, soy and nuts.' },
		],
	},
	{
		slug: 'lucky-dumpling',
		name: 'Lucky Dumpling',
		category: 'restaurant',
		neighbourhood: 'Market District',
		address: 'Food Hall, Stall 14, Market District',
		about: 'Hand-folded dumplings and noodle soups.',
		bags: [
			{ key: 'dumplings', title: 'Dumpling Bag', art: 'dumpling', price: 4.99, value: 15, qty: 5, start: 20, end: 21, dietary: [], contents: 'Around 20 dumplings: pork, chicken or vegetable, with dipping sauce.', allergens: 'Wheat (gluten), soy, sesame.' },
		],
	},
	{
		slug: 'fresh-basket',
		name: 'Fresh Basket Grocers',
		category: 'grocery',
		neighbourhood: 'Market District',
		address: '1 Market Square, Market District',
		about: 'Local fruit, vegetables and pantry staples.',
		bags: [
			{ key: 'produce', title: 'Fruit & Veg Box', art: 'basket', price: 5.99, value: 20, qty: 8, start: 18, end: 19.5, dietary: ['vegan', 'gluten-free'], contents: 'About 3–4 kg of fruit and vegetables that are a little bruised or close to their date.', allergens: 'None expected.' },
		],
	},
	{
		slug: 'corner-pantry',
		name: 'Corner Pantry',
		category: 'grocery',
		neighbourhood: 'Northside',
		address: '75 Oak Avenue, Northside',
		about: 'A neighbourhood grocery with a deli counter.',
		bags: [
			{ key: 'deli', title: 'Deli & Dairy Bag', art: 'basket', price: 4.99, value: 17, qty: 4, start: 20, end: 21, dietary: [], contents: 'Deli meats, cheese, yogurt and ready meals near their best-before date.', allergens: 'Milk. Varies, check labels.' },
		],
	},
	{
		slug: 'riverside-falafel',
		name: 'Riverside Falafel',
		category: 'restaurant',
		neighbourhood: 'Riverside',
		address: '18 Riverwalk, Riverside',
		about: 'Falafel, shawarma and mezze from a family recipe.',
		bags: [
			{ key: 'mezze', title: 'Falafel & Mezze Bag', art: 'falafel', price: 4.49, value: 14, qty: 5, start: 20.5, end: 21.5, dietary: ['vegan', 'halal'], contents: 'Falafel, hummus, salad and pita for two.', allergens: 'Wheat (gluten), sesame.' },
			{ key: 'shawarma', title: 'Shawarma Bag', art: 'sandwich', price: 5.49, value: 16, qty: 4, start: 20.5, end: 21.5, dietary: ['halal'], contents: 'Two chicken shawarma wraps with garlic sauce.', allergens: 'Wheat (gluten), eggs, sesame.' },
		],
	},
];

/** Words that point to a food, used by the search box and Pip's keyword mode. */
export const FOOD_WORDS = [
	'croissant', 'pastry', 'pastries', 'bread', 'sourdough', 'bagel', 'sandwich', 'wrap', 'cake', 'tart', 'macaron',
	'donut', 'doughnut', 'coffee', 'muffin', 'salad', 'bowl', 'soup', 'curry', 'biryani', 'daal', 'naan', 'sushi',
	'poke', 'pizza', 'dumpling', 'noodle', 'fruit', 'vegetable', 'veg', 'produce', 'deli', 'cheese', 'yogurt',
	'falafel', 'hummus', 'shawarma', 'chicken',
];
