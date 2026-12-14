/**
 * Demo data for Second Plate. The cities and neighbourhoods are real; every
 * business, street name and listing is made up. Photos are free-licence
 * Unsplash photos (by photo ID); `art` is the drawn fallback if a photo fails.
 */

export const CITIES = {
	london: {
		slug: 'london',
		name: 'London',
		country: 'United Kingdom',
		flag: '🇬🇧',
		currency: 'GBP',
		locale: 'en-GB',
		timezone: 'Europe/London',
		neighbourhoods: [
			{ name: 'Shoreditch', blurb: 'Bakeries, coffee and street food.' },
			{ name: 'Camden', blurb: 'Market stalls and late cafés.' },
			{ name: 'Brixton', blurb: 'Curry houses, doughnuts and the village market.' },
			{ name: 'Soho', blurb: 'Sushi bars and pasta counters.' },
			{ name: 'Notting Hill', blurb: 'Bakehouses and greengrocers.' },
		],
	},
	'new-york': {
		slug: 'new-york',
		name: 'New York',
		country: 'United States',
		flag: '🇺🇸',
		currency: 'USD',
		locale: 'en-US',
		timezone: 'America/New_York',
		neighbourhoods: [
			{ name: 'East Village', blurb: 'Bagels, ramen and late-night slices.' },
			{ name: 'Williamsburg', blurb: 'Bakeries and neighbourhood grocers.' },
			{ name: 'Astoria', blurb: 'Pizza, cheesecake and Greek bakeries.' },
			{ name: 'Harlem', blurb: 'Comfort food and diners.' },
			{ name: 'Midtown', blurb: 'Dumplings, halal carts and delis.' },
		],
	},
	toronto: {
		slug: 'toronto',
		name: 'Toronto',
		country: 'Canada',
		flag: '🇨🇦',
		currency: 'CAD',
		locale: 'en-CA',
		timezone: 'America/Toronto',
		neighbourhoods: [
			{ name: 'Queen West', blurb: 'Coffee bars and comfort food.' },
			{ name: 'Kensington Market', blurb: 'Bakeries, produce and global street food.' },
			{ name: 'The Annex', blurb: 'Student cafés, shawarma and sweets.' },
			{ name: 'Leslieville', blurb: 'Brunch spots and bakeries.' },
			{ name: 'Yorkville', blurb: 'Sushi bars and patisseries.' },
		],
	},
	lahore: {
		slug: 'lahore',
		name: 'Lahore',
		country: 'Pakistan',
		flag: '🇵🇰',
		currency: 'PKR',
		locale: 'en-PK',
		timezone: 'Asia/Karachi',
		neighbourhoods: [
			{ name: 'Gulberg', blurb: 'Bakeries, cafés and pizza.' },
			{ name: 'DHA', blurb: 'Chai spots and cake studios.' },
			{ name: 'Johar Town', blurb: 'Karahi, BBQ and fresh marts.' },
			{ name: 'Model Town', blurb: 'Mithai, samosas and family bakers.' },
			{ name: 'Anarkali', blurb: 'Old-city biryani and nihari.' },
		],
	},
};

export const CITY_SLUGS = Object.keys(CITIES);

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

/** Unsplash photo IDs (free licence), checked by eye. */
export const PHOTOS = {
	croissant: '1555507036-ab1f4038808a',
	croissants: '1763207291707-e2cf471ed72b',
	baguettes: '1586765501019-cbe3973ef8fa',
	artisan: '1763297014734-e2ac58a6f3c0',
	cinnamon: '1775582662806-2972d4878175',
	bagels: '1645995884824-8a7230f158f8',
	bagelSandwich: '1770817985811-51c1e1f3e514',
	scones: '1763390896467-1ca4a95c6261',
	sausageRolls: '1743012492397-c6680eaa2c5d',
	donuts: '1527515545081-5db817172677',
	cupcakes: '1486427944299-d1955d23e34d',
	macarons: '1569864358642-9d1684040f43',
	pastryTray: '1483695028939-5bb13f8648b0',
	cakeSlices: '1778447964490-8e52582f081c',
	cheesecake: '1708175313856-8573b2bf8a3a',
	pastryCase: '1643944471768-2d2eac3afb6d',
	coffeeCroissant: '1763647872237-c76e660cf38b',
	coffeeCake: '1467189386127-c4e5e31ee213',
	sandwiches: '1763647814142-b1eb054d42f1',
	deli: '1764620977411-9f06b1425064',
	salad: '1512621776951-a57141f2eefd',
	burrito: '1731090389603-d63060ee08a6',
	pizza: '1611915365928-565c527a0590',
	pizzaMargherita: '1590947132387-155cc02f3212',
	sushi: '1579871494447-9811cf80d66c',
	sushiBox: '1553621042-f6e147245754',
	ramen: '1638866281450-3933540af86a',
	dumplings: '1496116218417-1a781b1c416c',
	tikka: '1762922425226-8cfe6987e7b0',
	curry: '1603894584373-5ac82b2ae398',
	biryani: '1631515243349-e0cb75fb8d3a',
	biryaniServe: '1782541370275-6761522e39d1',
	falafel: '1786174045076-1cd880429ef1',
	shawarma: '1529006557810-274b9b2fc783',
	mezze: '1786174045055-1eb50942e273',
	poutine: '1780030904692-0dbf3f4d4b25',
	burger: '1568901346375-23c9450c58cd',
	fishChips: '1772372043852-4a33ae5c8987',
	pasta: '1473093295043-cdd812d0e601',
	produce: '1610348725531-843dff563e2c',
	vegStall: '1542838132-92c53300491e',
	fruitBox: '1588964895597-cfccd6e2dbf9',
	chai: '1636920272028-c27f1ae474c3',
	samosa: '1601050690597-df0568f70950',
	jalebi: '1778448806852-db6a837fa98f',
	nihari: '1652545296893-ff9227b3512e',
	karahi: '1764314108477-f026172e32a9',
	breadBasket: '1509440159596-0249088772ff',
	breadShelf: '1568254183919-78a4f43a2877',
	cookies: '1767339300211-00be83435c63',
	tacos: '1599974579688-8dbdd335c77f',
};

const V = ['vegetarian'];
const VG = ['vegan'];

/**
 * start/end: local pickup hours (17.5 = 5:30pm). qty: bags per day.
 * price/value: in the city's currency (whole rupees for Lahore).
 */
export const BUSINESSES = [
	/* ---------------- London ---------------- */
	{ city: 'london', slug: 'hearth-and-crumb', name: 'Hearth & Crumb', category: 'bakery', neighbourhood: 'Shoreditch', address: '14 Larkspur Row, Shoreditch E2', about: 'Sourdough and laminated pastries, baked in small batches every morning.', bags: [
		{ key: 'pastry', title: 'Pastry Surprise Bag', photo: 'croissants', art: 'croissant', price: 3.5, value: 12, qty: 6, start: 18, end: 18.75, dietary: V, contents: 'Usually 4–6 of today’s croissants, pains au chocolat, cardamom buns or danishes.', allergens: 'Wheat (gluten), milk, eggs. May contain nuts and sesame.' },
		{ key: 'bread', title: 'Sourdough Bread Bag', photo: 'breadBasket', art: 'bread', price: 3, value: 10, qty: 5, start: 18, end: 18.75, dietary: VG, contents: 'One or two sourdough loaves, or a loaf and a bag of rolls.', allergens: 'Wheat (gluten). May contain sesame and seeds.' },
	] },
	{ city: 'london', slug: 'pembury-bakehouse', name: 'Pembury Bakehouse', category: 'bakery', neighbourhood: 'Notting Hill', address: '3 Wexley Mews, Notting Hill W11', about: 'A neighbourhood bakehouse known for sausage rolls and fruit scones.', bags: [
		{ key: 'savoury', title: 'Sausage Roll & Bake Bag', photo: 'sausageRolls', art: 'bread', price: 3.5, value: 11, qty: 5, start: 17.5, end: 18.5, dietary: [], contents: 'Sausage rolls, a pasty or a savoury bake, plus a sweet treat when there is one.', allergens: 'Wheat (gluten), milk, eggs, mustard.' },
		{ key: 'scones', title: 'Scones & Cake Bag', photo: 'scones', art: 'cupcake', price: 3.9, value: 13, qty: 4, start: 17.5, end: 18.5, dietary: V, contents: 'Fruit or plain scones with jam, and a slice or two of cake.', allergens: 'Wheat (gluten), milk, eggs.' },
	] },
	{ city: 'london', slug: 'copper-kettle', name: 'Copper Kettle Café', category: 'cafe', neighbourhood: 'Camden', address: '27 Haverlock Street, Camden NW1', about: 'Coffee, deli sandwiches and salads near the market.', bags: [
		{ key: 'lunch', title: 'Sandwich & Salad Bag', photo: 'sandwiches', art: 'sandwich', price: 3.5, value: 11, qty: 6, start: 16.5, end: 17.5, dietary: [], contents: 'Two of today’s sandwiches or wraps, or a sandwich and a salad.', allergens: 'Varies: wheat (gluten), milk, eggs, mustard. Ask at pickup.' },
	] },
	{ city: 'london', slug: 'brixton-spice-house', name: 'Brixton Spice House', category: 'restaurant', neighbourhood: 'Brixton', address: '61 Coldharbour Yard, Brixton SW9', about: 'Family-run curry house cooking Punjabi and Bangladeshi dishes.', bags: [
		{ key: 'curry', title: 'Curry Night Bag', photo: 'tikka', art: 'curry', price: 4.5, value: 15, qty: 6, start: 21.5, end: 22.25, dietary: ['halal'], contents: 'Two portions of tonight’s curries (chicken tikka masala, lamb rogan josh or saag) with rice or naan.', allergens: 'Milk, wheat (gluten). May contain nuts and mustard.' },
		{ key: 'veg', title: 'Vegetable Curry Bag', photo: 'curry', art: 'curry', price: 4, value: 13, qty: 3, start: 21.5, end: 22.25, dietary: ['vegetarian', 'halal', 'gluten-free'], contents: 'Daal, a vegetable curry and rice.', allergens: 'Milk. May contain mustard.' },
	] },
	{ city: 'london', slug: 'umi-sushi', name: 'Umi Sushi Kitchen', category: 'restaurant', neighbourhood: 'Soho', address: '9 Carrow Court, Soho W1', about: 'Rolls, nigiri and poke made to order.', bags: [
		{ key: 'sushi', title: 'Sushi Rescue Box', photo: 'sushi', art: 'sushi', price: 4.99, value: 16, qty: 4, start: 20.5, end: 21.25, dietary: [], contents: '12–16 pieces of today’s rolls and nigiri.', allergens: 'Fish, crustaceans, soy, sesame, wheat (gluten).' },
		{ key: 'veg', title: 'Veggie Sushi Box', photo: 'sushiBox', art: 'sushi', price: 4.5, value: 13, qty: 3, start: 20.5, end: 21.25, dietary: VG, contents: 'Avocado, cucumber and sweet potato rolls.', allergens: 'Soy, sesame, wheat (gluten).' },
	] },
	{ city: 'london', slug: 'harbour-fish-bar', name: 'Harbour Fish Bar', category: 'restaurant', neighbourhood: 'Camden', address: '112 Pellam Road, Camden NW1', about: 'Proper fish and chips, fried to order.', bags: [
		{ key: 'chippy', title: 'Fish & Chips Bag', photo: 'fishChips', art: 'sandwich', price: 4, value: 12, qty: 5, start: 21, end: 21.75, dietary: [], contents: 'Cod or haddock with chips, or two fishcakes and chips, with mushy peas when there are some.', allergens: 'Fish, wheat (gluten), milk.' },
	] },
	{ city: 'london', slug: 'rise-doughnuts', name: 'Rise Doughnuts', category: 'dessert', neighbourhood: 'Brixton', address: 'Arch 44, Atlantic Mews, Brixton SW9', about: 'Brioche doughnuts filled every morning.', bags: [
		{ key: 'donuts', title: 'Doughnut Bag', photo: 'donuts', art: 'donut', price: 3.5, value: 12, qty: 6, start: 19, end: 19.75, dietary: V, contents: '4–6 of today’s filled and glazed doughnuts.', allergens: 'Wheat (gluten), milk, eggs, soy.' },
	] },
	{ city: 'london', slug: 'greengage-grocer', name: 'Greengage Grocer', category: 'grocery', neighbourhood: 'Notting Hill', address: '40 Talbrook Road, Notting Hill W11', about: 'Seasonal British fruit and veg and a small deli.', bags: [
		{ key: 'produce', title: 'Fruit & Veg Box', photo: 'produce', art: 'basket', price: 3.99, value: 14, qty: 8, start: 18.5, end: 19.5, dietary: ['vegan', 'gluten-free'], contents: 'About 3 kg of fruit and veg that is a little bruised or near its date.', allergens: 'None expected.' },
	] },
	{ city: 'london', slug: 'seven-dials-pasta', name: 'Dials Pasta Bar', category: 'restaurant', neighbourhood: 'Soho', address: '5 Monmore Place, Soho WC2', about: 'Fresh pasta rolled in the window every day.', bags: [
		{ key: 'pasta', title: 'Fresh Pasta Bag', photo: 'pasta', art: 'bowl', price: 4.5, value: 14, qty: 4, start: 21.5, end: 22.25, dietary: V, contents: 'Two portions of tonight’s pasta (pesto, tomato and basil or cacio e pepe).', allergens: 'Wheat (gluten), eggs, milk. Pesto contains nuts.' },
	] },

	/* ---------------- New York ---------------- */
	{ city: 'new-york', slug: 'kettle-and-rye', name: 'Kettle & Rye Bagels', category: 'bakery', neighbourhood: 'East Village', address: '218 Orchardine St, East Village', about: 'Kettle-boiled bagels and schmears since 2009.', bags: [
		{ key: 'bagels', title: 'Yesterday’s Bagels', photo: 'bagels', art: 'bagel', price: 4.99, value: 15, qty: 8, start: 8, end: 9.5, dietary: V, contents: 'Half a dozen of yesterday’s bagels: plain, sesame, everything or poppy.', allergens: 'Wheat (gluten), sesame. May contain milk.' },
		{ key: 'lunch', title: 'Bagel Sandwich Bag', photo: 'bagelSandwich', art: 'sandwich', price: 6.99, value: 20, qty: 4, start: 14.5, end: 15.5, dietary: [], contents: 'Two filled bagels from the lunch counter: lox, turkey club or veggie.', allergens: 'Wheat (gluten), sesame, milk, fish, eggs.' },
	] },
	{ city: 'new-york', slug: 'graham-ave-bakery', name: 'Graham Avenue Bakery', category: 'bakery', neighbourhood: 'Williamsburg', address: '81 Halsey Lane, Williamsburg', about: 'Croissants, babka and country loaves.', bags: [
		{ key: 'pastry', title: 'Pastry Surprise Bag', photo: 'pastryTray', art: 'croissant', price: 5.99, value: 18, qty: 6, start: 18, end: 19, dietary: V, contents: 'Croissants, babka slices, muffins or cookies from today.', allergens: 'Wheat (gluten), milk, eggs. May contain nuts.' },
		{ key: 'bread', title: 'Country Bread Bag', photo: 'artisan', art: 'bread', price: 4.99, value: 15, qty: 4, start: 18, end: 19, dietary: VG, contents: 'Two loaves: country sourdough, rye or seeded.', allergens: 'Wheat (gluten). May contain sesame.' },
	] },
	{ city: 'new-york', slug: 'slice-theory', name: 'Slice Theory', category: 'restaurant', neighbourhood: 'Astoria', address: '30-14 Ditmore Ave, Astoria', about: 'New York slices, square pies and garlic knots.', bags: [
		{ key: 'slices', title: 'Pizza Slice Bag', photo: 'pizza', art: 'pizza', price: 5.99, value: 18, qty: 6, start: 22, end: 23, dietary: [], contents: '4–6 slices from tonight’s pies: pepperoni, cheese, white or grandma.', allergens: 'Wheat (gluten), milk.' },
		{ key: 'veg', title: 'Veggie Pizza Bag', photo: 'pizzaMargherita', art: 'pizza', price: 5.49, value: 16, qty: 3, start: 22, end: 23, dietary: V, contents: 'Four slices of margherita and veggie pies.', allergens: 'Wheat (gluten), milk.' },
	] },
	{ city: 'new-york', slug: 'lenox-comfort', name: 'Lenox Comfort Kitchen', category: 'restaurant', neighbourhood: 'Harlem', address: '142 W 129th Pl, Harlem', about: 'Burgers, wings and Southern-style sides.', bags: [
		{ key: 'burger', title: 'Burger & Sides Bag', photo: 'burger', art: 'sandwich', price: 7.99, value: 24, qty: 4, start: 21, end: 22, dietary: [], contents: 'Two burgers or a burger and wings, with fries or mac and cheese.', allergens: 'Wheat (gluten), milk, eggs, sesame.' },
	] },
	{ city: 'new-york', slug: 'tsuki-ramen', name: 'Tsuki Ramen', category: 'restaurant', neighbourhood: 'East Village', address: '67 St. Marten Pl, East Village', about: 'Tonkotsu and shoyu ramen with house noodles.', bags: [
		{ key: 'ramen', title: 'Ramen Kit Bag', photo: 'ramen', art: 'bowl', price: 6.99, value: 21, qty: 5, start: 21.5, end: 22.5, dietary: [], contents: 'Broth, fresh noodles and toppings for two bowls to heat at home.', allergens: 'Wheat (gluten), soy, eggs, sesame. Broth contains pork.' },
	] },
	{ city: 'new-york', slug: 'golden-lotus', name: 'Golden Lotus Dumplings', category: 'restaurant', neighbourhood: 'Midtown', address: '410 W 39th Ct, Midtown', about: 'Hand-folded dumplings and noodle soups.', bags: [
		{ key: 'dumplings', title: 'Dumpling Bag', photo: 'dumplings', art: 'dumpling', price: 5.99, value: 18, qty: 5, start: 20, end: 21, dietary: [], contents: 'About 20 dumplings (pork and chive, chicken or veg) with dipping sauce.', allergens: 'Wheat (gluten), soy, sesame.' },
	] },
	{ city: 'new-york', slug: 'midtown-halal-grill', name: 'Midtown Halal Grill', category: 'restaurant', neighbourhood: 'Midtown', address: '55 W 47th Way, Midtown', about: 'Chicken over rice, gyro and falafel platters.', bags: [
		{ key: 'platter', title: 'Halal Platter Bag', photo: 'mezze', art: 'falafel', price: 6.99, value: 20, qty: 6, start: 22, end: 23, dietary: ['halal'], contents: 'Two platters of chicken or lamb over rice, or falafel, with white sauce and salad.', allergens: 'Wheat (gluten), eggs, sesame, milk.' },
	] },
	{ city: 'new-york', slug: 'market-basket', name: 'Market Basket Grocery', category: 'grocery', neighbourhood: 'Williamsburg', address: '19 Kent Row, Williamsburg', about: 'A corner grocery with local produce.', bags: [
		{ key: 'produce', title: 'Produce Rescue Bag', photo: 'vegStall', art: 'basket', price: 5.99, value: 22, qty: 8, start: 19, end: 20, dietary: ['vegan', 'gluten-free'], contents: 'About 7 lb of fruit and vegetables that are a little bruised or near their date.', allergens: 'None expected.' },
	] },
	{ city: 'new-york', slug: 'astoria-sweets', name: 'Astoria Sweets', category: 'dessert', neighbourhood: 'Astoria', address: '25-08 Broadmore St, Astoria', about: 'Cheesecake, baklava and layer cakes.', bags: [
		{ key: 'cake', title: 'Cheesecake & Cake Bag', photo: 'cheesecake', art: 'cupcake', price: 5.99, value: 19, qty: 4, start: 20, end: 21, dietary: V, contents: 'Two or three slices of cheesecake and layer cake.', allergens: 'Wheat (gluten), milk, eggs. May contain nuts.' },
	] },

	/* ---------------- Toronto ---------------- */
	{ city: 'toronto', slug: 'maple-and-mill', name: 'Maple & Mill Bakery', category: 'bakery', neighbourhood: 'Leslieville', address: '1088 Eastmore Ave, Leslieville', about: 'Butter tarts, cinnamon buns and croissants.', bags: [
		{ key: 'pastry', title: 'Pastry Surprise Bag', photo: 'croissant', art: 'croissant', price: 5.99, value: 18, qty: 6, start: 17.5, end: 18.5, dietary: V, contents: 'Croissants, butter tarts and danishes from today.', allergens: 'Wheat (gluten), milk, eggs. May contain pecans.' },
		{ key: 'buns', title: 'Cinnamon Bun Bag', photo: 'cinnamon', art: 'cupcake', price: 4.99, value: 16, qty: 4, start: 17.5, end: 18.5, dietary: V, contents: 'Four of today’s cinnamon or cardamom buns.', allergens: 'Wheat (gluten), milk, eggs.' },
	] },
	{ city: 'toronto', slug: 'kensington-bread', name: 'Kensington Bread Co.', category: 'bakery', neighbourhood: 'Kensington Market', address: '41 Augustin Lane, Kensington Market', about: 'Wood-fired loaves and baguettes.', bags: [
		{ key: 'bread', title: 'Bread Bag', photo: 'baguettes', art: 'bread', price: 4.99, value: 15, qty: 5, start: 18, end: 19, dietary: VG, contents: 'A baguette and a loaf, or two loaves.', allergens: 'Wheat (gluten). May contain sesame.' },
	] },
	{ city: 'toronto', slug: 'queen-west-coffee', name: 'Queen West Coffee Lab', category: 'cafe', neighbourhood: 'Queen West', address: '780 Queensway Walk, Queen West', about: 'Specialty coffee and a pastry counter.', bags: [
		{ key: 'cafe', title: 'Café Surprise Bag', photo: 'coffeeCroissant', art: 'coffee', price: 4.99, value: 15, qty: 5, start: 16, end: 17, dietary: V, contents: 'Croissants, muffins, cookies or a sandwich from today’s counter.', allergens: 'Varies: wheat (gluten), milk, eggs, nuts. Ask at pickup.' },
	] },
	{ city: 'toronto', slug: 'poutine-social', name: 'Poutine Social', category: 'restaurant', neighbourhood: 'Queen West', address: '612 Ossway St, Queen West', about: 'Poutine, smash burgers and milkshakes.', bags: [
		{ key: 'poutine', title: 'Poutine & Burger Bag', photo: 'poutine', art: 'sandwich', price: 6.99, value: 21, qty: 5, start: 21, end: 22, dietary: [], contents: 'A poutine and a burger, or two poutines.', allergens: 'Wheat (gluten), milk, eggs.' },
	] },
	{ city: 'toronto', slug: 'annex-shawarma', name: 'Annex Shawarma House', category: 'restaurant', neighbourhood: 'The Annex', address: '355 Brunsfield Ave, The Annex', about: 'Shawarma, falafel and garlic potatoes.', bags: [
		{ key: 'shawarma', title: 'Shawarma Bag', photo: 'shawarma', art: 'sandwich', price: 6.99, value: 20, qty: 6, start: 21.5, end: 22.5, dietary: ['halal'], contents: 'Two chicken or beef shawarma wraps with garlic sauce.', allergens: 'Wheat (gluten), eggs, sesame.' },
		{ key: 'falafel', title: 'Falafel Plate Bag', photo: 'falafel', art: 'falafel', price: 5.99, value: 17, qty: 4, start: 21.5, end: 22.5, dietary: ['vegan', 'halal'], contents: 'Falafel, hummus, salad and pita for two.', allergens: 'Wheat (gluten), sesame.' },
	] },
	{ city: 'toronto', slug: 'yorkville-sushi', name: 'Yorkville Sushi Bar', category: 'restaurant', neighbourhood: 'Yorkville', address: '88 Cumbermore St, Yorkville', about: 'Maki, nigiri and bento.', bags: [
		{ key: 'sushi', title: 'Sushi Rescue Box', photo: 'sushiBox', art: 'sushi', price: 7.99, value: 24, qty: 4, start: 20.5, end: 21.5, dietary: [], contents: '12–16 pieces of today’s rolls and nigiri.', allergens: 'Fish, shellfish, soy, sesame, wheat (gluten).' },
	] },
	{ city: 'toronto', slug: 'leslieville-taqueria', name: 'Leslieville Taqueria', category: 'restaurant', neighbourhood: 'Leslieville', address: '1204 Eastmore Ave, Leslieville', about: 'Tacos and burritos with house salsas.', bags: [
		{ key: 'tacos', title: 'Taco & Burrito Bag', photo: 'tacos', art: 'sandwich', price: 6.99, value: 20, qty: 5, start: 21, end: 22, dietary: [], contents: 'Four tacos or a burrito and two tacos, with salsa.', allergens: 'Milk. Flour tortillas contain wheat (gluten).' },
	] },
	{ city: 'toronto', slug: 'kensington-produce', name: 'Kensington Produce', category: 'grocery', neighbourhood: 'Kensington Market', address: '12 Baldmore St, Kensington Market', about: 'Fruit and veg stall with daily deliveries.', bags: [
		{ key: 'produce', title: 'Fruit & Veg Box', photo: 'fruitBox', art: 'basket', price: 5.99, value: 20, qty: 8, start: 18, end: 19, dietary: ['vegan', 'gluten-free'], contents: 'About 3 kg of fruit and vegetables that are a little bruised or near their date.', allergens: 'None expected.' },
	] },
	{ city: 'toronto', slug: 'sweet-lane', name: 'Sweet Lane Cupcakes', category: 'dessert', neighbourhood: 'The Annex', address: '402 Brunsfield Ave, The Annex', about: 'Cupcakes, cookies and celebration cakes.', bags: [
		{ key: 'sweets', title: 'Cupcake & Cookie Bag', photo: 'cupcakes', art: 'cupcake', price: 5.49, value: 18, qty: 4, start: 19, end: 20, dietary: V, contents: 'Four cupcakes, or two cupcakes and a box of cookies.', allergens: 'Wheat (gluten), milk, eggs. May contain nuts.' },
	] },

	/* ---------------- Lahore ---------------- */
	{ city: 'lahore', slug: 'gulberg-bake-house', name: 'Gulberg Bake House', category: 'bakery', neighbourhood: 'Gulberg', address: 'Shop 7, Rehmat Arcade, Gulberg III', about: 'Croissants, buns and breads baked fresh every morning.', bags: [
		{ key: 'pastry', title: 'Pastry Surprise Bag', photo: 'croissant', art: 'croissant', price: 450, value: 1400, qty: 6, start: 19, end: 20, dietary: ['vegetarian', 'halal'], contents: 'Croissants, puffs, danish and doughnuts from today.', allergens: 'Wheat (gluten), milk, eggs.' },
		{ key: 'bread', title: 'Bread & Bun Bag', photo: 'breadShelf', art: 'bread', price: 300, value: 900, qty: 6, start: 19, end: 20, dietary: ['vegetarian', 'halal'], contents: 'A loaf of bread, buns and rusks.', allergens: 'Wheat (gluten), milk, eggs.' },
	] },
	{ city: 'lahore', slug: 'model-town-sweets', name: 'Model Town Sweets & Bakers', category: 'dessert', neighbourhood: 'Model Town', address: 'Plot 22, Faisal Block, Model Town', about: 'Mithai, jalebi and fresh samosas since 1987.', bags: [
		{ key: 'mithai', title: 'Mithai & Jalebi Box', photo: 'jalebi', art: 'donut', price: 400, value: 1200, qty: 6, start: 20, end: 21, dietary: ['vegetarian', 'halal'], contents: 'Half a kilo of today’s jalebi, gulab jamun, barfi or other mithai.', allergens: 'Milk, wheat (gluten). May contain nuts.' },
		{ key: 'samosa', title: 'Samosa & Pakora Bag', photo: 'samosa', art: 'falafel', price: 250, value: 700, qty: 5, start: 17.5, end: 18.5, dietary: ['vegetarian', 'halal'], contents: 'Six samosas or a mix of samosas and pakoras, with chutney.', allergens: 'Wheat (gluten). Fried in shared oil.' },
	] },
	{ city: 'lahore', slug: 'anarkali-biryani', name: 'Anarkali Biryani House', category: 'restaurant', neighbourhood: 'Anarkali', address: 'Gali Nanbai, near Old Anarkali', about: 'Spicy Lahori biryani cooked in degs every day.', bags: [
		{ key: 'biryani', title: 'Biryani Bag', photo: 'biryaniServe', art: 'curry', price: 550, value: 1600, qty: 6, start: 22, end: 23, dietary: ['halal'], contents: 'Two plates of chicken biryani with raita and salad.', allergens: 'Milk (raita).' },
	] },
	{ city: 'lahore', slug: 'johar-town-karahi', name: 'Johar Town Karahi Corner', category: 'restaurant', neighbourhood: 'Johar Town', address: '14-B, Block G1, Johar Town', about: 'Chicken and mutton karahi, cooked to order.', bags: [
		{ key: 'karahi', title: 'Karahi Night Bag', photo: 'karahi', art: 'curry', price: 800, value: 2400, qty: 4, start: 23, end: 23.75, dietary: ['halal'], contents: 'Half a kilo of chicken karahi with naan.', allergens: 'Milk, wheat (gluten).' },
	] },
	{ city: 'lahore', slug: 'dha-chai', name: 'DHA Chai & Co.', category: 'cafe', neighbourhood: 'DHA', address: '88-C, Commercial Area, DHA Phase 3', about: 'Doodh patti, karak chai and bakery snacks.', bags: [
		{ key: 'chai', title: 'Chai & Snacks Bag', photo: 'chai', art: 'coffee', price: 350, value: 1000, qty: 5, start: 18, end: 19, dietary: ['vegetarian', 'halal'], contents: 'Two chais to go with cake rusk, biscuits or a sandwich.', allergens: 'Milk, wheat (gluten), eggs.' },
	] },
	{ city: 'lahore', slug: 'old-city-nihari', name: 'Old City Nihari', category: 'restaurant', neighbourhood: 'Anarkali', address: 'Mohallah Saddiq, near Lohari Gate', about: 'Slow-cooked nihari and paye, served from dawn.', bags: [
		{ key: 'nihari', title: 'Nihari Breakfast Bag', photo: 'nihari', art: 'curry', price: 600, value: 1800, qty: 5, start: 10, end: 11.5, dietary: ['halal'], contents: 'Two portions of beef nihari with two naans.', allergens: 'Wheat (gluten).' },
	] },
	{ city: 'lahore', slug: 'gulberg-pizza', name: 'Gulberg Pizza Co.', category: 'restaurant', neighbourhood: 'Gulberg', address: '3-A, Mini Market, Gulberg II', about: 'Hand-tossed pizza with desi and classic toppings.', bags: [
		{ key: 'pizza', title: 'Pizza Bag', photo: 'pizza', art: 'pizza', price: 700, value: 2200, qty: 5, start: 22.5, end: 23.5, dietary: ['halal'], contents: 'A medium pizza or six slices: chicken tikka, fajita or cheese.', allergens: 'Wheat (gluten), milk.' },
	] },
	{ city: 'lahore', slug: 'dha-cake-studio', name: 'DHA Cake Studio', category: 'dessert', neighbourhood: 'DHA', address: '21-Y, Phase 5, DHA', about: 'Layer cakes, cupcakes and brownies.', bags: [
		{ key: 'cake', title: 'Cake Slice Bag', photo: 'cakeSlices', art: 'cupcake', price: 650, value: 2000, qty: 4, start: 20.5, end: 21.5, dietary: ['vegetarian', 'halal'], contents: 'Three or four slices of today’s cakes, or brownies and cupcakes.', allergens: 'Wheat (gluten), milk, eggs. May contain nuts.' },
	] },
	{ city: 'lahore', slug: 'johar-fresh-mart', name: 'Johar Town Fresh Mart', category: 'grocery', neighbourhood: 'Johar Town', address: '5-C, Khayaban-e-Firdousi, Johar Town', about: 'Daily fruit, sabzi and dairy.', bags: [
		{ key: 'produce', title: 'Fruit & Sabzi Bag', photo: 'produce', art: 'basket', price: 450, value: 1500, qty: 8, start: 19, end: 20, dietary: ['vegan', 'halal', 'gluten-free'], contents: 'About 3 kg of fruit and sabzi that is a little bruised or near its date.', allergens: 'None expected.' },
	] },
];

/** Words that point to a food, used by the keyword search and Pip's keyword mode. */
export const FOOD_WORDS = [
	'croissant', 'pastry', 'pastries', 'bread', 'sourdough', 'baguette', 'bagel', 'sandwich', 'wrap', 'cake', 'cheesecake',
	'cupcake', 'cookie', 'scone', 'sausage', 'donut', 'doughnut', 'bun', 'coffee', 'muffin', 'salad', 'soup', 'curry',
	'biryani', 'karahi', 'nihari', 'naan', 'daal', 'samosa', 'pakora', 'mithai', 'jalebi', 'chai', 'sushi', 'ramen',
	'noodle', 'dumpling', 'pizza', 'pasta', 'burger', 'poutine', 'taco', 'burrito', 'fish', 'chips', 'fruit', 'vegetable',
	'veg', 'sabzi', 'produce', 'falafel', 'hummus', 'shawarma', 'chicken', 'platter',
];
