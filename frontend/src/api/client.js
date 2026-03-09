const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

export function setToken(token) {
  if (token) localStorage.setItem('token', token);
  else localStorage.removeItem('token');
}

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || res.statusText || 'Request failed');
  }
  return data;
}

export async function getAssignments() {
  return request('/assignments');
}

export async function getAssignment(id) {
  return request(`/assignments/${id}`);
}

export async function executeQuery(sql) {
  return request('/execute', {
    method: 'POST',
    body: JSON.stringify({ sql }),
  });
}

export async function getHint(question, tableInfo, userQuery) {
  return request('/hints', {
    method: 'POST',
    body: JSON.stringify({ question, tableInfo, userQuery }),
  });
}

export async function login(email, password) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function signup(email, password, name) {
  return request('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password, name }),
  });
}

export async function getMe() {
  return request('/auth/me');
}
