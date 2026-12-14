import { createApp } from './app.js';
import { config } from './config.js';
import { createStore, ensureOffers } from './store/index.js';

async function main() {
	const store = await createStore(config);
	const added = await ensureOffers(store, config);

	const app = createApp({ store, config });
	app.listen(config.port, () => {
		console.log(`Second Plate running on port ${config.port}`);
		console.log(`  data: ${store.kind === 'mongo' ? `MongoDB (database "${config.mongoDb}")` : 'in-memory demo data (set MONGODB_URI to keep data)'}`);
		console.log(`  Pip: ${config.geminiApiKey ? `Gemini (${config.geminiModel})` : 'basic keyword mode (set GEMINI_API_KEY for AI)'}`);
		console.log(`  cities: London, New York, Toronto, Lahore; listings added at start-up: ${added}`);
	});

	// New day, new bags: top up listings every 10 minutes even with no visitors.
	setInterval(() => ensureOffers(store, config).catch((e) => console.error('[offers]', e.message)), 10 * 60_000).unref();
}

main().catch((error) => {
	console.error('Failed to start:', error.message);
	process.exit(1);
});
