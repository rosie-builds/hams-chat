// ── مفتاح التحويل الوحيد ──
// حط VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في ملف .env (أو في Vercel → Environment Variables)
// وهيتحول التطبيق تلقائيًا من الوضع التجريبي المحلي إلى قاعدة بيانات Supabase.
export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').trim()
export const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()
export const SUPABASE_ON = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)
export const MODE = SUPABASE_ON ? 'supabase' : 'demo'
