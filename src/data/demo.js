import { putMedia } from '../lib/media'

const KEY = 'hams.demo.v3'
const CHANNEL = 'hams-demo-sync'

const now = () => Date.now()
const at = (daysAgo, h, m) => {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  d.setHours(h, m, 0, 0)
  return d.getTime()
}

function seed() {
  const contacts = [
    { id: 'c_mo', name: 'Mo', avatar: '/demo/avatar-mo.jpg', about: 'بصمّم واجهات', online: true },
    { id: 'c_layla', name: 'ليلى', avatar: '/demo/avatar-layla.jpg', about: 'مشاريع صغيرة', online: false, lastSeen: at(0, 9, 41) },
    { id: 'c_youssef', name: 'يوسف', avatar: '/demo/avatar-youssef.jpg', about: 'باكلدج', online: true },
    { id: 'c_sara', name: 'سارة', avatar: '/demo/avatar-sara.jpg', about: 'تصوير', online: false, lastSeen: at(1, 20, 10) },
  ]

  const conversations = [
    { id: 'cv_mo', peerId: 'c_mo', autoReply: true, unread: 0, muted: false },
    { id: 'cv_layla', peerId: 'c_layla', autoReply: true, unread: 2, muted: false },
    { id: 'cv_youssef', peerId: 'c_youssef', autoReply: true, unread: 0, muted: false },
    { id: 'cv_sara', peerId: 'c_sara', autoReply: true, unread: 0, muted: false },
    { id: 'cv_saved', peerId: 'me', autoReply: false, unread: 0, muted: true },
  ]

  const messages = {
    cv_mo: [
      { id: 'm1', from: 'peer', kind: 'text', text: 'مساء النور', at: at(1, 18, 13), status: 'read' },
      { id: 'm2', from: 'me', kind: 'text', text: 'مساء الفل يا محمد، عامل إيه؟', at: at(1, 18, 14), status: 'read' },
      { id: 'm3', from: 'peer', kind: 'text', text: 'تمام، شغال على واجهة الداشبورد', at: at(1, 18, 20), status: 'read' },
      { id: 'm4', from: 'peer', kind: 'image', mediaUrl: '/demo/shot-dashboard.jpg', width: 900, height: 600, text: 'شوف كده', at: at(1, 18, 21), status: 'read' },
      { id: 'm5', from: 'me', kind: 'text', text: 'التباين في الكروت عالي شوية، لو خفّفته هيبقى أنضف', at: at(1, 18, 24), status: 'read' },
      { id: 'm6', from: 'peer', kind: 'text', text: 'ماشي، هعدّلها وأبعتهالك', at: at(1, 18, 26), status: 'read' },
      { id: 'm8', from: 'me', kind: 'text', text: 'الملف وصل، الفكرة واضحة', at: at(0, 12, 55), status: 'read' },
      { id: 'm9a', from: 'peer', kind: 'video', mediaUrl: '/demo/clip.mp4', durationMs: 6000, width: 640, height: 360, text: 'شوف الحركة دي', at: at(0, 13, 4), status: 'read' },
      { id: 'm9', from: 'peer', kind: 'gif', mediaUrl: '/demo/gif-2.jpg', text: 'GIF', at: at(0, 13, 12), status: 'read' },
      { id: 'm10', from: 'me', kind: 'text', text: 'تمام، شوفتها دلوقتي', at: at(0, 13, 14), status: 'read' },
      { id: 'm11', from: 'me', kind: 'text', text: 'هبدأ فيه على طول', at: at(0, 13, 15), status: 'read' },
    ],
    cv_layla: [
      { id: 'l1', from: 'me', kind: 'text', text: 'الملف وصل ولا لسه؟', at: at(1, 11, 2), status: 'read' },
      { id: 'l2', from: 'peer', kind: 'text', text: 'وصل، بتراجعه دلوقتي', at: at(1, 11, 9), status: 'read' },
      { id: 'l3', from: 'peer', kind: 'text', text: 'أنا موافقة، نبدأ بكرة الصبح', at: at(0, 9, 40), status: 'read' },
    ],
    cv_youssef: [
      { id: 'y1', from: 'peer', kind: 'text', text: 'الميتنج الساعة ٤؟', at: at(1, 15, 30), status: 'read' },
      { id: 'y2', from: 'me', kind: 'text', text: 'تم، بعتلهم الملف', at: at(0, 8, 12), status: 'read' },
    ],
    cv_sara: [
      { id: 's1', from: 'me', kind: 'text', text: 'الصور طلعت حلوة جدًا', at: at(1, 19, 58), status: 'read' },
      { id: 's2', from: 'peer', kind: 'text', text: 'شكراً يا روزي', at: at(1, 20, 5), status: 'read' },
    ],
    cv_saved: [
      { id: 'v1', from: 'me', kind: 'text', text: 'أفكار همس: خلفية منقوشة، فقاعات خضراء، علامات قراءة', at: at(2, 10, 0), status: 'read' },
      { id: 'v2', from: 'me', kind: 'image', mediaUrl: '/demo/shot-note.jpg', width: 900, height: 700, at: at(2, 10, 3), status: 'read' },
    ],
  }

  const settings = { theme: 'light', sounds: true, notifications: false, demoPeer: true, wallpaper: true }
  return { contacts, conversations, messages, settings, me: { id: 'me', name: 'Nitro', avatar: '', about: 'بشتغل على همس' } }
}

const REPLIES = [
  'تمام، شوفتها 👍',
  'هبعتلك النسخة المعدلة كمان شوية',
  'الفكرة دي عجبتني جدًا',
  'خلاص، متفقين كده',
  'استنى عليّا دقيقة وأرد عليك',
  'حلو أوي، كمّل',
]

function beep(freq = 660) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'sine'
    o.frequency.value = freq
    g.gain.setValueAtTime(0.0001, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28)
    o.connect(g).connect(ctx.destination)
    o.start()
    o.stop(ctx.currentTime + 0.3)
  } catch (e) {}
}

export class DemoStore {
  constructor() {
    this.mode = 'demo'
    this.state = { ready: false, auth: 'in', me: null, contacts: [], conversations: [], messages: {}, settings: {}, typing: {} }
    this.listeners = new Set()
    this.active = null
    this.data = null
    this.channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL) : null
    if (this.channel) {
      this.channel.onmessage = (e) => {
        const msg = e.data || {}
        if (msg.type === 'sync') this.reload()
        if (msg.type === 'typing') this.applyTyping(msg.convId, msg.on)
      }
    }
  }

  getState() { return this.state }
  subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn) }
  emit() { for (const fn of this.listeners) fn(this.state) }

  load() {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) return JSON.parse(raw)
    } catch (e) {}
    return seed()
  }

  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.data)) } catch (e) {}
  }

  async init() {
    this.data = this.load()
    this.rebuild()
    this.state.ready = true
    this.emit()
    if (this.data.settings.notifications && 'Notification' in window && Notification.permission === 'granted') {
      this.state.settings.notifications = true
    }
  }

  reload() {
    this.data = this.load()
    this.rebuild()
    this.emit()
  }

  rebuild() {
    const { conversations, messages, contacts, settings, me } = this.data
    const list = conversations.map((c) => {
      const peer = contacts.find((x) => x.id === c.peerId)
      const msgs = messages[c.id] || []
      const last = msgs[msgs.length - 1]
      return {
        ...c,
        name: peer ? peer.name : 'ملاحظاتي (أنت)',
        avatar: peer ? peer.avatar : '',
        online: peer ? Boolean(peer.online) : true,
        lastSeen: peer ? peer.lastSeen : null,
        saved: !peer,
        typing: Boolean(this.state.typing[c.id]),
        lastMessage: last || null,
        updatedAt: last ? last.at : 0,
      }
    }).sort((a, b) => b.updatedAt - a.updatedAt)

    this.state = {
      ...this.state,
      me,
      contacts,
      settings,
      conversations: list,
      messages,
      unreadTotal: list.reduce((n, c) => n + (c.unread || 0), 0),
    }
  }

  applyTyping(convId, on) {
    this.state.typing = { ...this.state.typing, [convId]: on }
    this.rebuild()
    this.emit()
  }

  setActive(convId) {
    this.active = convId
    if (convId) this.markRead(convId)
  }

  markRead(convId) {
    const conv = this.data.conversations.find((c) => c.id === convId)
    if (!conv) return
    let changed = false
    if (conv.unread) { conv.unread = 0; changed = true }
    const msgs = this.data.messages[convId] || []
    msgs.forEach((m) => { if (m.from === 'peer' && m.status !== 'read') { m.status = 'read'; changed = true } })
    if (changed) { this.save(); this.broadcast(); this.rebuild(); this.emit() }
  }

  broadcast() {
    if (this.channel) this.channel.postMessage({ type: 'sync' })
  }

  async sendMessage(convId, payload) {
    const msg = {
      id: `m_${now()}_${Math.random().toString(36).slice(2, 7)}`,
      from: 'me',
      kind: payload.kind || 'text',
      text: payload.text || '',
      at: now(),
      status: 'sent',
    }
    if (payload.mediaUrl) msg.mediaUrl = payload.mediaUrl
    if (payload.mediaBlob) msg.mediaId = await putMedia(payload.mediaBlob)
    if (payload.durationMs) msg.durationMs = payload.durationMs
    if (payload.fileName) msg.fileName = payload.fileName
    if (payload.fileSize) msg.fileSize = payload.fileSize
    if (payload.width) msg.width = payload.width
    if (payload.height) msg.height = payload.height

    this.data.messages[convId] = [...(this.data.messages[convId] || []), msg]
    this.save(); this.broadcast(); this.rebuild(); this.emit()

    setTimeout(() => {
      const m = (this.data.messages[convId] || []).find((x) => x.id === msg.id)
      if (m && m.status === 'sent') { m.status = 'delivered'; this.save(); this.rebuild(); this.emit() }
    }, 700)

    const conv = this.data.conversations.find((c) => c.id === convId)
    if (conv && conv.autoReply && this.data.settings.demoPeer) this.simulatePeer(convId, msg.id)
    return msg
  }

  simulatePeer(convId, myMsgId) {
    const typingDelay = 900 + Math.random() * 700
    setTimeout(() => {
      this.applyTyping(convId, true)
      if (this.channel) this.channel.postMessage({ type: 'typing', convId, on: true })
    }, typingDelay)

    setTimeout(() => {
      this.applyTyping(convId, false)
      if (this.channel) this.channel.postMessage({ type: 'typing', convId, on: false })
      const msgs = this.data.messages[convId] || []
      const mine = msgs.find((m) => m.id === myMsgId)
      if (mine) mine.status = 'read'
      const reply = {
        id: `m_${now()}_${Math.random().toString(36).slice(2, 7)}`,
        from: 'peer',
        kind: 'text',
        text: REPLIES[Math.floor(Math.random() * REPLIES.length)],
        at: now(),
        status: 'read',
      }
      this.data.messages[convId] = [...msgs, reply]
      const conv = this.data.conversations.find((c) => c.id === convId)
      const isOpen = this.active === convId && !document.hidden
      if (conv && !isOpen) conv.unread = (conv.unread || 0) + 1
      this.save(); this.broadcast(); this.rebuild(); this.emit()
      if (this.data.settings.sounds) beep(720)
      if (!isOpen) this.notify(convId, reply.text)
    }, 2800)
  }

  notify(convId, text) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return
    if (!this.data.settings.notifications) return
    const conv = this.state.conversations.find((c) => c.id === convId)
    try {
      new Notification(conv ? conv.name : 'همس', { body: text, icon: '/icons/icon-192.png', dir: 'rtl', lang: 'ar', tag: convId })
    } catch (e) {}
  }

  setTyping(convId, on) {
    if (this.channel) this.channel.postMessage({ type: 'typing', convId, on })
  }

  async startChatWith(contactId) {
    let conv = this.data.conversations.find((c) => c.peerId === contactId)
    if (!conv) {
      conv = { id: `cv_${contactId}_${now()}`, peerId: contactId, autoReply: true, unread: 0, muted: false }
      this.data.conversations.push(conv)
      this.data.messages[conv.id] = []
      this.save(); this.broadcast(); this.rebuild(); this.emit()
    }
    return conv.id
  }

  async requestNotifications() {
    if (!('Notification' in window)) return 'unsupported'
    const res = await Notification.requestPermission()
    this.data.settings.notifications = res === 'granted'
    this.save(); this.rebuild(); this.emit()
    return res
  }

  updateSettings(patch) {
    this.data.settings = { ...this.data.settings, ...patch }
    this.save(); this.rebuild(); this.emit()
  }

  async deleteConversation(convId) {
    this.data.conversations = this.data.conversations.filter((c) => c.id !== convId)
    delete this.data.messages[convId]
    this.save(); this.broadcast(); this.rebuild(); this.emit()
  }

  clearAll() {
    this.data = seed()
    this.save(); this.broadcast(); this.rebuild(); this.emit()
  }
}
