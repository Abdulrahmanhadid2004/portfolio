<?php

namespace Database\Seeders;

use App\Models\Education;
use App\Models\Experience;
use App\Models\ExperienceGroup;
use App\Models\Project;
use App\Models\Service;
use App\Models\Setting;
use App\Models\Skill;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Artisan;

/**
 * Starter content taken from Abdulrahman Hadid's CV and his public GitHub repositories.
 * Runs only on an empty site; `php artisan content:reset` wipes the content and runs it again.
 * Everything here can be edited from the dashboard afterwards.
 */
class ProfileContentSeeder extends Seeder
{
    private const GITHUB = 'https://github.com/Abdulrahmanhadid2004';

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

        // The CV PDF (database/seed-files) is served at /uploads/<name>.
        Artisan::call('media:import', ['path' => database_path('seed-files')]);

        Setting::write('profile', [
            'name' => $t('Abdulrahman Hadid', 'عبد الرحمن حديد'),
            'title' => $t('Backend Developer · Odoo · NestJS · Laravel', 'مطوّر باك إند · Odoo · NestJS · Laravel'),
            'hero_headline' => $t('I [build] {backend systems} with Odoo, NestJS and Laravel.', 'أنا [أبني] {أنظمة باك إند} باستخدام Odoo و NestJS و Laravel.'),
            'tagline' => $t('Backend developer at Eli-Syr, building an integrated Odoo and Moodle educational management system — plus RESTful APIs, authentication and role-based access.',
                'مطوّر باك إند في Eli-Syr، أعمل على نظام إدارة تعليمي متكامل مبني على Odoo و Moodle — إضافة إلى RESTful APIs والمصادقة وإدارة الصلاحيات.'),
            'avatar' => null,
            'about' => $t(
                "Backend Developer working with Odoo ERP, NestJS, and Laravel. I'm part of the backend team at Eli-Syr, building an integrated Odoo and Moodle educational management system for Gilgamesh Institute and contributing to the company's internal Odoo-based system.\n\n"
                ."I build RESTful APIs with MVC architecture, authentication and role-based access control, on relational databases including PostgreSQL, MySQL, and SQL Server.\n\n"
                ."I'm familiar with machine learning workflows using Python, Scikit-learn, Pandas, and NumPy, and I'm currently developing my skills in Docker and CI/CD. I'm studying Information Engineering and Artificial Intelligence at the Arab International University. Languages: Arabic (native), English (professional working proficiency).",
                "مطوّر باك إند أعمل باستخدام Odoo ERP و NestJS و Laravel. أنا جزء من فريق الباك إند في شركة Eli-Syr، حيث نبني نظام إدارة تعليمي متكامل يجمع Odoo و Moodle لمعهد جلجامش، وأساهم في تطوير النظام الداخلي للشركة المبني على Odoo.\n\n"
                ."أبني RESTful APIs بهيكلية MVC، مع المصادقة والتحكم بالصلاحيات حسب الأدوار (RBAC)، وأعمل مع قواعد بيانات علائقية مثل PostgreSQL و MySQL و SQL Server.\n\n"
                ."لدي معرفة بسير عمل تعلّم الآلة باستخدام Python و Scikit-learn و Pandas و NumPy، وأطوّر حاليًا مهاراتي في Docker و CI/CD. أدرس هندسة المعلوماتية والذكاء الاصطناعي في الجامعة العربية الدولية. اللغات: العربية (اللغة الأم)، والإنكليزية (مستوى عمل احترافي)."),
            'available' => false,
            'resume' => '/uploads/abdulrahman-hadid-cv.pdf', 'resume_ar' => null,
            'email' => 'abdulrahmanhadid04@gmail.com', 'phone' => '+963 938 718 350',
            'location' => $t('Damascus, Syria', 'دمشق، سوريا'),
            'github' => self::GITHUB, 'linkedin' => 'https://www.linkedin.com/in/abdulrahman-hadid-83b920384',
            'x' => null, 'instagram' => null, 'dribbble' => null, 'website' => null,
            'accent' => '#5eead4', 'language' => 'en', 'show_language_switch' => true,
            'logo_text' => $t(null, null),
            'meta_description' => $t('Abdulrahman Hadid — Backend Developer working with Odoo ERP, NestJS and Laravel. Damascus, Syria.',
                'عبد الرحمن حديد — مطوّر باك إند يعمل باستخدام Odoo ERP و NestJS و Laravel. دمشق، سوريا.'),
            'stats' => ['en' => ['3 | Backend frameworks', '8 | Programming languages', '7 | Public GitHub repositories', '3.4/4 | University GPA'],
                'ar' => ['3 | أطر عمل باك إند', '8 | لغات برمجة', '7 | مستودعات عامة على GitHub', '3.4/4 | المعدل الجامعي']],
        ]);

        [$odoo, $laravel] = self::add(ExperienceGroup::class, [
            ['name' => $t('Odoo · ERP', 'أودو · ERP'), 'icon' => 'layers',
                'description' => $t('Odoo ERP and Moodle LMS: attendance, scheduling, access rights and Odoo–Moodle integration.', 'Odoo ERP و Moodle LMS: الحضور، الجداول، الصلاحيات، وتكامل Odoo مع Moodle.'),
                'tags' => ['Odoo', 'Moodle', 'Python', 'PostgreSQL']],
            ['name' => $t('Backend · Laravel', 'باك إند · Laravel'), 'icon' => 'server',
                'description' => $t('RESTful APIs, authentication and database work with Laravel and MySQL.', 'RESTful APIs والمصادقة والعمل على قواعد البيانات باستخدام Laravel و MySQL.'),
                'tags' => ['Laravel', 'PHP', 'MySQL', 'Eloquent ORM', 'Laravel Sanctum']],
        ]);

        self::add(Experience::class, [
            ['experience_group_id' => $odoo->id, 'title' => $t('Backend Developer (Odoo)', 'مطوّر باك إند (Odoo)'),
                'company' => $t('Eli-Syr', 'Eli-Syr'), 'company_url' => null,
                'location' => $t('Damascus, Syria', 'دمشق، سوريا'), 'employment_type' => $t('Full-time', 'دوام كامل'),
                'start_date' => '2026-06', 'end_date' => null, 'current' => true,
                'description' => $t('Gilgamesh Institute — Educational Management System (Odoo, Moodle), and the Eli-Syr internal management system (Odoo).',
                    'معهد جلجامش — نظام إدارة تعليمي (Odoo و Moodle)، والنظام الإداري الداخلي لشركة Eli-Syr (Odoo).'),
                'achievements' => [
                    'en' => [
                        'Co-develop an integrated educational management system for Gilgamesh Institute, built on Odoo ERP and Moodle LMS',
                        'Developed the attendance management system in Odoo for recording and tracking attendance across the institute',
                        "Built schedule creation features for generating and managing the institute's timetables",
                        'Implemented permissions management using Odoo security groups and access rules, controlling what each user role can view and edit',
                        "Contribute to the company's internal management system built on Odoo, as part of the backend team",
                    ],
                    'ar' => [
                        'أشارك في تطوير نظام إدارة تعليمي متكامل لمعهد جلجامش مبني على Odoo ERP و Moodle LMS',
                        'طوّرت نظام إدارة الحضور في Odoo لتسجيل الحضور ومتابعته على مستوى المعهد',
                        'بنيت ميزات إنشاء الجداول الدراسية وإدارتها للمعهد',
                        'نفّذت إدارة الصلاحيات باستخدام مجموعات الأمان وقواعد الوصول في Odoo للتحكم بما يراه ويعدّله كل دور',
                        'أساهم في تطوير النظام الإداري الداخلي للشركة المبني على Odoo ضمن فريق الباك إند',
                    ],
                ],
                'tags' => ['Odoo', 'Moodle', 'Python', 'PostgreSQL']],
            ['experience_group_id' => $laravel->id, 'title' => $t('Backend Developer Intern', 'مطوّر باك إند متدرّب'),
                'company' => $t('Eli-Syr', 'Eli-Syr'), 'company_url' => null,
                'location' => $t('Damascus, Syria', 'دمشق، سوريا'), 'employment_type' => $t('Internship', 'تدريب'),
                'start_date' => '2026-03', 'end_date' => '2026-06', 'current' => false,
                'description' => $t('Backend work on the company platform with Laravel and MySQL.', 'عمل على الباك إند لمنصة الشركة باستخدام Laravel و MySQL.'),
                'achievements' => [
                    'en' => [
                        'Developed and optimized RESTful APIs with Laravel and MySQL, improving data retrieval speed for core platform features',
                        'Implemented user authentication and authorization using Laravel Sanctum',
                        'Wrote optimized database queries with Eloquent ORM and debugged application errors, reducing reported bugs',
                        'Worked with frontend developers to connect user-facing features to server-side logic and database structures',
                        'Used Git and GitHub for version control and took part in code reviews',
                    ],
                    'ar' => [
                        'طوّرت وحسّنت RESTful APIs باستخدام Laravel و MySQL، ما حسّن سرعة جلب البيانات لميزات المنصة الأساسية',
                        'نفّذت مصادقة المستخدمين والتحكم بالصلاحيات باستخدام Laravel Sanctum',
                        'كتبت استعلامات محسّنة باستخدام Eloquent ORM وعالجت أخطاء التطبيق، ما قلّل الأخطاء المبلّغ عنها',
                        'عملت مع مطوّري الواجهات لربط ميزات المستخدم بمنطق الخادم وبنية قاعدة البيانات',
                        'استخدمت Git و GitHub لإدارة النسخ وشاركت في مراجعات الكود',
                    ],
                ],
                'tags' => ['Laravel', 'PHP', 'MySQL', 'Eloquent ORM', 'Laravel Sanctum', 'Git']],
        ]);

        $gh = fn (string $repo) => self::GITHUB.'/'.$repo;
        self::add(Project::class, [
            ['title' => $t('Rafad — SaaS ERP & CRM Platform', 'رفد — منصة SaaS لإدارة الموارد والعملاء'),
                'summary' => $t('Backend of a SaaS platform for managing factory operations: employees, payroll, machines, raw materials and inventory.',
                    'الباك إند لمنصة SaaS لإدارة عمليات المصانع: الموظفين والرواتب والآلات والمواد الخام والمخزون.'),
                'description' => $t("Pre-graduation project.\n\n- Built the backend of a SaaS platform for managing factory operations, covering employees, payroll, machines, raw materials, and inventory\n- Developed RESTful APIs with NestJS and PostgreSQL using Prisma ORM, secured with JWT authentication\n- Provided admin dashboards for managing business operations across the platform",
                    "مشروع ما قبل التخرج.\n\n- بنيت الباك إند لمنصة SaaS لإدارة عمليات المصانع، تشمل الموظفين والرواتب والآلات والمواد الخام والمخزون\n- طوّرت RESTful APIs باستخدام NestJS و PostgreSQL عبر Prisma ORM، ومحمية بمصادقة JWT\n- وفّرت لوحات تحكم لإدارة العمليات عبر المنصة"),
                'cover' => null, 'gallery' => [], 'category' => $t('SaaS · ERP', 'SaaS · ERP'), 'year' => null,
                'role' => $t('Backend developer', 'مطوّر باك إند'), 'client' => $t('Pre-graduation project', 'مشروع ما قبل التخرج'),
                'tags' => ['NestJS', 'PostgreSQL', 'Prisma ORM', 'JWT', 'WebSocket', 'FastAPI'],
                'live_url' => null, 'repo_url' => 'https://gitlab.com/sass-junior-project/backend', 'featured' => true],
            ['title' => $t('Gilgamesh Institute — Educational Management System', 'معهد جلجامش — نظام إدارة تعليمي'),
                'summary' => $t('An integrated educational management system built on Odoo ERP and Moodle LMS: attendance, timetables and permissions.',
                    'نظام إدارة تعليمي متكامل مبني على Odoo ERP و Moodle LMS: الحضور والجداول والصلاحيات.'),
                'description' => $t("Built with the backend team at Eli-Syr.\n\n- Attendance management in Odoo for recording and tracking attendance across the institute\n- Schedule creation for generating and managing the institute's timetables\n- Permissions management with Odoo security groups and access rules for each user role\n- Integration between Odoo and Moodle",
                    "بالتعاون مع فريق الباك إند في Eli-Syr.\n\n- إدارة الحضور في Odoo لتسجيله ومتابعته على مستوى المعهد\n- إنشاء الجداول الدراسية وإدارتها\n- إدارة الصلاحيات بمجموعات الأمان وقواعد الوصول في Odoo لكل دور\n- تكامل بين Odoo و Moodle"),
                'cover' => null, 'gallery' => [], 'category' => $t('ERP · LMS', 'ERP · LMS'), 'year' => '2026',
                'role' => $t('Backend developer (Odoo)', 'مطوّر باك إند (Odoo)'), 'client' => $t('Gilgamesh Institute · Eli-Syr', 'معهد جلجامش · Eli-Syr'),
                'tags' => ['Odoo', 'Moodle', 'Python', 'PostgreSQL'], 'live_url' => null, 'repo_url' => null, 'featured' => true],
            ['title' => $t('Home Services Booking Platform', 'منصة حجز خدمات منزلية'),
                'summary' => $t('Backend of a web app for booking home services, managing service providers, bookings and customer reviews.',
                    'الباك إند لتطبيق ويب لحجز الخدمات المنزلية، مع إدارة مزوّدي الخدمة والحجوزات وتقييمات العملاء.'),
                'description' => $t("- Built the backend of a web application for booking home services, managing service providers, bookings, and customer reviews\n- Implemented JWT authentication and role-based access control (RBAC), following SOLID principles",
                    "- بنيت الباك إند لتطبيق ويب لحجز الخدمات المنزلية، مع إدارة مزوّدي الخدمة والحجوزات وتقييمات العملاء\n- نفّذت مصادقة JWT والتحكم بالصلاحيات حسب الأدوار (RBAC) مع الالتزام بمبادئ SOLID"),
                'cover' => null, 'gallery' => [], 'category' => $t('Web app', 'تطبيق ويب'), 'year' => null,
                'role' => $t('Backend developer', 'مطوّر باك إند'), 'client' => null,
                'tags' => ['Node.js', 'NestJS', 'TypeScript', 'PostgreSQL', 'JWT'], 'live_url' => null, 'repo_url' => null, 'featured' => true],
            ['title' => $t('Bilingual Developer Portfolio', 'بورتفوليو مطوّر بلغتين'),
                'summary' => $t('This site: a bilingual (English/Arabic) portfolio with an admin dashboard where every text and section is editable.',
                    'هذا الموقع: بورتفوليو بلغتين (عربي/إنكليزي) مع لوحة تحكم لتعديل كل النصوص والأقسام.'),
                'description' => $t("- Laravel 12 API with session authentication and a schema-driven content model\n- Next.js 15 / React front end with English and Arabic (RTL)\n- Dashboard for projects, experience groups, skills and every text on the site",
                    "- API مبني بـ Laravel 12 مع مصادقة بالجلسات ونموذج محتوى قائم على مخطط\n- واجهة Next.js 15 / React بالإنكليزية والعربية (RTL)\n- لوحة تحكم للمشاريع ومجموعات الخبرات والمهارات وكل نصوص الموقع"),
                'cover' => null, 'gallery' => [], 'category' => $t('Web app', 'تطبيق ويب'), 'year' => '2026',
                'role' => $t('Full-stack developer', 'مطوّر Full-stack'), 'client' => null,
                'tags' => ['Laravel', 'PHP', 'Next.js', 'React', 'PostgreSQL'],
                'live_url' => 'https://abdulrahman-hadid-portfolio.netlify.app', 'repo_url' => $gh('portfolio'), 'featured' => false],
            ['title' => $t('Student Outcome Prediction (ML)', 'التنبؤ بوضع الطلاب (تعلّم آلة)'),
                'summary' => $t('Supervised classification that predicts whether a student will drop out, stay enrolled, or graduate.',
                    'تصنيف بالتعلّم الموجّه يتنبأ إن كان الطالب سينقطع عن الدراسة أو يبقى مسجّلًا أو يتخرّج.'),
                'description' => null,
                'cover' => null, 'gallery' => [], 'category' => $t('Machine learning', 'تعلّم الآلة'), 'year' => '2025',
                'role' => null, 'client' => null,
                'tags' => ['Python', 'Scikit-learn', 'Pandas', 'NumPy', 'Jupyter'], 'live_url' => null, 'repo_url' => $gh('ML-supervised'), 'featured' => false],
            ['title' => $t('Connect Four with Minimax', 'لعبة Connect Four مع Minimax'),
                'summary' => $t('Connect Four game (you vs the computer) in Java, with an AI opponent using the minimax algorithm and selectable difficulty.',
                    'لعبة Connect Four (أنت ضد الكمبيوتر) بلغة Java، مع خصم ذكي يعتمد خوارزمية Minimax ومستويات صعوبة.'),
                'description' => null,
                'cover' => null, 'gallery' => [], 'category' => $t('Algorithms · AI', 'خوارزميات · ذكاء اصطناعي'), 'year' => '2025',
                'role' => null, 'client' => null,
                'tags' => ['Java', 'Minimax'], 'live_url' => null, 'repo_url' => $gh('Connect-four-'), 'featured' => false],
            ['title' => $t('Maze Generator & Solver', 'مولّد ومحلّل المتاهات'),
                'summary' => $t('Generates random mazes of a chosen width and solves them step by step with DFS, BFS and A*, then shows the path.',
                    'يولّد متاهات عشوائية بعرض محدد ويحلّها خطوة بخطوة باستخدام DFS و BFS و A*، ثم يعرض المسار.'),
                'description' => null,
                'cover' => null, 'gallery' => [], 'category' => $t('Algorithms', 'خوارزميات'), 'year' => '2025',
                'role' => null, 'client' => null,
                'tags' => ['Java', 'DFS', 'BFS', 'A*'], 'live_url' => null, 'repo_url' => $gh('Maze-solver'), 'featured' => false],
            ['title' => $t('Expert System for Computer Troubleshooting', 'نظام خبير لتشخيص أعطال الحاسوب'),
                'summary' => $t('An expert system in Python that helps troubleshoot computer problems.', 'نظام خبير بلغة Python يساعد في تشخيص أعطال الحاسوب.'),
                'description' => null,
                'cover' => null, 'gallery' => [], 'category' => $t('AI', 'ذكاء اصطناعي'), 'year' => '2025',
                'role' => null, 'client' => null,
                'tags' => ['Python'], 'live_url' => null, 'repo_url' => $gh('expert-system-for-computer-troubleshooting'), 'featured' => false],
            ['title' => $t('Multimedia: Photo Editor & Audio Player', 'وسائط متعددة: محرّر صور ومشغّل صوت'),
                'summary' => $t('Photo editing and audio playing in C#.', 'تحرير الصور وتشغيل الصوت بلغة C#.'),
                'description' => null,
                'cover' => null, 'gallery' => [], 'category' => $t('Desktop app', 'تطبيق سطح مكتب'), 'year' => '2025',
                'role' => null, 'client' => null,
                'tags' => ['C#'], 'live_url' => null, 'repo_url' => $gh('multimedia-'), 'featured' => false],
        ]);

        // Skill groups from the CV. Levels are a starting point — adjust them in the dashboard.
        $skills = [
            ['Backend', 'باك إند', ['NestJS' => 85, 'Laravel' => 85, 'Node.js' => 80, 'RESTful APIs' => 90, 'FastAPI' => 60, 'WebSocket' => 65, 'MVC Architecture' => 85]],
            ['ERP & LMS', 'ERP و LMS', ['Odoo' => 85, 'Moodle' => 70, 'Odoo–Moodle Integration' => 70]],
            ['Databases & ORMs', 'قواعد البيانات و ORM', ['PostgreSQL' => 85, 'MySQL' => 85, 'SQL Server' => 70, 'MongoDB' => 60, 'Redis' => 55, 'Prisma ORM' => 80, 'Eloquent ORM' => 85]],
            ['Languages', 'لغات البرمجة', ['Python' => 80, 'JavaScript' => 80, 'TypeScript' => 80, 'PHP' => 85, 'SQL' => 85, 'Java' => 70, 'C#' => 65, 'C++' => 65]],
            ['Security & auth', 'الأمان والمصادقة', ['JWT' => 85, 'RBAC' => 85, 'Laravel Sanctum' => 80]],
            ['AI & data', 'الذكاء الاصطناعي والبيانات', ['Machine Learning' => 65, 'Scikit-learn' => 65, 'Pandas' => 65, 'NumPy' => 65]],
            ['Tools', 'الأدوات', ['Git & GitHub' => 85, 'GitLab' => 75, 'Postman' => 85, 'Swagger' => 75, 'Linux' => 70, 'Docker (learning)' => 40, 'CI/CD (learning)' => 35]],
        ];
        $rows = [];
        foreach ($skills as [$en, $ar, $names]) {
            foreach ($names as $name => $level) {
                $rows[] = ['name' => $t($name, $name), 'category' => $t($en, $ar), 'level' => $level];
            }
        }
        self::add(Skill::class, $rows);

        self::add(Service::class, [
            ['title' => $t('Backend & REST APIs', 'باك إند و REST APIs'), 'icon' => 'server',
                'description' => $t('RESTful APIs with NestJS or Laravel: MVC architecture, JWT/Sanctum authentication and role-based access control.',
                    'RESTful APIs باستخدام NestJS أو Laravel: هيكلية MVC، ومصادقة JWT/Sanctum، وصلاحيات حسب الأدوار.')],
            ['title' => $t('Odoo development', 'تطوير Odoo'), 'icon' => 'layers',
                'description' => $t('Odoo modules for attendance, scheduling and access rights, and Odoo–Moodle integration.',
                    'موديولات Odoo للحضور والجداول والصلاحيات، وتكامل Odoo مع Moodle.')],
            ['title' => $t('Databases', 'قواعد البيانات'), 'icon' => 'chart',
                'description' => $t('Relational schema design and optimized queries on PostgreSQL, MySQL and SQL Server, with Prisma or Eloquent.',
                    'تصميم قواعد بيانات علائقية واستعلامات محسّنة على PostgreSQL و MySQL و SQL Server باستخدام Prisma أو Eloquent.')],
        ]);

        self::add(Education::class, [
            ['degree' => $t("Bachelor's Degree in Information Engineering and Artificial Intelligence", 'بكالوريوس في هندسة المعلوماتية والذكاء الاصطناعي'),
                'institution' => $t('Arab International University', 'الجامعة العربية الدولية'),
                'url' => null, 'start_date' => '2022-02', 'end_date' => '2027-02', 'grade' => $t('GPA 3.4 / 4.0', 'المعدل 3.4 / 4.0'),
                'description' => $t('Expected graduation: February 2027.', 'التخرج المتوقع: شباط 2027.')],
        ]);

        // No certifications or testimonials in the CV yet: those sections stay hidden until added.
    }
}
