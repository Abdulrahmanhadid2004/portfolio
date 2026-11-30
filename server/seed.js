// Demo content loaded on first run so the site looks complete straight away.
// Replace everything from the dashboard.
export const seed = {
  settings: {
    name: 'Alex Morgan',
    title: 'Senior Full-Stack Engineer',
    heroHeadline: 'I [design] and {develop} web applications.',
    tagline: 'I build accessible, pixel-perfect products for the web — from the database to the last micro-interaction.',
    avatar: '',
    about: `I'm a developer who cares about the space where design and engineering meet: interfaces that look good, feel fast, and hold up under real traffic.

Over the past several years I've shipped products for startups, agencies and large companies — leading frontend architecture, designing APIs, and mentoring teams along the way.

When I'm not at the computer, I'm usually reading, hiking, or trying a new coffee place.`,
    available: true,
    resume: '',
    email: 'hello@example.com',
    phone: '',
    location: 'Remote · Worldwide',
    github: 'https://github.com/',
    linkedin: 'https://www.linkedin.com/',
    x: '',
    instagram: '',
    dribbble: '',
    website: '',
    accent: '#5eead4',
    language: 'en',
    metaDescription: 'Portfolio of a full-stack engineer building fast, accessible web products.',
    stats: ['6+ | Years experience', '40+ | Projects shipped', '15 | Happy clients', '99% | Lighthouse score'],
    showLanguageSwitch: true,
    // Arabic versions
    name_ar: 'أليكس مورغان',
    title_ar: 'مطوّر Full-Stack أول',
    heroHeadline_ar: 'أنا [أصمّم] و{أطوّر} تطبيقات الويب.',
    tagline_ar: 'أبني منتجات ويب سريعة ودقيقة التفاصيل — من قاعدة البيانات حتى آخر حركة في الواجهة.',
    about_ar: `أنا مطوّر يهتم بالمساحة التي يلتقي فيها التصميم مع الهندسة: واجهات جميلة وسريعة وتتحمّل الضغط الحقيقي.

خلال السنوات الماضية أطلقت منتجات لشركات ناشئة ووكالات وشركات كبيرة — قدت هندسة الواجهات، وصمّمت الـ APIs، ودرّبت فرق التطوير.

بعيدًا عن الكمبيوتر، تجدني أقرأ أو أمشي في الطبيعة أو أجرّب مقهى جديد.`,
    location_ar: 'عن بُعد · حول العالم',
    metaDescription_ar: 'بورتفوليو مطوّر Full-Stack يبني منتجات ويب سريعة.',
    stats_ar: ['+6 | سنوات خبرة', '+40 | مشروع منجز', '15 | عميل سعيد', '99% | تقييم Lighthouse']
  },
  experienceGroups: [
    { name: 'Backend · Laravel', name_ar: 'باك إند · Laravel', icon: 'server',
      description: 'APIs, admin panels and SaaS platforms built with Laravel and PHP.',
      description_ar: 'واجهات API ولوحات تحكم ومنصات SaaS مبنية بـ Laravel و PHP.',
      tags: ['Laravel', 'PHP', 'MySQL', 'Redis', 'REST'] },
    { name: 'Odoo', name_ar: 'أودو Odoo', icon: 'layers',
      description: 'ERP implementations, custom modules and integrations on Odoo.',
      description_ar: 'تطبيق أنظمة ERP وبرمجة موديولات مخصّصة وتكاملات على Odoo.',
      tags: ['Odoo', 'Python', 'PostgreSQL', 'XML-RPC'] }
  ],
  experiences: [
    { _group: 0, title: 'Senior Laravel Developer', title_ar: 'مطوّر Laravel أول', company: 'Northwind Labs', company_ar: 'نورثويند لابز',
      companyUrl: 'https://example.com', location: 'Remote', location_ar: 'عن بُعد', employmentType: 'Full-time', employmentType_ar: 'دوام كامل',
      startDate: '2023-03', endDate: '', current: true,
      description: 'Lead backend engineer on a multi-tenant SaaS platform built with Laravel.',
      description_ar: 'مسؤول الباك إند في منصة SaaS متعددة العملاء مبنية بـ Laravel.',
      achievements: ['Designed the public REST API used by 200+ integrations', 'Cut average response time by 48% with caching and query tuning'],
      achievements_ar: ['صمّمت الـ REST API العام المستخدم في أكثر من 200 تكامل', 'خفّضت زمن الاستجابة 48% عبر الكاش وتحسين الاستعلامات'],
      tags: ['Laravel', 'PHP', 'MySQL', 'Redis', 'Docker'] },
    { _group: 1, title: 'Odoo Developer', title_ar: 'مطوّر Odoo', company: 'Brightpath ERP', company_ar: 'برايتباث ERP',
      companyUrl: 'https://example.com', location: 'Dubai', location_ar: 'دبي', employmentType: 'Full-time', employmentType_ar: 'دوام كامل',
      startDate: '2020-06', endDate: '2023-02', current: false,
      description: 'Implemented and customised Odoo for retail and manufacturing clients.',
      description_ar: 'تطبيق وتخصيص Odoo لعملاء في قطاعي التجزئة والتصنيع.',
      achievements: ['Built 15+ custom modules (inventory, POS, HR)', 'Integrated Odoo with e-commerce stores and payment gateways'],
      achievements_ar: ['برمجت أكثر من 15 موديول مخصّص (مخزون، نقاط بيع، موارد بشرية)', 'ربطت Odoo مع متاجر إلكترونية وبوابات دفع'],
      tags: ['Odoo', 'Python', 'PostgreSQL', 'QWeb'] },
    { _group: 0, title: 'Junior PHP Developer', title_ar: 'مطوّر PHP مبتدئ', company: 'Pixel & Co.', company_ar: 'بكسل وشركاه',
      companyUrl: '', location: 'Remote', location_ar: 'عن بُعد', employmentType: 'Internship', employmentType_ar: 'تدريب',
      startDate: '2019-06', endDate: '2020-05', current: false,
      description: 'Built landing pages and internal tools with PHP and Laravel.',
      description_ar: 'بنيت صفحات هبوط وأدوات داخلية باستخدام PHP و Laravel.',
      achievements: [], tags: ['PHP', 'Laravel', 'MySQL'] }
  ],
  projects: [
    { title: 'Orbit Analytics', summary: 'A real-time analytics dashboard that turns raw event streams into clear, shareable insights.',
      description: `Orbit gives product teams a live picture of how users move through their app.

- Streaming ingestion of 5M events/day
- Custom charting engine with sub-50ms redraws
- Role-based sharing and scheduled reports

I led the frontend architecture and designed the query API.`,
      cover: '', gallery: [], category: 'Web app', year: '2026', role: 'Lead engineer', client: 'Northwind Labs',
      tags: ['React', 'D3', 'Node.js', 'ClickHouse'], liveUrl: 'https://example.com', repoUrl: '', featured: true },
    { title: 'Haven Booking', summary: 'A booking platform for boutique hotels with instant availability and Stripe payments.',
      description: 'A full booking flow — search, availability calendar, checkout and a hotel back office.', cover: '', gallery: [],
      category: 'Web app', year: '2025', role: 'Full-stack developer', client: 'Haven Group',
      tags: ['Next.js', 'Prisma', 'PostgreSQL', 'Stripe'], liveUrl: 'https://example.com', repoUrl: 'https://github.com/', featured: true },
    { title: 'Pulse Mobile', summary: 'A habit-tracking mobile app with streaks, reminders and offline sync.',
      description: 'Cross-platform app with a local-first data layer and background sync.', cover: '', gallery: [],
      category: 'Mobile', year: '2024', role: 'Developer', client: 'Personal',
      tags: ['React Native', 'SQLite', 'Expo'], liveUrl: '', repoUrl: 'https://github.com/', featured: true },
    { title: 'Ledger UI Kit', summary: 'An open-source design system with 60+ accessible components.',
      description: 'Components, tokens and documentation site.', cover: '', gallery: [],
      category: 'Design system', year: '2023', role: 'Creator', client: 'Open source',
      tags: ['Storybook', 'TypeScript', 'CSS'], liveUrl: '', repoUrl: 'https://github.com/', featured: false }
  ],
  skills: [
    ...['React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Vue'].map((name, i) => ({ name, category: 'Frontend', level: 95 - i * 5 })),
    ...['Node.js', 'PostgreSQL', 'REST & GraphQL', 'Redis'].map((name, i) => ({ name, category: 'Backend', level: 90 - i * 5 })),
    ...['Git', 'Docker', 'AWS', 'Figma', 'CI/CD'].map((name, i) => ({ name, category: 'Tools', level: 90 - i * 4 }))
  ],
  services: [
    { title: 'Web applications', icon: 'code', description: 'Fast, scalable web apps built with modern frameworks and clean architecture.' },
    { title: 'APIs & backends', icon: 'server', description: 'Secure, well-documented APIs and data models that are easy to grow.' },
    { title: 'UI engineering', icon: 'design', description: 'Turning designs into accessible, responsive and delightful interfaces.' }
  ],
  education: [
    { degree: 'B.Sc. Computer Science', institution: 'State University', url: '', startDate: '2015-09', endDate: '2019-06', grade: 'First class honours',
      description: 'Focus on software engineering, distributed systems and human–computer interaction.' }
  ],
  certifications: [
    { name: 'AWS Certified Developer – Associate', issuer: 'Amazon Web Services', date: '2024-04', credentialUrl: '' },
    { name: 'Professional Scrum Master I', issuer: 'Scrum.org', date: '2022-11', credentialUrl: '' }
  ],
  testimonials: [
    { name: 'Sara Kim', role: 'Head of Product', company: 'Northwind Labs', avatar: '',
      quote: 'Alex has a rare mix of design sense and engineering depth. Every project they touched got faster and easier to use.' },
    { name: 'Daniel Ortiz', role: 'Founder', company: 'Haven Group', avatar: '',
      quote: 'Delivered our booking platform ahead of schedule and communicated clearly the whole way through.' }
  ]
};
