import { Link } from 'react-router-dom'
import { useDocumentMeta } from '../utils/seo.js'
import '../App.css'

export default function NotFound() {
  useDocumentMeta('Halaman tidak ditemukan', 'Halaman yang dicari tidak tersedia di website PRM Manang.')

  return (
    <section className="not-found-section section-space">
      <div className="not-found-card">
        <span className="not-found-code" aria-hidden="true">404</span>
        <span className="eyebrow">Halaman tidak ditemukan</span>
        <h1>Halaman yang Anda cari tidak tersedia.</h1>
        <p>Periksa kembali alamat halaman atau kembali ke beranda PRM Manang.</p>
        <Link className="button button-green" to="/">Kembali ke beranda</Link>
      </div>
    </section>
  )
}
