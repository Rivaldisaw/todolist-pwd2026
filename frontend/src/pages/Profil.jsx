import { useEffect, useState } from 'react'
import { useAuth } from '../components/AuthContext.jsx'
import PasswordInput from '../components/PasswordInput.jsx'
import Toast from '../components/Toast.jsx'
import { IconMail, IconUser } from '../components/Icons.jsx'
import * as api from '../lib/api.js'

const EMAIL_RE = /^\S+@\S+\.\S+$/

export default function Profil() {
  const { user, setUser } = useAuth()
  const [profile, setProfile] = useState({ name: '', username: '', email: '' })
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [pErr, setPErr] = useState({})
  const [wErr, setWErr] = useState({})
  const [savingP, setSavingP] = useState(false)
  const [savingW, setSavingW] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    api.getProfile().then((p) => setProfile({ name: p.name, username: p.username, email: p.email }))
  }, [])

  const setP = (key) => (e) => {
    setProfile((f) => ({ ...f, [key]: e.target.value }))
    setPErr((er) => ({ ...er, [key]: undefined }))
  }
  const setW = (key) => (e) => {
    setPw((f) => ({ ...f, [key]: e.target.value }))
    setWErr((er) => ({ ...er, [key]: undefined }))
  }

  const saveProfile = async (e) => {
    e.preventDefault()
    const er = {}
    if (!profile.name.trim()) er.name = 'Nama lengkap wajib diisi.'
    if (profile.username.trim().length < 3) er.username = 'Username minimal 3 karakter.'
    if (!EMAIL_RE.test(profile.email.trim())) er.email = 'Format email tidak valid.'
    setPErr(er)
    if (Object.keys(er).length) return
    setSavingP(true)
    try {
      const updated = await api.updateProfile(profile)
      setUser(updated)
      setToast({ message: 'Profil berhasil diperbarui.', type: 'success' })
    } catch (err) {
      setPErr({ [err.field || 'form']: err.message })
    } finally {
      setSavingP(false)
    }
  }

  const savePassword = async (e) => {
    e.preventDefault()
    const er = {}
    if (!pw.currentPassword) er.currentPassword = 'Password saat ini wajib diisi.'
    if (!pw.newPassword) er.newPassword = 'Password baru wajib diisi.'
    else if (pw.newPassword.length < 8) er.newPassword = 'Password baru minimal 8 karakter.'
    if (!pw.confirm) er.confirm = 'Konfirmasi password wajib diisi.'
    else if (pw.confirm !== pw.newPassword) er.confirm = 'Konfirmasi password tidak sesuai.'
    setWErr(er)
    if (Object.keys(er).length) return
    setSavingW(true)
    try {
      await api.changePassword(pw)
      setPw({ currentPassword: '', newPassword: '', confirm: '' })
      setToast({ message: 'Password berhasil diubah.', type: 'success' })
    } catch (err) {
      setWErr({ [err.field || 'form']: err.message })
    } finally {
      setSavingW(false)
    }
  }

  const initial = (user?.name || '?').trim().charAt(0).toUpperCase()

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="greet">Profil</h1>
          <p className="muted tight">Kelola informasi akun dan keamananmu</p>
        </div>
      </div>

      <div className="profile-grid">
        <section className="card profile-card">
          <div className="profile-top">
            <span className="avatar">{initial}</span>
            <div>
              <h3 className="activity-title">{user?.name}</h3>
              <p className="muted tight">{user?.email}</p>
            </div>
          </div>

          <form onSubmit={saveProfile} noValidate>
            <h2 className="section-title">Informasi Profil</h2>
            {pErr.form && <div className="alert">{pErr.form}</div>}

            <div className="field">
              <label htmlFor="p-name">Nama Lengkap</label>
              <div className={`input-wrap${pErr.name ? ' invalid' : ''}`}>
                <span className="input-icon">
                  <IconUser />
                </span>
                <input id="p-name" value={profile.name} onChange={setP('name')} />
              </div>
              {pErr.name && <small className="error">{pErr.name}</small>}
            </div>

            <div className="field">
              <label htmlFor="p-username">Username</label>
              <div className={`input-wrap${pErr.username ? ' invalid' : ''}`}>
                <span className="input-icon">
                  <IconUser />
                </span>
                <input id="p-username" value={profile.username} onChange={setP('username')} />
              </div>
              {pErr.username && <small className="error">{pErr.username}</small>}
            </div>

            <div className="field">
              <label htmlFor="p-email">Email</label>
              <div className={`input-wrap${pErr.email ? ' invalid' : ''}`}>
                <span className="input-icon">
                  <IconMail />
                </span>
                <input id="p-email" type="email" value={profile.email} onChange={setP('email')} />
              </div>
              {pErr.email && <small className="error">{pErr.email}</small>}
            </div>

            <button type="submit" className="btn btn-primary" disabled={savingP}>
              {savingP ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </form>
        </section>

        <section className="card profile-card">
          <form onSubmit={savePassword} noValidate>
            <h2 className="section-title">Ubah Password</h2>
            {wErr.form && <div className="alert">{wErr.form}</div>}

            <div className="field">
              <label htmlFor="w-current">Password Saat Ini</label>
              <PasswordInput id="w-current" value={pw.currentPassword} onChange={setW('currentPassword')} placeholder="Masukkan password saat ini" invalid={!!wErr.currentPassword} autoComplete="current-password" />
              {wErr.currentPassword && <small className="error">{wErr.currentPassword}</small>}
            </div>

            <div className="field">
              <label htmlFor="w-new">Password Baru</label>
              <PasswordInput id="w-new" value={pw.newPassword} onChange={setW('newPassword')} placeholder="Minimal 8 karakter" invalid={!!wErr.newPassword} autoComplete="new-password" />
              {wErr.newPassword && <small className="error">{wErr.newPassword}</small>}
            </div>

            <div className="field">
              <label htmlFor="w-confirm">Konfirmasi Password Baru</label>
              <PasswordInput id="w-confirm" value={pw.confirm} onChange={setW('confirm')} placeholder="Ulangi password baru" invalid={!!wErr.confirm} autoComplete="new-password" />
              {wErr.confirm && <small className="error">{wErr.confirm}</small>}
            </div>

            <button type="submit" className="btn btn-primary" disabled={savingW}>
              {savingW ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </form>
        </section>
      </div>

      <Toast toast={toast} onDone={() => setToast(null)} />
    </>
  )
}
