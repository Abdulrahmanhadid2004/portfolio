// Shared helpers for the public site.

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Only allow safe link targets into href/src attributes.
export function safeUrl(u) {
  const s = String(u ?? '').trim();
  if (!s) return '';
  if (/^\/uploads\/[\w.-]+$/.test(s)) return s;
  try { const p = new URL(s); return ['http:', 'https:', 'mailto:', 'tel:'].includes(p.protocol) ? p.href : ''; } catch { return ''; }
}

const dict = {
  en: {
    skip: 'Skip to content', available: 'Available for new projects', about: 'About', experience: 'Experience',
    projects: 'Projects', services: 'Services', skills: 'Skills', education: 'Education', certifications: 'Certifications',
    testimonials: 'Testimonials', contact: 'Contact', viewResume: 'View full résumé', archive: 'View full project archive',
    contactLead: 'Have a project in mind or just want to say hi? My inbox is always open.', yourName: 'Name', yourEmail: 'Email',
    subject: 'Subject', message: 'Message', send: 'Send message', sending: 'Sending…', sent: 'Thanks! Your message was sent.',
    present: 'Present', all: 'All', live: 'Live site', code: 'Source', resume: 'Résumé', getInTouch: 'Get in touch',
    role: 'Role', client: 'Client', year: 'Year', stack: 'Built with', close: 'Close', viewProject: 'View details',
    allProjects: 'All projects', back: 'Back', madeWith: 'Designed & built by', category: 'Category', link: 'Link',
    credential: 'Credential', noProjects: 'No projects yet.',
    projectsTitle: 'Selected work', experienceTitle: "Where I've worked", servicesTitle: 'What I can do for you',
    skillsTitle: 'My toolbox', educationTitle: 'Education & certifications', testimonialsTitle: 'Kind words',
    contactTitle: "Let's build something great.", backTop: 'Back to top ↑', hello: "Hello. I'm", based: 'Based in',
    email: 'Email', status: 'Status', open: 'Open to work', busy: 'Currently busy'
  },
  ar: {
    skip: 'انتقل إلى المحتوى', available: 'متاح لمشاريع جديدة', about: 'نبذة', experience: 'الخبرات',
    projects: 'المشاريع', services: 'الخدمات', skills: 'المهارات', education: 'التعليم', certifications: 'الشهادات',
    testimonials: 'آراء العملاء', contact: 'تواصل', viewResume: 'عرض السيرة الذاتية كاملة', archive: 'عرض أرشيف المشاريع كاملًا',
    contactLead: 'عندك فكرة مشروع أو حابب تسلّم؟ بريدي مفتوح دائمًا.', yourName: 'الاسم', yourEmail: 'البريد الإلكتروني',
    subject: 'الموضوع', message: 'الرسالة', send: 'إرسال', sending: 'جارٍ الإرسال…', sent: 'شكرًا! وصلت رسالتك.',
    present: 'حتى الآن', all: 'الكل', live: 'الموقع', code: 'الكود', resume: 'السيرة الذاتية', getInTouch: 'تواصل معي',
    role: 'الدور', client: 'العميل', year: 'السنة', stack: 'التقنيات', close: 'إغلاق', viewProject: 'التفاصيل',
    allProjects: 'كل المشاريع', back: 'رجوع', madeWith: 'تصميم وتطوير', category: 'التصنيف', link: 'الرابط',
    credential: 'الشهادة', noProjects: 'لا توجد مشاريع بعد.',
    projectsTitle: 'أعمال مختارة', experienceTitle: 'أين عملت', servicesTitle: 'ماذا أقدّم لك',
    skillsTitle: 'أدواتي', educationTitle: 'التعليم والشهادات', testimonialsTitle: 'قالوا عني',
    contactTitle: 'لنبنِ شيئًا رائعًا معًا.', backTop: 'العودة للأعلى ↑', hello: 'أهلًا، أنا', based: 'المكان',
    email: 'البريد', status: 'الحالة', open: 'متاح للعمل', busy: 'مشغول حاليًا'
  }
};

export let lang = 'en';
export const t = k => dict[lang]?.[k] ?? dict.en[k] ?? k;

export function applyLanguage(settings) {
  lang = settings.language === 'ar' ? 'ar' : 'en';
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  if (/^#[0-9a-f]{6}$/i.test(settings.accent || '')) document.documentElement.style.setProperty('--accent', settings.accent);
}

export function fmtMonth(v) {
  if (!v) return '';
  const [y, m] = v.split('-').map(Number);
  return new Date(y, m - 1).toLocaleDateString(lang === 'ar' ? 'ar' : 'en', { month: 'short', year: 'numeric' });
}
export const fmtRange = (start, end, current) =>
  [fmtMonth(start), current ? t('present') : fmtMonth(end)].filter(Boolean).join(' — ');

const p = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const icons = {
  github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z"/></svg>',
  instagram: p('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>'),
  dribbble: p('<circle cx="12" cy="12" r="9"/><path d="M8.6 3.7C13 9.5 14.8 14.6 16 20.4M3.1 10.6c5.8.3 11.2-.6 15.6-4.2M5.6 18.4c3.6-4.7 8.4-6.1 15.3-4.6"/>'),
  website: p('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  mail: p('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
  phone: p('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
  pin: p('<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  ext: p('<path d="M7 17 17 7M8 7h9v9"/>'),
  close: p('<path d="M6 6l12 12M18 6 6 18"/>'),
  download: p('<path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/>'),
  code: p('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>'),
  mobile: p('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18h2"/>'),
  design: p('<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-.9-.6-1.3-.6-2.1 0-.9.7-1.5 1.6-1.5H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>'),
  server: p('<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>'),
  cloud: p('<path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19.5 10 4 4 0 0 1 18 18H7Z"/>'),
  chart: p('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  bolt: p('<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>'),
  layers: p('<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/>'),
  award: p('<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>')
};

// Paragraphs + "- " bullet lists from plain text, escaped.
export function richText(text) {
  return String(text ?? '').trim().split(/\n{2,}/).filter(Boolean).map(block => {
    const lines = block.split('\n');
    if (lines.every(l => /^\s*[-•]\s+/.test(l)))
      return `<ul>${lines.map(l => `<li>${esc(l.replace(/^\s*[-•]\s+/, ''))}</li>`).join('')}</ul>`;
    return `<p>${lines.map(esc).join('<br>')}</p>`;
  }).join('');
}

// Deterministic gradient for projects without a cover image.
export function placeholder(title) {
  let h = 0;
  for (const c of String(title)) h = (h * 31 + c.charCodeAt(0)) % 360;
  h = 165 + (h % 70); // keep generated covers in the site's teal–blue range
  const initials = String(title).split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return `<div class="ph" style="--h:${h}"><span>${esc(initials)}</span></div>`;
}

export async function loadPortfolio(track = false) {
  const res = await fetch(`/api/portfolio${track ? '?track=1' : ''}`);
  if (!res.ok) throw new Error('Failed to load');
  return res.json();
}
