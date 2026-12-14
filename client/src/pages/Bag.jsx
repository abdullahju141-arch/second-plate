import { useState } from 'react';
import { useAuth } from '../auth.jsx';
import Photo from '../components/Photo.jsx';
import Icon from '../components/Icon.jsx';
import { ErrorNote, Spinner } from '../components/Layout.jsx';
import OfferCard, { DietTags, LeftBadge } from '../components/OfferCard.jsx';
import { api, money, setCity, pickupStatus, useApi, useMeta, useNow, useTitle, windowText } from '../lib.js';

function Reserve({ offer, onReserved }) {
	const { user, guest } = useAuth();
	const [qty, setQty] = useState(1);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const max = Math.min(2, offer.left);
	const ended = offer.state === 'ended' || offer.state === 'sold-out';

	const reserve = async () => {
		setBusy(true);
		setError('');
		try {
			if (!user) await guest();
			const d = await api('/api/reservations', { method: 'POST', body: { offerId: offer.id, qty } });
			onReserved(d.reservation);
		} catch (e) {
			setError(e.message);
		} finally {
			setBusy(false);
		}
	};

	if (ended) {
		return <div className="reserve reserve--off">{offer.state === 'sold-out' ? 'This bag has sold out.' : 'The pickup time for this bag has ended.'}</div>;
	}
	return (
		<div className="reserve">
			<div className="reserve__row">
				<div className="stepper" role="group" aria-label="Number of bags">
					<button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="One fewer">
						<Icon name="minus" size={18} />
					</button>
					<output aria-live="polite">{qty}</output>
					<button type="button" onClick={() => setQty((q) => Math.min(max, q + 1))} disabled={qty >= max} aria-label="One more">
						<Icon name="plus" size={18} />
					</button>
				</div>
				<button type="button" className="btn btn--primary btn--block" onClick={reserve} disabled={busy}>
					{busy ? 'Reserving…' : `Reserve · ${money(offer.price * qty, offer.currency)}`}
				</button>
			</div>
			{error && <ErrorNote>{error}</ErrorNote>}
			<p className="reserve__small">
				{user ? 'Pay at pickup. Cancel any time before pickup starts.' : 'No account needed: we’ll make you a guest account. Pay at pickup.'} Max 2 per person.
			</p>
		</div>
	);
}

function Confirmation({ reservation, meta }) {
	const date = new Date(reservation.pickupStart).toLocaleDateString('en-CA', { timeZone: meta.timezone });
	return (
		<div className="confirm" role="status">
			<span className="confirm__tick">
				<Icon name="check" size={26} />
			</span>
			<h2>Reserved! Your pickup code</h2>
			<p className="code">{reservation.code}</p>
			<p>
				Show this at <strong>{reservation.businessName}</strong>,{' '}
				{windowText({ date, pickupStart: reservation.pickupStart, pickupEnd: reservation.pickupEnd }, meta)}.
			</p>
			<p className="muted">
				{reservation.qty} × {reservation.title} · {money(reservation.total, reservation.currency)} to pay at pickup
			</p>
			<a href="/orders" className="btn btn--primary">
				View my orders
			</a>
		</div>
	);
}

export default function Bag({ id }) {
	const meta = useMeta();
	const now = useNow();
	const { data, error, loading } = useApi(`/api/offers/${id}`);
	const [reservation, setReservation] = useState(null);
	useTitle(data?.offer?.title || 'Bag');

	if (loading) return <div className="container page"><Spinner /></div>;
	if (error) {
		return (
			<div className="container page">
				<ErrorNote error={error} />
				<a href="/discover" className="btn btn--ghost">Back to Discover</a>
			</div>
		);
	}
	const { offer, more } = data;
	// A shared link to a bag in another city switches the app to that city.
	if (offer.city && offer.city !== meta.city) {
		setTimeout(() => setCity(offer.city), 0);
		return <div className="container page"><Spinner /></div>;
	}
	const status = pickupStatus(offer.pickupStart, offer.pickupEnd, now);

	return (
		<div className="container page bag">
			<a href="/discover" className="back">
				<Icon name="back" size={18} /> All bags
			</a>
			<div className="bag__layout">
				<div className="bag__media">
					<Photo id={offer.photo} art={offer.art} alt={`Example of food from ${offer.businessName}`} width={900} height={640} eager />
					<span className="card__discount">−{offer.discount}%</span>
				</div>
				<div className="bag__info">
					<p className="card__shop">
						{offer.businessName} · {meta.categories[offer.category]}
					</p>
					<h1>{offer.title}</h1>
					<div className="bag__price">
						<strong>{money(offer.price, offer.currency)}</strong>
						<s>{money(offer.value, offer.currency)} value</s>
						<LeftBadge left={offer.left} />
					</div>
					<div className="facts">
						<p>
							<Icon name="clock" size={18} />
							<span>
								<strong>{windowText(offer, meta)}</strong>
								<span className={`pill pill--${status.tone}`}>{status.text}</span>
							</span>
						</p>
						<p>
							<Icon name="pin" size={18} />
							<span>
								<strong>{offer.address}</strong>
								<span className="muted">{offer.neighbourhood}</span>
							</span>
						</p>
					</div>

					{reservation ? <Confirmation reservation={reservation} meta={meta} /> : <Reserve offer={offer} onReserved={setReservation} />}

					<section className="bag__section">
						<h2>What you might get</h2>
						<p>{offer.contents}</p>
						<DietTags dietary={offer.dietary} meta={meta} />
					</section>
					<section className="bag__section">
						<h2>Allergens</h2>
						<p>{offer.allergens}</p>
						<p className="note">Bags are a surprise. If you have a serious allergy, check with the staff at pickup before eating.</p>
					</section>
					<section className="bag__section">
						<h2>About {offer.businessName}</h2>
						<p>{offer.about}</p>
					</section>
				</div>
			</div>

			{more.length > 0 && (
				<section className="row">
					<div className="row__head">
						<h2>More from {offer.businessName}</h2>
					</div>
					<div className="scroller">
						{more.map((o) => (
							<OfferCard key={o.id} offer={o} now={now} compact />
						))}
					</div>
				</section>
			)}
		</div>
	);
}
