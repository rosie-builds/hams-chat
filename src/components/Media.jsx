import { useEffect, useRef, useState } from 'react'
import { mediaURL } from '../lib/media'
import { duration } from '../lib/format'
import { Play, Pause, FileIc } from './Icons'

export function useMediaSrc(msg) {
  const [src, setSrc] = useState(msg.mediaUrl || '')
  useEffect(() => {
    let alive = true
    if (msg.mediaUrl) { setSrc(msg.mediaUrl); return }
    if (msg.mediaId) mediaURL(msg.mediaId).then((u) => { if (alive) setSrc(u) })
    return () => { alive = false }
  }, [msg.mediaUrl, msg.mediaId])
  return src
}

const skeleton = (h = 160) => ({ width: 240, height: h, borderRadius: 14, background: 'rgba(120,130,160,.18)' })

export function Photo({ msg, onOpen }) {
  const src = useMediaSrc(msg)
  if (!src) return <div style={skeleton()} />
  return <img className="photo" src={src} alt="" loading="lazy" onClick={() => onOpen && onOpen(src)} />
}

export function VideoMsg({ msg, onOpen }) {
  const src = useMediaSrc(msg)
  if (!src) return <div style={skeleton(150)} />
  return (
    <div className="vidwrap" style={{ aspectRatio: `${msg.width || 16} / ${msg.height || 9}` }}>
      <video src={src} controls playsInline preload="metadata" />
      {msg.durationMs ? (
        <span style={{ position: 'absolute', insetInlineStart: 10, bottom: 10, background: 'rgba(0,0,0,.55)', color: '#fff', fontSize: 10.5, padding: '2px 7px', borderRadius: 99, fontFamily: 'Inter' }}>
          {duration(msg.durationMs)}
        </span>
      ) : null}
    </div>
  )
}

export function FileMsg({ msg }) {
  const src = useMediaSrc(msg)
  const size = msg.fileSize ? `${Math.max(1, Math.round(msg.fileSize / 1024))} KB` : ''
  return (
    <a href={src || '#'} download={msg.fileName || 'file'} style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '7px 8px', color: 'inherit', textDecoration: 'none', minWidth: 180 }}>
      <span style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(120,130,160,.16)', display: 'grid', placeItems: 'center', flex: 'none' }}><FileIc size={18} /></span>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 180 }}>{msg.fileName || msg.text || 'ملف'}</span>
        <span style={{ display: 'block', fontSize: 10.5, opacity: .7, fontFamily: 'Inter' }}>{size}</span>
      </span>
    </a>
  )
}

function bars(seed) {
  const out = []
  let s = 0
  for (let i = 0; i < seed.length; i++) s += seed.charCodeAt(i)
  for (let i = 0; i < 26; i++) {
    s = (s * 9301 + 49297) % 233280
    out.push(6 + Math.round((s / 233280) * 20))
  }
  return out
}

export function Voice({ msg }) {
  const src = useMediaSrc(msg)
  const audio = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const wave = bars(msg.id || 'x')

  const toggle = () => {
    const el = audio.current
    if (!el) return
    if (playing) { el.pause(); setPlaying(false) } else { el.play().then(() => setPlaying(true)).catch(() => setPlaying(false)) }
  }

  return (
    <div className="voice">
      <button className="play" onClick={toggle} aria-label={playing ? 'إيقاف' : 'تشغيل'}>
        {playing ? <Pause size={16} /> : <Play size={16} />}
      </button>
      <div className="wave">
        {wave.map((h, i) => (
          <i key={i} className={i / wave.length <= progress ? 'on' : ''} style={{ height: h }} />
        ))}
      </div>
      <span style={{ fontSize: 11, fontFamily: 'Inter', opacity: .75 }}>{duration(msg.durationMs || 0)}</span>
      {src && (
        <audio
          ref={audio}
          src={src}
          onTimeUpdate={(e) => setProgress(e.target.currentTime / (e.target.duration || 1))}
          onEnded={() => { setPlaying(false); setProgress(0) }}
        />
      )}
    </div>
  )
}

export function Lightbox({ src, onClose, video }) {
  if (!src) return null
  return (
    <div className="overlay" style={{ display: 'grid', placeItems: 'center', background: 'rgba(6,9,18,.92)', zIndex: 60 }} onClick={onClose}>
      {video
        ? <video src={src} controls autoPlay playsInline style={{ maxWidth: '94%', maxHeight: '86%', borderRadius: 16 }} />
        : <img src={src} alt="" style={{ maxWidth: '94%', maxHeight: '88%', borderRadius: 16 }} />}
    </div>
  )
}
