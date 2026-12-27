import { Link } from 'react-router-dom'
import { formatDate } from '../utils/date.js'
import { stripHtml } from '../utils/text.js'

export function SectionHeading({ eyebrow, title, description, centered = false }) {
  return (
    <div className={`section-heading${centered ? ' section-heading-centered' : ''}`}>
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  )
}

export function ResourceNotice({ resource, emptyMessage = 'Belum ada informasi tersedia.' }) {
  if (resource.loading) {
    return <p className="resource-notice" role="status">Memuat informasi...</p>
  }

  if (resource.error) {
    return <p className="resource-notice resource-error" role="alert">{resource.error}</p>
  }

  if (resource.items && resource.items.length === 0) {
    return <p className="resource-notice">{emptyMessage}</p>
  }

  return null
}

export function NewsImage({ item, featured = false }) {
  return (
    <div className={`news-image${featured ? ' news-image-featured' : ''}`}>
      {item.gambar || item.gambar_url ? (
        <img src={item.gambar || item.gambar_url} alt="" loading="lazy" />
      ) : (
        <div className="image-placeholder" aria-hidden="true">
          <span>PRM</span>
          <span>Manang</span>
        </div>
      )}
      <span className="image-category">Berita</span>
    </div>
  )
}

function newsSummary(item) {
  return stripHtml(item.ringkasan || item.isi || '') || 'Ringkasan berita belum tersedia.'
}

export function NewsCard({ item }) {
  const publishedAt = item.published_at || item.created_at

  return (
    <article className="news-grid-card">
      <NewsImage item={item} />
      <div className="news-grid-copy">
        <time className="news-date" dateTime={publishedAt}>
          <svg aria-hidden="true" viewBox="0 0 16 16" focusable="false">
            <rect x="2" y="3.5" width="12" height="10.5" rx="1.5" />
            <path d="M5 2v3M11 2v3M2 6.5h12" />
          </svg>
          {formatDate(publishedAt)}
        </time>
        <h3>{item.judul}</h3>
        <p>{newsSummary(item)}</p>
        <Link className="news-grid-more" to={`/berita/${item.slug}`}>
          Selengkapnya <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  )
}

export function PublicPageHeading({ eyebrow, title, description }) {
  return (
    <section className="page-width public-page-heading">
      <SectionHeading eyebrow={eyebrow} title={title} description={description} />
    </section>
  )
}
