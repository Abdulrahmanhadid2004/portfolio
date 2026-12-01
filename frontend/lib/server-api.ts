import { cache } from 'react';
import { cookies } from 'next/headers';
import type { Lang, Portfolio } from './i18n';

export const BACKEND_URL = process.env.BACKEND_URL || 'http://127.0.0.1:8000';

/** Cache tag cleared by /revalidate whenever the dashboard saves something. */
export const PORTFOLIO_TAG = 'portfolio';

/**
 * Portfolio data from Laravel. Cached by Next.js and refreshed in the background,
 * so visitors get the page instantly even while a free-tier API is waking up.
 */
export const getPortfolio = cache(async (): Promise<Portfolio | null> => {
  try {
    const url = `${BACKEND_URL}/api/portfolio`;
    const headers = { Accept: 'application/json' };
    const res = await fetch(url, { headers, next: { revalidate: 3600, tags: [PORTFOLIO_TAG] } });
    if (res.ok) return res.json();
    // Never serve a cached error page: ask the API directly instead.
    const fresh = await fetch(url, { headers, cache: 'no-store' });
    return fresh.ok ? fresh.json() : null;
  } catch {
    return null;
  }
});

/** Visitor's language: cookie first, then the default set in the dashboard. */
export async function getLang(): Promise<Lang> {
  const c = (await cookies()).get('lang')?.value;
  if (c === 'ar' || c === 'en') return c;
  const data = await getPortfolio();
  return data?.settings?.language === 'ar' ? 'ar' : 'en';
}
