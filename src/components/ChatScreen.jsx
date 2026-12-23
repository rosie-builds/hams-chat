import { useEffect, useMemo, useRef, useState } from 'react'
import { Back, Phone, Video, More, Plus, Camera, Mic, Emoji, Send, Check, Checks, Down, ImageIc, FileIc, GifIc, Lock } from './Icons'
import { Photo, VideoMsg, Voice, FileMsg, Lightbox } from './Media'
import { timeOf, dateSeparator, presence, dayKey, duration } from '../lib/format'
import { compressImage, compressVideo, imageSize } from '../lib/compress'

const EMOJIS = ['😀','😂','🥹','😍','😎','🤝','🙏','👍','👏','🔥','✨','💙','💚','🌙','☕','🎧','📌','✅','🤍','😅','😴','🤔','🥳','😭','💬','📷','🎙️','🚀','🌿','🍫','🎯','⭐','💡','🎉','🕊️','🧡','😇','🤗','💪','🧠']

function videoDuration(file) {
  return new Promise((resolve) => {
    const v = document.createElement('video')
    v.preload = 'metadata'
    v.onloadedmetadata = () => { URL.revokeObjectURL(v.src); resolve(v.duration || 0) }
    v.onerror = () => resolve(0)
    v.src = URL.createObjectURL(file)
  })
}

export default function ChatScreen({ conv, messages, settings, onBack, onSend, onTyping, onToast, onDelete }) {
  const [text, setText] = useState('')
  const [sheet, setSheet] = useState(null)
  const [light, setLight] = useState(null)
  const [menu, setMenu] = useState(false)
  const [rec, setRec] = useState(null)
  const [busy, setBusy] = useState('')
  const bodyRef = useRef(null)
  const fileRef = useRef(null)
  const mediaRef = useRef(null)
  const camRef = useRef(null)
  const recorder = useRef(null)
  const chunks = useRef([])
  const typingTimer = useRef(null)
  const typingOn = useRef(false)

  const groups = useMemo(() => {
    const out = []
    let lastKey = null
    ;(messages || []).forEach((m) => {
      const k = dayKey(m.at)
      if (k !== lastKey) { out.push({ type: 'day', at: m.at, id: `d${k}` }); lastKey = k }
      out.push({ type: 'msg', ...m })
    })
    return out
  }, [messages])

  const scrollDown = (smooth = true) => {
    const el = bodyRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' })
  }

  useEffect(() => { scrollDown(false) }, [conv.id])
  useEffect(() => { scrollDown(true) }, [messages.length, conv.typing])

  const send = () => {
    const v = text.trim()
    if (!v) return
    onSend(conv.id, { kind: 'text', text: v })
    setText('')
    onTyping(conv.id, false)
    typingOn.current = false
  }

  const changeText = (e) => {
    setText(e.target.value)
    if (!typingOn.current) { typingOn.current = true; onTyping(conv.id, true) }
    clearTimeout(typingTimer.current)
    typingTimer.current = setTimeout(() => { typingOn.current = false; onTyping(conv.id, false) }, 1600)
  }

  const pickAny = async (e) => {
    const f = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!f) return
    setSheet(null)
    const t = f.type || ''
    try {
      if (t === 'image/gif') {
        onSend(conv.id, { kind: 'gif', mediaBlob: f, fileName: f.name, fileSize: f.size })
      } else if (t.startsWith('image/')) {
        setBusy('بضغط الصورة…')
        const blob = await compressImage(f)
        const dim = await imageSize(blob)
        onSend(conv.id, { kind: 'image', mediaBlob: blob, width: dim.width, height: dim.height, fileName: f.name, fileSize: blob.size })
      } else if (t.startsWith('video/')) {
        setBusy('بجهّز الفيديو…')
        const dur = await videoDuration(f)
        const blob = await compressVideo(f, (p) => setBusy(`بضغط الفيديو… ${Math.round(p * 100)}%`))
        onSend(conv.id, { kind: 'video', mediaBlob: blob, durationMs: Math.round(dur * 1000), fileName: f.name, fileSize: blob.size })
      } else if (t.startsWith('audio/')) {
        onSend(conv.id, { kind: 'voice', mediaBlob: f, durationMs: 0, fileName: f.name, fileSize: f.size })
      } else {
        onSend(conv.id, { kind: 'file', mediaBlob: f, text: f.name, fileName: f.name, fileSize: f.size })
      }
    } catch (err) {
      onToast('مش قدرت أرفع الملف ده')
    } finally {
      setBusy('')
    }
  }

  const startRec = async () => {
    if (!navigator.mediaDevices || !window.MediaRecorder) { onToast('التسجيل الصوتي مش مدعوم في المتصفح ده'); return }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      chunks.current = []
      const startAt = Date.now()
      const mr = new MediaRecorder(stream)
      mr.ondataavailable = (ev) => { if (ev.data.size) chunks.current.push(ev.data) }
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        const ms = Date.now() - startAt
        if (ms > 600) {
          const blob = new Blob(chunks.current, { type: chunks.current[0]?.type || 'audio/webm' })
          onSend(conv.id, { kind: 'voice', mediaBlob: blob, durationMs: ms, fileName: 'voice.webm', fileSize: blob.size })
        }
      }
      recorder.current = { mr, startAt, iv: null }
      mr.start()
      setRec(0)
      recorder.current.iv = setInterval(() => setRec(Date.now() - startAt), 200)
    } catch (err) {
      onToast('محتاج إذن الميكروفون عشان تبعت فويس')
    }
  }

  const stopRec = (sendIt) => {
    const r = recorder.current
    if (!r) return
    clearInterval(r.iv)
    if (!sendIt) r.mr.onstop = () => r.mr.stream.getTracks().forEach((t) => t.stop())
    r.mr.stop()
    recorder.current = null
    setRec(null)
  }

  return (
    <div className="chat">
      <div className="chat-header">
        <button className="icon-btn" onClick={onBack} aria-label="رجوع"><Back size={20} /></button>
        <div className="chat-title">
          <div className="avatar sm">
            {conv.avatar ? <img src={conv.avatar} alt="" /> : (conv.name || 'م').slice(0, 1)}
            {conv.online && !conv.typing && <span className="dot" />}
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="name">{conv.name}</div>
            <div className={`sub ${conv.typing || conv.online ? 'on' : ''}`}>{presence(conv)}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="icon-btn plain" onClick={() => onToast('المكالمات الصوتية هتيجي في التحديث الجاي')}><Phone size={20} /></button>
          <button className="icon-btn plain" onClick={() => onToast('مكالمات الفيديو هتيجي في التحديث الجاي')}><Video size={20} /></button>
          <button className="icon-btn plain" onClick={() => setMenu(true)}><More size={20} /></button>
        </div>
      </div>

      <div className={`chat-body ${settings.wallpaper === false ? 'no-wall' : ''}`} ref={bodyRef}>
        <div className="daysep"><span><Lock size={11} style={{ verticalAlign: '-1px', marginInlineEnd: 5 }} />الرسائل مشفّرة أثناء النقل</span></div>
        {groups.map((g) => {
          if (g.type === 'day') return <div className="daysep" key={g.id}><span>{dateSeparator(g.at)}</span></div>
          const out = g.from === 'me'
          const isMedia = g.kind !== 'text'
          return (
            <div className={`row ${out ? 'out' : 'in'}`} key={g.id}>
              <div className={`bubble ${out ? 'out' : 'in'} ${isMedia ? 'media' : ''}`}>
                {g.kind === 'image' && <Photo msg={g} onOpen={(src) => setLight({ src })} />}
                {g.kind === 'gif' && <Photo msg={g} onOpen={(src) => setLight({ src })} />}
                {g.kind === 'video' && <VideoMsg msg={g} onOpen={(src) => setLight({ src, video: true })} />}
                {g.kind === 'voice' && <Voice msg={g} />}
                {g.kind === 'file' && <FileMsg msg={g} />}
                {g.text && g.kind === 'text' && <div style={{ padding: '1px 2px 0' }}>{g.text}</div>}
                {g.text && (g.kind === 'image' || g.kind === 'gif' || g.kind === 'video') && <div style={{ padding: '5px 6px 0' }}>{g.text}</div>}
                <div className="meta">
                  <span>{timeOf(g.at)}</span>
                  {out && (g.status === 'read'
                    ? <Checks size={15} className="read" />
                    : g.status === 'delivered' ? <Checks size={15} /> : <Check size={13} />)}
                </div>
              </div>
            </div>
          )
        })}
        {conv.typing && (
          <div className="row in">
            <div className="bubble in" style={{ display: 'flex', gap: 4, padding: '12px 14px' }}>
              {[0, 1, 2].map((i) => (
                <span key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: 'currentColor', opacity: .45, animation: `bdot 1.1s ${i * 0.15}s infinite` }} />
              ))}
            </div>
          </div>
        )}
      </div>

      <button className="scroll-down" onClick={() => scrollDown(true)} aria-label="آخر الرسائل"><Down size={20} /></button>

      <div className="composer">
        {rec !== null ? (
          <>
            <button className="round" onClick={() => stopRec(false)} style={{ color: '#ff3b57' }} aria-label="إلغاء"><FileIc size={18} /></button>
            <div className="rec-time">{duration(rec)} — بيسجل…</div>
            <button className="round primary" onClick={() => stopRec(true)} aria-label="إرسال الفويس"><Send size={19} /></button>
          </>
        ) : (
          <>
            <button className="round primary" onClick={() => setSheet('attach')} aria-label="إرفاق"><Plus size={22} /></button>
            <button className="round" onClick={startRec} aria-label="تسجيل صوتي"><Mic size={21} /></button>
            <button className="round" onClick={() => camRef.current?.click()} aria-label="كاميرا"><Camera size={21} /></button>
            <div className="field">
              <input value={text} onChange={changeText} onKeyDown={(e) => { if (e.key === 'Enter') send() }} placeholder="رسالة" aria-label="رسالة" />
              <button className="emoji-btn" onClick={() => setSheet('emoji')} aria-label="إيموجي"><Emoji size={22} /></button>
            </div>
            {text.trim() ? <button className="round primary" onClick={send} aria-label="إرسال"><Send size={19} /></button> : null}
          </>
        )}
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickAny} />
        <input ref={mediaRef} type="file" accept="video/*,image/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.zip,.txt" hidden onChange={pickAny} />
        <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={pickAny} />
      </div>

      {busy && <div className="toast">{busy}</div>}
      {sheet && <div className="overlay" onClick={() => setSheet(null)} />}
      {sheet === 'attach' && (
        <div className="sheet">
          <div className="grab" />
          <h3>إرفاق</h3>
          <div className="attach-grid">
            <button className="attach-item" onClick={() => { setSheet(null); fileRef.current?.click() }}>
              <span className="ic" style={{ background: 'linear-gradient(150deg,#7aa2ff,#3b6ef6)' }}><ImageIc size={24} /></span>صورة
            </button>
            <button className="attach-item" onClick={() => { setSheet(null); mediaRef.current?.click() }}>
              <span className="ic" style={{ background: 'linear-gradient(150deg,#ff9d6e,#f0625b)' }}><Video size={24} /></span>فيديو
            </button>
            <button className="attach-item" onClick={() => { setSheet(null); camRef.current?.click() }}>
              <span className="ic" style={{ background: 'linear-gradient(150deg,#63d3a4,#25a86e)' }}><Camera size={24} /></span>كاميرا
            </button>
            <button className="attach-item" onClick={() => setSheet('gif')}>
              <span className="ic" style={{ background: 'linear-gradient(150deg,#b892ff,#7b4bd8)' }}><GifIc size={24} /></span>GIF
            </button>
            <button className="attach-item" onClick={() => { setSheet(null); mediaRef.current?.click() }}>
              <span className="ic" style={{ background: 'linear-gradient(150deg,#8fb7c9,#4b7f96)' }}><FileIc size={24} /></span>ملف
            </button>
            <button className="attach-item" onClick={() => { setSheet(null); startRec() }}>
              <span className="ic" style={{ background: 'linear-gradient(150deg,#ffb36b,#ff7a45)' }}><Mic size={24} /></span>فويس
            </button>
          </div>
        </div>
      )}
      {sheet === 'emoji' && (
        <div className="sheet">
          <div className="grab" />
          <h3>إيموجي</h3>
          <div className="emoji-grid">
            {EMOJIS.map((e) => <button key={e} onClick={() => { setText((t) => t + e); setSheet(null) }}>{e}</button>)}
          </div>
        </div>
      )}
      {sheet === 'gif' && (
        <div className="sheet">
          <div className="grab" />
          <h3>GIF</h3>
          <div className="gif-grid">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <img key={n} src={`/demo/gif-${n}.jpg`} alt={`gif ${n}`} onClick={() => { onSend(conv.id, { kind: 'gif', mediaUrl: `/demo/gif-${n}.jpg`, text: 'GIF' }); setSheet(null) }} />
            ))}
          </div>
        </div>
      )}
      {menu && (
        <>
          <div className="overlay" onClick={() => setMenu(false)} />
          <div className="sheet">
            <div className="grab" />
            <div className="card" style={{ marginBottom: 10 }}>
              <button className="item" onClick={() => { setMenu(false); onToast('تم كتم إشعارات المحادثة دي') }}><span className="ic-wrap"><Emoji size={18} /></span><span className="label">كتم الإشعارات</span></button>
              <button className="item" onClick={() => { setMenu(false); onDelete(conv.id) }}><span className="ic-wrap"><FileIc size={18} /></span><span className="label">مسح المحادثة</span></button>
            </div>
            <button className="pill-wide" onClick={() => setMenu(false)}>إلغاء</button>
          </div>
        </>
      )}
      <Lightbox src={light?.src} video={light?.video} onClose={() => setLight(null)} />
      <style>{`@keyframes bdot{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}`}</style>
    </div>
  )
}
