import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { fontVars } from '@/lib/fonts';
import './admin.css';

export const metadata: Metadata = {
  title: 'Dashboard',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={fontVars}>
      <body>{children}</body>
    </html>
  );
}
