import { listTime } from '../lib/format'

export default function CallsScreen({ state, onOpen }) {
  const recent = (state.conversations || []).slice().sort((a, b) => (b.lastMessage?.at || 0) - (a.lastMessage?.at || 0))
  return (
    <>
      <div className="topbar"><h1>الأخيرة</h1></div>
      <div className="page">
        <div className="section-title">آخر المحادثات</div>
        <div className="card">
          {recent.map((c) => (
            <button className="item" key={c.id} onClick={() => onOpen && onOpen(c.id)}>
              <div className="avatar sm">{c.avatar ? <img src={c.avatar} alt="" /> : (c.name || 'م').slice(0, 1)}</div>
              <div className="label">{c.name}<div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{c.lastMessage?.text || (c.lastMessage ? 'مرفق' : 'ابدأ المحادثة')}</div></div>
              <span className="value">{c.lastMessage ? listTime(c.lastMessage.at) : ''}</span>
            </button>
          ))}
        </div>
        <div className="empty"><div className="big">💬</div>همس للرسائل بس — مفيش مكالمات ولا رسائل صوتية</div>
      </div>
    </>
  )
}
