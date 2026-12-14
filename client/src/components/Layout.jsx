import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../auth.jsx';
import { api, navigate, setCity, timeOf, useLocation, useMeta, useNow } from '../lib.js';
import Icon from './Icon.jsx';

const TABS = [
	{ href: '/', label: 'Discover', icon: 'discover', match: (p) => p === '/' || p === '/discover' || p.startsWith('/bag/') },
	{ href: '/pip', label: 'Ask Pip', icon: 'pip', match: (p) => p === '/pip' },
	{ href: '/orders', label: 'Orders', icon: 'orders', match: (p) => p === '/orders' },
	{ href: '/account', label: 'Account', icon: 'account', match: (p) => p === '/account' },
];

export function Logo() {
	return (
		<a href="/" className="logo" aria-label="Second Plate home">
			<span className="logo__mark" aria-hidden="true">
				<svg viewBox="0 0 32 32">
					<circle cx="16" cy="16" r="15" fill="var(--green)" />
					<circle cx="16" cy="16" r="9.5" fill="none" stroke="#fff" strokeWidth="2.2" />
					<path d="M16 9.5c3.2 1.8 4.4 5 3.1 8.4-1.1-2.7-3-4-6.2-4.4 1-1.6 2-2.9 3.1-4z" fill="var(--tomato)" />
				</svg>
			</span>
			<span>Second Plate</span>
		</a>
	);
}

export function TopBar() {
	const { path } = useLocation();
	const meta = useMeta();
	const { user } = useAuth();
	return (
		<header className="topbar">
			<div className="container topbar__inner">
				<Logo />
				<CityPicker meta={meta} />
				<nav className="topnav" aria-label="Main">
					{TABS.map((t) => (
						<a key={t.href} href={t.href} className={t.match(path) ? 'active' : ''} aria-current={t.match(path) ? 'page' : undefined}>
							{t.href === '/account' && user ? (user.guest ? 'Guest' : user.name.split(' ')[0]) : t.label}
						</a>
					))}
				</nav>
			</div>
		</header>
	);
}

/** City button with a menu of the four cities, their local time and live bag counts. */
function CityPicker({ meta }) {
	const [open, setOpen] = useState(false);
	const [cities, setCities] = useState(null);
	const ref = useRef(null);
	const now = useNow(60_000);
	const { path } = useLocation();

	useEffect(() => {
		if (!open) return undefined;
		api('/api/cities').then((d) => setCities(d.cities)).catch(() => setCities([]));
		const close = (e) => {
			if (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) setOpen(false);
		};
		document.addEventListener('mousedown', close);
		document.addEventListener('keydown', close);
		return () => {
			document.removeEventListener('mousedown', close);
			document.removeEventListener('keydown', close);
		};
	}, [open]);

	const choose = (slug) => {
		setOpen(false);
		setCity(slug);
		// A bag page belongs to one city; go back to Discover in the new one.
		if (path.startsWith('/bag/')) navigate('/');
	};

	return (
		<div className="city" ref={ref}>
			<button type="button" className="city-chip" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)} title="Change city">
				<span aria-hidden="true">{meta?.flag}</span> {meta?.cityName || 'City'}
				<Icon name="chevron" size={14} />
			</button>
			{open && (
				<ul className="city__menu" role="listbox" aria-label="Choose your city">
					{(cities || []).map((c) => (
						<li key={c.slug}>
							<button type="button" role="option" aria-selected={c.slug === meta?.city} className={c.slug === meta?.city ? 'active' : ''} onClick={() => choose(c.slug)}>
								<span className="city__flag" aria-hidden="true">{c.flag}</span>
								<span className="city__name">
									<strong>{c.name}</strong>
									<small>
										{c.country} · {timeOf(now, c.timezone)}
									</small>
								</span>
								<span className="city__count">{c.available} bags</span>
							</button>
						</li>
					))}
					{!cities && <li className="city__loading">Loading cities…</li>}
				</ul>
			)}
		</div>
	);
}

export function TabBar() {
	const { path } = useLocation();
	return (
		<nav className="tabbar" aria-label="Main">
			{TABS.map((t) => (
				<a key={t.href} href={t.href} className={t.match(path) ? 'active' : ''} aria-current={t.match(path) ? 'page' : undefined}>
					<Icon name={t.icon} size={22} />
					<span>{t.label}</span>
				</a>
			))}
		</nav>
	);
}

export function Footer() {
	return (
		<footer className="footer">
			<div className="container footer__inner">
				<p>
					<strong>Second Plate</strong> is a portfolio demo by Muhammad Abdullah. The cities are real; every shop, address and listing is fictional, and no payments are taken.
				</p>
				<p className="footer__tech">
					Built with MongoDB, Express, React and Node.js, plus Google Gemini for Pip. Food photos from{' '}
					<a href="https://unsplash.com/?utm_source=second_plate&utm_medium=referral" target="_blank" rel="noreferrer">
						Unsplash
					</a>{' '}
					(example photos; real bags vary).
				</p>
			</div>
		</footer>
	);
}

export function Spinner({ label = 'Loading' }) {
	return (
		<div className="spinner" role="status">
			<span className="spinner__dot" />
			<span className="sr-only">{label}…</span>
		</div>
	);
}

export function ErrorNote({ error, children }) {
	return (
		<div className="note note--error" role="alert">
			<Icon name="info" size={18} />
			<span>{children || error?.message || 'Something went wrong.'}</span>
		</div>
	);
}
