import { useEffect, useMemo, useRef, useState } from 'react'
import { Back, More, Plus, Send, Check, Checks, Down, ImageIc, FileIc, GifIc, Sticker, Video, Clock, Search, GearTab, Emoji } from './Icons'
import { Photo, VideoMsg, FileMsg, Lightbox } from './Media'
import { timeOf, dateSeparator, presence, dayKey } from '../lib/format'
import { compressImage, compressVideo, imageSize } from '../lib/compress'
import { EMOJIS, STICKERS, QUICK_TEXTS, searchEmoji, searchStickers } from '../data/stickers'

const RECENT_KEY = 'hams.recentEmoji'
const DEMO_GIFS = [1, 2, 3, 4, 5, 6].map((n) => ({
  id: `demo-${n}`,
  title: 'GIF تجريبي',
  previewUrl: `/demo/gif-${n}.jpg`,
  sendUrl: `/demo/gif-${n}.jpg`,
}))
const GIPHY_KEY = (import.meta.env.VITE_GIPHY_KEY || '').trim()
const GIPHY_LIMIT = 24

function mapGiphyGif(item) {
  const images = item?.images || {}
  const previewUrl = images.fixed_width_small?.url || images.downsized_small?.url || images.preview_gif?.url || images.original?.url
  const sendUrl = images.downsized_medium?.url || images.fixed_width?.url || images.original?.url
  if (!previewUrl || !sendUrl) return null
  return { id: item.id, title: item.title || 'GIF', previewUrl, sendUrl }
}

async function requestGiphyGifs(query, offset, signal) {
  const endpoint = query ? 'search' : 'trending'
  const params = new URLSearchParams({
    api_key: GIPHY_KEY,
    limit: String(GIPHY_LIMIT),
    offset: String(offset),
    rating: 'g',
    bundle: 'messaging_non_clips',
  })
  if (query) {
    params.set('q', query.slice(0, 50))
    params.set('lang', /[\u0600-\u06FF]/.test(query) ? 'ar' : 'en')
  }
  const response = await fetch(`https://api.giphy.com/v1/gifs/${endpoint}?${params}`, { signal })
  const body = await response.json().catch(() => ({}))
  if (!response.ok || !Array.isArray(body.data)) throw new Error('GIPHY request failed')
  return {
    items: body.data.map(mapGiphyGif).filter(Boolean),
    total: Number(body.pagination?.total_count) || 0,
  }
}

function GifPicker({ query, searchOpen, onSend }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const [failed, setFailed] = useState(false)
  const offsetRef = useRef(0)
  const loadingMoreRef = useRef(false)
  const requestIdRef = useRef(0)
  const moreAbortRef = useRef(null)
  const scrollRef = useRef(null)
  const sentinelRef = useRef(null)
  const searchTerm = searchOpen ? query.trim() : ''

  useEffect(() => {
    const requestId = ++requestIdRef.current
    const controller = new AbortController()
    let alive = true
    let timer
    moreAbortRef.current?.abort()
    setItems([])
    setLoading(true)
    setLoadingMore(false)
    loadingMoreRef.current = false
    setHasMore(false)
    setFailed(false)
    offsetRef.current = 0

    const load = async () => {
      if (!GIPHY_KEY) {
        setItems(DEMO_GIFS)
        setFailed(true)
        setLoading(false)
        return
      }
      try {
        const result = await requestGiphyGifs(searchTerm, 0, controller.signal)
        if (!alive || requestId !== requestIdRef.current) return
        setItems(result.items)
        offsetRef.current = result.items.length
        const maxOffset = searchTerm ? 5000 : 500
        setHasMore(result.items.length > 0 && offsetRef.current < result.total && offsetRef.current < maxOffset)
      } catch (error) {
        if (error.name !== 'AbortError' && alive && requestId === requestIdRef.current) {
          setItems(DEMO_GIFS)
          setFailed(true)
        }
      } finally {
        if (alive && requestId === requestIdRef.current) setLoading(false)
      }
    }

    timer = setTimeout(load, searchTerm ? 350 : 0)
    return () => {
      alive = false
      clearTimeout(timer)
      controller.abort()
      moreAbortRef.current?.abort()
    }
  }, [searchTerm])

  const loadMore = async () => {
    if (!GIPHY_KEY || failed || loading || loadingMoreRef.current || !hasMore) return
    const requestId = requestIdRef.current
    const start = offsetRef.current
    const controller = new AbortController()
    moreAbortRef.current = controller
    loadingMoreRef.current = true
    setLoadingMore(true)
    try {
      const result = await requestGiphyGifs(searchTerm, start, controller.signal)
      if (requestId !== requestIdRef.current) return
      setItems((current) => {
        const seen = new Set(current.map((item) => item.id))
        return [...current, ...result.items.filter((item) => !seen.has(item.id))]
      })
      offsetRef.current = start + result.items.length
      const maxOffset = searchTerm ? 5000 : 500
      setHasMore(result.items.length > 0 && offsetRef.current < result.total && offsetRef.current < maxOffset)
    } catch (error) {
      if (error.name !== 'AbortError' && requestId === requestIdRef.current) setHasMore(false)
    } finally {
      if (requestId === requestIdRef.current) {
        loadingMoreRef.current = false
        setLoadingMore(false)
      }
    }
  }

  const handleScroll = (event) => {
    const el = event.currentTarget
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 240) loadMore()
  }

  useEffect(() => {
    const root = scrollRef.current
    const target = sentinelRef.current
    if (!root || !target || !hasMore || loading || loadingMore) return undefined
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) loadMore()
    }, { root, rootMargin: '220px 0px' })
    observer.observe(target)
    return () => observer.disconnect()
  }, [hasMore, loading, loadingMore, searchTerm, failed])

  return (
    <div className="gif-picker" ref={scrollRef} onScroll={handleScroll}>
      <div className="gif-grid">
        {items.map((gif) => (
          <button key={gif.id} type="button" className="gif-result" onClick={() => onSend(gif)} aria-label={`إرسال GIF: ${gif.title}`}>
            <img src={gif.previewUrl} alt={gif.title} loading="lazy" />
          </button>
        ))}
        {loading && items.length === 0 && Array.from({ length: 6 }, (_, i) => <span className="gif-skeleton" key={`sk${i}`} />)}
        {!loading && items.length === 0 && <div className="empty-sm">مفيش GIFs هنا</div>}
        {loadingMore && <div className="gif-loading-more">جارٍ تحميل المزيد…</div>}
        <span className="gif-sentinel" ref={sentinelRef} aria-hidden="true" />
      </div>
      <div className="giphy-attribution">
        {failed
          ? <span>GIPHY غير متاح، بنعرض الاختيارات التجريبية</span>
          : <>Powered by <strong>GIPHY</strong></>}
      </div>
    </div>
  )
}

function videoDuration(file) {
  return new Promise((resolve) => {
    const v = document.createElement('video')
    v.preload = 'metadata'
    v.onloadedmetadata = () => { URL.revokeObjectURL(v.src); resolve(v.duration || 0) }
    v.onerror = () => resolve(0)
    v.src = URL.createObjectURL(file)
  })
}

function Ticks({ status }) {
  if (status === 'read') return <Checks size={14} className="read" />
  if (status === 'delivered') return <Checks size={14} />
  return <Check size={12} />
}

export default function ChatScreen({ conv, messages, settings, onBack, onOpenSettings, onSend, onTyping, onToast, onDelete }) {
  const [text, setText] = useState('')
  const [sheet, setSheet] = useState(null)        // attach | menu | info
  const [panel, setPanel] = useState(null)        // emoji | gif | sticker
  const [searchOpen, setSearchOpen] = useState(false)
  const [q, setQ] = useState('')
  const [light, setLight] = useState(null)
  const [busy, setBusy] = useState('')
  const [recent, setRecent] = useState(() => {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]') } catch { return [] }
  })
  const bodyRef = useRef(null)
  const inputRef = useRef(null)
  const fileRef = useRef(null)
  const mediaRef = useRef(null)
  const camRef = useRef(null)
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

  const mediaCount = useMemo(() => (messages || []).filter((m) => m.kind !== 'text').length, [messages])

  const scrollDown = (smooth = true) => {
    const el = bodyRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' })
  }

  useEffect(() => { scrollDown(false) }, [conv.id])
  useEffect(() => { scrollDown(true) }, [messages.length, conv.typing])
  useEffect(() => { setPanel(null); setSearchOpen(false); setQ('') }, [conv.id])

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

  const pushRecent = (e) => {
    setRecent((prev) => {
      const next = [e, ...prev.filter((x) => x !== e)].slice(0, 18)
      try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)) } catch {}
      return next
    })
  }

  const addEmoji = (e) => {
    setText((t) => t + e)
    pushRecent(e)
    inputRef.current?.focus()
  }

  const sendSticker = (s) => {
    onSend(conv.id, { kind: 'sticker', mediaUrl: s.src, text: '' })
  }

  const sendGif = (gif) => {
    onSend(conv.id, { kind: 'gif', mediaUrl: gif.sendUrl || gif, text: 'GIF' })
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
      } else {
        onSend(conv.id, { kind: 'file', mediaBlob: f, text: f.name, fileName: f.name, fileSize: f.size })
      }
    } catch (err) {
      onToast('مش قدرت أرفع الملف ده')
    } finally {
      setBusy('')
    }
  }

  const emojiList = useMemo(() => searchEmoji(q), [q])
  const stickerList = useMemo(() => searchStickers(q), [q])
  const recentList = recent.length ? recent : ['❤️', '😂', '👍', '🔥', '🥳', '😍', '🙏']

  return (
    <div className={`chat ${settings.wallpaper === false ? 'no-wall' : ''}`}>
      <div className="chat-header">
        <div className="hdr-right">
          <div className="hdr-pill">
            <button onClick={() => setSheet('menu')} aria-label="المزيد"><More size={20} /></button>
            <button onClick={() => setSheet('info')} aria-label="معلومات المحادثة"><Clock size={21} /></button>
          </div>
        </div>

        <div className="chat-title">
          <div className="tname">
            <div className="name">{conv.name}</div>
            <div className={`sub ${conv.typing || conv.online ? 'on' : ''}`}>{presence(conv)}</div>
          </div>
          <div className="avatar hdr">
            {conv.avatar ? <img src={conv.avatar} alt="" /> : (conv.name || 'م').slice(0, 1)}
            {conv.online && !conv.typing && <span className="dot" />}
          </div>
        </div>

        <div className="hdr-left">
          <button className="hdr-circle back" onClick={onBack} aria-label="رجوع"><Back size={24} /></button>
          <button className="hdr-circle settings" onClick={onOpenSettings} aria-label="الإعدادات"><GearTab size={23} /></button>
        </div>
      </div>

      <div className="chat-body" ref={bodyRef}>
        {groups.map((g) => {
          if (g.type === 'day') return <div className="daysep" key={g.id}><span>{dateSeparator(g.at)}</span></div>
          const out = g.from === 'me'
          const isSticker = g.kind === 'sticker'
          const isMedia = g.kind !== 'text'
          if (isSticker) {
            return (
              <div className={`row ${out ? 'out' : 'in'}`} key={g.id}>
                <div className="bubble sticker">
                  <img src={g.mediaUrl} alt="" draggable="false" onClick={() => setLight({ src: g.mediaUrl })} />
                  <span className="meta pill">
                    <span>{timeOf(g.at)}</span>
                    {out && <Ticks status={g.status} />}
                  </span>
                </div>
              </div>
            )
          }
          return (
            <div className={`row ${out ? 'out' : 'in'}`} key={g.id}>
              <div className={`bubble ${out ? 'out' : 'in'} ${isMedia ? 'media' : ''}`}>
                {g.kind === 'image' && <Photo msg={g} onOpen={(src) => setLight({ src })} />}
                {g.kind === 'gif' && <Photo msg={g} onOpen={(src) => setLight({ src })} />}
                {g.kind === 'video' && <VideoMsg msg={g} onOpen={(src) => setLight({ src, video: true })} />}
                {g.kind === 'file' && <FileMsg msg={g} />}
                {g.text && (g.kind === 'text'
                  ? <span className="txt">{g.text}<span className="meta"><span>{timeOf(g.at)}</span>{out && <Ticks status={g.status} />}</span></span>
                  : <div className="cap">{g.text}<span className="meta"><span>{timeOf(g.at)}</span>{out && <Ticks status={g.status} />}</span></div>)}
                {isMedia && !g.text && (
                  <span className="meta pill">
                    <span>{timeOf(g.at)}</span>
                    {out && <Ticks status={g.status} />}
                  </span>
                )}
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
        <button className="round" onClick={() => { setSheet('attach'); setPanel(null) }} aria-label="إرفاق"><Plus size={26} /></button>
        <div className="field">
          <input
            ref={inputRef}
            value={text}
            onChange={changeText}
            onKeyDown={(e) => { if (e.key === 'Enter') send() }}
            placeholder="رسالة"
            aria-label="رسالة"
          />
          <button
            className={`emoji-btn ${panel ? 'on' : ''}`}
            onClick={() => { setPanel((p) => (p ? null : 'emoji')); setSearchOpen(false); setQ('') }}
            aria-label="إيموجي وستيكرز"
          ><Sticker size={26} /></button>
        </div>
        {text.trim() ? <button className="round send" onClick={send} aria-label="إرسال"><Send size={22} /></button> : null}
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickAny} />
        <input ref={mediaRef} type="file" accept="video/*,image/*,.pdf,.doc,.docx,.xls,.xlsx,.zip,.txt" hidden onChange={pickAny} />
        <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={pickAny} />
      </div>

      {panel && (
        <div className="panel">
          <div className="panel-top">
            <div className="seg">
              <button className={panel === 'emoji' ? 'on' : ''} onClick={() => { setPanel('emoji'); setQ('') }}>إيموجي</button>
              <button className={panel === 'gif' ? 'on' : ''} onClick={() => { setPanel('gif'); setQ('') }}>GIFs</button>
              <button className={panel === 'sticker' ? 'on' : ''} onClick={() => { setPanel('sticker'); setQ('') }}>ستيكرز</button>
            </div>
            <button className={`panel-search ${searchOpen ? 'on' : ''}`} onClick={() => { setSearchOpen((s) => !s); setQ('') }} aria-label="بحث">
              <Search size={20} />
            </button>
          </div>

          {searchOpen && (
            <input
              className="panel-q"
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={panel === 'sticker' ? 'دوّر على ستيكر…' : panel === 'gif' ? 'بحث في GIFs' : 'دوّر على إيموجي…'}
            />
          )}

          <div className="panel-body">
            {panel === 'emoji' && !q && (
              <div className="recent-row">
                <span className="rec-ic"><Clock size={17} /></span>
                {recentList.map((e, i) => (
                  <button key={`r${i}`} className="emo" onClick={() => addEmoji(e)}>{e}</button>
                ))}
                {QUICK_TEXTS.map((t) => (
                  <button key={t} className="pill" onClick={() => { setText((v) => (v ? `${v} ${t}` : t)); inputRef.current?.focus() }}>{t}</button>
                ))}
              </div>
            )}

            {panel === 'emoji' && (
              <div className="emoji-grid">
                {emojiList.map((x, i) => (
                  <button key={`${x.e}${i}`} onClick={() => addEmoji(x.e)}>{x.e}</button>
                ))}
                {emojiList.length === 0 && <div className="empty-sm">مفيش إيموجي بالاسم ده</div>}
              </div>
            )}

            {panel === 'gif' && <GifPicker query={q} searchOpen={searchOpen} onSend={sendGif} />}

            {panel === 'sticker' && (
              <div className="sticker-grid">
                {stickerList.map((s) => (
                  <button key={s.id} onClick={() => sendSticker(s)} aria-label={s.label}>
                    <img src={s.src} alt={s.label} draggable="false" />
                  </button>
                ))}
                {stickerList.length === 0 && <div className="empty-sm">مفيش ستيكر بالاسم ده</div>}
              </div>
            )}
          </div>
        </div>
      )}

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
            <button className="attach-item" onClick={() => { setSheet(null); camRef.current?.click() }}>
              <span className="ic" style={{ background: 'linear-gradient(150deg,#8fd9b6,#39b37a)' }}><Camera size={24} /></span>كاميرا
            </button>
            <button className="attach-item" onClick={() => { setSheet(null); mediaRef.current?.click() }}>
              <span className="ic" style={{ background: 'linear-gradient(150deg,#ff9d6e,#f0625b)' }}><Video size={24} /></span>فيديو
            </button>
            <button className="attach-item" onClick={() => { setSheet(null); mediaRef.current?.click() }}>
              <span className="ic" style={{ background: 'linear-gradient(150deg,#8fb7c9,#4b7f96)' }}><FileIc size={24} /></span>ملف
            </button>
          </div>
        </div>
      )}

      {sheet === 'info' && (
        <>
          <div className="sheet">
            <div className="grab" />
            <h3>معلومات المحادثة</h3>
            <div className="card" style={{ marginBottom: 10 }}>
              <div className="item"><span className="label">الاسم</span><span className="value">{conv.name}</span></div>
              <div className="item"><span className="label">الحالة</span><span className="value">{presence(conv)}</span></div>
              <div className="item"><span className="label">الرسائل</span><span className="value">{messages.length}</span></div>
              <div className="item"><span className="label">المرفقات والستيكرات</span><span className="value">{mediaCount}</span></div>
            </div>
            <button className="pill-wide" onClick={() => setSheet(null)}>تمام</button>
          </div>
        </>
      )}

      {sheet === 'menu' && (
        <div className="sheet">
          <div className="grab" />
          <div className="card" style={{ marginBottom: 10 }}>
            <button className="item" onClick={() => { setSheet(null); onToast('تم كتم إشعارات المحادثة دي') }}><span className="ic-wrap"><Sticker size={18} /></span><span className="label">كتم الإشعارات</span></button>
            <button className="item" onClick={() => { setSheet(null); setPanel('sticker') }}><span className="ic-wrap"><Emoji size={18} /></span><span className="label">ستيكرات همس</span></button>
            <button className="item" onClick={() => { setSheet(null); onDelete(conv.id) }}><span className="ic-wrap"><FileIc size={18} /></span><span className="label">مسح المحادثة</span></button>
          </div>
          <button className="pill-wide" onClick={() => setSheet(null)}>إلغاء</button>
        </div>
      )}

      <Lightbox src={light?.src} video={light?.video} onClose={() => setLight(null)} />
      <style>{`@keyframes bdot{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}`}</style>
    </div>
  )
}
