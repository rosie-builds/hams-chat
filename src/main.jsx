import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

// شيل شاشة البداية بعد أول رسم
requestAnimationFrame(() => {
  setTimeout(() => {
    const boot = document.getElementById('boot')
    if (boot) { boot.classList.add('hide'); setTimeout(() => boot.remove(), 400) }
  }, 260)
})

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}
