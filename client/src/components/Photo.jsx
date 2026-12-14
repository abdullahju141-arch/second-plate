import { useState } from 'react';
import Art from './Art.jsx';

/**
 * A free-licence Unsplash food photo, with the drawn illustration as a
 * fallback (and as the placeholder while the photo loads).
 */
export default function Photo({ id, art, alt = '', width = 640, height = 440, className = '', eager = false }) {
	const [state, setState] = useState(id ? 'loading' : 'failed');
	const src = (w, h) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=70`;
	return (
		<div className={`photo photo--${state} ${className}`}>
			{state !== 'loaded' && <Art kind={art} />}
			{id && state !== 'failed' && (
				<img
					src={src(width, height)}
					srcSet={`${src(width, height)} 1x, ${src(width * 2, height * 2)} 2x`}
					alt={alt}
					loading={eager ? 'eager' : 'lazy'}
					decoding="async"
					onLoad={() => setState('loaded')}
					onError={() => setState('failed')}
				/>
			)}
		</div>
	);
}
