import { Phone } from './Icons'

export default function CallsScreen({ state, toast }) {
  const recent = (state.conversations || []).filter((c) => !c.saved).slice(0, 4)
  return (
    <>
      <div className="topbar"><h1>الأخيرة</h1></div>
      <div className="page">
        <div className="section-title">مكالمات حديثة</div>
        <div className="card">
          {recent.map((c) => (
            <button className="item" key={c.id} onClick={() => toast('المكالمات هتيجي في التحديث الجاي — دلوقتي دردشة بس')}>
              <div className="avatar sm">{c.avatar ? <img src={c.avatar} alt="" /> : (c.name || 'م').slice(0, 1)}</div>
              <div className="label">{c.name}<div style={{ fontSize: 11.5, color: 'var(--muted)' }}>دردشة فقط</div></div>
              <span className="ic-wrap"><Phone size={18} /></span>
            </button>
          ))}
        </div>
        <div className="empty"><div className="big">📞</div>النسخة دي للرسائل — المكالمات في الخطة الجاية</div>
      </div>
    </>
  )
}
