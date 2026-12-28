import { useState } from 'react'
import { loginAdmin, takeAdminLoginNotice } from '../services/adminApi.js'
import '../admin/admin.css'

export default function AdminLoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(() => takeAdminLoginNotice())

  async function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    setSubmitting(true)
    setError('')

    try {
      await loginAdmin(
        String(formData.get('username')).trim(),
        String(formData.get('password')),
      )
      window.location.assign('/kelola')
    } catch (loginError) {
      setError(loginError.message || 'Login gagal. Periksa kembali kredensial Anda.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="admin-login-page">
      <a className="login-back-link" href="/">
        <span aria-hidden="true">←</span> Kembali ke website
      </a>
      <section className="login-card">
        <div className="login-brand">
          <span className="admin-brand-mark" aria-hidden="true">M</span>
          <span>
            <strong>PRM MANANG</strong>
            <small>Ruang pengelola</small>
          </span>
        </div>
        <span className="admin-eyebrow">Area terbatas</span>
        <h1>Selamat datang kembali.</h1>
        <p className="login-intro">
          Masuk menggunakan akun staf Django yang memiliki akses admin.
        </p>

        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            Username
            <input
              name="username"
              type="text"
              autoComplete="username"
              required
              autoFocus
            />
          </label>
          <label>
            Password
            <span className="password-field">
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
              />
              <button
                className="password-toggle"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                {showPassword ? 'Sembunyikan' : 'Tampilkan'}
              </button>
            </span>
          </label>
          {error && <p className="admin-form-error" role="alert">{error}</p>}
          <button className="admin-primary-button login-submit" type="submit" disabled={submitting}>
            {submitting ? 'Memeriksa akun...' : 'Masuk ke dashboard'}
            {!submitting && <span aria-hidden="true">↗</span>}
          </button>
        </form>

        <p className="login-security-note">
          Akses dilindungi autentikasi dan izin Django.
        </p>
      </section>
      <div className="login-decoration" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
    </main>
  )
}
