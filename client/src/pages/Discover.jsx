import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import { ErrorNote, Spinner } from '../components/Layout.jsx';
import OfferCard from '../components/OfferCard.jsx';
import { money, navigate, plural, useApi, useLocation, useMeta, useNow, useTitle } from '../lib.js';

const WHEN = [
	['', 'Any time'],
	['now', 'Now'],
	['tonight', 'Tonight'],
	['tomorrow', 'Tomorrow'],
];
const SORT = [
	['soonest', 'Soonest pickup'],
	['cheapest', 'Lowest price'],
	['discount', 'Biggest discount'],
];

const PRICE_STEPS = { GBP: [3, 4, 5], USD: [5, 6, 7, 8], CAD: [5, 6, 7, 8], PKR: [300, 500, 700, 1000] };

export default function Discover() {
	useTitle('Discover');
	const meta = useMeta();
	const now = useNow();
	const { query, search } = useLocation();
	const [open, setOpen] = useState(false);
	const { data, error, loading } = useApi(`/api/offers${search}`);

	const dietary = (query.dietary || '').split(',').filter(Boolean);
	const set = (changes) => {
		const next = { ...query, ...changes };
		for (const k of Object.keys(next)) if (next[k] === '' || next[k] == null) delete next[k];
		const qs = new URLSearchParams(next).toString();
		navigate(`/discover${qs ? `?${qs}` : ''}`, { replace: true });
	};
	const toggleDiet = (d) => {
		const nextDiet = dietary.includes(d) ? dietary.filter((x) => x !== d) : [...dietary, d];
		set({ dietary: nextDiet.join(',') });
	};
	const activeCount = ['category', 'neighbourhood', 'maxPrice', 'q'].filter((k) => query[k]).length + dietary.length;

	return (
		<div className="container page">
			<div className="page__head">
				<h1>Discover</h1>
				<p>{loading ? 'Finding bags…' : data ? `${plural(data.total, 'bag')} available in ${meta.cityName}` : ''}</p>
			</div>

			<div className="segmented" role="group" aria-label="Pickup time">
				{WHEN.map(([value, label]) => (
					<button key={value} type="button" className={(query.when || '') === value ? 'active' : ''} aria-pressed={(query.when || '') === value} onClick={() => set({ when: value })}>
						{label}
					</button>
				))}
			</div>

			<div className="chips chips--scroll" role="group" aria-label="Category">
				<button type="button" className={`chip ${!query.category ? 'chip--on' : ''}`} onClick={() => set({ category: '' })}>
					All
				</button>
				{Object.entries(meta.categories).map(([key, label]) => (
					<button key={key} type="button" className={`chip ${query.category === key ? 'chip--on' : ''}`} aria-pressed={query.category === key} onClick={() => set({ category: query.category === key ? '' : key })}>
						{label}
					</button>
				))}
			</div>

			<div className="toolbar">
				<button type="button" className="btn btn--ghost" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="filters">
					<Icon name="filter" size={18} /> Filters{activeCount ? ` (${activeCount})` : ''}
				</button>
				<label className="select">
					<span className="sr-only">Sort</span>
					<select value={query.sort || 'soonest'} onChange={(e) => set({ sort: e.target.value === 'soonest' ? '' : e.target.value })}>
						{SORT.map(([v, l]) => (
							<option key={v} value={v}>
								{l}
							</option>
						))}
					</select>
				</label>
			</div>

			{open && (
				<div className="filters" id="filters">
					<fieldset>
						<legend>Dietary</legend>
						<div className="chips">
							{Object.entries(meta.dietary).map(([key, label]) => (
								<button key={key} type="button" className={`chip ${dietary.includes(key) ? 'chip--on' : ''}`} aria-pressed={dietary.includes(key)} onClick={() => toggleDiet(key)}>
									{label}
								</button>
							))}
						</div>
					</fieldset>
					<div className="filters__row">
						<label className="field">
							<span>Neighbourhood</span>
							<select value={query.neighbourhood || ''} onChange={(e) => set({ neighbourhood: e.target.value })}>
								<option value="">Anywhere</option>
								{meta.neighbourhoods.map((n) => (
									<option key={n.name}>{n.name}</option>
								))}
							</select>
						</label>
						<label className="field">
							<span>Max price</span>
							<select value={query.maxPrice || ''} onChange={(e) => set({ maxPrice: e.target.value })}>
								<option value="">Any price</option>
								{(PRICE_STEPS[meta.currency] || PRICE_STEPS.USD).map((p) => (
									<option key={p} value={p}>
										Up to {money(p, meta.currency)}
									</option>
								))}
							</select>
						</label>
					</div>
					{activeCount > 0 && (
						<button type="button" className="btn btn--link" onClick={() => set({ category: '', dietary: '', neighbourhood: '', maxPrice: '', q: '' })}>
							Clear filters
						</button>
					)}
				</div>
			)}

			{query.q && (
				<p className="note">
					Showing bags with “{query.q}”.{' '}
					<button type="button" className="btn btn--link" onClick={() => set({ q: '' })}>
						Show all food
					</button>
				</p>
			)}

			{loading && <Spinner />}
			{error && <ErrorNote error={error} />}
			{data && data.items.length === 0 && (
				<div className="empty">
					<h2>Nothing matches right now</h2>
					<p>Bags sell out fast and new ones are listed every day. Try another time or fewer filters, or ask Pip for ideas.</p>
					<a className="btn btn--primary" href="/pip">
						Ask Pip
					</a>
				</div>
			)}
			{data && data.items.length > 0 && (
				<div className="grid">
					{data.items.map((o) => (
						<OfferCard key={o.id} offer={o} now={now} />
					))}
				</div>
			)}
		</div>
	);
}
