'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Icon } from '@/components/Icon';
import { api, onToast, setUnauthorizedHandler } from './api';
import type { Field } from './Fields';
import { Account, CollectionPage, Media, Messages, Overview, Profile, Texts } from './pages';

export type Schema = {
  collections: Record<string, { label: string; singular: string; icon: string; columns: string[]; intro?: string; fields: Field[] }>;
  settings: { group: string; fields: Field[] }[];
};

const menuOrder = ['projects', 'experiences', 'experience-groups', 'education', 'skills', 'services', 'certifications', 'testimonials'];

export default function AdminApp({ slug }: { slug: string[] }) {
  const [me, setMe] = useState<{ email: string } | null | undefined>(undefined);
  const [schema, setSchema] = useState<Schema | null>(null);
  const [unread, setUnread] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; msg: string; kind: string; out?: boolean }[]>([]);

  useEffect(() => {
    onToast(t => {
      setToasts(list => [...list, t]);
      setTimeout(() => setToasts(list => list.map(x => (x.id === t.id ? { ...x, out: true } : x))), 2800);
      setTimeout(() => setToasts(list => list.filter(x => x.id !== t.id)), 3200);
    });
    setUnauthorizedHandler(() => setMe(null));
    api<{ email: string }>('/me').then(setMe).catch(() => setMe(null));
  }, []);

  const refreshBadge = useCallback(() => {
    api<{ unread: number }>('/admin/stats').then(s => setUnread(s.unread)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!me) return;
    if (!schema) api<Schema>('/admin/schema').then(setSchema).catch(() => {});
    refreshBadge();
  }, [me, schema, refreshBadge]);

  useEffect(() => { setMenuOpen(false); }, [slug]);

  if (me === undefined) return <div className="loading full"><span /></div>;
  if (!me) return <Login onDone={setMe} />;
  if (!schema) return <div className="loading full"><span /></div>;

  const path = slug[0] || '';
  const cols = Object.keys(schema.collections).sort((a, b) => menuOrder.indexOf(a) - menuOrder.indexOf(b));
  type Route = { path: string; label: string; icon: string; badge?: boolean } | { sep: string };
  const routes: Route[] = [
    { path: '', label: 'Overview', icon: 'home' },
    { path: 'profile', label: 'Profile & settings', icon: 'user' },
    { path: 'texts', label: 'Site texts (EN / AR)', icon: 'type' },
    { sep: 'Content' },
    ...cols.map(k => ({ path: k, label: schema.collections[k].label, icon: schema.collections[k].icon })),
    { sep: 'Inbox & files' },
    { path: 'messages', label: 'Messages', icon: 'mail', badge: true },
    { path: 'media', label: 'Media library', icon: 'image' },
    { path: 'account', label: 'Account', icon: 'lock' },
  ];
  const current = routes.find(r => 'path' in r && r.path === path) as { label: string } | undefined;
  const title = current?.label ?? 'Not found';

  let view;
  if (path === '') view = <Overview schema={schema} />;
  else if (path === 'profile') view = <Profile schema={schema} />;
  else if (path === 'texts') view = <Texts />;
  else if (path === 'messages') view = <Messages openId={Number(slug[1]) || undefined} onChange={refreshBadge} />;
  else if (path === 'media') view = <Media />;
  else if (path === 'account') view = <Account email={me.email} />;
  else if (schema.collections[path]) view = <CollectionPage key={path} name={path} schema={schema} />;
  else view = <div className="empty">This page does not exist.</div>;

  const logout = async () => { await api('/logout', { method: 'POST' }).catch(() => {}); setMe(null); };

  return (
    <div className={`app${menuOpen ? ' menu-open' : ''}`}>
      <title>{`${title} · Dashboard`}</title>
      <aside className="sidebar">
        <Link className="brand" href="/admin"><Icon name="code" className="brand-icon" /><span>Portfolio<small>Dashboard</small></span></Link>
        <nav id="menu" aria-label="Dashboard">
          {routes.map((r, i) => 'sep' in r
            ? <p className="menu-sep" key={i}>{r.sep}</p>
            : <Link key={r.path} href={`/admin${r.path ? `/${r.path}` : ''}`} className={r.path === path ? 'active' : ''}>
                <Icon name={r.icon} /><span>{r.label}</span>{r.badge && unread > 0 && <b className="pill">{unread}</b>}
              </Link>)}
        </nav>
        <div className="sidebar-foot">
          <span className="user">{me.email}</span>
          <button className="btn btn-ghost btn-sm" onClick={logout}>Sign out</button>
        </div>
      </aside>
      <div className="scrim" onClick={() => setMenuOpen(false)} />
      <div className="workspace">
        <header className="topbar">
          <button className="icon-btn menu-toggle" aria-label="Open menu" onClick={() => setMenuOpen(o => !o)}>☰</button>
          <h1>{title}</h1>
          <a className="btn btn-ghost btn-sm" href="/" target="_blank" rel="noopener">View site ↗</a>
        </header>
        <main className="view">{view}</main>
      </div>
      <div className="toasts" aria-live="polite">
        {toasts.map(t => <div key={t.id} className={`toast ${t.kind}${t.out ? ' out' : ''}`}>{t.msg}</div>)}
      </div>
    </div>
  );
}

function Login({ onDone }: { onDone: (me: { email: string }) => void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setError(''); setBusy(true);
    try {
      onDone(await api<{ email: string }>('/login', { method: 'POST', body: { email: f.get('email'), password: f.get('password') } }));
    } catch (err) {
      setError((err as Error).message);
    } finally { setBusy(false); }
  }
  return (
    <main className="login">
      <title>Sign in · Dashboard</title>
      <form className="login-card" onSubmit={submit}>
        <span className="login-icon"><Icon name="code" /></span>
        <h1>Welcome back</h1>
        <p className="muted">Sign in to manage your portfolio.</p>
        <label>Email<input name="email" type="email" required autoComplete="username" autoFocus /></label>
        <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
        <p className="error" role="alert">{error}</p>
        <button className="btn btn-primary btn-block" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </main>
  );
}
