import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../components/AuthContext.jsx'
import PasswordInput from '../components/PasswordInput.jsx'
import Waves from '../components/Waves.jsx'
import { IconUser } from '../components/Icons.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ identifier: '', password: '', remember: false })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [info, setInfo] = useState('')

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
    setErrors((er) => ({ ...er, [key]: undefined, form: undefined }))
  }

  const validate = () => {
    const er = {}
    if (!form.identifier.trim()) er.identifier = 'Username atau email wajib diisi.'
    if (!form.password) er.password = 'Password wajib diisi.'
    return er
  }

  const submit = async (e) => {
    e.preventDefault()
    const er = validate()
    setErrors(er)
    if (Object.keys(er).length) return
    setLoading(true)
    try {
      await login(form)
      navigate('/', { replace: true })
    } catch (err) {
      setErrors({ [err.field || 'form']: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-split">
      <section className="auth-hero">
        <h1>
          Kelola Kegiatanmu
          <br />
          dengan Lebih Mudah!
        </h1>
        <p>Catat, atur, dan selesaikan kegiatanmu setiap hari dengan praktis.</p>
      </section>

      <section className="auth-side">
        <form className="card auth-card" onSubmit={submit} noValidate>
          <h2>Selamat Datang!</h2>
          <p className="muted tight">Silakan masuk untuk melanjutkan</p>

          {errors.form && <div className="alert">{errors.form}</div>}
          {info && <div className="alert info">{info}</div>}

          <div className="field">
            <label htmlFor="identifier">Username atau Email</label>
            <div className={`input-wrap${errors.identifier ? ' invalid' : ''}`}>
              <span className="input-icon">
                <IconUser />
              </span>
              <input
                id="identifier"
                type="text"
                value={form.identifier}
                onChange={set('identifier')}
                placeholder="Masukkan username atau email"
                autoComplete="username"
              />
            </div>
            {errors.identifier && <small className="error">{errors.identifier}</small>}
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <PasswordInput
              id="password"
              value={form.password}
              onChange={set('password')}
              placeholder="Masukkan password"
              invalid={!!errors.password}
              autoComplete="current-password"
            />
            {errors.password && <small className="error">{errors.password}</small>}
          </div>

          <div className="row-between">
            <label className="check">
              <input type="checkbox" checked={form.remember} onChange={set('remember')} />
              <span className="check-box" />
              <span>Ingat saya</span>
            </label>
            <button
              type="button"
              className="link-btn"
              onClick={() => setInfo('Fitur reset password belum tersedia pada versi mock ini.')}
            >
              Lupa password?
            </button>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Memproses...' : 'Masuk'}
          </button>

          <p className="auth-foot">
            Jika belum punya akun? <Link to="/register">Daftar di sini</Link>
          </p>
          <p className="demo-hint">Demo: budi@email.com / password123</p>
        </form>
        <Waves />
      </section>
    </div>
  )
}
