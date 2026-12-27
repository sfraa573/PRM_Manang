import { Link, useParams } from 'react-router-dom'
import { NewsImage } from '../components/PublicContent.jsx'
import { formatDate } from '../utils/date.js'
import { usePublicItem } from '../hooks/usePublicData.js'
import '../App.css'

export default function DetailBerita() {
  const { slug } = useParams()
  const { item, loading, error } = usePublicItem('berita', slug)

  return (
    <section className="page-width section-space">
      <Link className="text-link detail-back-link" to="/berita">← Kembali ke berita</Link>
      {loading && <p className="resource-notice" role="status">Memuat berita...</p>}
      {error && <p className="resource-notice resource-error" role="alert">{error}</p>}
      {item && (
        <article className="detail-article">
          <NewsImage item={item} featured />
          <div className="detail-copy">
            <span className="news-date">{formatDate(item.published_at || item.created_at)}</span>
            <h1>{item.judul}</h1>
            {item.ringkasan && <p className="detail-summary">{item.ringkasan}</p>}
            <div className="detail-body" dangerouslySetInnerHTML={{ __html: item.isi || '' }} />
            {item.penulis && <p className="detail-meta">Penulis: {item.penulis}</p>}
          </div>
        </article>
      )}
    </section>
  )
}
