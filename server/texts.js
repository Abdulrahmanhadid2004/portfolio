// Every fixed piece of text on the public site, with English and Arabic
// defaults. The dashboard's "Site texts" page overrides any of them.

export const textGroups = [
  { group: 'Navigation & section labels', items: [
    ['about', 'About', 'نبذة'],
    ['projects', 'Projects', 'المشاريع'],
    ['experience', 'Experience', 'الخبرات'],
    ['services', 'Services', 'الخدمات'],
    ['skills', 'Skills', 'المهارات'],
    ['education', 'Education', 'التعليم'],
    ['testimonials', 'Testimonials', 'آراء العملاء'],
    ['contact', 'Contact', 'تواصل'],
    ['skip', 'Skip to content', 'انتقل إلى المحتوى']
  ]},
  { group: 'Section headings', items: [
    ['projectsTitle', 'Selected work', 'أعمال مختارة'],
    ['experienceTitle', "Where I've worked", 'خبراتي العملية'],
    ['servicesTitle', 'What I can do for you', 'ماذا أقدّم لك'],
    ['skillsTitle', 'My toolbox', 'أدواتي'],
    ['educationTitle', 'Education & certifications', 'التعليم والشهادات'],
    ['testimonialsTitle', 'Kind words', 'قالوا عني'],
    ['contactTitle', "Let's build something great.", 'لنبنِ شيئًا رائعًا معًا.'],
    ['contactLead', 'Have a project in mind or just want to say hi? My inbox is always open.', 'عندك فكرة مشروع أو حابب تسلّم؟ بريدي مفتوح دائمًا.']
  ]},
  { group: 'Hero & buttons', items: [
    ['hello', "Hello. I'm", 'أهلًا، أنا'],
    ['available', 'Available for new projects', 'متاح لمشاريع جديدة'],
    ['viewProjects', 'View projects', 'شاهد أعمالي'],
    ['getInTouch', 'Get in touch', 'تواصل معي'],
    ['resume', 'Résumé', 'السيرة الذاتية'],
    ['viewResume', 'View full résumé', 'عرض السيرة الذاتية كاملة'],
    ['archive', 'View full project archive', 'عرض أرشيف المشاريع كاملًا'],
    ['live', 'Live site', 'زيارة الموقع'],
    ['code', 'Source', 'الكود'],
    ['close', 'Close', 'إغلاق'],
    ['backTop', 'Back to top ↑', 'العودة للأعلى ↑'],
    ['langSwitch', 'عربي', 'English']
  ]},
  { group: 'About card', items: [
    ['role', 'Role', 'الدور'],
    ['based', 'Based in', 'المكان'],
    ['email', 'Email', 'البريد'],
    ['status', 'Status', 'الحالة'],
    ['open', 'Open to work', 'متاح للعمل'],
    ['busy', 'Currently busy', 'مشغول حاليًا']
  ]},
  { group: 'Projects & experience', items: [
    ['all', 'All', 'الكل'],
    ['client', 'Client', 'العميل'],
    ['year', 'Year', 'السنة'],
    ['category', 'Category', 'التصنيف'],
    ['stack', 'Built with', 'التقنيات'],
    ['link', 'Link', 'الرابط'],
    ['present', 'Present', 'حتى الآن'],
    ['positions', 'positions', 'وظائف'],
    ['otherGroup', 'Other', 'أخرى'],
    ['allProjects', 'All projects', 'كل المشاريع'],
    ['noProjects', 'No projects yet.', 'لا توجد مشاريع بعد.']
  ]},
  { group: 'Contact form', items: [
    ['yourName', 'Name', 'الاسم'],
    ['yourEmail', 'Email', 'البريد الإلكتروني'],
    ['subject', 'Subject', 'الموضوع'],
    ['message', 'Message', 'الرسالة'],
    ['send', 'Send message', 'إرسال الرسالة'],
    ['sending', 'Sending…', 'جارٍ الإرسال…'],
    ['sent', 'Thanks! Your message was sent.', 'شكرًا! وصلت رسالتك.']
  ]},
  { group: 'Footer', items: [
    ['footer', 'All rights reserved.', 'جميع الحقوق محفوظة.']
  ]}
];

export const textKeys = new Set(textGroups.flatMap(g => g.items.map(([k]) => k)));

// Defaults merged with saved overrides → { key: { en, ar } }
export function mergeTexts(overrides = {}) {
  const out = {};
  for (const g of textGroups) for (const [k, en, ar] of g.items) {
    const o = overrides[k] || {};
    out[k] = { en: o.en || en, ar: o.ar || ar };
  }
  return out;
}

export function cleanTexts(input) {
  const out = {};
  for (const [k, v] of Object.entries(input || {})) {
    if (!textKeys.has(k) || typeof v !== 'object' || !v) continue;
    const en = String(v.en ?? '').trim().slice(0, 500), ar = String(v.ar ?? '').trim().slice(0, 500);
    if (en || ar) out[k] = { en, ar };
  }
  return out;
}
