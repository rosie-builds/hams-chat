# همس — تطبيق دردشة بين شخصين (PWA)

دردشة عربية RTL بين شخصين، بتصميم محمد المرفق: قائمة محادثات ببحث وشريط سفلي، شات بخلفية منقوشة، فقاعات، علامات ✓/✓✓، صور وفيديو وGIF وملفات.

> **بدون مكالمات وبدون رسائل صوتية** — همس للرسائل والمرفقات بس (صورة، فيديو، GIF، ملف).

React + Vite + PWA، وقاعدة بيانات Supabase جاهزة (schema + RLS + Realtime + Storage).

**اللايف:** https://hams-chat-ashy.vercel.app
**السورس:** https://github.com/rosie-builds/hams-chat

## الشات زي التصميم

- هيدر زجاجي (glass) شفاف فوق الخلفية: سهم رجوع في دايرة بيضا، أفاتار، الاسم، والحالة في بيل تحته — **مفيش أيقونات اتصال أو فيديو**.
- خلفية منقوشة بكثافة رسمات التصميم (doodles رمادية فاتحة على لافندر #e0e4ef).
- فقاعات: أخضر فاتح #d8f7e3 للصادر وأبيض للوارد، حواف 22px، والوقت + ✓✓ **جوه الفقاعة على نفس سطر النص**.
- الكمبيوزر عايم فوق الخلفية: زرار + (مرفقات)، كاميرا، وحقل «رسالة» فيه أيقونة ستيكر/إيموجي — من غير ميك.

## الصور

| المحادثات | الشات | الشات (غامق) |
|---|---|---|
| ![المحادثات](screenshots/01-chats.png) | ![الشات](screenshots/02-chat.png) | ![غامق](screenshots/03-dark-chat.png) |

| الإعدادات | جهات الاتصال |
|---|---|
| ![الإعدادات](screenshots/04-settings.png) | ![جهات الاتصال](screenshots/05-contacts.png) |

## اللي شغال

- **قائمة المحادثات:** بحث فوري، آخر رسالة + علامة القراءة، وقت/يوم، عدد غير المقروء، زر + عائم، شريط سفلي (الرسائل / الأخيرة / جهات الاتصال / الإعدادات).
- **الشات:** رسائل لحظية، فاصل تواريخ، مؤشر «يكتب الآن…»، ✓ (اتبعتت) / ✓✓ (وصلت) / ✓✓ أزرق (اتقرت)، آخر ظهور، خلفية منقوشة.
- **المرفقات:** صورة، كاميرا، فيديو، GIF، ملف — مفيش تسجيل صوتي ولا مكالمات.
  - الصور بتتضغط تلقائيًا (canvas → JPEG 1600px) قبل الرفع.
  - الفيديو بيتعاد ترميزه تلقائيًا (720p, ~1.1Mbps) لو أكبر من 2.5MB ومدته أقل من 90 ثانية، وإلا بيترفع زي ما هو.
  - كل مرفق ليه معاينة جوه الشات (صورة / مشغل فيديو / كارت ملف للتحميل) وبيفتح في lightbox.
- **إشعارات:** طلب إذن من المتصفح + إشعار لكل رسالة جديدة وانت بره التطبيق.
- **PWA:** manifest + service worker (app shell + كاش)، قابلة للتركيب على الموبايل والديسكتوب، وضع فاتح/غامق، خط El Messiri، شاشة بداية متحركة.
- **وضع تجريبي محلي** بيشتغل من غير أي مفاتيح: بيانات على الجهاز (localStorage + IndexedDB للميديا)، ومزامنة بين تابات المتصفح عبر BroadcastChannel، وطرف تاني بيرد تلقائيًا عشان تشوف اللحظية والقراءة.

## تحويل واحد إلى Supabase

التطبيق بيقرأ متغيرين من البيئة. وجودهم = تشغيل Supabase، غيابهم = الوضع التجريبي:

```bash
# .env  (أو Vercel → Settings → Environment Variables)
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

بعدها:

1. افتح Supabase → **SQL Editor** → الصق `supabase/schema.sql` → Run.
2. (اختياري) `supabase/seed.sql` لعمل حسابين ومحادثة فيها رسائل — أو اعمل الحسابين من Authentication → Users.
3. أعد البناء (`npm run build`) أو أعد النشر على Vercel.

الـ`anon key` آمن في المتصفح؛ الحماية كلها في RLS.

## قاعدة البيانات

`supabase/schema.sql` فيه:

| الجدول | الوظيفة |
|---|---|
| `profiles` | اسم/صورة/آخر ظهور، بيتعمل تلقائيًا مع كل حساب (trigger) |
| `conversations` | محادثة 1:1 أو «ملاحظاتي» |
| `conversation_members` | الأعضاء + `last_read_at` (أساس عدد غير المقروء) |
| `messages` | نص/صورة/فيديو/GIF/ملف + بيانات الميديا + `reply_to` + `read_at` |
| `read_receipts` | إشعار قراءة لكل رسالة ولكل مستخدم |
| `typing_presence` | مؤشر «بيكتب» (upsert) |

بالإضافة إلى:

- **RLS على كل جدول:** ماتشوفش إلا محادثاتك، وماتكتبش رسالة إلا باسمك.
- **دوال:** `mark_conversation_read(uuid)` (بتعمل receipts + last_read_at + read_at مرة واحدة)، `start_direct_conversation(uuid)` (بتفتح/تنشئ محادثة 1:1)، `touch_last_seen()`.
- **فيو:** `conversation_overview` (قائمة المحادثات + عدد غير المقروء في استعلام واحد).
- **Realtime:** منشور على `messages` و `typing_presence` و `read_receipts` و `conversation_members`.
- **Storage:** بكت `chat-media` (50MB، أنواع محددة). الرفع مسموح للأعضاء بس، والمسار لازم يبدأ بـ`<conversation_id>/<user_id>/…`، والحذف لصاحب الملف.

## التشغيل محليًا

```bash
npm install
npm run dev      # وضع تجريبي
npm run build    # dist/
npm run preview
```

## الهيكل

```
src/
  App.jsx                 التنقل + الثيم + التوست + hash routing (#/chats, #/chat/:id, #/settings)
  components/             ChatsScreen, ChatScreen, ContactsScreen, CallsScreen, SettingsScreen, AuthScreen, Media, Icons
  data/
    config.js             مفتاح التحويل (demo ↔ supabase)
    demo.js               الوضع التجريبي: localStorage + IndexedDB + BroadcastChannel + رد تلقائي
    supabase.js           Auth + Realtime + Storage + read receipts
  lib/                    format (تواريخ/أرقام عربية)، compress (ضغط صورة/فيديو)، media (IndexedDB)
supabase/
  schema.sql              الجداول + RLS + triggers + realtime + storage
  seed.sql                حسابين + محادثة فيها رسائل
public/                   manifest, sw.js, أيقونات, خلفية منقوشة, ميديا تجريبية
```

## ملاحظات

- البنية متأخدة من منطق **plane chat** القديم (realtime على `messages`، رفع على Storage، presence للكتابة) لكن بترقية: auth حقيقي بـSupabase بدل يوزر/باسورد في جدول، RLS، read receipts لكل رسالة، فيديو وملفات، وضغط تلقائي قبل الرفع.
- مفيش مكالمات ولا رسائل صوتية في التطبيق خالص (اتشالت بطلب محمد).
- وضع Supabase متجرّبش على مشروع حقيقي لسه (مستني URL + anon key من محمد). الوضع التجريبي هو اللي متأكد منه على اللايف.
