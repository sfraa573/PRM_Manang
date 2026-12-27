import { NewsCard, ResourceNotice, SectionHeading } from '../components/PublicContent.jsx'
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
          <div className="news-page-grid">
            {newsResource.items.map((item) => (
              <NewsCard item={item} key={item.id} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
