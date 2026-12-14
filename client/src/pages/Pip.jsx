import { useEffect, useRef, useState } from 'react';
import Icon from '../components/Icon.jsx';
import OfferCard from '../components/OfferCard.jsx';
import { CITY_COPY } from '../cities.js';
import { api, getCity, navigate, useApi, useLocation, useMeta, useNow, useTitle } from '../lib.js';

const storeKey = () => `secondplate.pip.${getCity()}`;

function load() {
	try {
		const saved = JSON.parse(sessionStorage.getItem(storeKey()) || 'null');
		if (saved && Array.isArray(saved.messages)) return saved;
	} catch {
		// Ignore: start a fresh chat.
	}
	return { messages: [], context: {} };
}

export default function Pip() {
	useTitle('Ask Pip');
	const now = useNow();
	const { query } = useLocation();
	const meta = useMeta();
	const starters = CITY_COPY[meta.city].starters;
	const status = useApi('/api/chat/status');
	const [chat, setChat] = useState(load);
	const [text, setText] = useState('');
	const [busy, setBusy] = useState(false);
	const endRef = useRef(null);
	const sentFromUrl = useRef(false);

	useEffect(() => {
		try {
			sessionStorage.setItem(storeKey(), JSON.stringify({ messages: chat.messages.slice(-20), context: chat.context }));
		} catch {
			// Private mode: the chat simply isn't kept.
		}
		endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
	}, [chat]);

	const send = async (message) => {
		const msg = message.trim();
		if (!msg || busy) return;
		setText('');
		setBusy(true);
		const history = chat.messages.map((m) => ({ role: m.role, text: m.text }));
		setChat((c) => ({ ...c, messages: [...c.messages, { role: 'user', text: msg }] }));
		try {
			const d = await api('/api/chat', { method: 'POST', body: { message: msg, history, context: chat.context } });
			setChat((c) => ({ messages: [...c.messages, { role: 'assistant', text: d.reply, offers: d.offers, total: d.total, searchUrl: d.searchUrl }], context: d.filters || c.context }));
		} catch (e) {
			setChat((c) => ({ ...c, messages: [...c.messages, { role: 'assistant', text: e.message, error: true }] }));
		} finally {
			setBusy(false);
		}
	};

	// "Ask Pip" from the home page arrives as /pip?q=...
	useEffect(() => {
		if (query.q && !sentFromUrl.current) {
			sentFromUrl.current = true;
			navigate('/pip', { replace: true });
			send(query.q);
		}
	}, [query.q]);

	const reset = () => setChat({ messages: [], context: {} });

	return (
		<div className="container page pip">
			<div className="pip__head">
				<span className="pip__avatar" aria-hidden="true">
					<Icon name="pip" size={22} />
				</span>
				<div>
					<h1>Ask Pip</h1>
					<p className="muted">
						{status.data?.ai ? 'AI assistant · searches live bags' : status.data ? 'Assistant (basic mode) · searches live bags' : 'Searches live bags'}
					</p>
				</div>
				{chat.messages.length > 0 && (
					<button type="button" className="btn btn--link" onClick={reset}>
						New chat
					</button>
				)}
			</div>

			<div className="chat" aria-live="polite">
				<div className="msg msg--assistant">
					<p>Hi, I’m Pip. Tell me what you feel like eating, your budget, diet or neighbourhood in {meta.cityName}, and I’ll find bags that are still available. I only ever show real listings.</p>
				</div>
				{chat.messages.length === 0 && (
					<div className="chips">
						{starters.map((s) => (
							<button key={s} type="button" className="chip" onClick={() => send(s)}>
								{s}
							</button>
						))}
					</div>
				)}
				{chat.messages.map((m, i) => (
					<div key={i} className={`msg msg--${m.role} ${m.error ? 'msg--error' : ''}`}>
						<p>{m.text}</p>
						{m.offers?.length > 0 && (
							<div className="msg__offers">
								{m.offers.map((o) => (
									<OfferCard key={o.id} offer={o} now={now} compact />
								))}
							</div>
						)}
						{m.searchUrl && m.total > (m.offers?.length || 0) && (
							<a href={m.searchUrl} className="link-arrow">
								See all {m.total} on Discover <Icon name="arrow" size={16} />
							</a>
						)}
					</div>
				))}
				{busy && (
					<div className="msg msg--assistant msg--typing" aria-label="Pip is typing">
						<span />
						<span />
						<span />
					</div>
				)}
				<div ref={endRef} />
			</div>

			<form
				className="composer"
				onSubmit={(e) => {
					e.preventDefault();
					send(text);
				}}
			>
				<label htmlFor="pip-input" className="sr-only">
					Message Pip
				</label>
				<input id="pip-input" value={text} onChange={(e) => setText(e.target.value)} placeholder={CITY_COPY[meta.city].placeholder.replace("Ask Pip: ", "e.g. ")} maxLength={500} autoComplete="off" />
				<button type="submit" className="btn btn--primary btn--icon" disabled={busy || !text.trim()} aria-label="Send">
					<Icon name="send" size={20} />
				</button>
			</form>
		</div>
	);
}
