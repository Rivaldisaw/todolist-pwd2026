import { useEffect } from 'react'
import { IconCheck, IconX } from './Icons.jsx'

// Notifikasi singkat; hilang otomatis setelah 2.6 detik.
export default function Toast({ toast, onDone }) {
  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(onDone, 2600)
    return () => clearTimeout(t)
  }, [toast, onDone])

  if (!toast) return null
  return (
    <div className={`toast ${toast.type || 'success'}`} role="status">
      {toast.type === 'error' ? <IconX size={16} /> : <IconCheck size={16} />}
      <span>{toast.message}</span>
    </div>
  )
}
