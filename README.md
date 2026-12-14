# Second Plate · Food-rescue app with an AI assistant

A working demo of a **food-waste marketplace**, like Too Good To Go. Bakeries, cafés, restaurants and grocers list the food they didn’t sell as discounted **surprise bags**. Customers reserve a bag, get a pickup code and collect it at closing time. **Pip**, the AI assistant (Google Gemini), finds bags from plain requests like “vegan food under $5 tonight”.

> Runs in four real cities: London (£), New York ($), Toronto (C$) and Lahore (Rs), each in its own time zone and currency. Every shop, address and listing is fictional, and no payments are taken: bags are paid at pickup. Food photos are free-licence example photos from Unsplash.

## What it does

- **Live listings.** Every bag gets a fresh listing for today and tomorrow, with a pickup window in the city’s time zone, stock and a discount. Sold-out bags and ended pickup windows disappear on their own.
- **Four cities.** The app picks a city from the browser's time zone, and the city menu shows each city's local time and live bag count. Links can carry `?city=lahore`.
- **Discover.** Filter by time (now, tonight, tomorrow), category, diet (vegan, vegetarian, halal, gluten-free), neighbourhood and price, and sort by pickup time, price or discount. Filters live in the URL, so searches can be shared.
- **Reserve and pick up.** Reserve 1 or 2 bags and get a code like `SP-C5JCV`. Cancel any time before pickup starts and the bag goes back on sale.
- **No double-selling.** Stock is taken with one atomic database update that only succeeds if enough bags are left, so two people can never get the last bag. A double-tapped cancel returns the stock only once.
- **Pip, the AI assistant.** Gemini turns a message into search filters; the server validates them and runs the search, so Pip can only show bags that really exist. If nothing matches, Pip widens the time, area or budget and says what it changed, but it **never** loosens a dietary requirement. Without an API key, Pip uses a built-in keyword parser.
- **Guest checkout.** Visitors can reserve without signing up (a guest account that is deleted after a week), or create a full account.
- **Mobile-first.** Bottom tab bar on phones, top navigation on desktop, hand-drawn food illustrations (no stock photos).

## Tech

| Part | Used |
| --- | --- |
| Front end | React 19, bundled with esbuild, hand-written CSS |
| Back end | Node.js 20+, Express 4 |
| Database | MongoDB (Mongoose 8), with an in-memory store when no database is set |
| AI | Google Gemini API (free tier works), JSON output validated on the server |
| Tests | Node’s built-in test runner: 10 tests for search, stock, limits, cancelling, accounts and Pip |

## Run it on your laptop

You need **Node.js 20.12 or newer**.

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm start
```

Open http://localhost:3000. With nothing in `.env` the app runs on in-memory demo data, and Pip uses keyword search. Add `GEMINI_API_KEY` from [Google AI Studio](https://aistudio.google.com/apikey) to turn on the AI.

- `npm test` runs the tests.
- `npm run build:client` rebuilds the React app after changing `client/src` (the built files are committed, so hosts only need `npm install` and `npm start`).

## Settings

| Variable | Meaning |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string. Empty = in-memory data. |
| `MONGODB_DB` | Database name inside the cluster, default `secondplate` |
| `GEMINI_API_KEY` | Google AI Studio key for Pip. Empty = keyword mode. |
| `GEMINI_MODEL` | Default `gemini-3.5-flash-lite` |
| `JWT_SECRET` | Long random text for signing log-ins. Required in production. |

## Deploy for free (Render + MongoDB Atlas)

1. **GitHub:** upload this folder (without `node_modules` and `.env`).
2. **Render:** New → Web Service → pick the repository. Build `npm install`, start `npm start`, health check `/api/health`.
3. **Environment:** `NODE_ENV=production`, `JWT_SECRET`, `MONGODB_URI`, `GEMINI_API_KEY`.

## Project structure

```
server/
  data/        demo businesses and bags, FAQ for Pip
  lib/         search filters, keyword parser, Gemini client, time zones, auth
  services/    offers, reservations, accounts, Pip (chat)
  store/       MongoDB and in-memory stores with the same interface
  test/        automated tests
client/src/    React app: pages, components, illustrations, styles
```

## Customising for a client

- Businesses, bags, prices and pickup windows: `server/data/seed-data.js`
- What Pip knows about the service: `server/data/faq.js`
- Pip’s rules: `server/lib/llm.js`
- Colours and fonts: the variables at the top of `client/src/styles.css`

---

Built by Muhammad Abdullah as a MERN + AI portfolio project.
