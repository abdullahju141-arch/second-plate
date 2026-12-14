/**
 * Every API route in one table. The Express app (app.js) turns these into
 * Express routes; the tests use the same table without Express.
 */

import * as auth from './services/auth.js';
import * as chat from './services/chat.js';
import * as offers from './services/offers.js';
import * as reservations from './services/reservations.js';

export const routes = [
	['GET', '/api/cities', offers.cities],
	['GET', '/api/meta', offers.meta],
	['GET', '/api/offers', offers.search],
	['GET', '/api/offers/:id', offers.getOne],

	['POST', '/api/auth/register', auth.register],
	['POST', '/api/auth/login', auth.login],
	['POST', '/api/auth/guest', auth.guest],
	['GET', '/api/auth/me', auth.me],

	['GET', '/api/reservations', reservations.list],
	['POST', '/api/reservations', reservations.create],
	['POST', '/api/reservations/:id/cancel', reservations.cancel],

	['GET', '/api/chat/status', chat.status],
	['POST', '/api/chat', chat.chat],
];
