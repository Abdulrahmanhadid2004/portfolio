import type { Metadata } from 'next';
import Link from 'next/link';
import { makeT, safeUrl, tr } from '@/lib/i18n';
import { getLang, getPortfolio } from '@/lib/server-api';

// Allow time for a sleeping free-tier API to wake up on the very first request.
export const maxDuration = 60;

export async function generateMetadata(): Promise<Metadata> {
  const [data, lang] = await Promise.all([getPortfolio(), getLang()]);
  return { title: data ? makeT(data.texts, lang)('allProjects') : 'Projects' };
}

export default async function ArchivePage() {
  const [data, lang] = await Promise.all([getPortfolio(), getLang()]);
  if (!data) return <main className="archive"><h1>Portfolio is offline</h1></main>;
  const t = makeT(data.texts, lang);
  const rows = [...data.projects].sort((a, b) => String(b.year ?? '').localeCompare(String(a.year ?? '')));

  return (
    <>
      <div className="bg" aria-hidden="true"><div className="bg-glow" /><div className="bg-dots" /></div>
      <main className="archive">
        <Link className="back" href="/"><span className="arr">←</span> {tr(data.settings.name, lang)}</Link>
        <h1>{t('allProjects')}</h1>
        <div className="glass table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>{t('year')}</th><th>{t('projects')}</th>
                <th className="hide-sm">{t('client')}</th><th className="hide-sm">{t('stack')}</th><th>{t('link')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.length ? rows.map(p => {
                const link = safeUrl(p.live_url) || safeUrl(p.repo_url);
                return (
                  <tr key={p.id}>
                    <td className="yr">{p.year}</td>
                    <td className="tt"><Link href={`/#project-${p.id}`}>{tr(p.title, lang)}</Link></td>
                    <td className="hide-sm">{tr(p.client, lang)}</td>
                    <td className="hide-sm"><ul className="tags">{(p.tags || []).map((x: string) => <li key={x}>{x}</li>)}</ul></td>
                    <td>{link ? <a href={link} target="_blank" rel="noopener" dir="ltr">{new URL(link).hostname.replace(/^www\./, '')} ↗</a> : '—'}</td>
                  </tr>
                );
              }) : <tr><td colSpan={5} className="muted">{t('noProjects')}</td></tr>}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
