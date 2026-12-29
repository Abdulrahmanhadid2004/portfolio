// Shared types and helpers for bilingual content coming from the Laravel API.

export type Lang = 'en' | 'ar';
export type I18n = { en?: string | null; ar?: string | null } | null | undefined;
export type I18nList = { en?: string[]; ar?: string[] } | null | undefined;
export type Texts = Record<string, { en: string; ar: string }>;
// Content rows are schema-driven, so fields are read by key.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Row = Record<string, any> & { id: number };

export type Portfolio = {
  settings: Row;
  texts: Texts;
  projects: Row[];
  experiences: Row[];
  experience_groups: Row[];
  education: Row[];
  skills: Row[];
  services: Row[];
  certifications: Row[];
  testimonials: Row[];
};

/** Pick the value for the current language, falling back to English. */
export function tr(value: I18n, lang: Lang): string {
  if (!value || typeof value !== 'object') return typeof value === 'string' ? value : '';
  return (lang === 'ar' && value.ar) || value.en || '';
}

export function trList(value: I18nList, lang: Lang): string[] {
  if (!value || typeof value !== 'object') return [];
  return (lang === 'ar' && value.ar?.length ? value.ar : value.en) || [];
}

/** Used only when the API is older than the site and doesn't send these texts yet (see config/portfolio.php). */
const FALLBACK: Texts = {
  specialty: { en: 'Software Development & AI', ar: 'تطوير البرمجيات والذكاء الاصطناعي' },
  sceneNeon: { en: 'Neon', ar: 'نيون' },
  sceneAurora: { en: 'Aurora', ar: 'شفق' },
  sceneSunset: { en: 'Sunset', ar: 'غروب' },
  pauseMotion: { en: 'Pause motion', ar: 'إيقاف الحركة' },
  playMotion: { en: 'Play motion', ar: 'تشغيل الحركة' },
  searchProjects: { en: 'Search projects', ar: 'البحث في المشاريع' },
  searchHint: { en: 'Search projects or technologies…', ar: 'اسم المشروع أو التقنية…' },
  searchEmpty: { en: 'No matching projects', ar: 'لا توجد نتائج مطابقة' },
};

export function makeT(texts: Texts, lang: Lang) {
  return (key: string) => {
    const text = texts[key] ?? FALLBACK[key];
    return text?.[lang] || text?.en || key;
  };
}

export function fmtMonth(v: string | null | undefined, lang: Lang) {
  if (!v) return '';
  const [y, m] = v.split('-').map(Number);
  return new Date(y, m - 1).toLocaleDateString(lang === 'ar' ? 'ar' : 'en', { month: 'short', year: 'numeric' });
}

export function fmtRange(start: string | null, end: string | null, current: boolean, lang: Lang, present: string) {
  return [fmtMonth(start, lang), current ? present : fmtMonth(end, lang)].filter(Boolean).join(' — ');
}

/** Only allow safe link targets into href/src attributes. */
export function safeUrl(u: unknown): string {
  const s = String(u ?? '').trim();
  if (!s) return '';
  if (/^\/uploads\/[\w.-]+$/.test(s)) return s;
  try {
    const p = new URL(s);
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(p.protocol) ? p.href : '';
  } catch {
    return '';
  }
}

export const initials = (name: string) =>
  String(name || '').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
