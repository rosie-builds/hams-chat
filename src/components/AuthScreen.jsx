import { useState } from 'react'

export default function AuthScreen({ store, toast }) {
  const [mode, setMode] = useState('in')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    setErr('')
    setBusy(true)
    try {
      if (mode === 'in') await store.signIn(email.trim(), pass)
      else await store.signUp(name.trim() || email.split('@')[0], email.trim(), pass)
      toast(mode === 'in' ? 'أهلًا بيك 👋' : 'تم إنشاء الحساب')
    } catch (e) {
      setErr(e.message || 'حصلت مشكلة')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth">
      <div style={{ textAlign: 'center', marginBottom: 18 }}>
        <div style={{ width: 74, height: 74, borderRadius: 24, background: 'linear-gradient(150deg,#5b86ff,#2f5ce0)', color: '#fff', fontSize: 34, fontWeight: 700, display: 'grid', placeItems: 'center', margin: '0 auto 12px', boxShadow: '0 14px 30px rgba(59,110,246,.35)' }}>ه</div>
        <h2>همس</h2>
        <p>دردشة خاصة بين شخصين — متصلة بـ Supabase</p>
      </div>
      {mode === 'up' && <input placeholder="الاسم" value={name} onChange={(e) => setName(e.target.value)} />}
      <input placeholder="الإيميل" type="email" value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" style={{ textAlign: 'right' }} />
      <input placeholder="الباسورد" type="password" value={pass} onChange={(e) => setPass(e.target.value)} dir="ltr" style={{ textAlign: 'right' }} />
      {err && <div className="err">{err}</div>}
      <button className="primary" onClick={submit} disabled={busy}>{busy ? 'لحظة…' : mode === 'in' ? 'دخول' : 'إنشاء حساب'}</button>
      <button className="switch-link" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setErr('') }}>
        {mode === 'in' ? 'معندكش حساب؟ اعمل واحد' : 'عندك حساب؟ ادخل'}
      </button>
    </div>
  )
}
