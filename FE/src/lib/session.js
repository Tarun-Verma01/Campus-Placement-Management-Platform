const KEY = 'placementhub.session.v1';
const LEGACY_KEYS = ['currentStudent', 'studentToken', 'currentAdmin', 'adminToken'];

export function tokenExpiry(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp === 'number' ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
}

export function readSession() {
  try {
    const session = JSON.parse(localStorage.getItem(KEY));
    return session?.user &&
      ['student', 'admin'].includes(session.role) &&
      tokenExpiry(session.token) > Date.now()
      ? session
      : null;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
  if (session) localStorage.setItem(KEY, JSON.stringify(session));
  else localStorage.removeItem(KEY);
}

export function expireSession(message = 'Your session has expired. Please sign in again.') {
  saveSession(null);
  window.dispatchEvent(new CustomEvent('placementhub:session-expired', { detail: message }));
}

export { KEY as SESSION_KEY };
