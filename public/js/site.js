import { esc, safeUrl, t, tr, lang, applyLanguage, setLanguage, fmtMonth, fmtRange, icons, richText, placeholder, loadPortfolio } from './common.js';

const $ = id => document.getElementById(id);
const navIds = ['about', 'projects', 'experience', 'skills', 'contact'];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let data;

const tags = list => list?.length ? `<ul class="tags">${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
const img = (src, cls, alt = '') => { const u = safeUrl(src); return u ? `<img class="${cls}" src="${esc(u)}" alt="${esc(alt)}" loading="lazy">` : ''; };
const initials = name => String(name || '').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
const pad = n => String(n).padStart(2, '0');

// "I [design] and {develop} web apps." → selection box on [..], typing caret on {..}
function headlineHtml(src) {
  const cursor = '<svg class="sel-cursor" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l16 9-7 2-3 7z"/></svg>';
  return esc(src).replace(/\[([^\]]+)\]|\{([^}]+)\}/g, (m, sel, typ) => sel
    ? `<span class="sel">${sel}<span class="sel-box" aria-hidden="true"><i></i><i></i><i></i><i></i></span>${cursor}</span>`
    : `<span class="type" data-word="${typ}"><span class="ghost">${typ}</span><span class="typed" aria-hidden="true">${typ}</span></span>`);
}

function startTyping() {
  if (reduceMotion) return;
  document.querySelectorAll('.type').forEach(el => {
    const chars = [...el.dataset.word], out = el.querySelector('.typed');
    let i = chars.length, dir = -1;
    const tick = () => {
      i += dir;
      out.textContent = chars.slice(0, i).join('');
      let wait = dir < 0 ? 70 : 110;
      if (i <= 0) { dir = 1; wait = 500; }
      if (i >= chars.length) { dir = -1; wait = 2600; }
      setTimeout(tick, wait);
    };
    setTimeout(tick, 2200);
  });
}

function renderIdentity(s) {
  const name = tr(s, 'name'), title = tr(s, 'title'), first = name.split(' ')[0];
  document.title = title ? `${name} — ${title}` : name || 'Portfolio';
  document.querySelector('meta[name=description]').content = tr(s, 'metaDescription') || tr(s, 'tagline');

  const logo = tr(s, 'logoText');
  $('logo').innerHTML = `<span class="logo-mark">${esc(initials(s.name))}</span><span class="logo-text">${
    logo ? esc(logo) : lang === 'ar' ? esc(first) : `${esc(first.toLowerCase())}<em>.dev</em>`}</span>`;

  if (s.showLanguageSwitch !== false) {
    const btn = $('lang-btn');
    btn.hidden = false;
    btn.textContent = t('langSwitch');
    btn.lang = lang === 'ar' ? 'en' : 'ar';
    btn.onclick = () => setLanguage(lang === 'ar' ? 'en' : 'ar');
  }

  $('hello').textContent = `${t('hello')} ${first}.`;
  const avatar = safeUrl(s.avatar);
  if (avatar) { $('avatar').src = avatar; $('avatar').alt = name; $('avatar').hidden = false; $('avatar-ph').hidden = true; }
  else $('avatar-ph').textContent = initials(s.name);

  const fallback = lang === 'ar' ? 'أنا [أصمّم] و{أطوّر} تطبيقات الويب.' : 'I [design] and {develop} web applications.';
  $('headline').innerHTML = headlineHtml(tr(s, 'heroHeadline') || fallback);
  $('tagline').textContent = tr(s, 'tagline');
  $('badge').hidden = !s.available;

  const resume = safeUrl(lang === 'ar' && s.resume_ar ? s.resume_ar : s.resume);
  $('cta').innerHTML =
    `<a class="btn btn-primary" href="#projects">${esc(t('viewProjects'))} <span class="arr">→</span></a>` +
    (resume ? `<a class="btn btn-glass" href="${esc(resume)}" target="_blank" rel="noopener">${icons.download}${esc(t('resume'))}</a>`
            : `<a class="btn btn-glass" href="#contact">${esc(t('getInTouch'))}</a>`);
  if (resume) { $('resume-link').href = resume; $('resume-link').hidden = false; }

  const socials = ['github', 'linkedin', 'x', 'instagram', 'dribbble', 'website'].map(k => [k, safeUrl(s[k])]).filter(([, u]) => u);
  $('socials').innerHTML = socials.map(([k, u]) =>
    `<li><a href="${esc(u)}" target="_blank" rel="noopener" aria-label="${esc(k)}" title="${esc(k)}">${icons[k]}</a></li>`).join('');

  $('about-text').innerHTML = richText(tr(s, 'about'));
  const location_ = tr(s, 'location');
  const facts = [
    title && [t('role'), esc(title)],
    location_ && [t('based'), esc(location_)],
    s.email && [t('email'), `<a href="mailto:${esc(s.email)}" dir="ltr">${esc(s.email)}</a>`],
    [t('status'), `<span class="status ${s.available ? 'on' : ''}"><span class="dot"></span>${esc(t(s.available ? 'open' : 'busy'))}</span>`]
  ].filter(Boolean);
  $('about-card').innerHTML = `<div class="about-card-head">${avatar ? `<img src="${esc(avatar)}" alt="">` : `<span class="avatar-lg">${esc(initials(s.name))}</span>`}
    <div><strong>${esc(name)}</strong><span>${esc(title)}</span></div></div>
    <dl>${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`;

  $('stats').innerHTML = (tr(s, 'stats') || []).map(line => {
    const [v, ...l] = line.split('|');
    return `<div class="glass"><dd>${esc(v.trim())}</dd><dt>${esc(l.join('|').trim())}</dt></div>`;
  }).join('');

  const info = [];
  if (s.email) info.push(`<li>${icons.mail}<a href="mailto:${esc(s.email)}" dir="ltr">${esc(s.email)}</a></li>`);
  if (s.phone) info.push(`<li>${icons.phone}<a href="tel:${esc(s.phone.replace(/[^\d+]/g, ''))}" dir="ltr">${esc(s.phone)}</a></li>`);
  if (location_) info.push(`<li>${icons.pin}<span>${esc(location_)}</span></li>`);
  $('contact-info').innerHTML = info.join('');
  $('foot-text').textContent = `© ${new Date().getFullYear()} ${name}. ${t('footer')}`;
}

// ---------- Experience (grouped into tabs) ----------
function jobHtml(x, i) {
  const url = safeUrl(x.companyUrl), company = tr(x, 'company'), place = tr(x, 'location'), type = tr(x, 'employmentType');
  const achievements = tr(x, 'achievements') || [];
  return `<li class="job glass spot${x.current ? ' current' : ''}">
    <div class="job-side">
      <span class="mono">${esc(fmtRange(x.startDate, x.endDate, x.current))}</span>
      ${type ? `<span class="pill">${esc(type)}</span>` : ''}
    </div>
    <div class="job-main">
      <h3>${esc(tr(x, 'title'))}</h3>
      <p class="job-co">${url ? `<a href="${esc(url)}" target="_blank" rel="noopener" class="link">${esc(company)} ↗</a>` : esc(company)}${place ? ` <span class="muted">· ${esc(place)}</span>` : ''}</p>
      ${tr(x, 'description') ? `<p class="job-text">${esc(tr(x, 'description'))}</p>` : ''}
      ${achievements.length ? `<ul class="checks">${achievements.map(a => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
      ${tags(x.tags)}
    </div>
    <span class="job-index mono" aria-hidden="true">${pad(i + 1)}</span>
  </li>`;
}

function renderExperience(active) {
  const jobs = data.experiences;
  const groups = data.experienceGroups
    .map(g => ({ ...g, jobs: jobs.filter(x => x.group === String(g.id)) }))
    .filter(g => g.jobs.length);
  const ungrouped = jobs.filter(x => !groups.some(g => g.jobs.includes(x)));
  const tabs = groups.length ? [...groups] : [];
  if (groups.length && ungrouped.length) tabs.push({ id: 'other', name: t('otherGroup'), jobs: ungrouped, icon: 'bolt' });

  if (!tabs.length) {
    $('exp-tabs').hidden = true; $('exp-intro').hidden = true;
    $('experience-list').innerHTML = jobs.map(jobHtml).join('');
    return;
  }
  const current = tabs.find(g => String(g.id) === String(active)) || tabs[0];
  $('exp-tabs').hidden = tabs.length < 2;
  $('exp-tabs').innerHTML = tabs.map(g => `<button role="tab" class="exp-tab${g === current ? ' active' : ''}" aria-selected="${g === current}" data-group="${esc(g.id)}">
      <span class="exp-tab-icon">${icons[g.icon] || icons.code}</span>
      <span class="exp-tab-text"><strong>${esc(tr(g, 'name'))}</strong><span class="mono">${g.jobs.length} ${esc(t('positions'))}</span></span>
    </button>`).join('');
  const desc = tr(current, 'description');
  $('exp-intro').hidden = !desc && !current.tags?.length;
  $('exp-intro').innerHTML = `${desc ? `<p>${esc(desc)}</p>` : ''}${tags(current.tags)}`;
  $('experience-list').innerHTML = current.jobs.map(jobHtml).join('');
}

// ---------- Projects ----------
function projectCard(p, i) {
  const category = tr(p, 'category');
  return `<li class="project glass spot${i === 0 ? ' wide' : ''}" data-id="${p.id}">
    <div class="project-media">${img(p.cover, 'project-img', tr(p, 'title')) || placeholder(p.title)}</div>
    <div class="project-body">
      <div class="project-meta mono">${esc([category, p.year].filter(Boolean).join(' · '))}</div>
      <h3><button class="stretch" data-open="${p.id}">${esc(tr(p, 'title'))}</button></h3>
      ${tr(p, 'summary') ? `<p>${esc(tr(p, 'summary'))}</p>` : ''}
      ${tags(p.tags)}
      <span class="project-go" aria-hidden="true">↗</span>
    </div>
  </li>`;
}

function renderProjects(filter = 'all') {
  const list = data.projects;
  const featured = list.filter(p => p.featured);
  const base = featured.length ? featured : list.slice(0, 6);
  const cats = [...new Set(base.map(p => tr(p, 'category')).filter(Boolean))];
  $('filters').hidden = cats.length < 2;
  $('filters').innerHTML = ['all', ...cats].map(c =>
    `<button class="chip${c === filter ? ' active' : ''}" data-filter="${esc(c)}" aria-pressed="${c === filter}">${esc(c === 'all' ? t('all') : c)}</button>`).join('');
  const shown = filter === 'all' ? base : base.filter(p => tr(p, 'category') === filter);
  $('project-list').innerHTML = shown.map(projectCard).join('') || `<li class="muted">${esc(t('noProjects'))}</li>`;
}

function renderServices(list) {
  $('service-list').innerHTML = list.map((s, i) => `<li class="service glass spot">
    <span class="service-icon">${icons[s.icon] || icons.code}</span>
    <span class="mono service-num">${pad(i + 1)}</span>
    <h3>${esc(tr(s, 'title'))}</h3><p>${esc(tr(s, 'description'))}</p></li>`).join('');
}

function renderSkills(list) {
  const groups = {};
  for (const s of list) (groups[tr(s, 'category') || '—'] ||= []).push(s);
  $('skill-list').innerHTML = Object.entries(groups).map(([g, items]) => `<div class="skill-card glass spot">
    <h3><span class="mono">&lt;</span>${esc(g)}<span class="mono">/&gt;</span></h3>
    <ul>${items.map(s => `<li><div class="skill-row"><span>${esc(tr(s, 'name'))}</span><span class="mono pct">${s.level}%</span></div>
      <div class="bar" role="progressbar" aria-valuenow="${s.level}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(tr(s, 'name'))}"><i style="--w:${s.level}%"></i></div></li>`).join('')}</ul>
  </div>`).join('');
}

function renderEducation(edu, certs) {
  $('education-list').innerHTML = edu.map(e => {
    const url = safeUrl(e.url), inst = tr(e, 'institution'), grade = tr(e, 'grade');
    return `<li class="glass spot"><span class="mono">${esc(fmtRange(e.startDate, e.endDate))}</span>
      <h3>${esc(tr(e, 'degree'))}</h3>
      <p class="job-co">${url ? `<a class="link" href="${esc(url)}" target="_blank" rel="noopener">${esc(inst)} ↗</a>` : esc(inst)}${grade ? ` <span class="muted">· ${esc(grade)}</span>` : ''}</p>
      ${tr(e, 'description') ? `<p class="job-text">${esc(tr(e, 'description'))}</p>` : ''}</li>`;
  }).join('');
  $('cert-list').hidden = !certs.length;
  $('cert-list').innerHTML = certs.map(c => {
    const url = safeUrl(c.credentialUrl), n = tr(c, 'name');
    return `<li class="glass"><span class="cert-icon">${icons.award}</span><div>
      <strong>${url ? `<a class="link" href="${esc(url)}" target="_blank" rel="noopener">${esc(n)} ↗</a>` : esc(n)}</strong>
      <span class="muted">${esc([tr(c, 'issuer'), fmtMonth(c.date)].filter(Boolean).join(' · '))}</span></div></li>`;
  }).join('');
}

function renderTestimonials(list) {
  $('testimonial-list').innerHTML = list.map(q => `<li class="quote glass spot">
    <span class="quote-mark" aria-hidden="true">“</span>
    <blockquote>${esc(tr(q, 'quote'))}</blockquote>
    <div class="who">${img(q.avatar, 'who-img', tr(q, 'name')) || `<span class="who-img">${esc(initials(q.name))}</span>`}
      <div><strong>${esc(tr(q, 'name'))}</strong><span>${esc([tr(q, 'role'), tr(q, 'company')].filter(Boolean).join(lang === 'ar' ? '، ' : ', '))}</span></div></div></li>`).join('');
}

function openProject(id) {
  const p = data.projects.find(x => String(x.id) === String(id));
  if (!p) return;
  const live = safeUrl(p.liveUrl), repo = safeUrl(p.repoUrl);
  const gallery = (p.gallery || []).map(src => img(src, 'gallery-img', tr(p, 'title'))).join('');
  const facts = [['role', tr(p, 'role')], ['client', tr(p, 'client')], ['year', p.year], ['category', tr(p, 'category')]].filter(([, v]) => v);
  $('modal-body').innerHTML = `
    <button class="modal-close" data-close aria-label="${esc(t('close'))}">${icons.close}</button>
    <div class="modal-cover">${img(p.cover, 'modal-img', tr(p, 'title')) || placeholder(p.title)}</div>
    <div class="modal-content">
      <p class="mono muted">${esc([tr(p, 'category'), p.year].filter(Boolean).join(' · '))}</p>
      <h2 id="modal-title">${esc(tr(p, 'title'))}</h2>
      ${tr(p, 'summary') ? `<p class="lead">${esc(tr(p, 'summary'))}</p>` : ''}
      <div class="modal-actions">
        ${live ? `<a class="btn btn-primary" href="${esc(live)}" target="_blank" rel="noopener">${esc(t('live'))} ${icons.ext}</a>` : ''}
        ${repo ? `<a class="btn btn-glass" href="${esc(repo)}" target="_blank" rel="noopener">${icons.github} ${esc(t('code'))}</a>` : ''}
      </div>
      ${facts.length ? `<dl class="facts">${facts.map(([k, v]) => `<div><dt class="mono">${esc(t(k))}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      <div class="prose">${richText(tr(p, 'description'))}</div>
      ${p.tags?.length ? `<h3 class="mini mono">${esc(t('stack'))}</h3>${tags(p.tags)}` : ''}
      ${gallery ? `<div class="gallery">${gallery}</div>` : ''}
    </div>`;
  $('project-modal').showModal();
  history.replaceState(null, '', `#project-${p.id}`);
}

function setupNav(visible) {
  $('nav').innerHTML = visible.map(id => `<li><a href="#${id}" data-nav="${id}">${esc(t(id))}</a></li>`).join('');
  const links = [...document.querySelectorAll('[data-nav]')];
  const obs = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting)
      links.forEach(l => l.classList.toggle('active', l.dataset.nav === e.target.id));
  }, { rootMargin: '-40% 0px -55% 0px' });
  visible.forEach(id => obs.observe($(id)));
  links.forEach(l => l.addEventListener('click', () => toggleMenu(false)));
}

function toggleMenu(open) {
  document.body.classList.toggle('menu-open', open);
  $('menu-btn').setAttribute('aria-expanded', String(open));
}

function setupInteractions() {
  // Cursor-following glow on glass cards.
  document.addEventListener('pointermove', e => {
    const card = e.target.closest?.('.spot');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });

  const nav = $('topnav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('menu-btn').addEventListener('click', () => toggleMenu(!document.body.classList.contains('menu-open')));

  $('exp-tabs').addEventListener('click', e => {
    const b = e.target.closest('[data-group]');
    if (b) renderExperience(b.dataset.group);
  });
  $('filters').addEventListener('click', e => {
    const b = e.target.closest('[data-filter]');
    if (b) renderProjects(b.dataset.filter);
  });
  $('project-list').addEventListener('click', e => {
    const card = e.target.closest('[data-id]');
    if (card && !e.target.closest('a')) openProject(card.dataset.id);
  });
  const modal = $('project-modal');
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('[data-close]')) modal.close(); });
  modal.addEventListener('close', () => history.replaceState(null, '', location.pathname));

  $('contact-form').addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.target, status = $('form-status'), btn = form.querySelector('button');
    if (!form.reportValidity()) return;
    btn.disabled = true; btn.textContent = t('sending'); status.className = 'form-status';
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      form.reset(); status.textContent = t('sent'); status.classList.add('ok');
    } catch (err) {
      status.textContent = err.message || 'Error'; status.classList.add('err');
    } finally { btn.disabled = false; btn.textContent = t('send'); }
  });

  const reveal = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
  }), { threshold: 0.06 });
  document.querySelectorAll('.section').forEach(s => reveal.observe(s));
}

async function init() {
  try { data = await loadPortfolio(true); }
  catch { $('headline').textContent = 'Could not load portfolio.'; return; }
  const s = data.settings;
  applyLanguage(data);
  renderIdentity(s);

  const has = { experience: data.experiences, projects: data.projects, services: data.services, skills: data.skills,
    education: [...data.education, ...data.certifications], testimonials: data.testimonials };
  for (const [id, list] of Object.entries(has)) $(id).hidden = !list.length;

  // Renumber section eyebrows so hidden sections don't leave gaps.
  [...document.querySelectorAll('.section:not([hidden]) .eyebrow .num')].forEach((n, i) => { n.textContent = pad(i + 1); });

  renderExperience();
  renderProjects();
  renderServices(data.services);
  renderSkills(data.skills);
  renderEducation(data.education, data.certifications);
  renderTestimonials(data.testimonials);
  setupNav(navIds.filter(id => !$(id).hidden));
  setupInteractions();
  document.body.classList.add('ready');
  startTyping();

  const m = location.hash.match(/^#project-(\d+)$/);
  if (m) openProject(m[1]);
}

init();
