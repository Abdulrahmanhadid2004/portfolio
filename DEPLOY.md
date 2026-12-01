# رفع المشروع على الإنترنت (مجاناً، بدون بطاقة)

| الجزء | الاستضافة |
|---|---|
| قاعدة البيانات (PostgreSQL) — والصور كمان | **Neon** |
| الـ API (Laravel) | **Vercel** — مشروع اسمو `…-api`، مجلد `backend` |
| الموقع والداشبورد (Next.js) | **Vercel** — مشروع تاني، مجلد `frontend` |

> الترتيب: Neon ← Vercel API ← Vercel الموقع. سجّل دخول بـ GitHub بكل مكان.

---

## 1) Neon — قاعدة البيانات

1. **https://console.neon.tech** ← **New project** ← Region: **AWS Europe Central 1 (Frankfurt)**.
2. **Connect** ← Database: اختار قاعدة البيانات ← **طفّي Connection pooling** ← **Copy snippet**.
   الرابط بيبلّش بـ `postgresql://` وفيه كلمة سر — **لا تنشرو**.

---

## 2) Vercel — الـ API (Laravel)

1. **https://vercel.com/new** ← اختار الريبو ← **Import**.
2. **Project Name:** مثلاً `portfolio-api`.
3. **Framework Preset:** `Other`.
4. **Root Directory:** كبّس **Edit** ← اختار **`backend`**.
5. **Environment Variables:**
   | Name | Value |
   |---|---|
   | `DB_URL` | رابط Neon |
   | `ADMIN_EMAIL` | إيميل دخول الداشبورد |
   | `ADMIN_PASSWORD` | كلمة سر الداشبورد (8 أحرف أو أكتر) |
6. **Deploy**. وقت البناء بينعمل كل شي لحالو: الجداول، حساب الأدمن، والمحتوى الأولي.
7. افتح `https://<اسم-المشروع>.vercel.app/up` — إذا طلع شي أخضر، الـ API شغّال ✅. **انسخ الرابط بدون `/up`.**

> `APP_KEY` ما بدها تحطها: بتنحسب تلقائياً من رابط قاعدة البيانات.

---

## 3) Vercel — الموقع (Next.js)

1. **https://vercel.com/new** ← **نفس الريبو** ← **Import**.
2. **Project Name:** مثلاً `portfolio`.
3. **Framework Preset:** `Next.js` (بيختارو لحالو).
4. **Root Directory:** **`frontend`**.
5. **Environment Variables:**
   | Name | Value |
   |---|---|
   | `BACKEND_URL` | رابط الـ API من الخطوة 2 (بدون `/` بالآخر) |
6. **Deploy** ← افتح الرابط 🎉 والداشبورد على `/admin`.

---

## بعد هيك

- أي `push` على `main` ← المشروعين على Vercel بيتحدّثوا لحالهن.
- المحتوى بتعدّلو من الداشبورد وبيبين فوراً.
- **حجم الصورة الواحدة:** لحد تقريباً **4 ميغا** (حد Vercel). صغّر الصور الأكبر قبل الرفع.
- **نسيت كلمة سر الداشبورد؟** بمشروع الـ API ← Settings ← Environment Variables: غيّر `ADMIN_PASSWORD` وضيف `ADMIN_FORCE_SYNC` = `true` ← Deployments ← **Redeploy** ← بعدها احذف `ADMIN_FORCE_SYNC`.
- **دومين خاص:** بمشروع الموقع ← Settings ← **Domains**.
- **"Portfolio is offline"** عالموقع: تأكد إنو `BACKEND_URL` صحيح وإنو `/up` شغّال، وبعدين Redeploy لمشروع الموقع.

> ملف `render.yaml` و`Dockerfile` لسا موجودين إذا حبيت تستعمل Render أو أي استضافة Docker بالمستقبل.
