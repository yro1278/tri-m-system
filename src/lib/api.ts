const API_BASE = '/api';

export function getToken(): string | null {
  return localStorage.getItem('token');
}

export function setToken(token: string) {
  localStorage.setItem('token', token);
}

export function clearToken() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

export function getStoredUser() {
  const raw = localStorage.getItem('user');
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export function setStoredUser(user: unknown) {
  localStorage.setItem('user', JSON.stringify(user));
}

async function parseJsonResponse(res: Response): Promise<any> {
  if (res.status === 204 || res.headers.get('content-length') === '0') {
    return { success: true, data: null };
  }
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `Unexpected response (HTTP ${res.status})`);
  }
  const text = await res.text();
  if (!text || !text.trim()) {
    return { success: true, data: null };
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Invalid JSON response (HTTP ${res.status})`);
  }
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (res.status === 401) {
    clearToken();
    throw new Error('Unauthorized');
  }

  const data = await parseJsonResponse(res);

  if (!res.ok) {
    throw new Error(data?.message || `Request failed (HTTP ${res.status})`);
  }

  if (!data.success) throw new Error(data.message || 'API error');
  return data.data ?? data;
}

export async function apiLogin(email: string, password: string) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await parseJsonResponse(res);

  if (!res.ok) {
    throw new Error(data?.message || `Login failed (HTTP ${res.status})`);
  }

  if (!data.success) throw new Error(data.message || 'Login failed');
  setToken(data.data.token);
  setStoredUser(data.data.user);
  return data.data;
}

export async function apiLogout() {
  try { await apiFetch('/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
  clearToken();
}
