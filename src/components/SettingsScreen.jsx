import { Moon, Sun, Bell, Wifi, Sparkle, Wall, Install, Trash, LogOut, Info, Check } from './Icons'
import { MODE } from '../data/config'

function Row({ icon, label, value, onClick, children }) {
  return (
    <button className="item" onClick={onClick}>
      <span className="ic-wrap">{icon}</span>
      <span className="label">{label}{value && <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>{value}</div>}</span>
      {children}
    </button>
  )
}

export default function SettingsScreen({ state, store, theme, onTheme, toast, canInstall, onInstall }) {
  const s = state.settings || {}
  const me = state.me || {}
  const isSupabase = MODE === 'supabase'

  return (
    <>
      <div className="topbar"><h1>الإعدادات</h1></div>
      <div className="page">
        <div className="profile-card">
          <div className="avatar lg">{me.avatar ? <img src={me.avatar} alt="" /> : (me.name || 'أ').slice(0, 1)}</div>
          <div>
            <div className="pname">{me.name}</div>
            <div className="pabout">{me.about || 'على همس'}</div>
            <div style={{ marginTop: 6, fontSize: 11.5, color: 'var(--primary)' }}>
              {isSupabase ? 'متصل بقاعدة بيانات Supabase' : 'وضع تجريبي محلي — البيانات على جهازك'}
            </div>
          </div>
        </div>

        <div className="section-title">الشكل</div>
        <div className="card">
          <Row icon={theme === 'dark' ? <Moon size={19} /> : <Sun size={19} />} label="الوضع الغامق" onClick={() => onTheme(theme === 'dark' ? 'light' : 'dark')}>
            <span className={`switch ${theme === 'dark' ? 'on' : ''}`} />
          </Row>
          <Row icon={<Wall size={19} />} label="خلفية منقوشة" onClick={() => store.updateSettings({ wallpaper: s.wallpaper === false })}>
            <span className={`switch ${s.wallpaper !== false ? 'on' : ''}`} />
          </Row>
        </div>

        <div className="section-title">التنبيهات</div>
        <div className="card">
          <Row icon={<Bell size={19} />} label="الإشعارات" value={s.notifications ? 'مفعّلة' : 'مقفولة'} onClick={async () => {
            const r = await store.requestNotifications()
            toast(r === 'granted' ? 'تم تفعيل الإشعارات ✓' : 'المتصفح رفض الإشعارات — فعّلها من إعدادات الموقع')
          }}>
            <span className={`switch ${s.notifications ? 'on' : ''}`} />
          </Row>
          <Row icon={<Sparkle size={19} />} label="أصوات الرسائل" onClick={() => store.updateSettings({ sounds: !s.sounds })}>
            <span className={`switch ${s.sounds ? 'on' : ''}`} />
          </Row>
          {!isSupabase && (
            <Row icon={<Wifi size={19} />} label="الطرف التاني التجريبي" value="يرد عليك تلقائيًا عشان تشوف اللحظية والقراءة" onClick={() => store.updateSettings({ demoPeer: s.demoPeer === false })}>
              <span className={`switch ${s.demoPeer !== false ? 'on' : ''}`} />
            </Row>
          )}
        </div>

        <div className="section-title">التطبيق</div>
        <div className="card">
          {canInstall && (
            <Row icon={<Install size={19} />} label="ثبّت همس على جهازك" onClick={onInstall}>
              <span style={{ fontSize: 12, color: 'var(--primary)' }}>تثبيت</span>
            </Row>
          )}
          <Row icon={<Info size={19} />} label="قاعدة البيانات" value={isSupabase ? 'Supabase (URL + anon key)' : 'وضع تجريبي — ضيف مفاتيح Supabase للتحويل'} onClick={() => toast(isSupabase ? 'متصل بـ Supabase' : 'التحويل بمتغير واحد: حط VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في .env وأعد البناء')} />
          <Row icon={<Check size={19} />} label="النسخة" value="1.0.0" onClick={() => toast('همس 1.0.0 — PWA عربي للدردشة بين شخصين')} />
        </div>

        <div className="section-title">البيانات</div>
        <div className="card">
          {isSupabase ? (
            <Row icon={<LogOut size={19} />} label="تسجيل الخروج" onClick={async () => { await store.signOut(); toast('تم تسجيل الخروج') }} />
          ) : (
            <Row icon={<Trash size={19} />} label="مسح البيانات التجريبية" onClick={() => { store.clearAll(); toast('رجعت البيانات التجريبية زي الأول') }} />
          )}
        </div>
        <div style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 11.5, margin: '22px 0 10px' }}>
          همس — صُنع لـ محمد · عربي RTL · El Messiri
        </div>
      </div>
    </>
  )
}
