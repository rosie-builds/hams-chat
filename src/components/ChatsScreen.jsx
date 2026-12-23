import { useMemo, useState } from 'react'
import { Lock, More, Search, Plus, Check, Checks, Camera, Mic, GifIc, Video } from './Icons'
import { listTime, arNum } from '../lib/format'

function preview(c) {
  const m = c.lastMessage
  if (!m) return { text: 'ابدأ المحادثة', icon: null }
  if (m.kind === 'image') return { text: m.text || 'صورة', icon: 'camera' }
  if (m.kind === 'voice') return { text: 'رسالة صوتية', icon: 'mic' }
  if (m.kind === 'video') return { text: m.text || 'فيديو', icon: 'video' }
  if (m.kind === 'gif') return { text: 'GIF', icon: 'gif' }
  if (m.kind === 'file') return { text: m.text || 'ملف', icon: null }
  return { text: m.text, icon: null }
}

export default function ChatsScreen({ state, onOpen, onNew, onEnableNotifications, onBackgroundInfo, toast }) {
  const [q, setQ] = useState('')
  const convs = state.conversations || []

  const list = useMemo(() => {
    const s = q.trim()
    if (!s) return convs
    return convs.filter((c) => (c.name || '').includes(s) || (c.lastMessage?.text || '').includes(s))
  }, [q, convs])

  return (
    <>
      <div className="topbar">
        <h1>الرسائل</h1>
        <div className="left-actions">
          <button className="icon-btn" onClick={() => toast('كل الرسائل متخزنة على جهازك ومشفّرة أثناء النقل')} aria-label="الخصوصية"><Lock size={20} /></button>
          <button className="icon-btn" onClick={() => toast('الإعدادات في الشريط تحت')} aria-label="المزيد"><More size={20} /></button>
        </div>
      </div>

      <div className="pills">
        <button className="pill-wide" onClick={onEnableNotifications}>
          {state.settings.notifications ? 'الإشعارات مفعّلة ✓' : 'تمكين الإشعارات'}
        </button>
        <button className="pill-wide" onClick={onBackgroundInfo}>السماح بالنشاط في الخلفية</button>
      </div>

      <div className="list">
        {list.map((c, i) => {
          const p = preview(c)
          return (
            <button className="conv" key={c.id} onClick={() => onOpen(c.id)} style={{ animationDelay: `${i * 40}ms` }}>
              <div className="avatar">
                {c.avatar ? <img src={c.avatar} alt="" /> : (c.saved ? 'N' : (c.name || 'م').slice(0, 1))}
                {c.online && !c.saved && <span className="dot" />}
              </div>
              <div className="conv-body">
                <div className="conv-name">{c.name}</div>
                <div className="conv-preview">
                  {c.typing ? (
                    <span className="typing-dot">يكتب الآن…</span>
                  ) : (
                    <>
                      {p.icon === 'camera' && <Camera size={13} />}
                      {p.icon === 'mic' && <Mic size={13} />}
                      {p.icon === 'gif' && <GifIc size={13} />}
                      {p.icon === 'video' && <Video size={13} />}
                      {c.lastMessage?.from === 'me' && (c.lastMessage.status === 'read' ? <Checks size={14} /> : <Check size={12} />)}
                      <span className="txt">{p.text}</span>
                    </>
                  )}
                </div>
              </div>
              <div className="conv-meta">
                <span>{c.lastMessage ? listTime(c.lastMessage.at) : ''}</span>
                {c.unread > 0 && <span className="badge">{arNum(c.unread)}</span>}
              </div>
            </button>
          )
        })}
        {list.length === 0 && <div className="empty"><div className="big">🔍</div>مفيش محادثة بالاسم ده</div>}
        <div className="lock-note"><Lock size={14} /> تُخزَّن رسائلك على جهازك فقط</div>
      </div>

      <div className="bottom-area">
        <div className="searchbar">
          <input placeholder="بحث" value={q} onChange={(e) => setQ(e.target.value)} aria-label="بحث" />
          <Search size={19} style={{ color: 'var(--muted)' }} />
        </div>
      </div>
      <button className="fab" onClick={onNew} aria-label="محادثة جديدة"><Plus size={26} /></button>
    </>
  )
}
