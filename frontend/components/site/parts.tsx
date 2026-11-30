'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { safeUrl } from '@/lib/i18n';

/** Plain text → paragraphs and "- " bullet lists (no HTML injection). */
export function RichText({ text, className }: { text: string; className?: string }) {
  const blocks = String(text ?? '').trim().split(/\n{2,}/).filter(Boolean);
  return (
    <div className={className}>
      {blocks.map((block, i) => {
        const lines = block.split('\n');
        if (lines.every(l => /^\s*[-•]\s+/.test(l))) {
          return <ul key={i}>{lines.map((l, j) => <li key={j}>{l.replace(/^\s*[-•]\s+/, '')}</li>)}</ul>;
        }
        return <p key={i}>{lines.flatMap((l, j) => (j ? [<br key={`b${j}`} />, l] : [l]))}</p>;
      })}
    </div>
  );
}

export function Tags({ list }: { list?: string[] }) {
  if (!list?.length) return null;
  return <ul className="tags">{list.map(x => <li key={x}>{x}</li>)}</ul>;
}

/** Gradient cover for projects without an image, kept in the teal–blue range. */
export function Placeholder({ title }: { title: string }) {
  let h = 0;
  for (const c of String(title)) h = (h * 31 + c.charCodeAt(0)) % 360;
  h = 165 + (h % 70);
  const letters = String(title).split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return <div className="ph" style={{ ['--h' as string]: h }}><span>{letters}</span></div>;
}

export function Img({ src, className, alt = '' }: { src?: string | null; className: string; alt?: string }) {
  const u = safeUrl(src);
  // eslint-disable-next-line @next/next/no-img-element
  return u ? <img className={className} src={u} alt={alt} loading="lazy" /> : null;
}

/** Word that types itself out, deletes, and types again. */
function TypingWord({ word }: { word: string }) {
  const chars = [...word];
  const [count, setCount] = useState(chars.length);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let i = chars.length, dir = -1, timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      i += dir;
      setCount(i);
      let wait = dir < 0 ? 70 : 110;
      if (i <= 0) { dir = 1; wait = 500; }
      if (i >= chars.length) { dir = -1; wait = 2600; }
      timer = setTimeout(tick, wait);
    };
    timer = setTimeout(tick, 2200);
    return () => clearTimeout(timer);
  }, [word]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <span className="type">
      <span className="ghost">{word}</span>
      <span className="typed" aria-hidden="true">{chars.slice(0, count).join('')}</span>
    </span>
  );
}

/** "I [design] and {develop} web apps." → selection box on [..], typing caret on {..} */
export function Headline({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const re = /\[([^\]]+)\]|\{([^}]+)\}/g;
  let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(m[1]
      ? <span className="sel" key={k++}>{m[1]}<span className="sel-box" aria-hidden="true"><i /><i /><i /><i /></span>
          <svg className="sel-cursor" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l16 9-7 2-3 7z" /></svg></span>
      : <TypingWord key={k++} word={m[2]} />);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <h1 className="headline">{parts}</h1>;
}

/** Fade sections in as they scroll into view, and light up cards under the cursor. */
export function useSiteEffects() {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    const reveal = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
    }), { threshold: 0.06 });
    document.querySelectorAll('.section').forEach(s => reveal.observe(s));

    const move = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest?.('.spot') as HTMLElement | null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointermove', move, { passive: true });
    requestAnimationFrame(() => document.body.classList.add('ready'));

    // Count one visit per browser session.
    try {
      if (!sessionStorage.getItem('seen')) {
        sessionStorage.setItem('seen', '1');
        fetch('/api/track', { method: 'POST', headers: { Accept: 'application/json' } }).catch(() => {});
      }
    } catch { /* storage blocked */ }
  }, []);
}
