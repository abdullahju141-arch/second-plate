import { useState } from 'react';
import { useAuth } from '../auth.jsx';
import Icon from '../components/Icon.jsx';
import { ErrorNote, Spinner } from '../components/Layout.jsx';
import { navigate, useTitle } from '../lib.js';

export default function Account() {
	useTitle('Account');
	const { user, ready, login, register, guest, logout } = useAuth();
	const [mode, setMode] = useState('login');
	const [form, setForm] = useState({ name: '', email: '', password: '' });
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');

	if (!ready) return <div className="container page"><Spinner /></div>;

	if (user) {
		return (
			<div className="container page narrow">
				<div className="panel">
					<span className="avatar" aria-hidden="true">{user.guest ? 'G' : user.name.charAt(0).toUpperCase()}</span>
					<h1>{user.guest ? 'Guest account' : `Hi, ${user.name}`}</h1>
					<p className="muted">{user.guest ? 'Guest accounts are kept for a week. Create a full account to keep your orders.' : user.email}</p>
					<div className="panel__actions">
						<a href="/orders" className="btn btn--primary">My orders</a>
						<button type="button" className="btn btn--ghost" onClick={() => { logout(); navigate('/'); }}>Log out</button>
					</div>
				</div>
			</div>
		);
	}

	const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
	const submit = async (e) => {
		e.preventDefault();
		setBusy(true);
		setError('');
		try {
			if (mode === 'login') await login(form.email, form.password);
			else await register(form.name, form.email, form.password);
			navigate('/orders');
		} catch (err) {
			setError(err.message);
		} finally {
			setBusy(false);
		}
	};
	const tryGuest = async () => {
		setBusy(true);
		try {
			await guest();
			navigate('/discover');
		} catch (err) {
			setError(err.message);
			setBusy(false);
		}
	};

	return (
		<div className="container page narrow">
			<div className="panel">
				<div className="tabs" role="tablist">
					<button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Log in</button>
					<button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Create account</button>
				</div>
				<form onSubmit={submit} className="form">
					{mode === 'register' && (
						<label className="field">
							<span>Name</span>
							<input name="name" value={form.name} onChange={change} autoComplete="name" required maxLength={60} />
						</label>
					)}
					<label className="field">
						<span>Email</span>
						<input name="email" type="email" value={form.email} onChange={change} autoComplete="email" required />
					</label>
					<label className="field">
						<span>Password</span>
						<input name="password" type="password" value={form.password} onChange={change} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={mode === 'register' ? 8 : undefined} />
					</label>
					{error && <ErrorNote>{error}</ErrorNote>}
					<button type="submit" className="btn btn--primary btn--block" disabled={busy}>
						{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
					</button>
				</form>
				<div className="divider"><span>or</span></div>
				<button type="button" className="btn btn--ghost btn--block" onClick={tryGuest} disabled={busy}>
					<Icon name="arrow" size={18} /> Continue as a guest
				</button>
				<p className="muted small">Just looking around? Guest accounts let you try reserving without signing up.</p>
			</div>
		</div>
	);
}
