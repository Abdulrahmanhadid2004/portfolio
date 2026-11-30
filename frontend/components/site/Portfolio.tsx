'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Icon } from '@/components/Icon';
import { fmtMonth, fmtRange, initials, makeT, safeUrl, tr, trList, type Lang, type Portfolio as Data, type Row } from '@/lib/i18n';
import { Headline, Img, Placeholder, RichText, Tags, useSiteEffects } from './parts';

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
        {s.show_language_switch !== false && (
          <button className="lang-btn" type="button" lang={lang === 'ar' ? 'en' : 'ar'} onClick={switchLang}>{t('langSwitch')}</button>
        )}
        <a className="btn btn-sm btn-glass nav-cta" href="#contact">{t('getInTouch')}</a>
        <button className="menu-btn" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(o => !o)}><span /><span /></button>
      </header>

      <main id="content">
        <section className="hero" id="top">
          <div className="rings" aria-hidden="true">
            <i /><i /><i />
            <b className="spark s1" /><b className="spark s2" /><b className="spark s3" /><b className="spark s4" />
          </div>
          <div className="hero-inner">
            <p className="hello">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {avatar ? <img className="avatar" src={avatar} alt={name} /> : <span className="avatar ph-avatar">{initials(s.name?.en || name)}</span>}
              <span>{t('hello')} {first}.</span>
            </p>
            <Headline text={L(s.hero_headline) || (lang === 'ar' ? 'أنا [أصمّم] و{أطوّر} تطبيقات الويب.' : 'I [design] and {develop} web applications.')} />
            <p className="hero-sub">{L(s.tagline)}</p>
            <div className="hero-cta">
              <a className="btn btn-primary" href="#projects">{t('viewProjects')} <span className="arr">→</span></a>
              {resume
                ? <a className="btn btn-glass" href={resume} target="_blank" rel="noopener"><Icon name="download" />{t('resume')}</a>
                : <a className="btn btn-glass" href="#contact">{t('getInTouch')}</a>}
            </div>
            {s.available && <p className="badge"><span className="dot" /><span>{t('available')}</span></p>}
          </div>
          <a className="scroll-hint" href="#about" aria-label="Scroll down"><span /></a>
        </section>

        <section id="about" className="section">
          <div className="wrap">
            <p className="eyebrow"><span className="num">{num('about')}</span><span>{t('about')}</span></p>
            <div className="about-grid">
              <RichText className="prose big" text={L(s.about)} />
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
                    <div className="project-media"><Img src={p.cover} className="project-img" alt={L(p.title)} /> {!safeUrl(p.cover) && <Placeholder title={p.title?.en || L(p.title)} />}</div>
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
