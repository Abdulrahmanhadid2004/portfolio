# Portfolio + Dashboard

A professional developer portfolio (dark glass style) with its own admin dashboard and API.

- **Site:** http://localhost:3000
- **Dashboard:** http://localhost:3000/admin

## Run

```powershell
npm install
copy .env.example .env   # then set ADMIN_EMAIL / ADMIN_PASSWORD
npm start
```

Requires Node 22.13+ (uses the built-in `node:sqlite`, no database server needed).
The admin account is created from `.env` on the first start only; change the password later from **Dashboard → Account**.

## What you can manage from the dashboard

Profile & settings (name, photo, hero headline, about, CV, socials, accent colour, English/Arabic), Projects (cover, gallery, case study, links, featured), Experience, Education, Skills, Services, Certifications, Testimonials, contact-form Messages, Media library, and site visit stats.

**Bilingual (English / Arabic):** every text field has an EN and an عربي box; empty Arabic falls back to English. Visitors switch with the EN / عربي button; the default language is set in Profile & settings.
**Site texts:** every fixed word on the site (menu, headings, buttons, form labels) is editable in Dashboard → Site texts.
**Experience groups:** create groups such as "Backend · Laravel" or "Odoo", then pick a group on each position — the site shows them as tabs.

Hero headline tip: `I [design] and {develop} web applications.` — `[word]` gets the selection-box effect, `{word}` gets the typing effect.

## Structure

```
server/   Express API, auth, SQLite storage, content schema, demo seed
public/   Portfolio site (index, archive) — plain HTML/CSS/JS
admin/    Dashboard single-page app
data/     Database and uploaded files (created on first run, not committed)
```

Adding a field to a section = add it in `server/schema.js`; the dashboard form and validation pick it up automatically.
