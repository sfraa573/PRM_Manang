import { useEffect, useState } from 'react'
import ContentManager from './ContentManager.jsx'
import MessageInbox from './MessageInbox.jsx'
import { adminResources } from './resources.js'
import {
  getAdminSession,
  getDashboardSummary,
  logoutAdmin,
  redirectToAdminLogin,
} from '../services/adminApi.js'
import './admin.css'

const dashboardDate = new Date()

const dashboardMenu = [
  { key: 'dashboard', label: 'Dashboard', icon: '⌂' },
  ...adminResources.map((resource) => ({
    key: resource.key,
    label: resource.label,
    icon: {
      profil: '◉',
      pengurus: '♧',
      majelis: '♧',
      'program-layanan': '✳',
      berita: '▤',
      agenda: '▦',
      'tautan-terkait': '↗',
    }[resource.key],
  })),
  { key: 'pesan-masuk', label: 'Pesan Masuk', icon: '✉' },
]

function AdminSidebar({ active, open, onSelect, onLogout, username }) {
  return (
    <aside className={`admin-sidebar${open ? ' admin-sidebar-open' : ''}`}>
      <a className="admin-sidebar-brand" href="/kelola">
        <span className="admin-brand-mark">M</span>
        <span>
          <strong>PRM MANANG</strong>
          <small>Content management</small>
        </span>
      </a>

      <span className="sidebar-caption">WORKSPACE</span>
      <nav className="admin-side-nav" aria-label="Navigasi dashboard">
        {dashboardMenu.map((item) => (
          <button
            className={active === item.key ? 'sidebar-link sidebar-link-active' : 'sidebar-link'}
            key={item.key}
            type="button"
            onClick={() => onSelect(item.key)}
          >
            <span className="sidebar-icon" aria-hidden="true">{item.icon}</span>
            {item.label}
            {item.key === 'pesan-masuk' && <span className="sidebar-live-dot" />}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <span className="sidebar-user-avatar">{username?.charAt(0).toUpperCase() || 'A'}</span>
          <span>
            <strong>{username || 'Admin'}</strong>
            <small>Administrator</small>
          </span>
        </div>
        <a className="sidebar-public-link" href="/">↗ Lihat website publik</a>
        <button className="sidebar-logout" type="button" onClick={onLogout}>
          <span aria-hidden="true">↪</span> Keluar
        </button>
      </div>
    </aside>
  )
}

function formatActivityDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Waktu tidak tersedia'
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  }).format(date)
}

function DashboardOverview({ onNavigate }) {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getDashboardSummary()
      .then((data) => {
        if (active) setSummary(data)
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Ringkasan dashboard tidak dapat dimuat.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const counts = summary?.counts || {}
  const cards = [
    { key: 'berita', label: 'Berita', icon: '▤', color: 'stat-green' },
    { key: 'program', label: 'Program', icon: '✳', color: 'stat-yellow' },
    { key: 'agenda', label: 'Agenda', icon: '▦', color: 'stat-blue' },
    { key: 'pesan_masuk', label: 'Pesan Masuk', icon: '✉', color: 'stat-peach' },
  ]

  return (
    <div className="admin-overview">
      <div className="overview-welcome">
        <div>
          <span className="admin-eyebrow">Ringkasan pengelolaan</span>
          <h1>Selamat datang di dashboard.</h1>
          <p>Kelola informasi PRM Manang dari satu tempat.</p>
        </div>
        <span className="welcome-date">
          {new Intl.DateTimeFormat('id-ID', { dateStyle: 'full', timeZone: 'Asia/Jakarta' }).format(dashboardDate)}
        </span>
      </div>

      {error && <p className="admin-form-error" role="alert">{error}</p>}

      <div className="admin-stat-grid">
        {cards.map((card) => (
          <button
            className="admin-stat-card"
            key={card.key}
            type="button"
            onClick={() => onNavigate(card.key === 'pesan_masuk' ? 'pesan-masuk' : card.key === 'program' ? 'program-layanan' : card.key)}
          >
            <span className={`stat-icon ${card.color}`} aria-hidden="true">{card.icon}</span>
            <span className="stat-label">{card.label}</span>
            <strong>{loading ? '—' : counts[card.key] ?? 0}</strong>
            <small>Total konten</small>
          </button>
        ))}
      </div>

      <div className="dashboard-lower-grid">
        <section className="admin-overview-card activity-card">
          <div className="overview-card-heading">
            <div>
              <span className="admin-eyebrow">Aktivitas terbaru</span>
              <h2>Konten terkini</h2>
            </div>
          </div>
          {loading ? (
            <p className="admin-loading">Memuat aktivitas...</p>
          ) : summary?.recent_activity?.length ? (
            <div className="activity-list">
              {summary.recent_activity.map((activity, index) => (
                <div className="activity-row" key={`${activity.type}-${activity.title}-${index}`}>
                  <span className="activity-dot" aria-hidden="true" />
                  <span className="activity-copy">
                    <strong>{activity.title}</strong>
                    <small>{activity.type}</small>
                  </span>
                  <time>{formatActivityDate(activity.updated_at)}</time>
                </div>
              ))}
            </div>
          ) : (
            <p className="admin-empty-inline">Belum ada aktivitas konten.</p>
          )}
        </section>

        <section className="admin-overview-card quick-actions-card">
          <span className="admin-eyebrow">Akses cepat</span>
          <h2>Mulai mengelola</h2>
          <p>Pilih bagian yang ingin diperbarui pada website publik.</p>
          <div className="quick-action-list">
            <button type="button" onClick={() => onNavigate('berita')}>
              <span>＋</span> Tambah berita
            </button>
            <button type="button" onClick={() => onNavigate('program-layanan')}>
              <span>＋</span> Tambah program
            </button>
            <button type="button" onClick={() => onNavigate('agenda')}>
              <span>＋</span> Tambah agenda
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

export default function AdminDashboardPage() {
  const [session, setSession] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [sessionError, setSessionError] = useState('')
  const [activeSection, setActiveSection] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    let active = true
    getAdminSession()
      .then((result) => {
        if (!active) return
        if (!result.authenticated) {
          redirectToAdminLogin('Silakan masuk untuk mengelola konten PRM Manang.')
          return
        }
        setSession(result)
      })
      .catch((error) => {
        if (active) setSessionError(error.message || 'Sesi admin tidak dapat diperiksa.')
      })
      .finally(() => {
        if (active) setCheckingSession(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function handleLogout() {
    setLoggingOut(true)
    setLogoutError('')
    try {
      await logoutAdmin()
      window.location.assign('/masuk')
    } catch (error) {
      setLogoutError(error.message || 'Logout gagal. Silakan coba kembali.')
      setLoggingOut(false)
    }
  }

  function selectSection(section) {
    setActiveSection(section)
    setSidebarOpen(false)
  }

  if (checkingSession) {
    return <main className="admin-gate-screen">Memeriksa sesi admin...</main>
  }

  if (sessionError) {
    return (
      <main className="admin-gate-screen">
        <p className="admin-form-error" role="alert">{sessionError}</p>
        <a className="admin-primary-button" href="/masuk">Kembali ke login</a>
      </main>
    )
  }

  if (!session) return null

  const activeResource = adminResources.find((resource) => resource.key === activeSection)
  const activeMenu = dashboardMenu.find((item) => item.key === activeSection)

  return (
    <div className={`admin-shell${sidebarOpen ? ' admin-shell-sidebar-open' : ''}`}>
      <AdminSidebar
        active={activeSection}
        open={sidebarOpen}
        onSelect={selectSection}
        onLogout={handleLogout}
        username={session.username}
      />
      <div className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-menu-toggle"
            type="button"
            aria-label="Buka navigasi dashboard"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen((open) => !open)}
          >
            ☰
          </button>
          <div className="admin-breadcrumb">
            <span>PRM Manang</span><b>/</b><strong>{activeMenu?.label || 'Dashboard'}</strong>
          </div>
          <div className="admin-topbar-user">
            <span className="admin-status status-read">Admin</span>
            <span className="topbar-avatar">{session.username?.charAt(0).toUpperCase()}</span>
          </div>
        </header>

        {logoutError && <p className="admin-form-error logout-error" role="alert">{logoutError}</p>}
        {loggingOut && <p className="admin-logout-progress" role="status">Keluar dari dashboard...</p>}

        <main className="admin-page-content">
          {activeSection === 'dashboard' ? (
            <DashboardOverview onNavigate={selectSection} />
          ) : activeSection === 'pesan-masuk' ? (
            <MessageInbox />
          ) : activeResource ? (
            <ContentManager key={activeResource.key} resource={activeResource} />
          ) : null}
        </main>
      </div>
      {sidebarOpen && (
        <button
          className="admin-sidebar-backdrop"
          type="button"
          aria-label="Tutup navigasi"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}
