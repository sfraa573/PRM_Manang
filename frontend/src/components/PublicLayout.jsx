import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'

const navigation = [
  { label: 'Beranda', to: '/', end: true },
  { label: 'Profil', to: '/profil' },
  { label: 'Struktur', to: '/struktur-organisasi' },
  { label: 'Program', to: '/program' },
  { label: 'Berita', to: '/berita' },
  { label: 'Agenda', to: '/agenda' },
  { label: 'Kontak', to: '/kontak' },
]

const currentYear = new Date().getFullYear()

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="PRM Manang, ke beranda" onClick={closeMenu}>
        <img className="brand-mark" src="/logo-muhammadiyah.webp" alt="Logo Muhammadiyah" />
        <span className="brand-copy">
          <strong>PRM MANANG</strong>
          <small>Pimpinan Ranting Muhammadiyah</small>
        </span>
      </Link>

      <button
        className="menu-toggle"
        type="button"
        aria-label={menuOpen ? 'Tutup navigasi' : 'Buka navigasi'}
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
        <span />
      </button>

      <nav
        className={`primary-navigation${menuOpen ? ' navigation-open' : ''}`}
        id="primary-navigation"
        aria-label="Navigasi utama"
      >
        {navigation.map(({ label, to, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-link${isActive ? ' nav-link-active' : ''}`}
            onClick={closeMenu}
          >
            {label}
          </NavLink>
        ))}
        <Link className="mobile-contact-link" to="/kontak" onClick={closeMenu}>
          Hubungi Kami
        </Link>
      </nav>

      <Link className="button button-green header-contact" to="/kontak">
        Hubungi Kami <span aria-hidden="true">↗</span>
      </Link>
    </header>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-width footer-main">
        <section className="footer-identity" aria-label="Identitas PRM Manang">
          <Link className="brand footer-brand" to="/" aria-label="PRM Manang, ke beranda">
            <img className="brand-mark" src="/logo-muhammadiyah.webp" alt="Logo Muhammadiyah" />
            <span className="brand-copy">
              <strong>PRM MANANG</strong>
              <small>Pimpinan Ranting Muhammadiyah</small>
            </span>
          </Link>
          <p>Informasi resmi dan kegiatan PRM Manang.</p>
        </section>

        <nav className="footer-navigation" aria-label="Navigasi footer">
          <h2>Jelajahi</h2>
          <div className="footer-navigation-links">
            {navigation.map(({ label, to, end }) => (
              <NavLink key={to} to={to} end={end}>{label === 'Struktur' ? 'Struktur Organisasi' : label}</NavLink>
            ))}
          </div>
        </nav>

      </div>
      <div className="page-width footer-bottom">
        <span>© {currentYear} PRM Manang</span>
        <span>Dibangun untuk melayani dan menghubungkan.</span>
      </div>
    </footer>
  )
}

export default function PublicLayout() {
  return (
    <div className="website">
      <Navbar />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
