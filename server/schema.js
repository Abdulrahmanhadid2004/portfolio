// Content model. The dashboard builds its forms from this, and the API
// validates against it, so adding a field here is all that's needed.
// Fields marked `i18n` get a second Arabic value stored as `<key>_ar`.

export const collections = {
  projects: {
    label: 'Projects',
    singular: 'Project',
    icon: 'folder',
    columns: ['title', 'year', 'category', 'featured'],
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true, i18n: true },
      { key: 'summary', label: 'Short summary', type: 'textarea', i18n: true, hint: 'One or two sentences shown on the card.' },
      { key: 'description', label: 'Full case study', type: 'longtext', i18n: true, hint: 'Blank lines split paragraphs. Lines starting with "- " become bullet points.' },
      { key: 'cover', label: 'Cover image', type: 'image' },
      { key: 'gallery', label: 'Gallery', type: 'images' },
      { key: 'category', label: 'Category', type: 'text', i18n: true, placeholder: 'Web app, Mobile, ERP…' },
      { key: 'year', label: 'Year', type: 'text', placeholder: '2026' },
      { key: 'role', label: 'My role', type: 'text', i18n: true },
      { key: 'client', label: 'Client / company', type: 'text', i18n: true },
      { key: 'tags', label: 'Tech stack', type: 'tags' },
      { key: 'liveUrl', label: 'Live URL', type: 'url' },
      { key: 'repoUrl', label: 'Source code URL', type: 'url' },
      { key: 'featured', label: 'Featured on home page', type: 'bool' }
    ]
  },
  experienceGroups: {
    label: 'Experience groups',
    singular: 'Group',
    icon: 'layers',
    columns: ['name', 'icon'],
    intro: 'Groups split your experience into tabs on the site — for example "Backend · Laravel" and "Odoo". Pick a group when you add a position.',
    fields: [
      { key: 'name', label: 'Group name', type: 'text', required: true, i18n: true, placeholder: 'Backend · Laravel' },
      { key: 'icon', label: 'Icon', type: 'select', options: ['code', 'server', 'layers', 'cloud', 'chart', 'mobile', 'design', 'bolt'] },
      { key: 'description', label: 'Short description', type: 'textarea', i18n: true, hint: 'Shown above the positions in this group.' },
      { key: 'tags', label: 'Main technologies', type: 'tags' }
    ]
  },
  experiences: {
    label: 'Experience',
    singular: 'Position',
    icon: 'briefcase',
    columns: ['title', 'company', 'group', 'startDate'],
    fields: [
      { key: 'group', label: 'Group', type: 'ref', collection: 'experienceGroups', hint: 'Manage groups under "Experience groups".' },
      { key: 'title', label: 'Job title', type: 'text', required: true, i18n: true },
      { key: 'company', label: 'Company', type: 'text', required: true, i18n: true },
      { key: 'companyUrl', label: 'Company website', type: 'url' },
      { key: 'location', label: 'Location', type: 'text', i18n: true },
      { key: 'employmentType', label: 'Type', type: 'text', i18n: true, placeholder: 'Full-time, Freelance, Contract…' },
      { key: 'startDate', label: 'Start', type: 'month', required: true },
      { key: 'endDate', label: 'End', type: 'month' },
      { key: 'current', label: 'I currently work here', type: 'bool' },
      { key: 'description', label: 'Description', type: 'textarea', i18n: true },
      { key: 'achievements', label: 'Key achievements', type: 'list', i18n: true, hint: 'One per line.' },
      { key: 'tags', label: 'Technologies', type: 'tags' }
    ]
  },
  education: {
    label: 'Education',
    singular: 'Education',
    icon: 'cap',
    columns: ['degree', 'institution', 'endDate'],
    fields: [
      { key: 'degree', label: 'Degree / program', type: 'text', required: true, i18n: true },
      { key: 'institution', label: 'Institution', type: 'text', required: true, i18n: true },
      { key: 'url', label: 'Website', type: 'url' },
      { key: 'startDate', label: 'Start', type: 'month' },
      { key: 'endDate', label: 'End', type: 'month' },
      { key: 'grade', label: 'Grade / GPA', type: 'text', i18n: true },
      { key: 'description', label: 'Description', type: 'textarea', i18n: true }
    ]
  },
  skills: {
    label: 'Skills',
    singular: 'Skill',
    icon: 'bolt',
    columns: ['name', 'category', 'level'],
    fields: [
      { key: 'name', label: 'Skill', type: 'text', required: true, i18n: true },
      { key: 'category', label: 'Group', type: 'text', placeholder: 'Frontend, Backend, Tools…', required: true, i18n: true },
      { key: 'level', label: 'Proficiency (%)', type: 'range', min: 0, max: 100 }
    ]
  },
  services: {
    label: 'Services',
    singular: 'Service',
    icon: 'layers',
    columns: ['title'],
    fields: [
      { key: 'title', label: 'Service', type: 'text', required: true, i18n: true },
      { key: 'icon', label: 'Icon', type: 'select', options: ['code', 'mobile', 'design', 'server', 'cloud', 'chart', 'bolt', 'layers'] },
      { key: 'description', label: 'Description', type: 'textarea', i18n: true }
    ]
  },
  certifications: {
    label: 'Certifications',
    singular: 'Certification',
    icon: 'award',
    columns: ['name', 'issuer', 'date'],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true, i18n: true },
      { key: 'issuer', label: 'Issuer', type: 'text', required: true, i18n: true },
      { key: 'date', label: 'Issued', type: 'month' },
      { key: 'credentialUrl', label: 'Credential URL', type: 'url' }
    ]
  },
  testimonials: {
    label: 'Testimonials',
    singular: 'Testimonial',
    icon: 'quote',
    columns: ['name', 'company'],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true, i18n: true },
      { key: 'role', label: 'Role', type: 'text', i18n: true },
      { key: 'company', label: 'Company', type: 'text', i18n: true },
      { key: 'avatar', label: 'Photo', type: 'image' },
      { key: 'quote', label: 'Quote', type: 'textarea', required: true, i18n: true }
    ]
  }
};

export const settingsFields = [
  { group: 'Identity', fields: [
    { key: 'name', label: 'Full name', type: 'text', required: true, i18n: true },
    { key: 'title', label: 'Job title', type: 'text', i18n: true, placeholder: 'Senior Full-Stack Engineer' },
    { key: 'heroHeadline', label: 'Hero headline', type: 'text', i18n: true, placeholder: 'I [design] and {develop} web applications.',
      hint: 'Wrap a word in [square brackets] for the selection-box effect and in {curly braces} for the typing effect.' },
    { key: 'tagline', label: 'Tagline', type: 'textarea', i18n: true, hint: 'Short line under the headline.' },
    { key: 'avatar', label: 'Profile photo', type: 'image' },
    { key: 'about', label: 'About me', type: 'longtext', i18n: true, hint: 'Blank lines split paragraphs. The first paragraph is shown larger.' },
    { key: 'available', label: 'Show "available for work" badge', type: 'bool' },
    { key: 'resume', label: 'Résumé / CV (PDF)', type: 'file' },
    { key: 'resume_ar', label: 'Arabic résumé / CV (PDF, optional)', type: 'file' }
  ]},
  { group: 'Contact', fields: [
    { key: 'email', label: 'Public email', type: 'email' },
    { key: 'phone', label: 'Phone', type: 'text' },
    { key: 'location', label: 'Location', type: 'text', i18n: true }
  ]},
  { group: 'Social links', fields: [
    { key: 'github', label: 'GitHub', type: 'url' },
    { key: 'linkedin', label: 'LinkedIn', type: 'url' },
    { key: 'x', label: 'X / Twitter', type: 'url' },
    { key: 'instagram', label: 'Instagram', type: 'url' },
    { key: 'dribbble', label: 'Dribbble / Behance', type: 'url' },
    { key: 'website', label: 'Other website', type: 'url' }
  ]},
  { group: 'Appearance & language', fields: [
    { key: 'accent', label: 'Accent colour', type: 'color' },
    { key: 'language', label: 'Default language for new visitors', type: 'select', options: ['en', 'ar'] },
    { key: 'showLanguageSwitch', label: 'Show the EN / عربي switch on the site', type: 'bool' },
    { key: 'logoText', label: 'Logo text', type: 'text', i18n: true, placeholder: 'alex.dev', hint: 'Leave empty to use your first name.' },
    { key: 'metaDescription', label: 'SEO description', type: 'textarea', i18n: true }
  ]},
  { group: 'Stats strip', fields: [
    { key: 'stats', label: 'Highlights', type: 'list', i18n: true, hint: 'One per line as "value | label", e.g. "6+ | Years experience".' }
  ]}
];

// Turn i18n fields into an English + Arabic pair.
export function expandFields(fields) {
  return fields.flatMap(f => f.i18n
    ? [{ ...f, lang: 'en' }, { ...f, key: `${f.key}_ar`, base: f.key, lang: 'ar', required: false, label: `${f.label} (Arabic)` }]
    : [f]);
}

const isMonth = v => /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
const isUrl = v => { try { return ['http:', 'https:'].includes(new URL(v).protocol); } catch { return false; } };
const isLocalUpload = v => /^\/uploads\/[\w.-]+$/.test(v);

// Returns { data } with only known, cleaned fields, or { error }.
export function clean(rawFields, input) {
  const out = {};
  for (const f of expandFields(rawFields)) {
    let v = input?.[f.key];
    switch (f.type) {
      case 'bool':
        out[f.key] = !!v; continue;
      case 'range': {
        const n = Number(v);
        out[f.key] = Number.isFinite(n) ? Math.max(f.min ?? 0, Math.min(f.max ?? 100, Math.round(n))) : 0;
        continue;
      }
      case 'ref':
        out[f.key] = /^\d+$/.test(String(v ?? '')) ? String(v) : ''; continue;
      case 'tags': case 'list': case 'images': {
        const arr = Array.isArray(v) ? v : typeof v === 'string' ? v.split(f.type === 'tags' ? ',' : '\n') : [];
        let items = arr.map(s => String(s).trim()).filter(Boolean).slice(0, 50).map(s => s.slice(0, 500));
        if (f.type === 'images') items = items.filter(s => isLocalUpload(s) || isUrl(s));
        out[f.key] = items;
        if (f.required && !items.length) return { error: `${f.label} is required` };
        continue;
      }
      default: {
        v = v == null ? '' : String(v).trim().slice(0, f.type === 'longtext' ? 20000 : 2000);
        if (!v) {
          if (f.required) return { error: `${f.label} is required` };
          out[f.key] = ''; continue;
        }
        if (f.type === 'url' && !isUrl(v)) return { error: `${f.label} must be a full http(s) link` };
        if ((f.type === 'image' || f.type === 'file') && !isLocalUpload(v) && !isUrl(v)) return { error: `${f.label} is not a valid file` };
        if (f.type === 'month' && !isMonth(v)) return { error: `${f.label} must look like 2024-05` };
        if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return { error: `${f.label} is not a valid email` };
        if (f.type === 'color' && !/^#[0-9a-fA-F]{6}$/.test(v)) return { error: `${f.label} must be a hex colour` };
        if (f.type === 'select' && !f.options.includes(v)) return { error: `${f.label} has an unknown value` };
        out[f.key] = v;
      }
    }
  }
  return { data: out };
}

export const allSettingsFields = settingsFields.flatMap(g => g.fields);
