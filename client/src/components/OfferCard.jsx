import { money, pickupStatus, useMeta, windowText } from '../lib.js';
import Photo from './Photo.jsx';
import Icon from './Icon.jsx';

export function DietTags({ dietary, meta, small }) {
	if (!dietary?.length) return null;
	return (
		<ul className={`tags ${small ? 'tags--small' : ''}`} aria-label="Dietary">
			{dietary.map((d) => (
				<li key={d} className={`tag tag--${d}`}>
					{meta?.dietary?.[d] || d}
				</li>
			))}
		</ul>
	);
}

export function LeftBadge({ left }) {
	if (left <= 0) return <span className="badge badge--out">Sold out</span>;
	if (left <= 2) return <span className="badge badge--low">{left} left</span>;
	return <span className="badge">{left} left</span>;
}

export default function OfferCard({ offer, now, compact = false }) {
	const meta = useMeta();
	if (!meta) return null;
	const status = pickupStatus(offer.pickupStart, offer.pickupEnd, now);
	return (
		<a href={`/bag/${offer.id}`} className={`card ${compact ? 'card--compact' : ''}`}>
			<div className="card__media">
				<Photo id={offer.photo} art={offer.art} width={compact ? 480 : 560} height={compact ? 320 : 380} />
				<span className="card__discount">−{offer.discount}%</span>
				<LeftBadge left={offer.left} />
			</div>
			<div className="card__body">
				<p className="card__shop">{offer.businessName}</p>
				<h3 className="card__title">{offer.title}</h3>
				<p className="card__meta">
					<Icon name="clock" size={14} /> {windowText(offer, meta)}
				</p>
				<p className="card__meta">
					<Icon name="pin" size={14} /> {offer.neighbourhood}
				</p>
				{!compact && <DietTags dietary={offer.dietary} meta={meta} small />}
				<div className="card__foot">
					<span className={`pill pill--${status.tone}`}>{status.text}</span>
					<span className="price">
						<s>{money(offer.value, offer.currency)}</s> <strong>{money(offer.price, offer.currency)}</strong>
					</span>
				</div>
			</div>
		</a>
	);
}
