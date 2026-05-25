// ── Auth utility — client-side only (no server) ──────────────
// Passwords are SHA-256 hashed before storage in localStorage.
// Sessions are kept in sessionStorage (cleared on tab close).

const USERS_KEY = 'bwb_users';
const SESSION_KEY = 'bwb_session';

async function sha256(str) {
  const buf = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(str)
  );
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

function loadUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); }
  catch { return []; }
}
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getSession() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); }
  catch { return null; }
}
export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

export async function register({ fullName, email, password }) {
  const users = loadUsers();
  if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    return { ok: false, error: 'An account with this email already exists.' };
  }
  const hash = await sha256(password + email.toLowerCase());
  const user = {
    id: crypto.randomUUID(),
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: hash,
    createdAt: Date.now(),
  };
  saveUsers([...users, user]);
  const session = { userId: user.id, fullName: user.fullName, email: user.email, token: crypto.randomUUID() };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, session };
}

export async function login({ email, password }) {
  const users = loadUsers();
  const user = users.find(u => u.email === email.trim().toLowerCase());
  if (!user) return { ok: false, error: 'No account found with that email.' };
  const hash = await sha256(password + email.trim().toLowerCase());
  if (hash !== user.passwordHash) return { ok: false, error: 'Incorrect password.' };
  const session = { userId: user.id, fullName: user.fullName, email: user.email, token: crypto.randomUUID() };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, session };
}
