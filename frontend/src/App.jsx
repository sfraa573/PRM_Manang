import { lazy, Suspense, useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import PublicLayout from './components/PublicLayout.jsx'
import Agenda from './pages/Agenda.jsx'
import Berita from './pages/Berita.jsx'
import Contact from './pages/Kontak.jsx'
import DetailAgenda from './pages/DetailAgenda.jsx'
import DetailBerita from './pages/DetailBerita.jsx'
import Home from './pages/Home.jsx'
import Profil from './pages/Profil.jsx'
import Program from './pages/Program.jsx'
import StrukturOrganisasi from './pages/StrukturOrganisasi.jsx'

const AdminDashboardPage = lazy(() => import('./admin/AdminDashboardPage.jsx'))
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage.jsx'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

function NotFound() {
  return (
    <section className="page-width section-space">
      <div className="section-heading">
        <span className="eyebrow">Halaman tidak ditemukan</span>
        <h1>Halaman yang Anda cari tidak tersedia.</h1>
      </div>
      <Link className="button button-green" to="/">Kembali ke beranda</Link>
    </section>
  )
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<main className="admin-gate-screen">Memuat halaman...</main>}>
        <Routes>
          <Route path="/admin/login/*" element={<AdminLoginPage />} />
          <Route path="/admin/*" element={<AdminDashboardPage />} />
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="profil" element={<Profil />} />
            <Route path="struktur-organisasi" element={<StrukturOrganisasi />} />
            <Route path="program" element={<Program />} />
            <Route path="berita" element={<Berita />} />
            <Route path="berita/:slug" element={<DetailBerita />} />
            <Route path="agenda" element={<Agenda />} />
            <Route path="agenda/:id" element={<DetailAgenda />} />
            <Route path="kontak" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  )
}

export default App
