import { Link } from 'react-router-dom'
import { NewsImage, ResourceNotice, SectionHeading } from '../components/PublicContent.jsx'
import { formatDate } from '../utils/date.js'
import { usePublicCollection } from '../hooks/usePublicData.js'
import '../App.css'

export default function Berita() {
  const newsResource = usePublicCollection('berita')

  return (
    <section className="news-section section-space">
      <div className="page-width">
        <SectionHeading
          eyebrow="Kabar terbaru"
          title="Berita & informasi"
          description="Kabar dan cerita kegiatan dari PRM Manang."
        />
        <ResourceNotice resource={newsResource} emptyMessage="Belum ada berita yang dipublikasikan." />
        {!newsResource.loading && !newsResource.error && newsResource.items.length > 0 && (
          <div className="news-list">
            {newsResource.items.map((item, index) => (
              <Link
                className={index === 0 ? 'featured-news featured-news-link' : 'news-card news-card-link'}
                key={item.id}
                to={`/berita/${item.slug}`}
              >
                <NewsImage item={item} featured={index === 0} />
                <div className={index === 0 ? 'featured-news-copy' : 'news-card-copy'}>
                  <span className="news-date">{formatDate(item.published_at || item.created_at)}</span>
                  <h3>{item.judul}</h3>
                  <p>{item.ringkasan || item.isi || 'Ringkasan berita belum tersedia.'}</p>
                  <span className="text-link">Baca selengkapnya <span aria-hidden="true">↗</span></span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
