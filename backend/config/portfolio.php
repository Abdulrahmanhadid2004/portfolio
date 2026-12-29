<?php

/*
|--------------------------------------------------------------------------
| Portfolio content model
|--------------------------------------------------------------------------
| The dashboard builds its forms from this file and the API validates
| against it. Fields with 'i18n' => true are stored as {"en": …, "ar": …}.
| Each collection maps to an Eloquent model (see App\Models).
*/

$icons = ['code', 'server', 'layers', 'cloud', 'chart', 'mobile', 'design', 'bolt'];

return [

    'collections' => [

        'projects' => [
            'model' => App\Models\Project::class,
            'label' => 'Projects', 'singular' => 'Project', 'icon' => 'folder',
            'columns' => ['title', 'year', 'category', 'featured'],
            'fields' => [
                ['key' => 'title', 'label' => 'Title', 'type' => 'text', 'required' => true, 'i18n' => true],
                ['key' => 'summary', 'label' => 'Short summary', 'type' => 'textarea', 'i18n' => true, 'hint' => 'One or two sentences shown on the card.'],
                ['key' => 'description', 'label' => 'Full case study', 'type' => 'longtext', 'i18n' => true, 'hint' => 'Blank lines split paragraphs. Lines starting with "- " become bullet points.'],
                ['key' => 'cover', 'label' => 'Cover image', 'type' => 'image'],
                ['key' => 'gallery', 'label' => 'Gallery', 'type' => 'images'],
                ['key' => 'category', 'label' => 'Category', 'type' => 'text', 'i18n' => true, 'placeholder' => 'Web app, ERP, Mobile…'],
                ['key' => 'year', 'label' => 'Year', 'type' => 'text', 'placeholder' => '2026'],
                ['key' => 'role', 'label' => 'My role', 'type' => 'text', 'i18n' => true],
                ['key' => 'client', 'label' => 'Client / company', 'type' => 'text', 'i18n' => true],
                ['key' => 'tags', 'label' => 'Tech stack', 'type' => 'tags'],
                ['key' => 'live_url', 'label' => 'Live URL', 'type' => 'url'],
                ['key' => 'repo_url', 'label' => 'Source code URL', 'type' => 'url'],
                ['key' => 'featured', 'label' => 'Featured on home page', 'type' => 'bool'],
            ],
        ],

        'experiences' => [
            'model' => App\Models\Experience::class,
            'label' => 'Experience', 'singular' => 'Position', 'icon' => 'briefcase',
            'columns' => ['title', 'company', 'experience_group_id', 'start_date'],
            'fields' => [
                ['key' => 'experience_group_id', 'label' => 'Group', 'type' => 'ref', 'collection' => 'experience-groups', 'hint' => 'Manage groups under "Experience groups".'],
                ['key' => 'title', 'label' => 'Job title', 'type' => 'text', 'required' => true, 'i18n' => true],
                ['key' => 'company', 'label' => 'Company', 'type' => 'text', 'required' => true, 'i18n' => true],
                ['key' => 'company_url', 'label' => 'Company website', 'type' => 'url'],
                ['key' => 'location', 'label' => 'Location', 'type' => 'text', 'i18n' => true],
                ['key' => 'employment_type', 'label' => 'Type', 'type' => 'text', 'i18n' => true, 'placeholder' => 'Full-time, Freelance, Contract…'],
                ['key' => 'start_date', 'label' => 'Start', 'type' => 'month', 'required' => true],
                ['key' => 'end_date', 'label' => 'End', 'type' => 'month'],
                ['key' => 'current', 'label' => 'I currently work here', 'type' => 'bool'],
                ['key' => 'description', 'label' => 'Description', 'type' => 'textarea', 'i18n' => true],
                ['key' => 'achievements', 'label' => 'Key achievements', 'type' => 'list', 'i18n' => true, 'hint' => 'One per line.'],
                ['key' => 'tags', 'label' => 'Technologies', 'type' => 'tags'],
            ],
        ],

        'experience-groups' => [
            'model' => App\Models\ExperienceGroup::class,
            'label' => 'Experience groups', 'singular' => 'Group', 'icon' => 'layers',
            'columns' => ['name', 'icon'],
            'intro' => 'Groups split your experience into tabs on the site — for example "Backend · Laravel" and "Odoo". Pick a group when you add a position.',
            'fields' => [
                ['key' => 'name', 'label' => 'Group name', 'type' => 'text', 'required' => true, 'i18n' => true, 'placeholder' => 'Backend · Laravel'],
                ['key' => 'icon', 'label' => 'Icon', 'type' => 'select', 'options' => $icons],
                ['key' => 'description', 'label' => 'Short description', 'type' => 'textarea', 'i18n' => true, 'hint' => 'Shown above the positions in this group.'],
                ['key' => 'tags', 'label' => 'Main technologies', 'type' => 'tags'],
            ],
        ],

        'education' => [
            'model' => App\Models\Education::class,
            'label' => 'Education', 'singular' => 'Education', 'icon' => 'cap',
            'columns' => ['degree', 'institution', 'end_date'],
            'fields' => [
                ['key' => 'degree', 'label' => 'Degree / program', 'type' => 'text', 'required' => true, 'i18n' => true],
                ['key' => 'institution', 'label' => 'Institution', 'type' => 'text', 'required' => true, 'i18n' => true],
                ['key' => 'url', 'label' => 'Website', 'type' => 'url'],
                ['key' => 'start_date', 'label' => 'Start', 'type' => 'month'],
                ['key' => 'end_date', 'label' => 'End', 'type' => 'month'],
                ['key' => 'grade', 'label' => 'Grade / GPA', 'type' => 'text', 'i18n' => true],
                ['key' => 'description', 'label' => 'Description', 'type' => 'textarea', 'i18n' => true],
            ],
        ],

        'skills' => [
            'model' => App\Models\Skill::class,
            'label' => 'Skills', 'singular' => 'Skill', 'icon' => 'bolt',
            'columns' => ['name', 'category', 'level'],
            'fields' => [
                ['key' => 'name', 'label' => 'Skill', 'type' => 'text', 'required' => true, 'i18n' => true],
                ['key' => 'category', 'label' => 'Group', 'type' => 'text', 'required' => true, 'i18n' => true, 'placeholder' => 'Backend, Frontend, Tools…'],
                ['key' => 'level', 'label' => 'Proficiency (%)', 'type' => 'range', 'min' => 0, 'max' => 100],
            ],
        ],

        'services' => [
            'model' => App\Models\Service::class,
            'label' => 'Services', 'singular' => 'Service', 'icon' => 'layers',
            'columns' => ['title'],
            'fields' => [
                ['key' => 'title', 'label' => 'Service', 'type' => 'text', 'required' => true, 'i18n' => true],
                ['key' => 'icon', 'label' => 'Icon', 'type' => 'select', 'options' => $icons],
                ['key' => 'description', 'label' => 'Description', 'type' => 'textarea', 'i18n' => true],
            ],
        ],

        'certifications' => [
            'model' => App\Models\Certification::class,
            'label' => 'Certifications', 'singular' => 'Certification', 'icon' => 'award',
            'columns' => ['name', 'issuer', 'date'],
            'fields' => [
                ['key' => 'name', 'label' => 'Name', 'type' => 'text', 'required' => true, 'i18n' => true],
                ['key' => 'issuer', 'label' => 'Issuer', 'type' => 'text', 'required' => true, 'i18n' => true],
                ['key' => 'date', 'label' => 'Issued', 'type' => 'month'],
                ['key' => 'credential_url', 'label' => 'Credential URL', 'type' => 'url'],
            ],
        ],

        'testimonials' => [
            'model' => App\Models\Testimonial::class,
            'label' => 'Testimonials', 'singular' => 'Testimonial', 'icon' => 'quote',
            'columns' => ['name', 'company'],
            'fields' => [
                ['key' => 'name', 'label' => 'Name', 'type' => 'text', 'required' => true, 'i18n' => true],
                ['key' => 'role', 'label' => 'Role', 'type' => 'text', 'i18n' => true],
                ['key' => 'company', 'label' => 'Company', 'type' => 'text', 'i18n' => true],
                ['key' => 'avatar', 'label' => 'Photo', 'type' => 'image'],
                ['key' => 'quote', 'label' => 'Quote', 'type' => 'textarea', 'required' => true, 'i18n' => true],
            ],
        ],
    ],

    'settings' => [
        ['group' => 'Identity', 'fields' => [
            ['key' => 'name', 'label' => 'Full name', 'type' => 'text', 'required' => true, 'i18n' => true],
            ['key' => 'title', 'label' => 'Job title', 'type' => 'text', 'i18n' => true, 'placeholder' => 'Senior Laravel Developer'],
            ['key' => 'hero_headline', 'label' => 'Hero headline (slogan)', 'type' => 'text', 'i18n' => true, 'placeholder' => 'I design and develop web applications.',
                'hint' => 'Shown under your name at the top of the page.'],
            ['key' => 'tagline', 'label' => 'Tagline', 'type' => 'textarea', 'i18n' => true, 'hint' => 'Opening line of the About section.'],
            ['key' => 'avatar', 'label' => 'Profile photo', 'type' => 'image'],
            ['key' => 'about', 'label' => 'About me', 'type' => 'longtext', 'i18n' => true, 'hint' => 'Blank lines split paragraphs. The first paragraph is shown larger.'],
            ['key' => 'available', 'label' => 'Show "available for work" badge', 'type' => 'bool'],
            ['key' => 'resume', 'label' => 'Résumé / CV (PDF)', 'type' => 'file'],
            ['key' => 'resume_ar', 'label' => 'Arabic résumé / CV (PDF, optional)', 'type' => 'file'],
        ]],
        ['group' => 'Contact', 'fields' => [
            ['key' => 'email', 'label' => 'Public email', 'type' => 'email'],
            ['key' => 'phone', 'label' => 'Phone', 'type' => 'text'],
            ['key' => 'location', 'label' => 'Location', 'type' => 'text', 'i18n' => true],
        ]],
        ['group' => 'Social links', 'fields' => [
            ['key' => 'github', 'label' => 'GitHub', 'type' => 'url'],
            ['key' => 'linkedin', 'label' => 'LinkedIn', 'type' => 'url'],
            ['key' => 'x', 'label' => 'X / Twitter', 'type' => 'url'],
            ['key' => 'instagram', 'label' => 'Instagram', 'type' => 'url'],
            ['key' => 'dribbble', 'label' => 'Dribbble / Behance', 'type' => 'url'],
            ['key' => 'website', 'label' => 'Other website', 'type' => 'url'],
        ]],
        ['group' => 'Appearance & language', 'fields' => [
            ['key' => 'accent', 'label' => 'Accent colour', 'type' => 'color'],
            ['key' => 'language', 'label' => 'Default language for new visitors', 'type' => 'select', 'options' => ['en', 'ar']],
            ['key' => 'show_language_switch', 'label' => 'Show the EN / عربي switch on the site', 'type' => 'bool'],
            ['key' => 'logo_text', 'label' => 'Logo text', 'type' => 'text', 'i18n' => true, 'placeholder' => 'alex.dev', 'hint' => 'Leave empty to use your first name.'],
            ['key' => 'meta_description', 'label' => 'SEO description', 'type' => 'textarea', 'i18n' => true],
        ]],
        ['group' => 'Stats strip', 'fields' => [
            ['key' => 'stats', 'label' => 'Highlights', 'type' => 'list', 'i18n' => true, 'hint' => 'One per line as "value | label", e.g. "6+ | Years experience".'],
        ]],
    ],

    // Every fixed piece of text on the public site: [key, English, Arabic]
    'texts' => [
        ['group' => 'Navigation & section labels', 'items' => [
            ['about', 'About', 'نبذة'], ['projects', 'Projects', 'المشاريع'], ['experience', 'Experience', 'الخبرات'],
            ['services', 'Services', 'الخدمات'], ['skills', 'Skills', 'المهارات'], ['education', 'Education', 'التعليم'],
            ['testimonials', 'Testimonials', 'آراء العملاء'], ['contact', 'Contact', 'تواصل'], ['skip', 'Skip to content', 'انتقل إلى المحتوى'],
        ]],
        ['group' => 'Section headings', 'items' => [
            ['projectsTitle', 'Selected work', 'أعمال مختارة'], ['experienceTitle', "Where I've worked", 'خبراتي العملية'],
            ['servicesTitle', 'What I can do for you', 'ماذا أقدّم لك'], ['skillsTitle', 'My toolbox', 'أدواتي'],
            ['educationTitle', 'Education & certifications', 'التعليم والشهادات'], ['testimonialsTitle', 'Kind words', 'قالوا عني'],
            ['contactTitle', "Let's build something great.", 'لنبنِ شيئًا رائعًا معًا.'],
            ['contactLead', 'Have a project in mind or just want to say hi? My inbox is always open.', 'عندك فكرة مشروع أو حابب تسلّم؟ بريدي مفتوح دائمًا.'],
        ]],
        ['group' => 'Hero & buttons', 'items' => [
            ['available', 'Available for new projects', 'متاح لمشاريع جديدة'],
            ['specialty', 'Software Development & AI', 'تطوير البرمجيات والذكاء الاصطناعي'],
            ['sceneNeon', 'Neon', 'نيون'], ['sceneAurora', 'Aurora', 'شفق'], ['sceneSunset', 'Sunset', 'غروب'],
            ['pauseMotion', 'Pause motion', 'إيقاف الحركة'], ['playMotion', 'Play motion', 'تشغيل الحركة'],
            ['searchProjects', 'Search projects', 'البحث في المشاريع'], ['searchHint', 'Search projects or technologies…', 'اسم المشروع أو التقنية…'],
            ['searchEmpty', 'No matching projects', 'لا توجد نتائج مطابقة'],
            ['viewProjects', 'View projects', 'شاهد أعمالي'], ['getInTouch', 'Get in touch', 'تواصل معي'], ['resume', 'Résumé', 'السيرة الذاتية'],
            ['viewResume', 'View full résumé', 'عرض السيرة الذاتية كاملة'], ['archive', 'View full project archive', 'عرض أرشيف المشاريع كاملًا'],
            ['live', 'Live site', 'زيارة الموقع'], ['code', 'Source', 'الكود'], ['close', 'Close', 'إغلاق'],
            ['backTop', 'Back to top ↑', 'العودة للأعلى ↑'], ['langSwitch', 'عربي', 'English'],
        ]],
        ['group' => 'About card', 'items' => [
            ['role', 'Role', 'الدور'], ['based', 'Based in', 'المكان'], ['email', 'Email', 'البريد'],
            ['status', 'Status', 'الحالة'], ['open', 'Open to work', 'متاح للعمل'], ['busy', 'Currently busy', 'مشغول حاليًا'],
        ]],
        ['group' => 'Projects & experience', 'items' => [
            ['all', 'All', 'الكل'], ['client', 'Client', 'العميل'], ['year', 'Year', 'السنة'], ['category', 'Category', 'التصنيف'],
            ['stack', 'Built with', 'التقنيات'], ['link', 'Link', 'الرابط'], ['present', 'Present', 'حتى الآن'],
            ['positions', 'positions', 'وظائف'], ['otherGroup', 'Other', 'أخرى'], ['allProjects', 'All projects', 'كل المشاريع'],
            ['noProjects', 'No projects yet.', 'لا توجد مشاريع بعد.'],
        ]],
        ['group' => 'Contact form', 'items' => [
            ['yourName', 'Name', 'الاسم'], ['yourEmail', 'Email', 'البريد الإلكتروني'], ['subject', 'Subject', 'الموضوع'],
            ['message', 'Message', 'الرسالة'], ['send', 'Send message', 'إرسال الرسالة'], ['sending', 'Sending…', 'جارٍ الإرسال…'],
            ['sent', 'Thanks! Your message was sent.', 'شكرًا! وصلت رسالتك.'],
        ]],
        ['group' => 'Footer', 'items' => [
            ['footer', 'All rights reserved.', 'جميع الحقوق محفوظة.'],
        ]],
    ],
];
