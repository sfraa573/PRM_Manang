import { Link, useParams } from 'react-router-dom'
import { formatDate } from '../utils/date.js'
import { usePublicItem } from '../hooks/usePublicData.js'
import { useDocumentMeta } from '../utils/seo.js'
import '../App.css'

export default function DetailAgenda() {
  const { id } = useParams()
  const { item, loading, error } = usePublicItem('agenda', id)
  useDocumentMeta(item?.nama || 'Agenda kegiatan', item?.deskripsi || 'Informasi agenda kegiatan PRM Manang.')

  return (
    <section className="agenda-section section-space">
      <div className="page-width">
        <Link className="text-link detail-back-link" to="/agenda">← Kembali ke agenda</Link>
        {loading && <p className="resource-notice" role="status">Memuat agenda...</p>}
        {error && <p className="resource-notice resource-error" role="alert">{error}</p>}
        {item && (
          <article className="agenda-detail-card">
            <span className="eyebrow">Agenda kegiatan</span>
            <h1>{item.nama}</h1>
            <dl className="agenda-detail-meta">
              <div><dt>Mulai</dt><dd>{formatDate(item.mulai_pada, { dateStyle: 'full', timeStyle: 'short' })}</dd></div>
              {item.selesai_pada && <div><dt>Selesai</dt><dd>{formatDate(item.selesai_pada, { dateStyle: 'full', timeStyle: 'short' })}</dd></div>}
              {item.lokasi && <div><dt>Lokasi</dt><dd>{item.lokasi}</dd></div>}
            </dl>
            <p className="detail-body">{item.deskripsi || 'Deskripsi kegiatan belum tersedia.'}</p>
            {item.pendaftaran_url && (
              <a className="button button-green" href={item.pendaftaran_url} target="_blank" rel="noreferrer">
                Informasi pendaftaran <span aria-hidden="true">↗</span>
              </a>
            )}
          </article>
        )}
      </div>
    </section>
  )
}
