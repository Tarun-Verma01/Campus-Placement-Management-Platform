import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './AuthContext.js';
import { api } from '../services/api.js';
import {
  expireSession,
  readSession,
  saveSession,
  SESSION_KEY,
  tokenExpiry,
} from '../lib/session.js';

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);
  const [checking, setChecking] = useState(false);
  const [notice, setNotice] = useState('');
  const token = session?.token;

  const updateSession = useCallback((next) => {
    saveSession(next);
    setSession(next);
  }, []);

  useEffect(() => {
    if (!token) return;

    const timer = window.setTimeout(
      () => expireSession(),
      Math.max(0, tokenExpiry(token) - Date.now()),
    );

    return () => window.clearTimeout(timer);
  }, [token]);

  useEffect(() => {
    const expired = (event) => {
      setSession(null);
      setChecking(false);
      setNotice(event.detail || 'Please sign in again.');
    };

    const storage = (event) => {
      if (event.key === SESSION_KEY || event.key === null) {
        setSession(readSession());
        setChecking(false);
      }
    };

    window.addEventListener('placementhub:session-expired', expired);
    window.addEventListener('storage', storage);

    return () => {
      window.removeEventListener('placementhub:session-expired', expired);
      window.removeEventListener('storage', storage);
    };
  }, []);

  async function login(email, password, role) {
    const endpoint = role === 'admin'
      ? '/admin/login'
      : '/students/login';

    const data = await api(endpoint, {
      method: 'POST',
      body: { email, password },
    });

    updateSession({
      role,
      user: data.student || data.admin,
      token: data.token,
    });

    setNotice('');
    setChecking(false);

    return role;
  }

  function logout() {
    updateSession(null);
    setChecking(false);
    setNotice('');
  }

  function updateUser(user) {
    const current = readSession();
    if (current?.token === token) {
      updateSession({ ...current, user });
    }
  }

  return (
    <AuthContext.Provider value={{ session, checking, notice, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}
