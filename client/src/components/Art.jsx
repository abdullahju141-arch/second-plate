/**
 * Hand-drawn food illustrations (SVG, viewBox 120×90), one per kind of bag.
 * Drawn here so the app needs no stock photos.
 */

const INK = '#2b2118';

const ART = {
	croissant: { bg: '#f6d9a8', draw: (
		<g>
			<ellipse cx="60" cy="70" rx="38" ry="5" fill="#000" opacity=".08" />
			<path d="M22 58c6-22 28-34 38-34s32 12 38 34c-8 6-20 4-24-2-4 6-10 8-14 8s-10-2-14-8c-4 6-16 8-24 2z" fill="#d98a3a" />
			<path d="M38 34c4 8 6 18 6 30M60 26v38M82 34c-4 8-6 18-6 30" stroke="#a85f1e" strokeWidth="3" strokeLinecap="round" fill="none" />
			<path d="M30 40c8-8 20-14 30-14" stroke="#f1b46a" strokeWidth="3" strokeLinecap="round" fill="none" />
		</g>
	) },
	bread: { bg: '#efd4b0', draw: (
		<g>
			<ellipse cx="60" cy="72" rx="40" ry="5" fill="#000" opacity=".08" />
			<path d="M18 62c0-18 18-32 42-32s42 14 42 32c0 6-6 10-12 10H30c-6 0-12-4-12-10z" fill="#c9823e" />
			<path d="M36 44l10 10M54 38l10 12M74 40l10 12" stroke="#f3c98e" strokeWidth="4" strokeLinecap="round" />
			<path d="M24 62c10 4 62 4 72 0" stroke="#a5652a" strokeWidth="2" fill="none" />
		</g>
	) },
	bagel: { bg: '#f3dcc0', draw: (
		<g>
			<ellipse cx="60" cy="72" rx="34" ry="5" fill="#000" opacity=".08" />
			<ellipse cx="60" cy="50" rx="34" ry="22" fill="#c47a35" />
			<ellipse cx="60" cy="47" rx="30" ry="17" fill="#dd9a52" />
			<ellipse cx="60" cy="48" rx="10" ry="6" fill="#f3dcc0" />
			{[[40, 38], [50, 33], [72, 34], [80, 42], [42, 56], [78, 56], [64, 60], [55, 61]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx="2" ry="1.2" fill="#fff6e6" />)}
		</g>
	) },
	sandwich: { bg: '#d9ead1', draw: (
		<g>
			<ellipse cx="60" cy="74" rx="38" ry="5" fill="#000" opacity=".08" />
			<path d="M22 60l38-36 38 36z" fill="#e8b46a" />
			<path d="M24 58c8-3 14 3 20 0s12-4 18 0 12 3 18 0 12-2 16 2" stroke="#6fa84a" strokeWidth="6" strokeLinecap="round" fill="none" />
			<path d="M26 64h68" stroke="#d9534a" strokeWidth="5" strokeLinecap="round" />
			<path d="M22 68h76l-6 6H28z" fill="#e8b46a" />
		</g>
	) },
	cupcake: { bg: '#f6d2dc', draw: (
		<g>
			<ellipse cx="60" cy="76" rx="26" ry="4" fill="#000" opacity=".08" />
			<path d="M40 50h40l-6 26H46z" fill="#7cc0c6" />
			<path d="M46 50l2 26M54 50l1 26M62 50v26M70 50l-1 26" stroke="#5aa3aa" strokeWidth="2" />
			<path d="M36 52c-4-10 6-18 12-16 0-10 20-14 24-4 10-2 16 8 12 20z" fill="#fff4f6" />
			<path d="M42 44c6 2 12-2 18 0s12 2 18-2" stroke="#f3b6c6" strokeWidth="3" fill="none" strokeLinecap="round" />
			<circle cx="60" cy="24" r="5" fill="#d9363e" />
		</g>
	) },
	donut: { bg: '#fbe1c9', draw: (
		<g>
			<ellipse cx="60" cy="74" rx="34" ry="5" fill="#000" opacity=".08" />
			<circle cx="60" cy="46" r="28" fill="#d9954d" />
			<path d="M34 44c2-14 14-22 26-22s24 8 26 22c-4 6-10 2-12 8-4-4-8 4-14 0-6 4-10-4-14 0-2-6-8-2-12-8z" fill="#f28db2" />
			<circle cx="60" cy="44" r="9" fill="#fbe1c9" />
			{[[42, 34, '#fff'], [52, 28, '#7ad0e6'], [70, 30, '#ffe066'], [78, 40, '#fff'], [46, 46, '#7ad0e6'], [74, 48, '#ffe066']].map(([x, y, c]) => <rect key={`${x}${y}`} x={x} y={y} width="6" height="2.4" rx="1.2" fill={c} transform={`rotate(${(x * 7) % 60 - 30} ${x} ${y})`} />)}
		</g>
	) },
	coffee: { bg: '#e7d6c5', draw: (
		<g>
			<ellipse cx="56" cy="76" rx="30" ry="4" fill="#000" opacity=".08" />
			<path d="M34 36h44l-5 36c-1 4-4 6-8 6H47c-4 0-7-2-8-6z" fill="#fffaf2" />
			<path d="M78 44c10 0 12 14 0 16" stroke="#fffaf2" strokeWidth="5" fill="none" />
			<rect x="36" y="48" width="40" height="12" fill="#7cb08a" />
			<path d="M48 20c-4 4 4 6 0 10M58 18c-4 4 4 6 0 10M68 20c-4 4 4 6 0 10" stroke="#a88466" strokeWidth="2.5" fill="none" strokeLinecap="round" />
			<path d="M88 66c4-8 14-8 16 0z" fill="#d98a3a" />
		</g>
	) },
	curry: { bg: '#f7d9a6', draw: (
		<g>
			<ellipse cx="60" cy="76" rx="40" ry="5" fill="#000" opacity=".08" />
			<path d="M20 48h80c0 16-16 28-40 28S20 64 20 48z" fill="#2f6f62" />
			<ellipse cx="60" cy="48" rx="40" ry="9" fill="#3c8574" />
			<ellipse cx="60" cy="47" rx="35" ry="7" fill="#d86a2b" />
			<circle cx="48" cy="46" r="4" fill="#f0a35e" /><circle cx="64" cy="44" r="3.5" fill="#f0a35e" /><circle cx="74" cy="48" r="3" fill="#f0a35e" />
			<path d="M52 49l3-3M68 50l3-2" stroke="#7fbf5a" strokeWidth="2.5" strokeLinecap="round" />
			<path d="M84 30c8-6 18-2 20 6-10 0-14 4-20-6z" fill="#f2c27a" />
		</g>
	) },
	sushi: { bg: '#d4e6ea', draw: (
		<g>
			<ellipse cx="60" cy="74" rx="44" ry="5" fill="#000" opacity=".08" />
			<rect x="14" y="58" width="92" height="12" rx="4" fill="#8a5a3b" />
			{[30, 60, 90].map((x) => (
				<g key={x}>
					<circle cx={x} cy="44" r="13" fill="#24302b" />
					<circle cx={x} cy="44" r="10" fill="#fffaf2" />
					<circle cx={x} cy="44" r="5" fill={x === 60 ? '#7cbf5a' : '#f2836b'} />
				</g>
			))}
			<path d="M96 24l-18 18M100 28L82 46" stroke={INK} strokeWidth="2" strokeLinecap="round" />
		</g>
	) },
	pizza: { bg: '#f7d6c6', draw: (
		<g>
			<ellipse cx="60" cy="76" rx="34" ry="5" fill="#000" opacity=".08" />
			<path d="M60 76L26 22c20-10 48-10 68 0z" fill="#f6c65b" />
			<path d="M26 22c20-10 48-10 68 0l-3 5c-18-8-44-8-62 0z" fill="#d98a3a" />
			{[[50, 36], [68, 36], [60, 52], [54, 62], [70, 48]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill="#cf3f38" />)}
			<path d="M44 44l4 2M64 42l3 3M60 60l2 3" stroke="#5e9a3c" strokeWidth="3" strokeLinecap="round" />
		</g>
	) },
	bowl: { bg: '#d6ead3', draw: (
		<g>
			<ellipse cx="60" cy="76" rx="38" ry="5" fill="#000" opacity=".08" />
			<path d="M22 44h76c0 18-16 30-38 30S22 62 22 44z" fill="#fffaf2" />
			<path d="M28 44c4-10 16-14 22-10 4-8 16-8 20 0 8-4 20 2 22 10z" fill="#6fa84a" />
			<circle cx="44" cy="38" r="6" fill="#f2836b" /><circle cx="76" cy="38" r="6" fill="#f6c65b" />
			<ellipse cx="60" cy="36" rx="8" ry="5" fill="#b07b4f" />
			<path d="M22 44h76" stroke="#e4dccd" strokeWidth="2" />
		</g>
	) },
	dumpling: { bg: '#f1e3c4', draw: (
		<g>
			<ellipse cx="60" cy="74" rx="44" ry="5" fill="#000" opacity=".08" />
			<ellipse cx="60" cy="62" rx="44" ry="10" fill="#c9a06a" />
			<ellipse cx="60" cy="60" rx="40" ry="7" fill="#e0bd85" />
			{[36, 60, 84].map((x) => (
				<g key={x}>
					<path d={`M${x - 14} 58c0-14 8-22 14-22s14 8 14 22z`} fill="#fff8ea" />
					<path d={`M${x - 6} 40l2 6M${x} 38v7M${x + 6} 40l-2 6`} stroke="#e8d8b8" strokeWidth="2" strokeLinecap="round" />
				</g>
			))}
		</g>
	) },
	basket: { bg: '#e3edc9', draw: (
		<g>
			<ellipse cx="60" cy="78" rx="40" ry="4" fill="#000" opacity=".08" />
			<circle cx="44" cy="36" r="11" fill="#e0483f" />
			<path d="M44 25c2-4 6-5 8-4" stroke="#5e9a3c" strokeWidth="3" strokeLinecap="round" fill="none" />
			<path d="M62 20l6 26-10 0z" fill="#f28a2e" />
			<path d="M62 20c-4-4 0-8 4-6M64 18c2-6 6-6 8-2" stroke="#5e9a3c" strokeWidth="3" strokeLinecap="round" fill="none" />
			<circle cx="80" cy="38" r="10" fill="#7fbf3a" />
			<path d="M20 46h80l-8 30H28z" fill="#c48a4a" />
			<path d="M24 56h72M27 66h66" stroke="#a5703a" strokeWidth="2.5" />
		</g>
	) },
	falafel: { bg: '#f0e2bd', draw: (
		<g>
			<ellipse cx="60" cy="74" rx="42" ry="5" fill="#000" opacity=".08" />
			<ellipse cx="60" cy="62" rx="44" ry="11" fill="#fffaf2" />
			<ellipse cx="38" cy="58" rx="16" ry="7" fill="#efd9a3" />
			<path d="M30 58c4-2 8 2 12 0" stroke="#c9a85a" strokeWidth="2" fill="none" />
			{[[60, 48], [76, 52], [68, 40], [86, 44]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="8" fill="#8a6a2e" />)}
			<path d="M80 62c4-6 12-6 14 0" stroke="#6fa84a" strokeWidth="5" strokeLinecap="round" fill="none" />
		</g>
	) },
};

export default function Art({ kind, className = '', label }) {
	const art = ART[kind] || ART.basket;
	return (
		<div className={`art ${className}`} style={{ '--art-bg': art.bg }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
			<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid meet">
				{art.draw}
			</svg>
		</div>
	);
}
