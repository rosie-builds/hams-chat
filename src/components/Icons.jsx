const S = (props) => ({
  width: props.size || 22,
  height: props.size || 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: props.sw || 1.9,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
})

export const Lock = (p) => (
  <svg {...S(p)}><rect x="4.5" y="10.5" width="15" height="10" rx="3" /><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" /><circle cx="12" cy="15.5" r="1.3" fill="currentColor" stroke="none" /></svg>
)
export const More = (p) => (
  <svg {...S(p)}><circle cx="12" cy="5.5" r="1.5" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" /><circle cx="12" cy="18.5" r="1.5" fill="currentColor" stroke="none" /></svg>
)
export const Search = (p) => (
  <svg {...S(p)}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></svg>
)
export const Plus = (p) => (
  <svg {...S(p)}><path d="M12 5v14M5 12h14" /></svg>
)
export const ChatTab = (p) => (
  <svg {...S(p)}><path d="M20 12a7.6 7.6 0 0 1-8 7.5c-1 0-2-.2-2.9-.5L4.5 20.5l1.3-3.7A7.2 7.2 0 0 1 4 12a7.6 7.6 0 0 1 8-7.5 7.6 7.6 0 0 1 8 7.5z" /></svg>
)
export const PhoneTab = (p) => (
  <svg {...S(p)}><path d="M6.5 3.8l2.3 3.4c.3.5.2 1.1-.2 1.5l-1.2 1.2a12.5 12.5 0 0 0 5.7 5.7l1.2-1.2c.4-.4 1-.5 1.5-.2l3.4 2.3c.5.3.7 1 .4 1.5l-1 1.7c-.4.7-1.2 1-2 .9C9.5 19.4 4.6 14.5 3.4 7.4c-.1-.8.2-1.6.9-2l1.7-1c.5-.3 1.2-.1 1.5.4z" /></svg>
)
export const ContactsTab = (p) => (
  <svg {...S(p)}><circle cx="9" cy="9" r="3.2" /><path d="M3.5 19.5c0-2.9 2.5-4.8 5.5-4.8s5.5 1.9 5.5 4.8" /><path d="M16 6.4a3 3 0 0 1 0 5.6M17.5 14.9c1.9.6 3 2 3 4.1" /></svg>
)
export const GearTab = (p) => (
  <svg {...S(p)}><circle cx="12" cy="12" r="3.1" /><path d="M19.4 14.5a1.6 1.6 0 0 0 .3 1.8l.1.1a1.9 1.9 0 1 1-2.7 2.7l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5v.3a1.9 1.9 0 1 1-3.8 0v-.2a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a1.9 1.9 0 1 1-2.7-2.7l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a1.9 1.9 0 1 1 0-3.8h.2a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a1.9 1.9 0 1 1 2.7-2.7l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3a1.9 1.9 0 1 1 3.8 0v.2a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a1.9 1.9 0 1 1 2.7 2.7l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1h.3a1.9 1.9 0 1 1 0 3.8h-.2a1.6 1.6 0 0 0-1.5 1z" /></svg>
)
export const Back = (p) => (
  <svg {...S(p)}><path d="M9 5l7 7-7 7" /></svg>
)
export const Phone = (p) => (
  <svg {...S(p)}><path d="M6.8 4.2l2 2.9c.3.4.2.9-.2 1.2l-1 .9a10.8 10.8 0 0 0 5 5l.9-1c.3-.4.8-.5 1.2-.2l2.9 2c.4.3.6.9.3 1.3l-.8 1.3c-.3.5-.9.8-1.5.7C9.7 17.6 5.4 13.3 4.6 6.5c-.1-.6.2-1.2.7-1.5l1.2-.7c.4-.3 1-.2 1.3.2z" /></svg>
)
export const Video = (p) => (
  <svg {...S(p)}><rect x="3" y="6.5" width="12" height="11" rx="3" /><path d="M15 11l5-3v8l-5-3z" /></svg>
)
export const Send = (p) => (
  <svg {...S(p)}><path d="M4 12l16-7-6 7 6 7-16-7z" fill="currentColor" stroke="none" /></svg>
)
export const Mic = (p) => (
  <svg {...S(p)}><rect x="9" y="3.5" width="6" height="10.5" rx="3" /><path d="M6 11.5a6 6 0 0 0 12 0M12 17.5V21M9 21h6" /></svg>
)
export const Camera = (p) => (
  <svg {...S(p)}><path d="M4 8.5h2.6l1.3-2h8.2l1.3 2H20a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18v-8A1.5 1.5 0 0 1 4 8.5z" /><circle cx="12" cy="13.6" r="3.4" /></svg>
)
export const Emoji = (p) => (
  <svg {...S(p)}><circle cx="12" cy="12" r="8.5" /><path d="M8.6 14.2c.9 1.2 2 1.8 3.4 1.8s2.5-.6 3.4-1.8" /><circle cx="9.2" cy="9.8" r="1" fill="currentColor" stroke="none" /><circle cx="14.8" cy="9.8" r="1" fill="currentColor" stroke="none" /></svg>
)
export const Sticker = (p) => (
  <svg {...S(p)}><path d="M4.6 4.6h14.8v9.6l-5.2 5.2H4.6z" /><path d="M19.4 14.2h-3.4a2 2 0 0 0-2 2v3.4" /><circle cx="9.4" cy="10.2" r=".95" fill="currentColor" stroke="none" /><circle cx="14.6" cy="10.2" r=".95" fill="currentColor" stroke="none" /><path d="M9.1 13c.8.9 1.8 1.4 2.9 1.4s2.1-.5 2.9-1.4" /></svg>
)
export const Clock = (p) => (
  <svg {...S(p)}><circle cx="12" cy="12" r="8.4" /><path d="M12 7.4V12l3.2 2" /></svg>
)
export const Play = (p) => (
  <svg {...S(p)}><path d="M8 5.5l11 6.5-11 6.5z" fill="currentColor" stroke="none" /></svg>
)
export const Pause = (p) => (
  <svg {...S(p)}><rect x="7" y="5.5" width="3.5" height="13" rx="1.4" fill="currentColor" stroke="none" /><rect x="13.5" y="5.5" width="3.5" height="13" rx="1.4" fill="currentColor" stroke="none" /></svg>
)
export const Check = (p) => (
  <svg {...S(p)} sw={p.sw || 2.4}><path d="M4.5 12.5l5 5L20 6.5" /></svg>
)
export const Checks = (p) => (
  <svg {...S(p)} sw={p.sw || 2.2}><path d="M2 12.8l4.6 4.6L16 8" /><path d="M8.6 15.2l2.4 2.4L21.4 7" /></svg>
)
export const ImageIc = (p) => (
  <svg {...S(p)}><rect x="3" y="4.5" width="18" height="15" rx="3" /><circle cx="8.5" cy="9.5" r="1.6" /><path d="M4 17l4.5-4.5L13 17l3-3 4 4" /></svg>
)
export const FileIc = (p) => (
  <svg {...S(p)}><path d="M13.5 3.5H7A2 2 0 0 0 5 5.5v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9z" /><path d="M13.5 3.5V9H19" /></svg>
)
export const GifIc = (p) => (
  <svg {...S(p)}><rect x="2.8" y="5.5" width="18.4" height="13" rx="3" /><path d="M10 10.5H8.2a1.7 1.7 0 0 0-1.7 1.7v.6c0 .9.8 1.7 1.7 1.7h1.1v-1.6M13 10.5v5M16 15.5v-5h3" /></svg>
)
export const Down = (p) => (
  <svg {...S(p)}><path d="M6 9.5l6 6 6-6" /></svg>
)
export const Bell = (p) => (
  <svg {...S(p)}><path d="M18 9a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6" /><path d="M10.3 19a2 2 0 0 0 3.4 0" /></svg>
)
export const Moon = (p) => (
  <svg {...S(p)}><path d="M20 14.5A8.2 8.2 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" /></svg>
)
export const Sun = (p) => (
  <svg {...S(p)}><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4" /></svg>
)
export const Info = (p) => (
  <svg {...S(p)}><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5" /><circle cx="12" cy="8" r="1.1" fill="currentColor" stroke="none" /></svg>
)
export const Trash = (p) => (
  <svg {...S(p)}><path d="M4 7h16M9.5 7V4.8h5V7M6.5 7l1 12.2a2 2 0 0 0 2 1.8h5a2 2 0 0 0 2-1.8L17.5 7" /></svg>
)
export const Install = (p) => (
  <svg {...S(p)}><path d="M12 3.5v11M8 11l4 4 4-4M4.5 18.5v1a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-1" /></svg>
)
export const LogOut = (p) => (
  <svg {...S(p)}><path d="M15 4.5h3.5A1.5 1.5 0 0 1 20 6v12a1.5 1.5 0 0 1-1.5 1.5H15" /><path d="M10 8l-4 4 4 4M6 12h9" /></svg>
)
export const Wall = (p) => (
  <svg {...S(p)}><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 15l4-3 3 2 4-4 7 5" /></svg>
)
export const Wifi = (p) => (
  <svg {...S(p)}><path d="M4 9.5a12 12 0 0 1 16 0M7 13a8 8 0 0 1 10 0M10 16.4a3.6 3.6 0 0 1 4 0" /><circle cx="12" cy="19.6" r="1.1" fill="currentColor" stroke="none" /></svg>
)
export const Sparkle = (p) => (
  <svg {...S(p)}><path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z" /></svg>
)
