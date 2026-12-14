import { useState } from 'react';
import { useAuth } from '../auth.jsx';
import Photo from '../components/Photo.jsx';
import Icon from '../components/Icon.jsx';
import { ErrorNote, Spinner } from '../components/Layout.jsx';
import { api, money, pickupStatus, plural, timeOf, todayIn, useApi, useMeta, useNow, useTitle } from '../lib.js';

const STATE = {
	ready: ['live', 'Ready for pickup'],
	upcoming: ['soon', 'Reserved'],
	past: ['muted', 'Pickup time ended'],
	cancelled: ['muted', 'Cancelled'],
};

function dayOf(date, tz) {
	const key = new Date(date).toLocaleDateString('en-CA', { timeZone: tz });
	if (key === todayIn(tz)) return 'Today';
	return new Date(date).toLocaleDateString('en-US', { timeZone: tz, weekday: 'short', day: 'numeric', month: 'short' });
}

function Order({ r, meta, now, onCancel }) {
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [tone, label] = STATE[r.state];
	const active = r.state === 'ready' || r.state === 'upcoming';
	const cancel = async () => {
		if (!window.confirm(`Cancel ${r.title}? The bag goes back on sale.`)) return;
		setBusy(true);
		setError('');
		try {
			await onCancel(r.id);
		} catch (e) {
			setError(e.message);
			setBusy(false);
		}
	};
	return (
		<li className={`order ${active ? '' : 'order--done'}`}>
			<Photo id={r.photo} art={r.art} width={160} height={160} className="order__art" />
			<div className="order__body">
				<div className="order__top">
					<span className={`pill pill--${tone}`}>{label}</span>
					{active && <span className="muted">{pickupStatus(r.pickupStart, r.pickupEnd, now).text}</span>}
				</div>
				<h3>
					<a href={`/bag/${r.offerId}`}>{r.title}</a>
				</h3>
				<p className="muted">
					{r.businessName} · {r.address}
				</p>
				<p className="order__when">
					<Icon name="clock" size={14} />
					<span>
						{dayOf(r.pickupStart, r.timezone)} {timeOf(r.pickupStart, r.timezone)}–{timeOf(r.pickupEnd, r.timezone)} · {r.qty} × bag · {money(r.total, r.currency)}
					</span>
				</p>
				{active && (
					<div className="order__code">
						<span>Pickup code</span>
						<strong>{r.code}</strong>
					</div>
				)}
				{r.canCancel && (
					<button type="button" className="btn btn--link btn--danger" onClick={cancel} disabled={busy}>
						{busy ? 'Cancelling…' : 'Cancel reservation'}
					</button>
				)}
				{error && <ErrorNote>{error}</ErrorNote>}
			</div>
		</li>
	);
}

export default function Orders() {
	useTitle('Orders');
	const meta = useMeta();
	const now = useNow();
	const { user, ready } = useAuth();
	const { data, error, loading, reload } = useApi(user ? '/api/reservations' : null, user?.id);

	if (!ready) return <div className="container page"><Spinner /></div>;
	if (!user) {
		return (
			<div className="container page narrow">
				<div className="empty">
					<Icon name="orders" size={40} />
					<h1>Your orders</h1>
					<p>Reserve a bag and your pickup codes will appear here.</p>
					<a href="/discover" className="btn btn--primary">Find a bag</a>
					<a href="/account" className="btn btn--link">Log in</a>
				</div>
			</div>
		);
	}

	const cancel = async (id) => {
		await api(`/api/reservations/${id}/cancel`, { method: 'POST' });
		await reload();
	};

	return (
		<div className="container page narrow">
			<div className="page__head">
				<h1>Your orders</h1>
			</div>
			{loading && !data && <Spinner />}
			{error && <ErrorNote error={error} />}
			{data && (
				<>
					{data.impact.bags > 0 && (
						<div className="impact">
							<Icon name="leaf" size={22} />
							<p>
								You’ve rescued <strong>{plural(data.impact.bags, 'bag')}</strong> of food and saved <strong>{Object.entries(data.impact.saved).filter(([, v]) => v > 0).map(([cur, v]) => money(v, cur)).join(' + ') || money(0, meta.currency)}</strong>.
							</p>
						</div>
					)}
					{data.items.length === 0 ? (
						<div className="empty">
							<p>No orders yet.</p>
							<a href="/discover" className="btn btn--primary">Find a bag</a>
						</div>
					) : (
						<ul className="orders">
							{data.items.map((r) => (
								<Order key={r.id} r={r} meta={meta} now={now} onCancel={cancel} />
							))}
						</ul>
					)}
				</>
			)}
		</div>
	);
}
