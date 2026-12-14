import { useState } from 'react';
import Art from '../components/Art.jsx';
import Icon from '../components/Icon.jsx';
import { ErrorNote, Spinner } from '../components/Layout.jsx';
import OfferCard from '../components/OfferCard.jsx';
import { askPip, useApi, useMeta, useNow, useTitle } from '../lib.js';

const SUGGESTIONS = ['Vegan food tonight', 'Something sweet under $5', 'Halal dinner in Riverside', 'Bread for tomorrow morning'];

function Row({ title, subtitle, href, query, now }) {
	const { data, error, loading } = useApi(`/api/offers?${query}&limit=8`);
	if (!loading && !error && !data?.items.length) return null;
	return (
		<section className="row">
			<div className="row__head">
				<div>
					<h2>{title}</h2>
					{subtitle && <p>{subtitle}</p>}
				</div>
				<a href={href} className="link-arrow">
					See all <Icon name="arrow" size={16} />
				</a>
			</div>
			{loading && <Spinner />}
			{error && <ErrorNote error={error} />}
			{data && (
				<div className="scroller">
					{data.items.map((o) => (
						<OfferCard key={o.id} offer={o} now={now} compact />
					))}
				</div>
			)}
		</section>
	);
}

export default function Home() {
	useTitle('');
	const meta = useMeta();
	const now = useNow();
	const [text, setText] = useState('');

	const submit = (e) => {
		e.preventDefault();
		askPip(text.trim());
	};

	return (
		<>
			<section className="hero">
				<div className="container hero__grid">
					<div className="hero__inner">
					<p className="eyebrow">
						<Icon name="leaf" size={16} /> Rescue good food in {meta.city}
					</p>
					<h1>
						Tonight’s leftovers,
						<br />
						<span>a third of the price.</span>
					</h1>
					<p className="hero__lead">Bakeries, cafés and restaurants list the food they didn’t sell as surprise bags. Reserve one, pick it up at closing time, and keep good food out of the bin.</p>

					<form className="ask" onSubmit={submit} role="search">
						<Icon name="pip" size={20} className="ask__icon" />
						<label htmlFor="ask-input" className="sr-only">
							Ask Pip what you feel like
						</label>
						<input id="ask-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask Pip: “vegan food under $5 tonight”" maxLength={300} autoComplete="off" />
						<button type="submit" className="btn btn--primary">
							Ask
						</button>
					</form>
					<div className="chips">
						{SUGGESTIONS.map((s) => (
							<button key={s} type="button" className="chip" onClick={() => askPip(s)}>
								{s}
							</button>
						))}
					</div>

					<dl className="stats">
						<div>
							<dt>Bags available</dt>
							<dd>{meta.available}</dd>
						</div>
						<div>
							<dt>Local shops</dt>
							<dd>{meta.shops}</dd>
						</div>
						<div>
							<dt>Average saving</dt>
							<dd>{meta.avgDiscount}%</dd>
						</div>
					</dl>
				</div>
				<div className="hero__art" aria-hidden="true">
					<Art kind="croissant" />
					<Art kind="sushi" />
					<Art kind="donut" />
					<Art kind="basket" />
				</div>
				</div>
			</section>

			<div className="container">
				<nav className="cats" aria-label="Categories">
					{Object.entries(meta.categories).map(([key, label]) => (
						<a key={key} href={`/discover?category=${key}`} className="cat">
							<span className={`cat__dot cat__dot--${key}`} aria-hidden="true" />
							{label}
						</a>
					))}
				</nav>

				<Row title="Pick up soon" subtitle="Ready now or within the hour" href="/discover?when=now" query="when=now" now={now} />
				<Row title="Tonight" subtitle="Dinner and late bakery bags" href="/discover?when=tonight" query="when=tonight" now={now} />
				<Row title="Biggest discounts" href="/discover?sort=discount" query="sort=discount" now={now} />
				<Row title="Tomorrow" subtitle="Reserve early, before they sell out" href="/discover?when=tomorrow" query="when=tomorrow" now={now} />

				<section className="how" id="how">
					<h2>How it works</h2>
					<ol>
						<li>
							<span>1</span>
							<h3>Find a bag</h3>
							<p>Browse what’s left today, or tell Pip what you feel like.</p>
						</li>
						<li>
							<span>2</span>
							<h3>Reserve it</h3>
							<p>Get a pickup code. Cancel any time before pickup starts.</p>
						</li>
						<li>
							<span>3</span>
							<h3>Pick it up</h3>
							<p>Show your code in the pickup window and enjoy a surprise.</p>
						</li>
					</ol>
				</section>
			</div>
		</>
	);
}
