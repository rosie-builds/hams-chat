import { useEffect, useRef, useState } from 'react'
import { createStore, MODE } from './data'
import ChatsScreen from './components/ChatsScreen'
import ChatScreen from './components/ChatScreen'
import ContactsScreen from './components/ContactsScreen'
import CallsScreen from './components/CallsScreen'
import SettingsScreen from './components/SettingsScreen'
import AuthScreen from './components/AuthScreen'
import { ChatTab, Clock, ContactsTab, GearTab } from './components/Icons'

const TABS = [
  { id: 'chats', label: 'الرسائل', icon: ChatTab },
  { id: 'calls', label: 'الأخيرة', icon: Clock },
  { id: 'contacts', label: 'جهات الاتصال', icon: ContactsTab },
  { id: 'settings', label: 'الإعدادات', icon: GearTab },
]

export default function App() {
  const storeRef = useRef(null)
  if (!storeRef.current) storeRef.current = createStore()
  const store = storeRef.current

  const [state, setState] = useState(store.getState())
  const [tab, setTab] = useState('chats')
  const [openId, setOpenId] = useState(null)
  const [toast, setToast] = useState('')
  const [theme, setTheme] = useState(() => {
    const q = new URLSearchParams(location.search).get('theme')
    if (q === 'dark' || q === 'light') return q
    return localStorage.getItem('hams.theme') || 'light'
  })
  const [installEvt, setInstallEvt] = useState(null)
  const toastTimer = useRef(null)

  useEffect(() => {
    const un = store.subscribe(setState)
    store.init()
    return un
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('hams.theme', theme)
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0e131d' : '#ffffff')
  }, [theme])

  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setInstallEvt(e) }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  const say = (msg) => {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2800)
  }

  const openConv = (id) => {
    setOpenId(id)
    store.setActive(id)
    if (store.openConversation) store.openConversation(id)
    if (location.hash !== `#/chat/${id}`) location.hash = `#/chat/${id}`
  }

  const goTab = (id) => {
    setTab(id)
    setOpenId(null)
    if (location.hash !== `#/${id}`) location.hash = `#/${id}`
  }

  const applyHash = () => {
    const h = location.hash.replace(/^#\/?/, '')
    if (h.startsWith('chat/')) {
      const id = decodeURIComponent(h.slice(5))
      setOpenId(id)
      store.setActive(id)
      if (store.openConversation) store.openConversation(id)
    } else if (['chats', 'calls', 'contacts', 'settings'].includes(h)) {
      setTab(h)
      setOpenId(null)
    }
  }

  useEffect(() => {
    applyHash()
    window.addEventListener('hashchange', applyHash)
    return () => window.removeEventListener('hashchange', applyHash)
  }, [])

  const conv = openId ? state.conversations.find((c) => c.id === openId) : null

  if (MODE === 'supabase' && state.auth === 'signed-out') {
    return (
      <div className="shell">
        <AuthScreen store={store} toast={say} />
        {toast && <div className="toast">{toast}</div>}
      </div>
    )
  }

  if (!state.ready) {
    return <div className="shell" />
  }

  return (
    <div className="shell">
      {conv ? (
        <ChatScreen
          conv={conv}
          messages={state.messages[conv.id] || []}
          settings={state.settings || {}}
          onBack={() => { setOpenId(null); store.setActive(null); location.hash = '#/chats' }}
          onOpenSettings={() => { setOpenId(null); store.setActive(null); goTab('settings') }}
          onSend={(id, payload) => store.sendMessage(id, payload)}
          onTyping={(id, on) => store.setTyping(id, on)}
          onToast={say}
          onDelete={async (id) => {
            await store.deleteConversation(id)
            setOpenId(null)
            say('تم مسح المحادثة')
          }}
        />
      ) : (
        <>
          {tab === 'chats' && (
            <>
              <ChatsScreen
                state={state}
                onOpen={openConv}
                onNew={() => goTab('contacts')}
                onEnableNotifications={async () => {
                  const r = await store.requestNotifications()
                  say(r === 'granted' ? 'تم تفعيل الإشعارات ✓' : 'المتصفح رفض الإشعارات — فعّلها من إعدادات الموقع')
                }}
                onBackgroundInfo={() => say('همس بيحافظ على الاتصال بقاعدة البيانات وهو في الخلفية عشان الرسائل توصلك فورًا')}
                toast={say}
              />
            </>
          )}
          {tab === 'calls' && <CallsScreen state={state} onOpen={openConv} />}
          {tab === 'contacts' && (
            <ContactsScreen
              state={state}
              onStart={async (contactId) => {
                const id = await store.startChatWith(contactId)
                openConv(id)
              }}
            />
          )}
          {tab === 'settings' && (
            <SettingsScreen
              state={state}
              store={store}
              theme={theme}
              onTheme={setTheme}
              toast={say}
              canInstall={Boolean(installEvt)}
              onInstall={async () => { if (installEvt) { installEvt.prompt(); setInstallEvt(null) } }}
            />
          )}
          <div className="tabbar">
            {TABS.map((t) => {
              const Icon = t.icon
              return (
                <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => goTab(t.id)}>
                  <Icon />
                  <span>{t.label}</span>
                </button>
              )
            })}
          </div>
        </>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
