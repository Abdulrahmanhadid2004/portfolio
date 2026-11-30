import { cache } from 'react';
import { cookies } from 'next/headers';
import type { Lang, Portfolio } from './i18n';

export const BACKEND_URL = process.env.BACKEND_URL || 'http://127.0.0.1:8000';

/** Portfolio data from Laravel, fetched once per request. */
export const getPortfolio = cache(async (): Promise<Portfolio | null> => {
  try {
    const res = await fetch(`${BACKEND_URL}/api/portfolio`, { cache: 'no-store', headers: { Accept: 'application/json' } });
    return res.ok ? res.json() : null;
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
