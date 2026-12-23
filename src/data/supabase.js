import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config'

const BUCKET = 'chat-media'

function toMs(iso) { return iso ? new Date(iso).getTime() : 0 }

export class SupabaseStore {
  constructor() {
    this.mode = 'supabase'
    this.client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      realtime: { params: { eventsPerSecond: 10 } },
    })
    this.state = { ready: false, auth: 'loading', me: null, contacts: [], conversations: [], messages: {}, settings: { theme: 'light', sounds: true, notifications: false }, typing: {}, unreadTotal: 0 }
    this.listeners = new Set()
    this.channel = null
    this.overviewTimer = null
  }

  getState() { return this.state }
  subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn) }
  emit() { for (const fn of this.listeners) fn(this.state) }

  async init() {
    this.client.auth.onAuthStateChange((_event, session) => { this.onSession(session) })
    const { data } = await this.client.auth.getSession()
    await this.onSession(data.session)
  }

  async onSession(session) {
    if (!session) {
      this.state = { ...this.state, ready: true, auth: 'signed-out', me: null, conversations: [], messages: {} }
      this.emit()
      return
    }
    const user = session.user
    const { data: profile } = await this.client.from('profiles').select('*').eq('id', user.id).maybeSingle()
    this.state.me = {
      id: user.id,
      name: profile?.display_name || user.email?.split('@')[0] || 'أنا',
      avatar: profile?.avatar_url || '',
      about: profile?.about || '',
    }
    this.state.auth = 'in'
    this.state.ready = true
    this.emit()
    await this.loadConversations()
    this.subscribeRealtime()
  }

  async loadConversations() {
    const { data, error } = await this.client.from('conversation_overview').select('*')
    if (error) { console.warn('overview', error.message); return }
    const rows = data || []
    const conversations = rows.map((r) => ({
      id: r.conversation_id,
      peerId: r.peer_id,
      name: r.display_name || 'محادثة',
      avatar: r.avatar_url || '',
      online: r.last_seen ? Date.now() - toMs(r.last_seen) < 120000 : false,
      lastSeen: toMs(r.last_seen),
      typing: Boolean(this.state.typing[r.conversation_id]),
      unread: Number(r.unread_count || 0),
      muted: false,
      saved: r.peer_id === this.state.me?.id,
      lastMessage: r.last_message_at
        ? { text: r.last_message_body || '', kind: r.last_message_kind, at: toMs(r.last_message_at), from: r.last_message_sender === this.state.me?.id ? 'me' : 'peer' }
        : null,
      updatedAt: toMs(r.last_message_at),
    })).sort((a, b) => b.updatedAt - a.updatedAt)

    this.state.conversations = conversations
    this.state.unreadTotal = conversations.reduce((n, c) => n + c.unread, 0)
    this.emit()
  }

  scheduleOverview() {
    clearTimeout(this.overviewTimer)
    this.overviewTimer = setTimeout(() => this.loadConversations(), 400)
  }

  subscribeRealtime() {
    if (this.channel) return
    this.channel = this.client
      .channel('hams:all')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, (payload) => {
        const row = payload.new
        if (!row) return
        const convId = row.conversation_id
        const msg = {
          id: row.id, convId, from: row.sender_id === this.state.me?.id ? 'me' : 'peer',
          kind: row.kind, text: row.body || '', mediaUrl: row.media_url || '',
          durationMs: row.media_duration_ms || 0, width: row.media_width, height: row.media_height,
          fileName: row.media_name || '', fileSize: row.media_bytes || 0,
          status: row.read_at ? 'read' : 'delivered', at: toMs(row.created_at),
        }
        const list = this.state.messages[convId] ? [...this.state.messages[convId]] : []
        if (!list.find((m) => m.id === msg.id)) list.push(msg)
        this.state.messages = { ...this.state.messages, [convId]: list }
        this.scheduleOverview()
        this.emit()
        if (msg.from === 'peer' && document.hidden) this.notify(convId, msg.text || 'رسالة جديدة')
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'typing_presence' }, (payload) => {
        const row = payload.new
        if (!row || row.user_id === this.state.me?.id) return
        this.state.typing = { ...this.state.typing, [row.conversation_id]: Boolean(row.is_typing) }
        this.state.conversations = this.state.conversations.map((c) =>
          c.id === row.conversation_id ? { ...c, typing: Boolean(row.is_typing) } : c)
        this.emit()
      })
      .subscribe()
  }

  async openConversation(convId) {
    const { data, error } = await this.client.from('messages').select('*').eq('conversation_id', convId).order('created_at', { ascending: true }).limit(300)
    if (error) { console.warn('messages', error.message); return }
    const list = (data || []).map((row) => ({
      id: row.id, convId, from: row.sender_id === this.state.me?.id ? 'me' : 'peer',
      kind: row.kind, text: row.body || '', mediaUrl: row.media_url || '',
      durationMs: row.media_duration_ms || 0, width: row.media_width, height: row.media_height,
      fileName: row.media_name || '', fileSize: row.media_bytes || 0,
      status: row.read_at ? 'read' : 'delivered', at: toMs(row.created_at),
    }))
    this.state.messages = { ...this.state.messages, [convId]: list }
    this.emit()
    await this.markRead(convId)
  }

  setActive(convId) { if (convId) this.markRead(convId) }

  async markRead(convId) {
    await this.client.rpc('mark_conversation_read', { p_conversation: convId })
    const list = (this.state.messages[convId] || []).map((m) => (m.from === 'peer' ? { ...m, status: 'read' } : m))
    this.state.messages = { ...this.state.messages, [convId]: list }
    this.state.conversations = this.state.conversations.map((c) => (c.id === convId ? { ...c, unread: 0 } : c))
    this.state.unreadTotal = this.state.conversations.reduce((n, c) => n + c.unread, 0)
    this.emit()
  }

  async uploadMedia(convId, blob, kind, name) {
    const map = { voice: 'webm', video: 'webm', image: 'jpg' }
    const fromName = (name || '').split('.').pop()
    const ext = map[kind] || (fromName && fromName.length <= 5 ? fromName : (blob.type.split('/')[1] || 'bin'))
    const path = `${convId}/${this.state.me.id}/${Date.now()}.${ext}`
    const { error } = await this.client.storage.from(BUCKET).upload(path, blob, { contentType: blob.type || 'application/octet-stream', upsert: false })
    if (error) { console.warn('upload', error.message); return { url: '', path: '' } }
    const { data } = this.client.storage.from(BUCKET).getPublicUrl(path)
    return { url: data.publicUrl, path }
  }

  async sendMessage(convId, payload) {
    let mediaUrl = payload.mediaUrl || ''
    let mediaPath = ''
    if (payload.mediaBlob) {
      const up = await this.uploadMedia(convId, payload.mediaBlob, payload.kind, payload.fileName)
      mediaUrl = up.url || mediaUrl
      mediaPath = up.path
    }
    const row = {
      conversation_id: convId,
      sender_id: this.state.me.id,
      kind: payload.kind || 'text',
      body: payload.text || '',
      media_url: mediaUrl || null,
      media_path: mediaPath || null,
      media_name: payload.fileName || null,
      media_bytes: payload.fileSize || null,
      media_mime: payload.mediaBlob ? payload.mediaBlob.type : null,
      media_duration_ms: payload.durationMs || null,
      media_width: payload.width || null,
      media_height: payload.height || null,
    }
    const { data, error } = await this.client.from('messages').insert(row).select().single()
    if (error) throw new Error(error.message)
    return data
  }

  async setTyping(convId, on) {
    if (!this.state.me) return
    await this.client.from('typing_presence').upsert({
      conversation_id: convId, user_id: this.state.me.id, is_typing: on, updated_at: new Date().toISOString(),
    })
  }

  async startChatWith(contactId) {
    const { data, error } = await this.client.rpc('start_direct_conversation', { p_peer: contactId })
    if (error) throw new Error(error.message)
    await this.loadConversations()
    return data
  }

  async loadContacts() {
    const { data } = await this.client.from('profiles').select('id, display_name, avatar_url, about, last_seen').neq('id', this.state.me?.id || '')
    this.state.contacts = (data || []).map((p) => ({ id: p.id, name: p.display_name, avatar: p.avatar_url || '', about: p.about || '', online: p.last_seen ? Date.now() - toMs(p.last_seen) < 120000 : false }))
    this.emit()
  }

  async requestNotifications() {
    if (!('Notification' in window)) return 'unsupported'
    const res = await Notification.requestPermission()
    this.state.settings = { ...this.state.settings, notifications: res === 'granted' }
    this.emit()
    return res
  }

  notify(convId, text) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return
    const conv = this.state.conversations.find((c) => c.id === convId)
    try { new Notification(conv ? conv.name : 'همس', { body: text, icon: '/icons/icon-192.png', dir: 'rtl', lang: 'ar', tag: convId }) } catch (e) {}
  }

  updateSettings(patch) {
    this.state.settings = { ...this.state.settings, ...patch }
    this.emit()
  }

  async deleteConversation(convId) {
    await this.client.from('conversation_members').delete().eq('conversation_id', convId).eq('user_id', this.state.me.id)
    await this.loadConversations()
  }

  async signIn(email, password) {
    const { error } = await this.client.auth.signInWithPassword({ email, password })
    if (error) throw new Error(error.message)
  }

  async signUp(name, email, password) {
    const { error } = await this.client.auth.signUp({ email, password, options: { data: { display_name: name } } })
    if (error) throw new Error(error.message)
  }

  async signOut() { await this.client.auth.signOut() }

  clearAll() { /* لا يمسح بيانات Supabase */ }
}
