# رفع المشروع على الإنترنت (مجاناً)

| الجزء | الاستضافة | ملاحظة |
|---|---|---|
| قاعدة البيانات (PostgreSQL) | **Neon** | الصور كمان بتنحفظ فيها |
| الـ API (Laravel) | **Render** | بيشتغل بـ Docker، الإعدادات جاهزة بملف `render.yaml` |
| الموقع والداشبورد (Next.js) | **Vercel** | بيتحدّث لحالو مع كل push على GitHub |

> سجّل بالتلاتة **باستخدام حساب GitHub تبعك** (Sign up with GitHub)، أسهل شي.
> الترتيب مهم: Neon ← Render ← Vercel.

---

## 1) Neon — قاعدة البيانات

1. ادخل على **https://neon.tech** وسجّل دخول.
2. **Create project**:
   - Name: `portfolio`
   - Postgres version: الأحدث
   - Region: **AWS Europe Central (Frankfurt)** (الأقرب إلنا)
3. بعد ما ينعمل، بيطلعلك **Connection string**. كبّس على **Pooled connection** لحتى **تطفيه** (بدنا الاتصال المباشر)، وانسخ الرابط. بيكون شكلو هيك:
   ```
   postgresql://neondb_owner:xxxxxxxx@ep-xxxx-xxxx.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```
   خلّيه عندك، بدنا ياه بالخطوة الجاية. **هاد الرابط فيه كلمة سر، لا تنشرو.**

---

## 2) Render — الـ API

1. ادخل على **https://render.com** وسجّل دخول بـ GitHub، واسمحلو يشوف ريبو المشروع.
2. من فوق: **New ← Blueprint**.
3. اختار الريبو، وكبّس **Connect**. Render رح يقرا ملف `render.yaml` ويعرضلك خدمة اسمها `portfolio-api`.
4. رح يطلب منك تعبّي هالقيم:
   | المفتاح | شو تحط |
   |---|---|
   | `DB_URL` | رابط Neon اللي نسختو |
   | `ADMIN_EMAIL` | إيميل دخول الداشبورد |
   | `ADMIN_PASSWORD` | كلمة سر قوية للداشبورد (8 أحرف أو أكتر) |
   | `FRONTEND_URL` | حطها فاضية هلق، أو `https://example.com`، منرجعلها بعدين |
5. كبّس **Apply**. أول بناء بياخد تقريباً **5–10 دقايق**.
6. لما يخلص، افتح رابط الخدمة (شكلو `https://portfolio-api-xxxx.onrender.com`) وزيد عليه `/up`. إذا طلعت صفحة خضرا أو كلمة OK، الـ API شغّال ✅
7. **انسخ رابط الخدمة بدون `/up` وبدون `/` بالآخر.**

---

## 3) Vercel — الموقع

1. ادخل على **https://vercel.com** وسجّل دخول بـ GitHub.
2. **Add New… ← Project** واختار نفس الريبو ← **Import**.
3. **مهم:** بخانة **Root Directory** كبّس **Edit** واختار مجلد **`frontend`**.
4. افتح **Environment Variables** وضيف:
   | Name | Value |
   |---|---|
   | `BACKEND_URL` | رابط Render اللي نسختو (مثلاً `https://portfolio-api-xxxx.onrender.com`) |
5. كبّس **Deploy** واستنى دقيقتين.
6. افتح الرابط اللي بيعطيك ياه (شكلو `https://xxxx.vercel.app`) — هاد موقعك 🎉
   والداشبورد على: `https://xxxx.vercel.app/admin`

### (اختياري) رجّع لـ Render
بـ Render ← الخدمة ← **Environment** ← حط `FRONTEND_URL` = رابط Vercel ← **Save**.

---

## التحديثات بعد هيك

- أي تعديل بتعملو بالكود وبترفعو على GitHub (`main`) ← **Render وVercel بيحدّثوا لحالهن**.
- المحتوى (مشاريع، نصوص، صور) بتعدّلو من الداشبورد، وبيبين عالموقع فوراً.

## أشياء لازم تعرفها

- **Render المجاني بينام** بعد ربع ساعة بلا استخدام. الموقع رح يضل يفتح بسرعة للزوار لأن Next.js بيحفظ نسخة من البيانات، بس **أول دخول عالداشبورد** بعد فترة ممكن ياخد **دقيقة** لحتى يصحى الـ API. عادي.
- **تغيير كلمة سر الداشبورد:** الأسهل من الداشبورد نفسو ← **Account**.
  وإذا نسيتها: بـ Render غيّر `ADMIN_PASSWORD` وحط `ADMIN_FORCE_SYNC` = `true` ← Save (بيعيد التشغيل) ← بعد ما تفوت رجّع `ADMIN_FORCE_SYNC` = `false`.
- **الدومين الخاص** (متل `yourname.com`): بـ Vercel ← Project ← Settings ← **Domains**.
- إذا فتحت الموقع وطلع **"Portfolio is offline"**: يعني Vercel ما عم يوصل للـ API. تأكد إنو `BACKEND_URL` صحيح (بدون `/` بالآخر) وإنو `/up` شغّال على Render، وبعدين بـ Vercel ← Deployments ← **Redeploy**.
