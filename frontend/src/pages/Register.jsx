import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../components/AuthContext.jsx'
import PasswordInput from '../components/PasswordInput.jsx'
import Waves from '../components/Waves.jsx'
import { IconMail, IconUser } from '../components/Icons.jsx'

const EMAIL_RE = /^\S+@\S+\.\S+$/

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    setErrors((er) => ({ ...er, [key]: undefined, form: undefined }))
  }

  const validate = () => {
    const er = {}
    if (!form.name.trim()) er.name = 'Nama lengkap wajib diisi.'
    else if (form.name.trim().length < 3) er.name = 'Nama minimal 3 karakter.'
    if (!form.email.trim()) er.email = 'Email wajib diisi.'
    else if (!EMAIL_RE.test(form.email.trim())) er.email = 'Format email tidak valid.'
    if (!form.password) er.password = 'Password wajib diisi.'
    else if (form.password.length < 8) er.password = 'Password minimal 8 karakter.'
    if (!form.confirm) er.confirm = 'Konfirmasi password wajib diisi.'
    else if (form.confirm !== form.password) er.confirm = 'Konfirmasi password tidak sesuai.'
    return er
  }

  const submit = async (e) => {
    e.preventDefault()
    const er = validate()
    setErrors(er)
    if (Object.keys(er).length) return
    setLoading(true)
    try {
      await register({ name: form.name, email: form.email, password: form.password })
      navigate('/login', { replace: true })
    } catch (err) {
      setErrors({ [err.field || 'form']: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-center">
      <form className="card auth-card" onSubmit={submit} noValidate>
        <h2 className="center">Daftar Akun</h2>
        <p className="muted tight center">Isi data di bawah ini untuk membuat akun</p>

        {errors.form && <div className="alert">{errors.form}</div>}

        <div className="field">
          <label htmlFor="name">Nama Lengkap</label>
          <div className={`input-wrap${errors.name ? ' invalid' : ''}`}>
            <span className="input-icon">
              <IconUser />
            </span>
            <input id="name" value={form.name} onChange={set('name')} placeholder="Masukkan nama lengkap" autoComplete="name" />
          </div>
          {errors.name && <small className="error">{errors.name}</small>}
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <div className={`input-wrap${errors.email ? ' invalid' : ''}`}>
            <span className="input-icon">
              <IconMail />
            </span>
            <input id="email" type="email" value={form.email} onChange={set('email')} placeholder="nama@email.com" autoComplete="email" />
          </div>
          {errors.email && <small className="error">{errors.email}</small>}
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <PasswordInput
            id="password"
            value={form.password}
            onChange={set('password')}
            placeholder="Minimal 8 karakter"
            invalid={!!errors.password}
            autoComplete="new-password"
          />
          {errors.password && <small className="error">{errors.password}</small>}
        </div>

        <div className="field">
          <label htmlFor="confirm">Konfirmasi Password</label>
          <PasswordInput
            id="confirm"
            value={form.confirm}
            onChange={set('confirm')}
            placeholder="Ulangi password"
            invalid={!!errors.confirm}
            autoComplete="new-password"
          />
          {errors.confirm && <small className="error">{errors.confirm}</small>}
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? 'Memproses...' : 'Daftar'}
        </button>

        <p className="auth-foot">
          Sudah punya akun? <Link to="/login">Masuk di sini</Link>
        </p>
      </form>
      <Waves />
    </div>
  )
}
