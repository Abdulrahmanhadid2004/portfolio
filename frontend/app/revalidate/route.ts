import { revalidateTag } from 'next/cache';
import { PORTFOLIO_TAG } from '@/lib/server-api';

/**
 * Called by the dashboard after every save so the public site shows the change right away.
 * It only drops the cached copy (the next visit refetches from the API), so it needs no login.
 */
export async function POST() {
  revalidateTag(PORTFOLIO_TAG);
  return Response.json({ ok: true });
}
