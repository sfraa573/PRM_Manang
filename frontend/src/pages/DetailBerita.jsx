import { Link, useParams } from 'react-router-dom'
import { NewsCard, NewsImage, ResourceNotice, SectionHeading } from '../components/PublicContent.jsx'
import { formatDate } from '../utils/date.js'
import { usePublicCollection, usePublicItem } from '../hooks/usePublicData.js'
import { useDocumentMeta } from '../utils/seo.js'
import NotFound from './NotFound.jsx'
import '../App.css'

export default function DetailBerita() {
  const { slug } = useParams()
  const { item, loading, error, status } = usePublicItem('berita', slug)
  const newsResource = usePublicCollection('berita')
  const otherNews = newsResource.items
    .filter((news) => news.slug !== slug && news.id !== item?.id)
    .slice(0, 3)
  useDocumentMeta(item?.judul || 'Berita', item?.ringkasan || item?.judul || 'Berita terbaru dari PRM Manang.')

  if (status === 404) return <NotFound />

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
      {item && (
        <section className="related-news-section">
          <SectionHeading
            eyebrow="Kabar lainnya"
            title="Berita lainnya"
            description="Baca informasi terbaru lainnya dari PRM Manang."
          />
          <ResourceNotice
            resource={{ ...newsResource, items: otherNews }}
            emptyMessage="Belum ada berita lainnya."
          />
          {!newsResource.loading && !newsResource.error && otherNews.length > 0 && (
            <div className="news-page-grid">
              {otherNews.map((news) => <NewsCard item={news} key={news.id} />)}
            </div>
          )}
        </section>
      )}
    </section>
  )
}
