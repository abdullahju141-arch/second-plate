import { useAuth } from '../auth.jsx';
import { useLocation, useMeta } from '../lib.js';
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
				<span className="city-chip" title="All times are Riverton time">
					<Icon name="pin" size={15} /> {meta?.city || 'Riverton'}
				</span>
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
					<strong>Second Plate</strong> is a portfolio demo by Muhammad Abdullah. Riverton and every business here are fictional, and no payments are taken.
				</p>
				<p className="footer__tech">Built with MongoDB, Express, React and Node.js, plus Google Gemini for Pip.</p>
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
