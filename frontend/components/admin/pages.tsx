'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Icon } from '@/components/Icon';
import { api, fail, toast, uploadFile } from './api';
import type { Schema } from './AdminApp';
import { emptyValue, Fields, prepare, type Field, type Refs, type Values } from './Fields';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any> & { id: number; visible: boolean };

const en = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? (v as { en?: string }).en ?? '' : (v as string) ?? '');
const safeSrc = (u: string) => (/^\/uploads\/[\w.-]+$/.test(u || '') || /^https?:\/\//.test(u || '') ? u : '');

function Loading() { return <div className="loading"><span /></div>; }

function useLoad<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const reload = useCallback(() => api<T>(path).then(setData).catch(e => setError(e.message)), [path]);
  useEffect(() => { reload(); }, [reload]);
  return { data, error, reload, setData };
}

async function loadRefs(fields: Field[]): Promise<Refs> {
  const refs: Refs = {};
  for (const f of fields) if (f.type === 'ref' && f.collection && !refs[f.collection]) refs[f.collection] = await api(`/admin/content/${f.collection}`);
  return refs;
}

// ---------------- Overview ----------------
type Stats = { counts: Record<string, number>; unread: number; days: { day: string; count: number }[]; total_views: number;
  recent: { id: number; name: string; subject: string | null; read_at: string | null; created_at: string }[] };

export function Overview({ schema }: { schema: Schema }) {
  const { data: s, error } = useLoad<Stats>('/admin/stats');
  if (error) return <div className="empty">{error}</div>;
  if (!s) return <Loading />;
  const max = Math.max(1, ...s.days.map(d => d.count));
  const week = s.days.slice(-7).reduce((a, d) => a + d.count, 0);
  const Card = ({ label, value, href, icon }: { label: string; value: number; href: string; icon: string }) => (
    <Link className="stat" href={href}><span className="stat-icon"><Icon name={icon} /></span><span className="stat-label">{label}</span><strong>{value}</strong></Link>
  );
  return (
    <>
      <div className="stat-grid">
        <Card label="Visits · last 7 days" value={week} href="/admin" icon="eye" />
        <Card label="Unread messages" value={s.unread} href="/admin/messages" icon="mail" />
        <Card label="Projects" value={s.counts.projects} href="/admin/projects" icon="folder" />
        <Card label="Positions" value={s.counts.experiences} href="/admin/experiences" icon="briefcase" />
      </div>
      <div className="grid-2">
        <section className="panel">
          <header className="panel-head"><h2>Site visits</h2><span className="muted">Last 14 days · {s.total_views} all time</span></header>
          <div className="chart" role="img" aria-label="Daily visits for the last 14 days">
            {s.days.map(d => (
              <div className="col" key={d.day} title={`${d.day}: ${d.count} visits`}>
                <span className="val">{d.count || ''}</span><i style={{ height: `${(d.count / max) * 100}%` }} /><span className="lbl">{d.day.slice(8)}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="panel">
          <header className="panel-head"><h2>Recent messages</h2><Link className="link" href="/admin/messages">View all</Link></header>
          {s.recent.length ? (
            <ul className="mini-list">{s.recent.map(m => (
              <li key={m.id} className={m.read_at ? '' : 'unread'}>
                <Link href={`/admin/messages/${m.id}`}><strong>{m.name}</strong><span>{m.subject || 'No subject'}</span><time>{m.created_at.slice(0, 10)}</time></Link>
              </li>
            ))}</ul>
          ) : <div className="empty small">No messages yet. They show up here when someone uses your contact form.</div>}
        </section>
      </div>
      <section className="panel">
        <header className="panel-head"><h2>Content</h2></header>
        <div className="content-grid">
          {Object.entries(schema.collections).map(([k, c]) => (
            <Link key={k} className="content-tile" href={`/admin/${k}`}><Icon name={c.icon} /><span>{c.label}</span><b>{s.counts[k]}</b></Link>
          ))}
        </div>
      </section>
    </>
  );
}

// ---------------- Profile & settings ----------------
export function Profile({ schema }: { schema: Schema }) {
  const { data, error, setData } = useLoad<Values>('/admin/settings');
  const [busy, setBusy] = useState(false);
  if (error) return <div className="empty">{error}</div>;
  if (!data) return <Loading />;
  const all = schema.settings.flatMap(g => g.fields);
  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try { setData(await api<Values>('/admin/settings', { method: 'PUT', body: prepare(all, data) })); toast('Profile saved'); }
    catch (err) { fail(err); } finally { setBusy(false); }
  };
  return (
    <form className="profile" onSubmit={save} noValidate>
      {schema.settings.map(g => (
        <section className="panel" key={g.group}>
          <header className="panel-head"><h2>{g.group}</h2></header>
          <div className="form-grid"><Fields fields={g.fields} values={data} onChange={(k, v) => setData({ ...data, [k]: v })} /></div>
        </section>
      ))}
      <div className="sticky-save"><span className="muted small">Changes go live as soon as you save.</span>
        <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button></div>
    </form>
  );
}

// ---------------- Site texts ----------------
type TextsResp = { groups: { group: string; items: { key: string; en: string; ar: string }[] }[]; values: Record<string, { en: string; ar: string }> };

export function Texts() {
  const { data, error, setData } = useLoad<TextsResp>('/admin/texts');
  if (error) return <div className="empty">{error}</div>;
  if (!data) return <Loading />;
  const set = (key: string, lang: 'en' | 'ar', v: string) =>
    setData({ ...data, values: { ...data.values, [key]: { ...(data.values[key] ?? { en: '', ar: '' }), [lang]: v } } });
  const save = async (e: FormEvent) => {
    e.preventDefault();
    try { await api('/admin/texts', { method: 'PUT', body: data.values }); toast('Texts saved'); } catch (err) { fail(err); }
  };
  return (
    <form onSubmit={save}>
      <p className="intro">Every fixed word on your site — menu items, headings, buttons, form labels. Leave a box empty to use the default shown in grey.</p>
      {data.groups.map(g => (
        <section className="panel" key={g.group}>
          <header className="panel-head"><h2>{g.group}</h2></header>
          <div className="texts-table">
            <div className="texts-head"><span>EN</span><span dir="rtl">عربي</span></div>
            {g.items.map(it => (
              <div className="texts-row" key={it.key}>
                <input value={data.values[it.key]?.en || ''} placeholder={it.en} aria-label={`${it.key} English`} onChange={e => set(it.key, 'en', e.target.value)} />
                <input dir="rtl" lang="ar" value={data.values[it.key]?.ar || ''} placeholder={it.ar} aria-label={`${it.key} Arabic`} onChange={e => set(it.key, 'ar', e.target.value)} />
              </div>
            ))}
          </div>
        </section>
      ))}
      <div className="sticky-save"><span className="muted small">Empty boxes use the default text.</span><button className="btn btn-primary" type="submit">Save texts</button></div>
    </form>
  );
}

// ---------------- Collections (projects, experience, …) ----------------
export function CollectionPage({ name, schema }: { name: string; schema: Schema }) {
  const c = schema.collections[name];
  const [items, setItems] = useState<Row[] | null>(null);
  const [refs, setRefs] = useState<Refs>({});
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const dragId = useRef<number | null>(null);

  const reload = useCallback(async () => {
    try {
      const [list, r] = await Promise.all([api<Row[]>(`/admin/content/${name}`), loadRefs(c.fields)]);
      setItems(list); setRefs(r);
    } catch (e) { fail(e); }
  }, [name, c.fields]);
  useEffect(() => { reload(); }, [reload]);

  if (!items) return <Loading />;
  const fieldMap = Object.fromEntries(c.fields.map(f => [f.key, f]));
  const thumbKey = c.fields.find(f => f.type === 'image')?.key;
  const shown = items.filter(it => !q || JSON.stringify(it).toLowerCase().includes(q.toLowerCase()));

  const cell = (it: Row, key: string) => {
    const f = fieldMap[key], v = it[key];
    if (f?.type === 'ref') return en((refs[f.collection!] || []).find(r => r.id === v)?.name) || '—';
    if (f?.type === 'bool') return v ? <span className="tag on">Yes</span> : <span className="muted">—</span>;
    if (f?.type === 'range') return <><span className="meter"><i style={{ width: `${Number(v) || 0}%` }} /></span><span className="small muted">{v}%</span></>;
    return en(v) || '—';
  };

  const toggle = async (it: Row) => {
    try { await api(`/admin/content/${name}/${it.id}`, { method: 'PUT', body: { ...it, visible: !it.visible } }); toast(it.visible ? 'Hidden from site' : 'Now visible'); reload(); }
    catch (e) { fail(e); }
  };
  const remove = async (it: Row) => {
    if (!confirm(`Delete "${en(it[c.columns[0]])}"? This can't be undone.`)) return;
    try { await api(`/admin/content/${name}/${it.id}`, { method: 'DELETE' }); toast('Deleted'); reload(); } catch (e) { fail(e); }
  };
  const drop = async (targetId: number) => {
    const from = dragId.current;
    dragId.current = null;
    if (from == null || from === targetId) return;
    const list = [...items];
    const a = list.findIndex(x => x.id === from), b = list.findIndex(x => x.id === targetId);
    list.splice(b, 0, ...list.splice(a, 1));
    setItems(list);
    try { await api(`/admin/content/${name}/reorder`, { method: 'POST', body: { ids: list.map(x => x.id) } }); toast('Order saved'); }
    catch (e) { fail(e); reload(); }
  };

  return (
    <>
      {c.intro && <p className="intro">{c.intro}</p>}
      <div className="toolbar">
        <input className="search" type="search" placeholder={`Search ${c.label.toLowerCase()}…`} aria-label="Search" value={q} onChange={e => setQ(e.target.value)} />
        <span className="muted small">{items.length} item{items.length === 1 ? '' : 's'} · drag rows to reorder</span>
        <div className="grow" />
        <button className="btn btn-primary" onClick={() => setEditing('new')}><Icon name="plus" /> New {c.singular.toLowerCase()}</button>
      </div>
      {items.length ? (
        <div className="panel table-wrap">
          <table className="table">
            <thead><tr><th className="w-grip" />{c.columns.map(k => <th key={k}>{fieldMap[k]?.label || k}</th>)}<th className="w-actions" /></tr></thead>
            <tbody>
              {shown.map(it => (
                <tr key={it.id} draggable className={it.visible ? '' : 'hidden-row'}
                  onDragStart={() => { dragId.current = it.id; }} onDragOver={e => e.preventDefault()} onDrop={() => drop(it.id)}
                  onClick={e => { if (!(e.target as Element).closest('button, .grip')) setEditing(it); }}>
                  <td className="grip" title="Drag to reorder"><Icon name="grip" /></td>
                  {c.columns.map((k, i) => (
                    <td key={k}>{i === 0 ? (
                      <div className="first-cell">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {thumbKey && (safeSrc(it[thumbKey]) ? <img src={safeSrc(it[thumbKey])} alt="" /> : <span className="noimg" />)}
                        <strong>{en(it[k])}</strong>{!it.visible && <span className="tag">Hidden</span>}
                      </div>
                    ) : cell(it, k)}</td>
                  ))}
                  <td className="actions">
                    <button className="icon-btn" title={it.visible ? 'Hide from site' : 'Show on site'} onClick={() => toggle(it)}><Icon name={it.visible ? 'eye' : 'eyeOff'} /></button>
                    <button className="icon-btn" title="Edit" onClick={() => setEditing(it)}><Icon name="edit" /></button>
                    <button className="icon-btn danger" title="Delete" onClick={() => remove(it)}><Icon name="trash" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty"><span className="empty-icon"><Icon name={c.icon} /></span><h3>No {c.label.toLowerCase()} yet</h3>
          <p>Add your first {c.singular.toLowerCase()} and it will appear on your site.</p></div>
      )}
      {editing && (
        <Editor title={`${editing === 'new' ? 'New' : 'Edit'} ${c.singular.toLowerCase()}`} fields={c.fields} refs={refs}
          item={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSave={async values => {
            if (editing === 'new') await api(`/admin/content/${name}`, { method: 'POST', body: values });
            else await api(`/admin/content/${name}/${editing.id}`, { method: 'PUT', body: values });
            toast(editing === 'new' ? `${c.singular} added` : 'Changes saved');
            setEditing(null);
            reload();
          }} />
      )}
    </>
  );
}

function Editor({ title, fields, refs, item, onClose, onSave }: {
  title: string; fields: Field[]; refs: Refs; item: Row | null; onClose: () => void; onSave: (v: Values) => Promise<void>;
}) {
  const [values, setValues] = useState<Values>(() => {
    const v: Values = { visible: item?.visible ?? true };
    for (const f of fields) v[f.key] = item?.[f.key] ?? emptyValue(f);
    return v;
  });
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    requestAnimationFrame(() => setOpen(true));
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [onClose]);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try { await onSave(prepare(fields, values)); } catch (err) { fail(err); } finally { setBusy(false); }
  };
  return (
    <div className={`drawer-wrap${open ? ' open' : ''}`}>
      <div className="drawer-backdrop" onClick={onClose} />
      <section className="drawer" role="dialog" aria-modal="true" aria-label={title}>
        <header className="drawer-head"><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close">✕</button></header>
        <form id="drawer-form" className="drawer-body" onSubmit={submit} noValidate>
          <Fields fields={fields} values={values} refs={refs} onChange={(k, v) => setValues(s => ({ ...s, [k]: v }))} />
        </form>
        <footer className="drawer-foot">
          <label className="switch"><input type="checkbox" checked={values.visible} onChange={e => setValues(s => ({ ...s, visible: e.target.checked }))} /><span /> Visible on site</label>
          <div className="grow" />
          <button className="btn btn-ghost" type="button" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" type="submit" form="drawer-form" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        </footer>
      </section>
    </div>
  );
}

// ---------------- Messages ----------------
type Msg = { id: number; name: string; email: string; subject: string | null; body: string; read_at: string | null; created_at: string };

export function Messages({ openId, onChange }: { openId?: number; onChange: () => void }) {
  const { data: list, error, setData, reload } = useLoad<Msg[]>('/admin/messages');
  const [sel, setSel] = useState<number | undefined>(openId);
  const current = list?.find(m => m.id === (sel ?? list[0]?.id));

  useEffect(() => {
    if (!current || current.read_at || !list) return;
    api(`/admin/messages/${current.id}`, { method: 'PATCH', body: { read: true } })
      .then(() => { setData(list.map(m => (m.id === current.id ? { ...m, read_at: new Date().toISOString() } : m))); onChange(); })
      .catch(() => {});
  }, [current?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <div className="empty">{error}</div>;
  if (!list) return <Loading />;
  if (!list.length) return <div className="empty"><span className="empty-icon"><Icon name="mail" /></span><h3>Inbox is empty</h3><p>Messages sent from your site&apos;s contact form will appear here.</p></div>;

  const markUnread = async (m: Msg) => {
    await api(`/admin/messages/${m.id}`, { method: 'PATCH', body: { read: false } }).catch(fail);
    setData(list.map(x => (x.id === m.id ? { ...x, read_at: null } : x))); onChange(); toast('Marked as unread');
  };
  const remove = async (m: Msg) => {
    if (!confirm('Delete this message?')) return;
    await api(`/admin/messages/${m.id}`, { method: 'DELETE' }).catch(fail);
    toast('Message deleted'); setSel(undefined); reload(); onChange();
  };

  return (
    <div className="inbox panel">
      <ul className="inbox-list">
        {list.map(m => (
          <li key={m.id} className={`${m.read_at ? '' : 'unread'}${m.id === current?.id ? ' active' : ''}`}>
            <button onClick={() => { setSel(m.id); history.replaceState(null, '', `/admin/messages/${m.id}`); }}>
              <span className="row"><strong>{m.name}</strong><time>{m.created_at.slice(5, 10)}</time></span>
              <span className="subj">{m.subject || 'No subject'}</span><span className="prev">{m.body.slice(0, 90)}</span>
            </button>
          </li>
        ))}
      </ul>
      {current && (
        <article className="msg">
          <header className="msg-head">
            <div>
              <h2>{current.subject || 'No subject'}</h2>
              <p><strong>{current.name}</strong> · <a className="link" href={`mailto:${current.email}`}>{current.email}</a></p>
              <time className="muted small">{new Date(current.created_at).toLocaleString()}</time>
            </div>
            <div className="msg-actions">
              <a className="btn btn-primary btn-sm" href={`mailto:${current.email}?subject=${encodeURIComponent(`Re: ${current.subject || 'Your message'}`)}`}>Reply</a>
              <button className="btn btn-ghost btn-sm" onClick={() => markUnread(current)}>Mark unread</button>
              <button className="btn btn-ghost btn-sm danger" onClick={() => remove(current)}>Delete</button>
            </div>
          </header>
          <div className="msg-body">{current.body.split('\n').map((l, i) => <p key={i}>{l}</p>)}</div>
        </article>
      )}
    </div>
  );
}

// ---------------- Media library ----------------
export function Media() {
  const { data: files, error, reload } = useLoad<{ url: string; size: number }[]>('/admin/uploads');
  if (error) return <div className="empty">{error}</div>;
  if (!files) return <Loading />;
  const kb = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`);
  const upload = async (list: FileList | null) => {
    for (const f of Array.from(list || [])) { try { await uploadFile(f); } catch (e) { fail(e); } }
    toast('Upload complete'); reload();
  };
  const remove = async (url: string) => {
    if (!confirm('Delete this file? Anything using it will show a broken image.')) return;
    await api(`/admin/uploads/${encodeURIComponent(url.split('/').pop()!)}`, { method: 'DELETE' }).catch(fail);
    toast('File deleted'); reload();
  };
  return (
    <>
      <div className="toolbar"><span className="muted small">{files.length} file{files.length === 1 ? '' : 's'}</span><div className="grow" />
        <label className="btn btn-primary"><Icon name="upload" /> Upload files
          <input type="file" multiple accept="image/*,application/pdf" hidden onChange={e => { upload(e.target.files); e.target.value = ''; }} /></label>
      </div>
      {files.length ? (
        <ul className="media-grid">
          {files.map(f => (
            <li key={f.url}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <div className="media-prev">{f.url.endsWith('.pdf') ? <span className="pdf">PDF</span> : <img src={f.url} alt="" loading="lazy" />}</div>
              <div className="media-meta"><span className="small muted">{kb(f.size)}</span>
                <button className="icon-btn" title="Copy link" onClick={async () => { await navigator.clipboard.writeText(location.origin + f.url); toast('Link copied'); }}><Icon name="copy" /></button>
                <button className="icon-btn danger" title="Delete" onClick={() => remove(f.url)}><Icon name="trash" /></button>
              </div>
            </li>
          ))}
        </ul>
      ) : <div className="empty"><span className="empty-icon"><Icon name="image" /></span><h3>No files yet</h3><p>Images you upload in any form are stored here too.</p></div>}
    </>
  );
}

// ---------------- Account ----------------
export function Account({ email }: { email: string }) {
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    try {
      await api('/admin/password', { method: 'POST', body: { current: f.get('current'), next: f.get('next'), next_confirmation: f.get('confirm') } });
      form.reset(); toast('Password updated');
    } catch (err) { fail(err); }
  };
  return (
    <section className="panel narrow">
      <header className="panel-head"><h2>Change password</h2><span className="muted small">{email}</span></header>
      <form onSubmit={submit} className="form-grid one">
        <label className="field"><span className="label">Current password</span><input type="password" name="current" required autoComplete="current-password" /></label>
        <label className="field"><span className="label">New password</span><input type="password" name="next" required minLength={8} autoComplete="new-password" /><small className="hint">At least 8 characters.</small></label>
        <label className="field"><span className="label">Confirm new password</span><input type="password" name="confirm" required autoComplete="new-password" /></label>
        <div><button className="btn btn-primary">Update password</button></div>
      </form>
    </section>
  );
}
