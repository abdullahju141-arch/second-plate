/**
 * Small shared helpers: API calls, router, formatting in city time.
 */

import { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react';

/* ---------- API ---------- */

const TOKEN_KEY = 'secondplate.token';

export function getToken() {
	try {
		return localStorage.getItem(TOKEN_KEY) || '';
	} catch {
		return '';
	}
}

export function setToken(token) {
	try {
		if (token) localStorage.setItem(TOKEN_KEY, token);
		else localStorage.removeItem(TOKEN_KEY);
	} catch {
		// Private mode: the session simply does not persist.
	}
}

export async function api(path, { method = 'GET', body } = {}) {
	const headers = { Accept: 'application/json' };
	const token = getToken();
	if (token) headers.Authorization = `Bearer ${token}`;
	if (body !== undefined) headers['Content-Type'] = 'application/json';
	let response;
	try {
		response = await fetch(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
	} catch {
		throw new Error('Could not reach the server. Check your connection and try again.');
	}
	const data = await response.json().catch(() => ({}));
	if (!response.ok) {
		const error = new Error(data.error || `Request failed (${response.status}).`);
		error.status = response.status;
		throw error;
	}
	return data;
}

/** Fetch data for a component; re-runs when `key` changes. */
export function useApi(path, key = path) {
	const [state, setState] = useState({ data: null, error: null, loading: true });
	useEffect(() => {
		if (!path) return undefined;
		let alive = true;
		setState((s) => ({ ...s, loading: true, error: null }));
		api(path)
			.then((data) => alive && setState({ data, error: null, loading: false }))
			.catch((error) => alive && setState({ data: null, error, loading: false }));
		return () => {
			alive = false;
		};
	}, [key]);
	return { ...state, reload: () => api(path).then((data) => setState({ data, error: null, loading: false })) };
}

/* ---------- Router (pushState) ---------- */

const listeners = new Set();
function emit() {
	listeners.forEach((fn) => fn());
}
window.addEventListener('popstate', emit);

const snapshot = () => window.location.pathname + window.location.search;

export function navigate(to, { replace = false } = {}) {
	if (to === snapshot()) return;
	if (replace) window.history.replaceState(null, '', to);
	else window.history.pushState(null, '', to);
	emit();
	if (!replace) window.scrollTo(0, 0);
}

export function useLocation() {
	const href = useSyncExternalStore((fn) => {
		listeners.add(fn);
		return () => listeners.delete(fn);
	}, snapshot);
	const url = new URL(href, window.location.origin);
	return { path: url.pathname, query: Object.fromEntries(url.searchParams), search: url.search };
}

/** Intercept clicks on internal links so the app does not reload. */
export function onLinkClick(event) {
	const a = event.target.closest('a[href]');
	if (!a || a.target === '_blank' || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
	const href = a.getAttribute('href');
	if (!href.startsWith('/') || href.startsWith('//') || a.hasAttribute('download')) return;
	event.preventDefault();
	navigate(href);
}

/* ---------- City info (time zone, labels) ---------- */

export const MetaContext = createContext(null);
export const useMeta = () => useContext(MetaContext);

/** Re-render every 30s so countdowns stay current. */
export function useNow(intervalMs = 30_000) {
	const [now, setNow] = useState(() => Date.now());
	useEffect(() => {
		const id = setInterval(() => setNow(Date.now()), intervalMs);
		return () => clearInterval(id);
	}, [intervalMs]);
	return now;
}

/* ---------- Formatting ---------- */

export const money = (n) => `$${Number(n || 0).toFixed(2)}`;
export const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;

const fmtCache = new Map();
function fmt(tz, options) {
	const key = tz + JSON.stringify(options);
	if (!fmtCache.has(key)) fmtCache.set(key, new Intl.DateTimeFormat('en-US', { timeZone: tz, ...options }));
	return fmtCache.get(key);
}

export function timeOf(date, tz) {
	return fmt(tz, { hour: 'numeric', minute: '2-digit' }).format(new Date(date)).replace(':00', '').replace(' ', '').toLowerCase();
}

/** "Today", "Tomorrow" or "Wed 16 Dec", for a "YYYY-MM-DD" key compared with today's. */
export function dayLabel(dateKeyStr, todayKey) {
	if (dateKeyStr === todayKey) return 'Today';
	const [y, m, d] = todayKey.split('-').map(Number);
	const t = new Date(Date.UTC(y, m - 1, d + 1));
	const tomorrow = `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`;
	if (dateKeyStr === tomorrow) return 'Tomorrow';
	const [yy, mm, dd] = dateKeyStr.split('-').map(Number);
	return new Date(Date.UTC(yy, mm - 1, dd)).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' });
}

export function windowText(offer, meta) {
	return `${dayLabel(offer.date, meta.today)} ${timeOf(offer.pickupStart, meta.timezone)}–${timeOf(offer.pickupEnd, meta.timezone)}`;
}

function duration(ms) {
	const mins = Math.max(1, Math.round(ms / 60000));
	if (mins < 60) return `${mins} min`;
	const h = Math.floor(mins / 60);
	const m = mins % 60;
	if (h >= 24) return plural(Math.round(h / 24), 'day');
	return m ? `${h}h ${m}m` : `${h}h`;
}

/** Short live status for a pickup window. */
export function pickupStatus(start, end, now = Date.now()) {
	const s = new Date(start).getTime();
	const e = new Date(end).getTime();
	if (now >= e) return { tone: 'muted', text: 'Pickup ended' };
	if (now >= s) return { tone: 'live', text: `Pickup open · ends in ${duration(e - now)}` };
	if (s - now <= 60 * 60_000) return { tone: 'soon', text: `Pickup in ${duration(s - now)}` };
	return { tone: 'later', text: `Pickup in ${duration(s - now)}` };
}

export function useTitle(title) {
	useEffect(() => {
		document.title = title ? `${title} · Second Plate` : 'Second Plate · Rescue good food in Riverton';
	}, [title]);
}

/** Open Pip from anywhere with a message. */
export function askPip(message) {
	navigate(`/pip${message ? `?q=${encodeURIComponent(message)}` : ''}`);
}
