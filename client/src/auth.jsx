import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken } from './lib.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
	const [user, setUser] = useState(null);
	const [ready, setReady] = useState(!getToken());

	useEffect(() => {
		if (!getToken()) return;
		api('/api/auth/me')
			.then((d) => setUser(d.user))
			.catch(() => setToken(''))
			.finally(() => setReady(true));
	}, []);

	const start = useCallback((d) => {
		setToken(d.token);
		setUser(d.user);
		return d.user;
	}, []);

	const login = useCallback(async (email, password) => start(await api('/api/auth/login', { method: 'POST', body: { email, password } })), [start]);
	const register = useCallback(async (name, email, password) => start(await api('/api/auth/register', { method: 'POST', body: { name, email, password } })), [start]);
	const guest = useCallback(async () => start(await api('/api/auth/guest', { method: 'POST' })), [start]);
	const logout = useCallback(() => {
		setToken('');
		setUser(null);
	}, []);

	const value = useMemo(() => ({ user, ready, login, register, guest, logout }), [user, ready, login, register, guest, logout]);
	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
	return useContext(AuthContext);
}
