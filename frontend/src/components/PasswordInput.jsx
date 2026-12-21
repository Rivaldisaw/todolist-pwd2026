import { useState } from 'react'
import { IconEye, IconEyeOff, IconLock } from './Icons.jsx'

// Input password dengan tombol tampilkan/sembunyikan.
export default function PasswordInput({ id, value, onChange, placeholder, invalid, autoComplete }) {
  const [show, setShow] = useState(false)
  return (
    <div className={`input-wrap${invalid ? ' invalid' : ''}`}>
      <span className="input-icon">
        <IconLock />
      </span>
      <input
        id={id}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
      />
      <button
        type="button"
        className="input-toggle"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}
      >
        {show ? <IconEyeOff /> : <IconEye />}
      </button>
    </div>
  )
}
