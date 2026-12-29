'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Icon } from '@/components/Icon';
import { fmtMonth, fmtRange, initials, makeT, safeUrl, tr, trList, type Lang, type Portfolio as Data, type Row } from '@/lib/i18n';
import { Img, Placeholder, RichText, Tags, useSiteEffects } from './parts';

const pad = (n: number) => String(n).padStart(2, '0');

export default function Portfolio({ data, lang }: { data: Data; lang: Lang }) {
  const s = data.settings;
  const t = useMemo(() => makeT(data.texts, lang), [data.texts, lang]);
  const L = (v: Row[string]) => tr(v, lang);
  useSiteEffects();

  const name = L(s.name), title = L(s.title), first = name.split(' ')[0] || '';
  const avatar = safeUrl(s.avatar);
  const resume = safeUrl(lang === 'ar' && s.resume_ar ? s.resume_ar : s.resume);
  const location = L(s.location);
  const logo = L(s.logo_text);

  const shown = {
    projects: data.projects.length > 0, experience: data.experiences.length > 0, services: data.services.length > 0,
    skills: data.skills.length > 0, education: data.education.length + data.certifications.length > 0,
    testimonials: data.testimonials.length > 0,
  };
  const order = ['about', 'projects', 'experience', 'services', 'skills', 'education', 'testimonials', 'contact']
    .filter(id => id === 'about' || id === 'contact' || shown[id as keyof typeof shown]);
  const num = (id: string) => pad(order.indexOf(id) + 1);
  const navIds = ['about', 'projects', 'experience', 'skills', 'contact'].filter(id => order.includes(id));

  // ----- Nav state -----
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState('');
  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 30);
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    const obs = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: '-40% 0px -55% 0px' });
    navIds.forEach(id => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => { removeEventListener('scroll', onScroll); obs.disconnect(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { document.body.classList.toggle('menu-open', menuOpen); }, [menuOpen]);

  const switchLang = () => {
    document.cookie = `lang=${lang === 'ar' ? 'en' : 'ar'}; path=/; max-age=31536000; samesite=lax`;
    location_reload();
  };

  // ----- Projects -----
  const featured = data.projects.filter(p => p.featured);
  const baseProjects = featured.length ? featured : data.projects.slice(0, 6);
  const cats = [...new Set(baseProjects.map(p => L(p.category)).filter(Boolean))];
  const [filter, setFilter] = useState('all');
  const projects = filter === 'all' ? baseProjects : baseProjects.filter(p => L(p.category) === filter);
  const [openId, setOpenId] = useState<number | null>(null);
  const openProject = data.projects.find(p => p.id === openId);
  useEffect(() => {
    const m = location_hash().match(/^#project-(\d+)$/);
    if (m) setOpenId(Number(m[1]));
  }, []);

  const palette = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [scene, setScene] = useState(0);
  const [paused, setPaused] = useState(false);
  const ar = lang === 'ar';
  const looks = ar ? ['نيون','شفق','غروب'] : ['Neon','Aurora','Sunset'];
  function searchProjects() {
    setMenuOpen(false);
    setQuery('');
    palette.current?.showModal();
    palette.current?.querySelector('input')?.focus();
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
        e.preventDefault();
        searchProjects();
      }
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, []);
  const matches = data.projects.filter(p => [p.title.en,p.title.ar,L(p.category),...(p.tags || [])]
    .join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  function choose(id: number) {
    palette.current?.close();
    setOpenId(id);
  }

  // ----- Experience groups -----
  const groups = data.experience_groups
    .map(g => ({ ...g, jobs: data.experiences.filter(x => x.experience_group_id === g.id) }))
    .filter(g => g.jobs.length);
  const ungrouped = data.experiences.filter(x => !groups.some(g => g.jobs.includes(x)));
  const tabs: (Row & { jobs: Row[] })[] = groups.length
    ? [...groups, ...(ungrouped.length ? [{ id: -1, name: { en: t('otherGroup') }, icon: 'bolt', jobs: ungrouped }] : [])]
    : [];
  const [tabId, setTabId] = useState<number | null>(null);
  const currentTab = tabs.find(g => g.id === tabId) || tabs[0];
  const jobs = currentTab ? currentTab.jobs : data.experiences;

  // ----- Skills grouped by category -----
  const skillGroups: Record<string, Row[]> = {};
  for (const sk of data.skills) (skillGroups[L(sk.category) || '—'] ||= []).push(sk);


  const stats = trList(s.stats, lang);
  const socials = (['github', 'linkedin', 'x', 'instagram', 'dribbble', 'website'] as const)
    .map(k => [k, safeUrl(s[k])] as const).filter(([, u]) => u);

  return (
    <>
      <a className="skip" href="#content">{t('skip')}</a>
      <div className="bg" aria-hidden="true"><div className="bg-glow" /><div className="bg-dots" /></div>

      <header className={`topnav${scrolled ? ' scrolled' : ''}`}>
        <a className="logo" href="#top">
          <span className="logo-mark">{initials(s.name?.en || name)}</span>
          <span className="logo-text">{logo || (lang === 'ar' ? first : <>{first.toLowerCase()}<em>.dev</em></>)}</span>
        </a>
        <nav aria-label="Sections">
          <ul>{navIds.map(id => (
            <li key={id}><a href={`#${id}`} className={active === id ? 'active' : ''} onClick={() => setMenuOpen(false)}>{t(id)}</a></li>
          ))}</ul>
        </nav>
        <button className="finder" onClick={searchProjects} aria-label={ar?'بحث بالمشاريع':'Search projects'}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg><kbd dir="ltr">Ctrl K</kbd>
        </button>
        {s.show_language_switch !== false && (
          <button className="lang-btn" type="button" lang={lang === 'ar' ? 'en' : 'ar'} onClick={switchLang}>{t('langSwitch')}</button>
        )}
        <a className="btn btn-sm btn-glass nav-cta" href="#contact">{t('getInTouch')}</a>
        <button className="menu-btn" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(o => !o)}><span /><span /></button>
      </header>

      <main id="content">
        <section className="hero" id="top" data-scene={scene} data-paused={paused}>
          <Sky paused={paused} />
          <div className="hero-inner">
            <p className="specialty">{ar?'تطوير البرمجيات والذكاء الاصطناعي':'Software Development & AI'}</p>
            <h1 className="identity">{name}</h1>
            <p className="hero-sub">{L(s.hero_headline).replace(/[{}[\]]/g,'') || L(s.tagline)}</p>
            <div className="hero-cta">
              <a className="btn btn-primary" href="#projects">{t('viewProjects')} <span className="arr">→</span></a>
              {resume
                ? <a className="btn btn-glass" href={resume} target="_blank" rel="noopener"><Icon name="download" />{t('resume')}</a>
                : <a className="btn btn-glass" href="#contact">{t('getInTouch')}</a>}
            </div>
            {s.available && <p className="badge"><span className="dot" /><span>{t('available')}</span></p>}
          </div>
          <div className="horizon" aria-hidden="true" />
          <div className="scene-tools">
            {looks.map((label,i)=><button key={i} aria-pressed={scene===i} onClick={()=>setScene(i)}><i/>{label}</button>)}
            <button onClick={()=>setPaused(!paused)} aria-label={paused?(ar?'تشغيل الحركة':'Play motion'):(ar?'إيقاف الحركة':'Pause motion')}>{paused?'▶':'Ⅱ'}</button>
          </div>
          <a className="down" href="#about" aria-label={t('about')}>↓</a>
        </section>

        <section id="about" className="section">
          <div className="wrap">
            <p className="eyebrow"><span className="num">{num('about')}</span><span>{t('about')}</span></p>
            <div className="about-grid">
              <div><p className="intro">{L(s.tagline)}</p><RichText className="prose big" text={L(s.about)} /></div>
              <aside className="glass about-card">
                <div className="about-card-head">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {avatar ? <img src={avatar} alt="" /> : <span className="avatar-lg">{initials(s.name?.en || name)}</span>}
                  <div><strong>{name}</strong><span>{title}</span></div>
                </div>
                <dl>
                  {title && <div><dt>{t('role')}</dt><dd>{title}</dd></div>}
                  {location && <div><dt>{t('based')}</dt><dd>{location}</dd></div>}
                  {s.email && <div><dt>{t('email')}</dt><dd><a href={`mailto:${s.email}`} dir="ltr">{s.email}</a></dd></div>}
                  <div><dt>{t('status')}</dt><dd><span className={`status${s.available ? ' on' : ''}`}><span className="dot" />{t(s.available ? 'open' : 'busy')}</span></dd></div>
                </dl>
              </aside>
            </div>
            {stats.length > 0 && (
              <dl className="stats">{stats.map((line, i) => {
                const [v, ...l] = line.split('|');
                return <div className="glass" key={i}><dd>{v.trim()}</dd><dt>{l.join('|').trim()}</dt></div>;
              })}</dl>
            )}
          </div>
        </section>

        {shown.projects && (
          <section id="projects" className="section">
            <div className="wrap">
              <div className="section-head">
                <p className="eyebrow"><span className="num">{num('projects')}</span><span>{t('projects')}</span></p>
                <h2 className="title">{t('projectsTitle')}</h2>
                {cats.length > 1 && (
                  <div className="filters" role="toolbar">
                    {['all', ...cats].map(c => (
                      <button key={c} className={`chip${c === filter ? ' active' : ''}`} aria-pressed={c === filter} onClick={() => setFilter(c)}>
                        {c === 'all' ? t('all') : c}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <ul className="project-grid">
                {projects.map((p, i) => (
                  <li key={p.id} className={`project glass spot${i === 0 ? ' wide' : ''}`} onClick={() => setOpenId(p.id)}>
                    {safeUrl(p.cover) ? <Img src={p.cover} className="work-thumb" alt={L(p.title)} /> : <span className="index" aria-hidden="true">{pad(i+1)}</span>}
                    <div className="project-body">
                      <div className="project-meta mono">{[L(p.category), p.year].filter(Boolean).join(' · ')}</div>
                      <h3><button className="stretch" onClick={e => { e.stopPropagation(); setOpenId(p.id); }}>{L(p.title)}</button></h3>
                      {L(p.summary) && <p>{L(p.summary)}</p>}
                      <Tags list={p.tags} />
                      <span className="project-go" aria-hidden="true">↗</span>
                    </div>
                  </li>
                ))}
              </ul>
              <Link className="more" href="/archive">{t('archive')} <span className="arr">→</span></Link>
            </div>
          </section>
        )}

        {shown.experience && (
          <section id="experience" className="section">
            <div className="wrap">
              <div className="section-head">
                <p className="eyebrow"><span className="num">{num('experience')}</span><span>{t('experience')}</span></p>
                <h2 className="title">{t('experienceTitle')}</h2>
              </div>
              {tabs.length > 1 && (
                <div className="exp-tabs" role="tablist">
                  {tabs.map(g => (
                    <button key={g.id} role="tab" aria-selected={g === currentTab} className={`exp-tab${g === currentTab ? ' active' : ''}`} onClick={() => setTabId(g.id)}>
                      <span className="exp-tab-icon"><Icon name={g.icon || 'code'} /></span>
                      <span className="exp-tab-text"><strong>{L(g.name)}</strong><span className="mono">{g.jobs.length} {t('positions')}</span></span>
                    </button>
                  ))}
                </div>
              )}
              {currentTab && (L(currentTab.description) || currentTab.tags?.length > 0) && (
                <div className="exp-intro">{L(currentTab.description) && <p>{L(currentTab.description)}</p>}<Tags list={currentTab.tags} /></div>
              )}
              <ol className="timeline">
                {jobs.map((x, i) => {
                  const url = safeUrl(x.company_url), place = L(x.location), type = L(x.employment_type);
                  const achievements = trList(x.achievements, lang);
                  return (
                    <li key={x.id} className={`job glass spot${x.current ? ' current' : ''}`}>
                      <div className="job-side">
                        <span className="mono">{fmtRange(x.start_date, x.end_date, x.current, lang, t('present'))}</span>
                        {type && <span className="pill">{type}</span>}
                      </div>
                      <div className="job-main">
                        <h3>{L(x.title)}</h3>
                        <p className="job-co">
                          {url ? <a href={url} target="_blank" rel="noopener" className="link">{L(x.company)} ↗</a> : L(x.company)}
                          {place && <span className="muted"> · {place}</span>}
                        </p>
                        {L(x.description) && <p className="job-text">{L(x.description)}</p>}
                        {achievements.length > 0 && <ul className="checks">{achievements.map((a, j) => <li key={j}>{a}</li>)}</ul>}
                        <Tags list={x.tags} />
                      </div>
                      <span className="job-index mono" aria-hidden="true">{pad(i + 1)}</span>
                    </li>
                  );
                })}
              </ol>
              {resume && <a className="more" href={resume} target="_blank" rel="noopener">{t('viewResume')} <span className="arr">→</span></a>}
            </div>
          </section>
        )}

        {shown.services && (
          <section id="services" className="section">
            <div className="wrap">
              <div className="section-head">
                <p className="eyebrow"><span className="num">{num('services')}</span><span>{t('services')}</span></p>
                <h2 className="title">{t('servicesTitle')}</h2>
              </div>
              <ul className="service-grid">
                {data.services.map((sv, i) => (
                  <li key={sv.id} className="service glass spot">
                    <span className="service-icon"><Icon name={sv.icon || 'code'} /></span>
                    <span className="mono service-num">{pad(i + 1)}</span>
                    <h3>{L(sv.title)}</h3><p>{L(sv.description)}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {shown.skills && (
          <section id="skills" className="section">
            <div className="wrap">
              <div className="section-head">
                <p className="eyebrow"><span className="num">{num('skills')}</span><span>{t('skills')}</span></p>
                <h2 className="title">{t('skillsTitle')}</h2>
              </div>
              <div className="skill-grid">
                {Object.entries(skillGroups).map(([g, items]) => (
                  <div key={g} className="skill-card glass spot">
                    <h3><span className="mono">&lt;</span>{g}<span className="mono">/&gt;</span></h3>
                    <ul>{items.map(sk => (
                      <li key={sk.id}>
                        <div className="skill-row"><span>{L(sk.name)}</span><span className="mono pct">{sk.level}%</span></div>
                        <div className="bar" role="progressbar" aria-valuenow={sk.level} aria-valuemin={0} aria-valuemax={100} aria-label={L(sk.name)}>
                          <i style={{ ['--w' as string]: `${sk.level}%` }} />
                        </div>
                      </li>
                    ))}</ul>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {shown.education && (
          <section id="education" className="section">
            <div className="wrap">
              <div className="section-head">
                <p className="eyebrow"><span className="num">{num('education')}</span><span>{t('education')}</span></p>
                <h2 className="title">{t('educationTitle')}</h2>
              </div>
              <div className="edu-grid">
                <ol className="edu-list">
                  {data.education.map(e => {
                    const url = safeUrl(e.url), grade = L(e.grade);
                    return (
                      <li key={e.id} className="glass spot">
                        <span className="mono">{fmtRange(e.start_date, e.end_date, false, lang, t('present'))}</span>
                        <h3>{L(e.degree)}</h3>
                        <p className="job-co">{url ? <a className="link" href={url} target="_blank" rel="noopener">{L(e.institution)} ↗</a> : L(e.institution)}
                          {grade && <span className="muted"> · {grade}</span>}</p>
                        {L(e.description) && <p className="job-text">{L(e.description)}</p>}
                      </li>
                    );
                  })}
                </ol>
                {data.certifications.length > 0 && (
                  <ul className="certs">
                    {data.certifications.map(c => {
                      const url = safeUrl(c.credential_url);
                      return (
                        <li key={c.id} className="glass">
                          <span className="cert-icon"><Icon name="award" /></span>
                          <div>
                            <strong>{url ? <a className="link" href={url} target="_blank" rel="noopener">{L(c.name)} ↗</a> : L(c.name)}</strong>
                            <span className="muted">{[L(c.issuer), fmtMonth(c.date, lang)].filter(Boolean).join(' · ')}</span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          </section>
        )}

        {shown.testimonials && (
          <section id="testimonials" className="section">
            <div className="wrap">
              <div className="section-head">
                <p className="eyebrow"><span className="num">{num('testimonials')}</span><span>{t('testimonials')}</span></p>
                <h2 className="title">{t('testimonialsTitle')}</h2>
              </div>
              <ul className="quotes">
                {data.testimonials.map(q => (
                  <li key={q.id} className="quote glass spot">
                    <span className="quote-mark" aria-hidden="true">“</span>
                    <blockquote>{L(q.quote)}</blockquote>
                    <div className="who">
                      {safeUrl(q.avatar) ? <Img src={q.avatar} className="who-img" alt={L(q.name)} /> : <span className="who-img">{initials(q.name?.en || L(q.name))}</span>}
                      <div><strong>{L(q.name)}</strong><span>{[L(q.role), L(q.company)].filter(Boolean).join(lang === 'ar' ? '، ' : ', ')}</span></div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section id="contact" className="section">
          <div className="wrap">
            <div className="contact glass">
              <div className="contact-copy">
                <p className="eyebrow"><span className="num">{num('contact')}</span><span>{t('contact')}</span></p>
                <h2 className="title xl">{t('contactTitle')}</h2>
                <p className="muted">{t('contactLead')}</p>
                <ul className="contact-info">
                  {s.email && <li><Icon name="mail" /><a href={`mailto:${s.email}`} dir="ltr">{s.email}</a></li>}
                  {s.phone && <li><Icon name="phone" /><a href={`tel:${String(s.phone).replace(/[^\d+]/g, '')}`} dir="ltr">{s.phone}</a></li>}
                  {location && <li><Icon name="pin" /><span>{location}</span></li>}
                </ul>
                <ul className="socials" aria-label="Social links">
                  {socials.map(([k, u]) => <li key={k}><a href={u} target="_blank" rel="noopener" aria-label={k} title={k}><Icon name={k} /></a></li>)}
                </ul>
              </div>
              <ContactForm t={t} />
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap"><p>© {new Date().getFullYear()} {name}. {t('footer')}</p><a href="#top" className="muted">{t('backTop')}</a></div>
      </footer>

      <dialog ref={palette} className="palette" aria-label={ar?'بحث بالمشاريع':'Search projects'} onClick={e=>{if(e.target===palette.current) palette.current.close()}}>
        <div>
          <div className="searchbox">
            <input type="search" aria-label={ar?'بحث':'Search'} placeholder={ar?'اسم المشروع أو التقنية…':'Search projects or technologies…'} value={query} onChange={e=>setQuery(e.target.value)}
              onKeyDown={e=>{if(e.key==='Enter' && matches.length) choose(matches[0].id)}}/>
            <button onClick={()=>palette.current?.close()} aria-label={ar?'إغلاق':'Close'}>×</button>
          </div>
          {matches.map(p=><button className="result" key={p.id} onClick={()=>choose(p.id)}>{L(p.title)} <span>↗</span></button>)}
          {!matches.length && <p>{ar?'ما في نتائج مطابقة':'No matching projects'}</p>}
        </div>
      </dialog>
      {openProject && <ProjectModal p={openProject} lang={lang} t={t} onClose={() => setOpenId(null)} />}
    </>
  );
}

function ContactForm({ t }: { t: (k: string) => string }) {
  const [state, setState] = useState<{ busy: boolean; msg: string; ok: boolean }>({ busy: false, msg: '', ok: false });
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    setState({ busy: true, msg: '', ok: false });
    try {
      const res = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || 'Error');
      form.reset();
      setState({ busy: false, msg: t('sent'), ok: true });
    } catch (err) {
      setState({ busy: false, msg: (err as Error).message, ok: false });
    }
  }
  return (
    <form className="contact-form" onSubmit={submit} noValidate>
      <div className="row">
        <label><span>{t('yourName')}</span><input name="name" required autoComplete="name" maxLength={120} /></label>
        <label><span>{t('yourEmail')}</span><input name="email" type="email" required autoComplete="email" maxLength={200} /></label>
      </div>
      <label><span>{t('subject')}</span><input name="subject" maxLength={200} /></label>
      <label><span>{t('message')}</span><textarea name="message" rows={5} required maxLength={5000} /></label>
      <label className="hp" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <div className="form-foot">
        <button className="btn btn-primary" type="submit" disabled={state.busy}>{state.busy ? t('sending') : t('send')}</button>
        <p className={`form-status${state.msg ? (state.ok ? ' ok' : ' err') : ''}`} role="status">{state.msg}</p>
      </div>
    </form>
  );
}

function ProjectModal({ p, lang, t, onClose }: { p: Row; lang: Lang; t: (k: string) => string; onClose: () => void }) {
  const L = (v: Row[string]) => tr(v, lang);
  useEffect(() => {
    const dlg = document.getElementById('project-modal') as HTMLDialogElement | null;
    dlg?.showModal();
    history.replaceState(null, '', `#project-${p.id}`);
    return () => history.replaceState(null, '', location_path());
  }, [p.id]);
  const live = safeUrl(p.live_url), repo = safeUrl(p.repo_url);
  const facts = [['role', L(p.role)], ['client', L(p.client)], ['year', p.year], ['category', L(p.category)]].filter(([, v]) => v);
  return (
    <dialog className="modal" id="project-modal" aria-labelledby="modal-title" onClose={onClose}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-inner">
        <button className="modal-close" aria-label={t('close')} onClick={onClose}><Icon name="close" /></button>
        <div className="modal-cover">{safeUrl(p.cover) ? <Img src={p.cover} className="modal-img" alt={L(p.title)} /> : <Placeholder title={p.title?.en || L(p.title)} />}</div>
        <div className="modal-content">
          <p className="mono muted">{[L(p.category), p.year].filter(Boolean).join(' · ')}</p>
          <h2 id="modal-title">{L(p.title)}</h2>
          {L(p.summary) && <p className="lead">{L(p.summary)}</p>}
          {(live || repo) && (
            <div className="modal-actions">
              {live && <a className="btn btn-primary" href={live} target="_blank" rel="noopener">{t('live')} <Icon name="ext" /></a>}
              {repo && <a className="btn btn-glass" href={repo} target="_blank" rel="noopener"><Icon name="github" /> {t('code')}</a>}
            </div>
          )}
          {facts.length > 0 && <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt className="mono">{t(k)}</dt><dd>{v}</dd></div>)}</dl>}
          <RichText className="prose" text={L(p.description)} />
          {p.tags?.length > 0 && <><h3 className="mini mono">{t('stack')}</h3><Tags list={p.tags} /></>}
          {p.gallery?.length > 0 && <div className="gallery">{p.gallery.map((src: string) => <Img key={src} src={src} className="gallery-img" alt={L(p.title)} />)}</div>}
        </div>
      </div>
    </dialog>
  );
}

// Small wrappers so `location` (the settings field) doesn't shadow window.location above.
function location_reload() { window.location.reload(); }
function location_hash() { return window.location.hash; }
function location_path() { return window.location.pathname; }

function Sky({paused}:{paused:boolean}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current!, el=canvas.parentElement!, ctx=canvas.getContext('2d');
    if(!ctx) return;
    const c=ctx, reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let w=0,h=0,x=-500,y=-500,frame=0,last=0,visible=true;
    const disc=el.querySelector<HTMLElement>('.horizon')!;
    const glyphs=['</>','{}','01','λ','=>','[ ]','101','∑','::'];
    let phase=0;
    const stars=Array.from({length:145},()=>({u:Math.random(),v:Math.random(),r:Math.random()+.4}));
    const bursts:{x:number;y:number;t:number}[]=[];
    function render(t:number){
      frame=0;
      if(paused || reduced.matches || !visible) return;
      frame=requestAnimationFrame(render);
      if(t-last<32)return;
      phase+=Math.min(60,t-last)*.00014;
      last=t;
      c.clearRect(0,0,w,h);
      const bounds=el.getBoundingClientRect();
      const scroll=Math.max(0,-bounds.top), progress=Math.min(1,scroll/h);
      el.style.setProperty('--zoom',String(1+progress**2*5));
      el.style.setProperty('--fall',scroll*.59+'px');
      const box=disc.getBoundingClientRect();
      const cx=box.left-bounds.left+box.width*.55,cy=box.top-bounds.top+box.height*.45;
      const tint=el.dataset.scene==='1'?['#79ffd8','#8ccfff']:el.dataset.scene==='2'?['#ffd790','#ff92b9']:['#7deaff','#d6acff'];
      c.save();
      c.font='600 '+Math.max(11,Math.min(18,w*.011))+'px monospace';
      c.textAlign='center';
      for(let i=0;i<42;i++){
        const angle=i*2.4+phase*(1+i%3*.35)+progress*2;
        const radius=box.width*(.197+.019*(i%7));
        const u=Math.cos(angle)*radius,v=Math.sin(angle)*radius*.28;
        if(v<0 && Math.abs(u)<box.width*.153) continue;
        let px=cx+u*.96+v*.28,py=cy-u*.28+v*.96;
        const distance=Math.hypot(px-x,py-y);
        const pull=Math.max(0,1-distance/155);
        px+=(x-px)*pull*.8;py+=(y-py)*pull*.8;
        c.save();c.translate(px,py);c.rotate(-.27);
        c.globalAlpha=Math.min(1,.54+.23*Math.sin(angle)+pull);
        c.shadowBlur=8+pull*12;c.shadowColor=c.fillStyle=tint[i%2];
        c.fillText(glyphs[i%glyphs.length],0,0);c.restore();
      }
      c.restore();
      for(const star of stars){
        const a=star.u*w, b=((star.v*h+t*.003*star.r+scroll*.2)%h);
        const intensity=Math.max(0,1-Math.hypot(x-a,y-b)/155);
        if(intensity){
          c.strokeStyle='rgba(137,214,255,'+intensity*.5+')';
          c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke();
        }
        c.fillStyle='rgba(208,233,255,'+(.34+.23*Math.sin(t*.0016+a)+intensity)+')';
        c.beginPath();c.arc(a,b,star.r+intensity*1.6,0,Math.PI*2);c.fill();
      }
      for(const pulse of bursts){
        const age=(t-pulse.t)/960;
        if(age<0||age>1)continue;
        c.strokeStyle='rgba(159,222,255,'+(1-age)*.72+')';
        c.beginPath();c.arc(pulse.x,pulse.y,150*(1-(1-age)**3),0,Math.PI*2);c.stroke();
        for(let i=0;i<24;i++){
          const angle=i*2.4,r=Math.sqrt(age)*(55+i*5);
          c.fillStyle='rgba(201,176,255,'+(1-age)+')';
          c.fillRect(pulse.x+r*Math.cos(angle),pulse.y+r*Math.sin(angle),2,2);
        }
      }
      while(bursts.length && t-bursts[0].t>960)bursts.shift();
    }
    function reset(){
      cancelAnimationFrame(frame);
      const d=Math.min(devicePixelRatio,2);
      w=el.clientWidth;h=el.clientHeight;
      canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0);
      el.style.removeProperty('--zoom');el.style.removeProperty('--fall');leave();render(performance.now());
    }
    function move(e:PointerEvent){
      if(paused||reduced.matches)return;
      const r=el.getBoundingClientRect();
      x=e.clientX-r.left;y=e.clientY-r.top;
      el.style.setProperty('--dx',(x/w-.5)*38+'px');
      el.style.setProperty('--dy',(y/h-.5)*20+'px');
    }
    function leave(){x=y=-500;el.style.removeProperty('--dx');el.style.removeProperty('--dy')}
    function pulse(e:PointerEvent){
      if((e.target as Element).closest('a,button'))return;
      move(e);bursts.push({x,y,t:performance.now()});if(bursts.length>6)bursts.shift();
    }
    const size=new ResizeObserver(reset), view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;reset()});
    size.observe(el);view.observe(el);reduced.addEventListener('change',reset);
    el.addEventListener('pointermove',move);el.addEventListener('pointerleave',leave);el.addEventListener('pointerdown',pulse);
    return ()=>{
      cancelAnimationFrame(frame);size.disconnect();view.disconnect();reduced.removeEventListener('change',reset);
      el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',leave);el.removeEventListener('pointerdown',pulse);
    };
  },[paused]);
  return <canvas className="sky" ref={ref} aria-hidden="true"/>;
}

