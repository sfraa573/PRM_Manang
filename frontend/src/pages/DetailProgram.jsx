import { Link, useParams } from 'react-router-dom'
import { usePublicCollection, usePublicItem } from '../hooks/usePublicData.js'
import { useDocumentMeta } from '../utils/seo.js'
import NotFound from './NotFound.jsx'
import '../App.css'

export default function DetailProgram() {
  const { slug } = useParams()
  const { item, loading, error, status } = usePublicItem('layanan', slug)
  const peopleResource = usePublicCollection('pengurus')
  const responsible = item && peopleResource.items.find(
    (person) => String(person.id) === String(item.penanggung_jawab),
  )
  useDocumentMeta(item?.nama || 'Program & layanan', item?.ringkasan || item?.deskripsi || 'Informasi program dan layanan PRM Manang.')

  if (status === 404) return <NotFound />

  return (
    <section className="program-section section-space">
      <div className="page-width">
        <Link className="text-link detail-back-link" to="/program">← Kembali ke program</Link>
        {loading && <p className="resource-notice" role="status">Memuat program...</p>}
        {error && <p className="resource-notice resource-error" role="alert">{error}</p>}
        {peopleResource.loading && <p className="resource-notice" role="status">Memuat data pengurus...</p>}
        {peopleResource.error && <p className="resource-notice resource-error" role="alert">{peopleResource.error}</p>}
        {item && (
          <article className="program-detail-card">
            <span className="eyebrow">Program &amp; layanan</span>
            <h1>{item.nama}</h1>
            {item.ringkasan && <p className="detail-summary">{item.ringkasan}</p>}
            <p className="detail-body">{item.deskripsi || 'Deskripsi program belum tersedia.'}</p>
            {(item.sasaran || item.jadwal || responsible) && (
              <dl className="agenda-detail-meta">
                {item.sasaran && <div><dt>Sasaran</dt><dd>{item.sasaran}</dd></div>}
                {item.jadwal && <div><dt>Jadwal</dt><dd>{item.jadwal}</dd></div>}
                {responsible && <div><dt>Penanggung jawab</dt><dd>{responsible.nama}</dd></div>}
              </dl>
            )}
          </article>
        )}
      </div>
    </section>
  )
}
