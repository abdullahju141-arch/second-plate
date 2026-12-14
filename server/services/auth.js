import crypto from 'node:crypto';
import { hashPassword, signToken, verifyPassword, verifyToken } from '../lib/auth.js';
import { HttpError, cleanText, isEmail, ok } from '../lib/http.js';

export function publicUser(user) {
	return { id: user.id, name: user.name, email: user.guest ? null : user.email, guest: Boolean(user.guest) };
}

/** Resolve the logged-in user from an "Authorization: Bearer ..." header. */
export async function userFromHeader({ store, config }, header) {
	const match = /^Bearer\s+(.+)$/i.exec(header || '');
	if (!match) return null;
	const claims = verifyToken(match[1], config.jwtSecret);
	if (!claims?.sub) return null;
	return store.users.findById(claims.sub);
}

export function requireUser(user) {
	if (!user) throw new HttpError(401, 'Please log in or continue as a guest first.');
	return user;
}

const session = (user, config, ttl) => ({ user: publicUser(user), token: signToken({ sub: user.id }, config.jwtSecret, ttl) });

export async function register({ store, config }, { body }) {
	const name = cleanText(body.name, 60);
	const email = cleanText(body.email, 120).toLowerCase();
	const password = String(body.password || '');
	if (!name) throw new HttpError(400, 'Please enter your name.');
	if (!isEmail(email)) throw new HttpError(400, 'Please enter a valid email address.');
	if (password.length < 8) throw new HttpError(400, 'Use a password of at least 8 characters.');
	if (await store.users.findOne({ email })) throw new HttpError(409, 'An account with this email already exists. Try logging in.');
	const user = await store.users.create({ name, email, passwordHash: hashPassword(password), guest: false });
	return ok(session(user, config), 201);
}

export async function login({ store, config }, { body }) {
	const email = cleanText(body.email, 120).toLowerCase();
	const user = email ? await store.users.findOne({ email, guest: false }) : null;
	if (!user || !verifyPassword(String(body.password || ''), user.passwordHash)) {
		throw new HttpError(401, 'That email and password do not match.');
	}
	return ok(session(user, config));
}

/** A throwaway account so visitors can try reserving without signing up. Lasts a week. */
export async function guest({ store, config }) {
	const id = crypto.randomBytes(6).toString('hex');
	const user = await store.users.create({
		name: 'Guest',
		email: `guest-${id}@guest.secondplate.invalid`,
		passwordHash: hashPassword(crypto.randomBytes(24).toString('hex')),
		guest: true,
		expiresAt: new Date(Date.now() + 7 * 86400_000),
	});
	return ok(session(user, config, 7 * 86400), 201);
}

export async function me(ctx, { user }) {
	return ok({ user: publicUser(requireUser(user)) });
}
