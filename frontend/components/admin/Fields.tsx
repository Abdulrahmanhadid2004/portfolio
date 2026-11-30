'use client';

import { useState, type KeyboardEvent } from 'react';
import { Icon } from '@/components/Icon';
import { fail, toast, uploadFile } from './api';

export type Field = {
  key: string; label: string; type: string; required?: boolean; i18n?: boolean;
  hint?: string; placeholder?: string; options?: string[]; min?: number; max?: number; collection?: string;
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Values = Record<string, any>;
export type Refs = Record<string, { id: number; name?: { en?: string } ; title?: { en?: string } }[]>;

const safeSrc = (u: string) => (/^\/uploads\/[\w.-]+$/.test(u) || /^https?:\/\//.test(u) ? u : '');
const refLabel = (r?: Refs[string][number]) => (r ? r.name?.en || r.title?.en || `#${r.id}` : '');

/** Empty value of the right shape for a field. */
export function emptyValue(f: Field) {
  if (f.i18n) return f.type === 'list' ? { en: [], ar: [] } : { en: '', ar: '' };
  if (f.type === 'bool') return false;
  if (f.type === 'range') return 0;
  if (['tags', 'list', 'images'].includes(f.type)) return [];
  return '';
}

function TagInput({ value, onChange, label }: { value: string[]; onChange: (v: string[]) => void; label: string }) {
  const [text, setText] = useState('');
  const add = () => {
    const next = [...value];
    text.split(',').map(s => s.trim()).filter(Boolean).forEach(v => { if (!next.includes(v)) next.push(v); });
    onChange(next);
    setText('');
  };
  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); }
    if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1));
  };
  return (
    <div className="tag-input">
      {value.map(t => (
        <span className="chip" key={t}>{t}<button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter(x => x !== t))}>×</button></span>
      ))}
      <input value={text} onChange={e => setText(e.target.value)} onKeyDown={key} onBlur={add} placeholder="Type and press Enter" aria-label={label} />
    </div>
  );
}

function Upload({ value, onChange, kind }: { value: string; onChange: (v: string) => void; kind: 'image' | 'file' }) {
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState('');
  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try { onChange((await uploadFile(file)).url); toast('Uploaded'); } catch (e) { fail(e); } finally { setBusy(false); }
  };
  return (
    <div className={`upload-box${busy ? ' busy' : ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {value && (kind === 'image' ? <img src={safeSrc(value)} alt="" />
        : <a className="file-link" href={safeSrc(value)} target="_blank" rel="noopener"><Icon name="folder" /> {value.split('/').pop()}</a>)}
      <div className="upload-actions">
        <label className="btn btn-ghost btn-sm"><Icon name="upload" />{value ? 'Replace' : 'Upload'}
          <input type="file" hidden accept={kind === 'image' ? 'image/*' : 'application/pdf'} onChange={e => pick(e.target.files?.[0])} />
        </label>
        {value && <button type="button" className="btn btn-ghost btn-sm danger" onClick={() => onChange('')}>Remove</button>}
        {kind === 'image' && <>
          <span className="muted small">or paste a URL:</span>
          <input className="url-in" type="url" placeholder="https://…" value={url} onChange={e => setUrl(e.target.value)}
            onBlur={() => { if (url.trim()) { onChange(url.trim()); setUrl(''); } }} />
        </>}
      </div>
    </div>
  );
}

function Gallery({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const add = async (files: FileList | null) => {
    const next = [...value];
    for (const f of Array.from(files || [])) {
      try { next.push((await uploadFile(f)).url); } catch (e) { fail(e); }
    }
    onChange(next);
  };
  return (
    <div className="gallery-box">
      {value.map(src => (
        // eslint-disable-next-line @next/next/no-img-element
        <div className="thumb" key={src}><img src={safeSrc(src)} alt="" /><button type="button" aria-label="Remove" onClick={() => onChange(value.filter(x => x !== src))}>×</button></div>
      ))}
      <label className="add-thumb"><Icon name="plus" /><input type="file" accept="image/*" multiple hidden onChange={e => { add(e.target.files); e.target.value = ''; }} /></label>
    </div>
  );
}

/** One input for one (language of a) field. */
function Input({ f, value, onChange, refs, lang }: { f: Field; value: Values[string]; onChange: (v: unknown) => void; refs: Refs; lang?: 'en' | 'ar' }) {
  const ph = lang !== 'ar' ? f.placeholder : undefined;
  const v = value ?? '';
  switch (f.type) {
    case 'bool':
      return <span className="switch"><input type="checkbox" checked={!!value} onChange={e => onChange(e.target.checked)} /><span /></span>;
    case 'textarea': case 'longtext':
      return <textarea rows={f.type === 'longtext' ? 9 : 3} value={v} placeholder={ph} onChange={e => onChange(e.target.value)} />;
    case 'list':
      return <textarea rows={4} value={(value || []).join('\n')} placeholder={ph} onChange={e => onChange(e.target.value.split('\n'))} />;
    case 'tags':
      return <TagInput value={value || []} onChange={onChange} label={f.label} />;
    case 'select':
      return <select value={v} onChange={e => onChange(e.target.value)}><option value="">—</option>{f.options!.map(o => <option key={o}>{o}</option>)}</select>;
    case 'ref':
      return (
        <select value={value ?? ''} onChange={e => onChange(e.target.value ? Number(e.target.value) : null)}>
          <option value="">— None —</option>
          {(refs[f.collection!] || []).map(r => <option key={r.id} value={r.id}>{refLabel(r)}</option>)}
        </select>
      );
    case 'range':
      return <div className="range"><input type="range" min={f.min} max={f.max} value={Number(v) || 0} onChange={e => onChange(Number(e.target.value))} /><output>{Number(v) || 0}%</output></div>;
    case 'color':
      return <div className="color"><input type="color" value={v || '#5eead4'} onChange={e => onChange(e.target.value)} /><code>{v || '#5eead4'}</code></div>;
    case 'image': case 'file':
      return <Upload value={v} onChange={onChange} kind={f.type} />;
    case 'images':
      return <Gallery value={value || []} onChange={onChange} />;
    default:
      return <input type={({ url: 'url', email: 'email', month: 'month' } as Record<string, string>)[f.type] || 'text'} value={v} placeholder={ph}
        onChange={e => onChange(e.target.value)} dir={lang === 'ar' ? 'rtl' : undefined} />;
  }
}

function Label({ f, lang }: { f: Field; lang?: 'en' | 'ar' }) {
  return (
    <span className="label">
      {lang !== 'ar' && f.label}{f.required && lang !== 'ar' && <em>*</em>}
      {lang && <b className="lang-tag">{lang === 'ar' ? 'عربي' : 'EN'}</b>}
    </span>
  );
}

/** Renders a list of schema fields bound to `values`. Bilingual fields get EN + عربي side by side. */
export function Fields({ fields, values, onChange, refs = {} }: { fields: Field[]; values: Values; onChange: (key: string, v: unknown) => void; refs?: Refs }) {
  return (
    <>
      {fields.map(f => {
        const hint = f.hint && <small className="hint">{f.hint}</small>;
        if (f.i18n) {
          const cur = values[f.key] || emptyValue(f);
          return (
            <div className="i18n-pair" key={f.key}>
              {(['en', 'ar'] as const).map(lang => (
                <div className="i18n-col" key={lang} dir={lang === 'ar' ? 'rtl' : undefined} lang={lang}>
                  <label className="field"><Label f={f} lang={lang} />
                    <Input f={f} lang={lang} value={cur[lang]} refs={refs} onChange={v => onChange(f.key, { ...cur, [lang]: v })} />
                    {lang === 'en' && hint}
                  </label>
                </div>
              ))}
            </div>
          );
        }
        if (f.type === 'bool') {
          return <label className="field switch-field" key={f.key}><Input f={f} value={values[f.key]} refs={refs} onChange={v => onChange(f.key, v)} />{f.label}</label>;
        }
        const wide = ['image', 'file', 'images', 'tags', 'textarea', 'longtext', 'list'].includes(f.type);
        const Wrapper = ['tags', 'image', 'file', 'images'].includes(f.type) ? 'div' : 'label';
        return (
          <Wrapper className={`field${wide ? ' wide' : ''}`} key={f.key}>
            <Label f={f} /><Input f={f} value={values[f.key]} refs={refs} onChange={v => onChange(f.key, v)} />{hint}
          </Wrapper>
        );
      })}
    </>
  );
}

/** Lists for "list" fields are edited as raw lines; strip blanks before saving. */
export function prepare(fields: Field[], values: Values): Values {
  const out: Values = { ...values };
  const clean = (a: unknown) => (Array.isArray(a) ? a.map(s => String(s).trim()).filter(Boolean) : []);
  for (const f of fields) {
    if (f.type !== 'list') continue;
    out[f.key] = f.i18n ? { en: clean(values[f.key]?.en), ar: clean(values[f.key]?.ar) } : clean(values[f.key]);
  }
  return out;
}
