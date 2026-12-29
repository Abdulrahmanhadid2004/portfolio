import type { Metadata, Viewport } from 'next';
import { Manrope } from 'next/font/google';
import type { CSSProperties, ReactNode } from 'react';
import { fontVars } from '@/lib/fonts';
import { tr, type Row } from '@/lib/i18n';
import { getLang, getPortfolio } from '@/lib/server-api';
import './site.css';

const manrope = Manrope({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--f-site', display: 'swap' });

export async function generateMetadata(): Promise<Metadata> {
  const [data, lang] = await Promise.all([getPortfolio(), getLang()]);
  const s: Partial<Row> = data?.settings ?? {};
  const name = tr(s.name, lang), title = tr(s.title, lang);
  return {
    title: { default: title ? `${name} — ${title}` : name || 'Portfolio', template: `%s — ${name}` },
    description: tr(s.meta_description, lang) || tr(s.tagline, lang),
    openGraph: { title: name, description: tr(s.tagline, lang), type: 'profile' },
  };
}

export const viewport: Viewport = { themeColor: '#0a0b0d', colorScheme: 'dark' };

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [data, lang] = await Promise.all([getPortfolio(), getLang()]);
  const accent = /^#[0-9a-f]{6}$/i.test(data?.settings?.accent ?? '') ? data!.settings.accent : undefined;
  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} className={`${fontVars} ${manrope.variable}`}
      style={accent ? ({ '--accent': accent } as CSSProperties) : undefined}>
      <body>{children}</body>
    </html>
  );
}
