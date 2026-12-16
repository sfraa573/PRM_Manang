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

export function PublicPageHeading({ eyebrow, title, description }) {
  return (
    <section className="page-width public-page-heading">
      <SectionHeading eyebrow={eyebrow} title={title} description={description} />
    </section>
  )
}
