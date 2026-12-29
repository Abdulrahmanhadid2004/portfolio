import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { FontLinks, fontVars } from '@/lib/fonts';
import './admin.css';

export const metadata: Metadata = {
  title: 'Dashboard',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={fontVars}>
      <head><FontLinks /></head>
      <body>{children}</body>
    </html>
  );
}
