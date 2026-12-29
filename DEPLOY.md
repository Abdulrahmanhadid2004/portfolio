# رفع المشروع على الإنترنت (مجاناً، بدون بطاقة ولا رقم)

| الجزء | الاستضافة | الرابط |
|---|---|---|
| قاعدة البيانات (PostgreSQL) والصور | **Neon** (قاعدة `neondb`) | console.neon.tech |
| الـ API (Laravel) | **Wasmer Edge** | https://abd-portfolio-api.wasmer.app |
| الموقع والداشبورد (Next.js) | **Netlify** | https://abdulrahman-hadid-portfolio.netlify.app |

---

## تحديث الموقع (Next.js)

أي `push` على `main` بيخلّي Netlify يبني الموقع من جديد لحالو. إعداداتو بـ `netlify.toml`.
المتغيّر الوحيد: `BACKEND_URL` = `https://abd-portfolio-api.wasmer.app` (Netlify ← Project configuration ← Environment variables).

## تحديث الـ API (Laravel)

بيتحدّث لحالو من GitHub: أي push على `main` بيغيّر شي جوا `backend/` بيشغّل `.github/workflows/deploy-api.yml`.
للتشغيل باليد: GitHub ← Actions ← Deploy API ← Run workflow.

بدو سر واحد بإعدادات الريبو (Settings ← Secrets and variables ← Actions): `WASMER_TOKEN`، من https://wasmer.io/settings/access-tokens.

أو من جهازك (بدو نت رفعو سريع)، بعد ما تعمل commit:

```bash
scripts/deploy-wasmer.sh abd_hadid/abd-portfolio-api
```

السكربت بيجهّز حزم Composer لـ PHP 8.3، بيرفع على Wasmer، وبعدين بيعمل الجداول والمحتوى الأولي على السيرفر (عن طريق `POST /api/deploy` المحمي بمفتاح).
بدو Wasmer CLI مسجّل دخول (`wasmer login`).

## الأسرار (على Wasmer)

`DB_URL` (رابط Neon)، `ADMIN_EMAIL`، `ADMIN_PASSWORD`:

```bash
wasmer app secrets create --app abd_hadid/abd-portfolio-api DB_URL "postgresql://..."
```

- `APP_KEY` ما بدها تنحط: بتنحسب من `DB_URL`.
- **غيّرت كلمة سر الداشبورد؟** غيّر `ADMIN_PASSWORD` بالأمر فوق، وبعدين: `ADMIN_SYNC=1 scripts/deploy-wasmer.sh abd_hadid/abd-portfolio-api`.

## ملاحظات

- Wasmer بيشغّل PHP 8.3 (حزمة `php/php@8.3.403`، فيها `pdo_pgsql`). الإعدادات بـ `backend/wasmer.toml` و`backend/wasmer/`.
- الصور محفوظة بقاعدة البيانات، وبتنقرا على دفعات صغيرة لأنو Wasmer ما بيحمل قيمة كبيرة وحدة من Neon.
- الحساب المجاني بـ Wasmer: حدود بالطلبات والرفع بالساعة، شوف https://wasmer.io/pricing.
- `render.yaml` و`Dockerfile` و`backend/vercel.json` لسا موجودين لاستضافات تانية بالمستقبل.
