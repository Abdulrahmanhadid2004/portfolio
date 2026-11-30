<?php

namespace Database\Seeders;

use App\Models\Certification;
use App\Models\Education;
use App\Models\Experience;
use App\Models\ExperienceGroup;
use App\Models\Project;
use App\Models\Service;
use App\Models\Setting;
use App\Models\Skill;
use App\Models\Testimonial;
use Illuminate\Database\Seeder;

/** Demo content so the site looks complete on first run. Replace it from the dashboard. */
class DemoContentSeeder extends Seeder
{
    private static function t(?string $en, ?string $ar = null): array
    {
        return ['en' => $en, 'ar' => $ar];
    }

    private static function add(string $model, array $rows): array
    {
        return array_map(fn ($i, $row) => $model::create($row + ['position' => $i]), array_keys($rows), $rows);
    }

    public function run(): void
    {
        if (Setting::find('profile')) {
            return; // already set up — never overwrite real content
        }
        $t = self::t(...);

        Setting::write('profile', [
            'name' => $t('Alex Morgan', 'أليكس مورغان'),
            'title' => $t('Senior Laravel Developer', 'مطوّر Laravel أول'),
            'hero_headline' => $t('I [design] and {develop} web applications.', 'أنا [أصمّم] و{أطوّر} تطبيقات الويب.'),
            'tagline' => $t('I build fast, reliable web platforms and ERP solutions — from the database to the last pixel.',
                'أبني منصات ويب وحلول ERP سريعة وموثوقة — من قاعدة البيانات حتى آخر بكسل.'),
            'avatar' => null,
            'about' => $t("I'm a backend-focused developer who loves clean architecture, well-designed APIs and interfaces that feel fast.\n\nOver the past years I've shipped SaaS platforms with Laravel and implemented Odoo ERP for retail and manufacturing companies.\n\nWhen I'm not coding, I'm reading, hiking, or trying a new coffee place.",
                "أنا مطوّر متخصص بالباك إند، بحب الهيكلة النظيفة والـ APIs المصمّمة بعناية والواجهات السريعة.\n\nخلال السنوات الماضية أطلقت منصات SaaS باستخدام Laravel، وطبّقت نظام Odoo ERP لشركات تجزئة وتصنيع.\n\nبعيدًا عن البرمجة، تجدني أقرأ أو أمشي في الطبيعة أو أجرّب مقهى جديد."),
            'available' => true,
            'resume' => null, 'resume_ar' => null,
            'email' => 'hello@example.com', 'phone' => null,
            'location' => $t('Remote · Worldwide', 'عن بُعد · حول العالم'),
            'github' => 'https://github.com/', 'linkedin' => 'https://www.linkedin.com/',
            'x' => null, 'instagram' => null, 'dribbble' => null, 'website' => null,
            'accent' => '#5eead4', 'language' => 'en', 'show_language_switch' => true,
            'logo_text' => $t(null, null),
            'meta_description' => $t('Portfolio of a Laravel & Odoo developer.', 'بورتفوليو مطوّر Laravel و Odoo.'),
            'stats' => ['en' => ['6+ | Years experience', '40+ | Projects shipped', '15 | Happy clients', '20+ | Odoo modules'],
                'ar' => ['+6 | سنوات خبرة', '+40 | مشروع منجز', '15 | عميل سعيد', '+20 | موديول Odoo']],
        ]);

        [$laravel, $odoo] = self::add(ExperienceGroup::class, [
            ['name' => $t('Backend · Laravel', 'باك إند · Laravel'), 'icon' => 'server',
                'description' => $t('APIs, admin panels and SaaS platforms built with Laravel and PHP.', 'واجهات API ولوحات تحكم ومنصات SaaS مبنية بـ Laravel و PHP.'),
                'tags' => ['Laravel', 'PHP', 'MySQL', 'Redis', 'REST']],
            ['name' => $t('Odoo', 'أودو Odoo'), 'icon' => 'layers',
                'description' => $t('ERP implementations, custom modules and integrations on Odoo.', 'تطبيق أنظمة ERP وبرمجة موديولات مخصّصة وتكاملات على Odoo.'),
                'tags' => ['Odoo', 'Python', 'PostgreSQL', 'XML-RPC']],
        ]);

        self::add(Experience::class, [
            ['experience_group_id' => $laravel->id, 'title' => $t('Senior Laravel Developer', 'مطوّر Laravel أول'),
                'company' => $t('Northwind Labs', 'نورثويند لابز'), 'company_url' => 'https://example.com',
                'location' => $t('Remote', 'عن بُعد'), 'employment_type' => $t('Full-time', 'دوام كامل'),
                'start_date' => '2023-03', 'end_date' => null, 'current' => true,
                'description' => $t('Lead backend engineer on a multi-tenant SaaS platform built with Laravel.', 'مسؤول الباك إند في منصة SaaS متعددة العملاء مبنية بـ Laravel.'),
                'achievements' => ['en' => ['Designed the public REST API used by 200+ integrations', 'Cut average response time by 48% with caching and query tuning'],
                    'ar' => ['صمّمت الـ REST API العام المستخدم في أكثر من 200 تكامل', 'خفّضت زمن الاستجابة 48% عبر الكاش وتحسين الاستعلامات']],
                'tags' => ['Laravel', 'PHP', 'MySQL', 'Redis', 'Docker']],
            ['experience_group_id' => $odoo->id, 'title' => $t('Odoo Developer', 'مطوّر Odoo'),
                'company' => $t('Brightpath ERP', 'برايتباث ERP'), 'company_url' => 'https://example.com',
                'location' => $t('Dubai', 'دبي'), 'employment_type' => $t('Full-time', 'دوام كامل'),
                'start_date' => '2020-06', 'end_date' => '2023-02', 'current' => false,
                'description' => $t('Implemented and customised Odoo for retail and manufacturing clients.', 'تطبيق وتخصيص Odoo لعملاء في قطاعي التجزئة والتصنيع.'),
                'achievements' => ['en' => ['Built 15+ custom modules (inventory, POS, HR)', 'Integrated Odoo with e-commerce stores and payment gateways'],
                    'ar' => ['برمجت أكثر من 15 موديول مخصّص (مخزون، نقاط بيع، موارد بشرية)', 'ربطت Odoo مع متاجر إلكترونية وبوابات دفع']],
                'tags' => ['Odoo', 'Python', 'PostgreSQL', 'QWeb']],
            ['experience_group_id' => $laravel->id, 'title' => $t('Junior PHP Developer', 'مطوّر PHP مبتدئ'),
                'company' => $t('Pixel & Co.', 'بكسل وشركاه'), 'company_url' => null,
                'location' => $t('Remote', 'عن بُعد'), 'employment_type' => $t('Internship', 'تدريب'),
                'start_date' => '2019-06', 'end_date' => '2020-05', 'current' => false,
                'description' => $t('Built landing pages and internal tools with PHP and Laravel.', 'بنيت صفحات هبوط وأدوات داخلية باستخدام PHP و Laravel.'),
                'achievements' => ['en' => [], 'ar' => []], 'tags' => ['PHP', 'Laravel', 'MySQL']],
        ]);

        self::add(Project::class, [
            ['title' => $t('Orbit SaaS', 'منصة أوربت'), 'summary' => $t('A multi-tenant SaaS platform with billing, roles and a public API.', 'منصة SaaS متعددة العملاء مع فوترة وصلاحيات و API عام.'),
                'description' => $t("Orbit lets companies manage their customers, invoices and teams in one place.\n\n- Multi-tenant architecture with isolated databases\n- Stripe billing and usage-based plans\n- Public REST API with OAuth\n\nI led the backend architecture and the API design.",
                    "أوربت بتخلّي الشركات تدير عملاءها وفواتيرها وفرقها بمكان واحد.\n\n- هيكلة متعددة العملاء بقواعد بيانات منفصلة\n- فوترة عبر Stripe وخطط حسب الاستخدام\n- REST API عام مع OAuth\n\nقدت هيكلة الباك إند وتصميم الـ API."),
                'cover' => null, 'gallery' => [], 'category' => $t('Web app', 'تطبيق ويب'), 'year' => '2026',
                'role' => $t('Lead backend developer', 'مطوّر الباك إند الرئيسي'), 'client' => $t('Northwind Labs', 'نورثويند لابز'),
                'tags' => ['Laravel', 'MySQL', 'Redis', 'Stripe'], 'live_url' => 'https://example.com', 'repo_url' => null, 'featured' => true],
            ['title' => $t('Retail ERP on Odoo', 'نظام ERP للتجزئة على Odoo'), 'summary' => $t('Full Odoo rollout for a 30-branch retail chain: POS, inventory and accounting.', 'تطبيق Odoo كامل لسلسلة متاجر من 30 فرع: نقاط بيع ومخزون ومحاسبة.'),
                'description' => $t('Custom POS flows, branch transfers and a sales dashboard for management.', 'تخصيص نقاط البيع وتحويلات الفروع ولوحة مبيعات للإدارة.'),
                'cover' => null, 'gallery' => [], 'category' => $t('ERP', 'ERP'), 'year' => '2025',
                'role' => $t('Odoo developer', 'مطوّر Odoo'), 'client' => $t('Haven Retail', 'هيفن للتجزئة'),
                'tags' => ['Odoo', 'Python', 'PostgreSQL'], 'live_url' => null, 'repo_url' => null, 'featured' => true],
            ['title' => $t('Booking API', 'API للحجوزات'), 'summary' => $t('A booking engine for boutique hotels with instant availability.', 'محرّك حجوزات للفنادق الصغيرة مع توفّر فوري.'),
                'description' => $t('Search, availability calendar, checkout and a hotel back office.', 'بحث وتقويم توفّر ودفع ولوحة إدارة للفندق.'),
                'cover' => null, 'gallery' => [], 'category' => $t('Web app', 'تطبيق ويب'), 'year' => '2024',
                'role' => $t('Full-stack developer', 'مطوّر Full-stack'), 'client' => $t('Haven Group', 'مجموعة هيفن'),
                'tags' => ['Laravel', 'Next.js', 'PostgreSQL'], 'live_url' => 'https://example.com', 'repo_url' => 'https://github.com/', 'featured' => true],
        ]);

        $skills = [
            [['Laravel', 'PHP', 'MySQL', 'REST APIs', 'Redis'], 'Backend', 'باك إند'],
            [['Odoo', 'Python', 'PostgreSQL', 'QWeb'], 'ERP', 'ERP'],
            [['React', 'Next.js', 'Git', 'Docker'], 'Frontend & tools', 'فرونت إند وأدوات'],
        ];
        $rows = [];
        foreach ($skills as [$names, $en, $ar]) {
            foreach ($names as $i => $n) {
                $rows[] = ['name' => $t($n, $n), 'category' => $t($en, $ar), 'level' => 95 - $i * 5];
            }
        }
        self::add(Skill::class, $rows);

        self::add(Service::class, [
            ['title' => $t('Laravel applications', 'تطبيقات Laravel'), 'icon' => 'code', 'description' => $t('SaaS platforms, dashboards and APIs built to scale.', 'منصات SaaS ولوحات تحكم و APIs قابلة للتوسع.')],
            ['title' => $t('Odoo ERP', 'أنظمة Odoo ERP'), 'icon' => 'layers', 'description' => $t('Implementation, custom modules and integrations.', 'تطبيق وموديولات مخصّصة وتكاملات.')],
            ['title' => $t('APIs & integrations', 'APIs وتكاملات'), 'icon' => 'server', 'description' => $t('Clean, documented APIs that connect your systems.', 'واجهات API نظيفة وموثّقة تربط أنظمتك ببعض.')],
        ]);

        self::add(Education::class, [
            ['degree' => $t('B.Sc. Computer Engineering', 'بكالوريوس هندسة حاسوب'), 'institution' => $t('State University', 'جامعة الدولة'),
                'url' => null, 'start_date' => '2015-09', 'end_date' => '2019-06', 'grade' => $t('Very good', 'جيد جدًا'),
                'description' => $t('Focus on software engineering and databases.', 'تركيز على هندسة البرمجيات وقواعد البيانات.')],
        ]);

        self::add(Certification::class, [
            ['name' => $t('Odoo Certification', 'شهادة Odoo'), 'issuer' => $t('Odoo S.A.', 'Odoo S.A.'), 'date' => '2024-04', 'credential_url' => null],
            ['name' => $t('Laravel Certified Developer', 'شهادة مطوّر Laravel'), 'issuer' => $t('Laravel', 'Laravel'), 'date' => '2022-11', 'credential_url' => null],
        ]);

        self::add(Testimonial::class, [
            ['name' => $t('Sara Kim', 'سارة كيم'), 'role' => $t('Head of Product', 'مديرة المنتج'), 'company' => $t('Northwind Labs', 'نورثويند لابز'), 'avatar' => null,
                'quote' => $t('Alex turned a messy backend into a clean, fast API our whole team loves.', 'أليكس حوّل باك إند فوضوي إلى API نظيف وسريع بيحبه كل الفريق.')],
            ['name' => $t('Daniel Ortiz', 'دانيال أورتيز'), 'role' => $t('Founder', 'مؤسس'), 'company' => $t('Haven Retail', 'هيفن للتجزئة'), 'avatar' => null,
                'quote' => $t('Our Odoo rollout finished ahead of schedule with zero downtime.', 'تطبيق Odoo عندنا خلص قبل موعده وبدون أي توقف.')],
        ]);
    }
}
