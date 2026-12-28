import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import PublicLayout from './components/PublicLayout.jsx'
import Agenda from './pages/Agenda.jsx'
import Berita from './pages/Berita.jsx'
import Contact from './pages/Kontak.jsx'
import DetailAgenda from './pages/DetailAgenda.jsx'
import DetailBerita from './pages/DetailBerita.jsx'
import DetailProgram from './pages/DetailProgram.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'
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

function App() {
  const { pathname } = useLocation()

  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<main className="admin-gate-screen">Memuat halaman...</main>}>
        <div className="page-transition" key={pathname}>
          <Routes>
            <Route path="/masuk" element={<AdminLoginPage />} />
            <Route path="/kelola/*" element={<AdminDashboardPage />} />
            <Route path="/admin/login/*" element={<Navigate to="/masuk" replace />} />
            <Route path="/admin/*" element={<Navigate to="/kelola" replace />} />
            <Route element={<PublicLayout />}>
              <Route index element={<Home />} />
              <Route path="profil" element={<Profil />} />
              <Route path="struktur-organisasi" element={<StrukturOrganisasi />} />
              <Route path="program" element={<Program />} />
              <Route path="layanan" element={<Program />} />
              <Route path="program/:slug" element={<DetailProgram />} />
              <Route path="layanan/:slug" element={<DetailProgram />} />
              <Route path="berita" element={<Berita />} />
              <Route path="berita/:slug" element={<DetailBerita />} />
              <Route path="agenda" element={<Agenda />} />
              <Route path="agenda/:id" element={<DetailAgenda />} />
              <Route path="kontak" element={<Contact />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </div>
      </Suspense>
    </>
  )
}

export default App
