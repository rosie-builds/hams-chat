import { ChatTab } from './Icons'

export default function ContactsScreen({ state, onStart }) {
  const contacts = state.contacts || []
  return (
    <>
      <div className="topbar"><h1>جهات الاتصال</h1></div>
      <div className="page">
        <div className="section-title">متاحين على همس ({contacts.length.toLocaleString('ar-EG')})</div>
        <div className="card">
          {contacts.map((c) => (
            <button className="item" key={c.id} onClick={() => onStart(c.id)}>
              <div className="avatar sm">{c.avatar ? <img src={c.avatar} alt="" /> : (c.name || 'م').slice(0, 1)}</div>
              <div className="label">
                {c.name}
                <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{c.online ? 'متصل الآن' : (c.about || 'آخر ظهور قريب')}</div>
              </div>
              <span className="ic-wrap"><ChatTab size={18} /></span>
            </button>
          ))}
          {contacts.length === 0 && <div className="empty">مفيش جهات اتصال لسه — في وضع Supabase بيظهروا بعد ما تسجلوا حسابين.</div>}
        </div>
      </div>
    </>
  )
}
