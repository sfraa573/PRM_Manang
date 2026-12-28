import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { usePublicCollection } from '../hooks/usePublicData.js'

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

function BrandMark() {
  const [loaded, setLoaded] = useState(false)

  return (
    <span className={`brand-mark-frame${loaded ? ' brand-mark-loaded' : ''}`}>
      <span className="brand-mark-placeholder" aria-hidden="true" />
      <img
        className="brand-mark"
        src="/logo-muhammadiyah.webp"
        alt="Logo Muhammadiyah"
        onLoad={() => setLoaded(true)}
      />
    </span>
  )
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="PRM Manang, ke beranda" onClick={closeMenu}>
        <BrandMark />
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
      </nav>
    </header>
  )
}

function Footer() {
  const profileResource = usePublicCollection('profil')
  const linksResource = usePublicCollection('tautan')
  const profile = profileResource.items[0]
  const hasContactInfo = Boolean(profile?.alamat || profile?.telepon || profile?.email)

  return (
    <footer className="site-footer">
      <div className="page-width footer-main">
        <section className="footer-identity" aria-label="Identitas PRM Manang">
          <Link className="brand footer-brand" to="/" aria-label="PRM Manang, ke beranda">
            <BrandMark />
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
        <section className="footer-details" aria-label="Kontak resmi dan tautan terkait">
          <h2>Kontak resmi</h2>
          {profileResource.loading && <p className="footer-data-state" role="status">Memuat informasi kontak...</p>}
          {profileResource.error && <p className="footer-data-state footer-data-error" role="alert">{profileResource.error}</p>}
          {!profileResource.loading && !profileResource.error && (
            <address className="footer-contact-list">
              {profile?.alamat && <p>{profile.alamat}</p>}
              {profile?.telepon && <a href={`tel:${profile.telepon}`}>{profile.telepon}</a>}
              {profile?.email && <a href={`mailto:${profile.email}`}>{profile.email}</a>}
              {!hasContactInfo && <p>Informasi kontak belum tersedia.</p>}
            </address>
          )}
          <div className="footer-related-links">
            <h3>Tautan terkait</h3>
            {linksResource.loading && <p className="footer-data-state" role="status">Memuat tautan...</p>}
            {linksResource.error && <p className="footer-data-state footer-data-error" role="alert">{linksResource.error}</p>}
            {!linksResource.loading && !linksResource.error && (
              linksResource.items.length > 0 ? (
                <ul>
                  {linksResource.items.map((link) => (
                    <li key={link.id}>
                      <a href={link.url} target="_blank" rel="noreferrer">
                        {link.nama} <span aria-hidden="true">↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : <p className="footer-data-state">Belum ada tautan terkait.</p>
            )}
          </div>
        </section>
      </div>
      <div className="page-width footer-credits">
        <p>Dikembangkan oleh mahasiswa dalam tugas kuliah Pemrograman Web berbasis Framework.</p>
        <p>Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0.</p>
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
