'use client';

// Client for the Laravel API (proxied through Next.js, so cookies stay same-origin).
// Uses Sanctum's SPA flow: a CSRF cookie, then the X-XSRF-TOKEN header on writes.

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

let onUnauthorized: () => void = () => {};
export const setUnauthorizedHandler = (fn: () => void) => { onUnauthorized = fn; };

function xsrf() {
  const m = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : '';
}

async function ensureCsrf() {
  if (!xsrf()) await fetch('/sanctum/csrf-cookie', { credentials: 'same-origin' });
}

type Options = { method?: string; body?: unknown; form?: FormData };

export async function api<T = unknown>(path: string, { method = 'GET', body, form }: Options = {}): Promise<T> {
  const write = method !== 'GET';
  if (write) await ensureCsrf();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (write) headers['X-XSRF-TOKEN'] = xsrf();
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`/api${path}`, {
    method, headers, credentials: 'same-origin',
    body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/login' && path !== '/me') onUnauthorized();
  if (!res.ok) {
    // Laravel validation: { message, errors: { field: [msg] } }
    const first = data?.errors && Object.values(data.errors as Record<string, string[]>)[0]?.[0];
    throw new ApiError(first || data?.message || `Request failed (${res.status})`, res.status);
  }
  // Content changed: tell Next.js to drop its cached copy of the public site.
  if (write && path.startsWith('/admin/')) fetch('/revalidate', { method: 'POST' }).catch(() => {});
  return data as T;
}

export function uploadFile(file: File) {
  const form = new FormData();
  form.append('file', file);
  return api<{ url: string }>('/admin/uploads', { method: 'POST', form });
}

// ----- Toasts -----
type Toast = { id: number; msg: string; kind: 'ok' | 'err' };
let listener: (t: Toast) => void = () => {};
let seq = 0;
export const onToast = (fn: (t: Toast) => void) => { listener = fn; };
export const toast = (msg: string, kind: 'ok' | 'err' = 'ok') => listener({ id: ++seq, msg, kind });
export const fail = (err: unknown) => toast(err instanceof Error ? err.message : String(err), 'err');
