import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider } from './auth.jsx';
import { ErrorNote, Footer, Spinner, TabBar, TopBar } from './components/Layout.jsx';
import { MetaContext, onLinkClick, useApi, useCity, useLocation } from './lib.js';
import Account from './pages/Account.jsx';
import Bag from './pages/Bag.jsx';
import Discover from './pages/Discover.jsx';
import Home from './pages/Home.jsx';
import Orders from './pages/Orders.jsx';
import Pip from './pages/Pip.jsx';

function Page() {
	const { path } = useLocation();
	if (path === '/') return <Home />;
	if (path === '/discover') return <Discover />;
	const bag = /^\/bag\/([^/]+)\/?$/.exec(path);
	if (bag) return <Bag key={bag[1]} id={decodeURIComponent(bag[1])} />;
	if (path === '/pip') return <Pip />;
	if (path === '/orders') return <Orders />;
	if (path === '/account') return <Account />;
	return (
		<div className="container page narrow">
			<div className="empty">
				<h1>Page not found</h1>
				<p>This page doesn’t exist. The food might be gone, but there’s more to rescue.</p>
				<a href="/" className="btn btn--primary">Go to Discover</a>
			</div>
		</div>
	);
}

function App() {
	const city = useCity();
	const meta = useApi('/api/meta', `meta:${city}`);
	const { path } = useLocation();
	const ready = meta.data && meta.data.city === city;
	return (
		<AuthProvider>
			<MetaContext.Provider value={meta.data}>
				<div className={`app ${path === '/pip' ? 'app--chat' : ''}`} onClick={onLinkClick}>
					<a className="skip" href="#main">Skip to content</a>
					<TopBar />
					<main id="main">
						{ready ? <Page key={city} /> : meta.error ? <div className="container page"><ErrorNote error={meta.error} /></div> : <div className="container page"><Spinner /></div>}
					</main>
					{path !== '/pip' && <Footer />}
					<TabBar />
				</div>
			</MetaContext.Provider>
		</AuthProvider>
	);
}

createRoot(document.getElementById('root')).render(
	<StrictMode>
		<App />
	</StrictMode>,
);
