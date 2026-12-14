const PATHS = {
	discover: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4.35-4.35',
	pip: 'M12 3l1.9 4.6L18.5 9l-4.6 1.9L12 15.5l-1.9-4.6L5.5 9l4.6-1.4zM18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z',
	orders: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',
	account: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 8c0-3.9 3.1-6 7-6s7 2.1 7 6',
	clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-13v4l3 2',
	pin: 'M12 21s-7-6.5-7-11.5A7 7 0 0 1 19 9.5C19 14.5 12 21 12 21zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
	leaf: 'M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l7-7',
	arrow: 'M5 12h14m-6-6 6 6-6 6',
	back: 'M19 12H5m6 6-6-6 6-6',
	close: 'M6 6l12 12M18 6 6 18',
	plus: 'M12 5v14M5 12h14',
	minus: 'M5 12h14',
	filter: 'M4 6h16M7 12h10M10 18h4',
	send: 'M4 12l16-8-6 16-2-6z',
	check: 'M5 12l4.5 4.5L19 7',
	chevron: 'M6 9l6 6 6-6',
	info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-5v-4m0-4h.01',
};

export default function Icon({ name, size = 20, className = '' }) {
	return (
		<svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
			<path d={PATHS[name]} />
		</svg>
	);
}
