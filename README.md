# Portfolio — Laravel + Next.js

A bilingual (English / Arabic) developer portfolio with its own admin dashboard.

| Part | Stack | Folder |
| --- | --- | --- |
| API | **Laravel 12**, Sanctum (cookie auth), Eloquent, SQLite or MySQL | `backend/` |
| Website + dashboard | **Next.js 15** (App Router), **React 19**, TypeScript | `frontend/` |

- **Site:** http://localhost:3000 — **Dashboard:** http://localhost:3000/admin
- The browser only talks to Next.js. Next proxies `/api`, `/sanctum` and `/uploads` to Laravel, so the dashboard login cookie stays on one origin.

## Run it

**1. Backend (Laravel)** — needs PHP 8.2+ with `pdo_sqlite`, `mbstring`, `openssl`, `fileinfo`, and Composer.

```bash
cd backend
composer install
cp .env.example .env          # set ADMIN_EMAIL / ADMIN_PASSWORD
php artisan key:generate
php artisan migrate --seed    # creates tables, the admin account and demo content
php artisan serve             # http://127.0.0.1:8000
```

**Changing the dashboard login:** edit `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `backend/.env`, then run `php artisan admin:sync` (the seeder only creates the admin once). You can also change the password from Dashboard → Account.

To use MySQL instead of SQLite, set `DB_CONNECTION=mysql` and the `DB_*` values in `backend/.env`.

**2. Frontend (Next.js)** — needs Node 18.18+.

```bash
cd frontend
npm install
cp .env.example .env.local    # BACKEND_URL=http://127.0.0.1:8000
npm run dev                   # http://localhost:3000
```

## What you manage in the dashboard

- **Profile & settings** — name, photo, hero headline (slogan), about, CV (English + Arabic), contact, socials, accent colour, default language.
- **Site texts (EN / AR)** — every fixed word on the site: menu, headings, buttons, form labels.
- **Content** — Projects, Experience, Experience groups, Education, Skills, Services, Certifications, Testimonials. Every text field has an English and an Arabic box; empty Arabic falls back to English.
- **Messages** from the contact form, **Media library**, visit stats, and password change.

**Hero headline tip:** `I [design] and {develop} web applications.` — `[word]` gets the selection-box effect, `{word}` types itself out.

**Experience groups:** create groups such as "Backend · Laravel" or "Odoo", then pick a group on each position. The site shows them as tabs.

## How it's built

```
backend/
  config/portfolio.php        Content model: every section, field, and site text (drives forms + validation)
  app/Models/                 One Eloquent model per section (bilingual fields cast to arrays)
  app/Support/ContentSchema   Builds validation rules and cleans input from the config
  app/Http/Controllers/       Public API, auth, uploads, and one generic admin CRUD controller
  database/migrations/        Tables for every section
  database/seeders/           Admin account + demo content
frontend/
  app/(site)/                 Public site and project archive (server-rendered, EN/AR)
  app/admin/                  Dashboard (client-side React)
  components/site/            Portfolio UI
  components/admin/           Dashboard UI, schema-driven form fields, API client
```

Adding a field = add it to `config/portfolio.php` and a column in a migration; the dashboard form picks it up automatically.

## Deploying (free)

Step-by-step guide (Arabic): [DEPLOY.md](DEPLOY.md) — Neon (PostgreSQL) + two Vercel projects: Laravel API (root `backend`, PHP runtime via `vercel.json`) and Next.js site (root `frontend`). No credit card needed. A Dockerfile + `render.yaml` are kept for Docker hosts.
Uploaded files are stored in the database, so nothing is lost when a free host restarts.
