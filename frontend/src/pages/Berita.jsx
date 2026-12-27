import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { NewsCard, ResourceNotice, SectionHeading } from '../components/PublicContent.jsx'
import { usePublicCollectionPage } from '../hooks/usePublicData.js'
import { useDocumentMeta } from '../utils/seo.js'
import '../App.css'

function NewsSearchForm({ initialQuery, onSearch, onReset }) {
  const [query, setQuery] = useState(initialQuery)

  function handleSubmit(event) {
    event.preventDefault()
    onSearch(query.trim())
  }

  return (
    <form className="news-search-form" role="search" onSubmit={handleSubmit}>
      <label htmlFor="news-search">Cari berita</label>
      <div className="news-search-controls">
        <input
          id="news-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Masukkan kata kunci"
        />
        <button className="button button-green" type="submit">Cari</button>
        <button
          className="button button-outline"
          type="button"
          onClick={() => {
            setQuery('')
            onReset()
          }}
        >
          Reset
        </button>
      </div>
    </form>
  )
}

export default function Berita() {
  const [searchParams, setSearchParams] = useSearchParams()
  const rawPage = Number.parseInt(searchParams.get('page') || '1', 10)
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1
  const query = searchParams.get('q')?.trim() || ''
  const newsResource = usePublicCollectionPage('berita', page, query)
  useDocumentMeta('Berita & informasi', 'Berita dan informasi terbaru dari PRM Manang.')

  function updateSearch(nextQuery) {
    const params = new URLSearchParams()
    params.set('page', '1')
    if (nextQuery) params.set('q', nextQuery)
    setSearchParams(params)
  }

  function goToPage(nextPage) {
    const params = new URLSearchParams()
    params.set('page', String(nextPage))
    if (query) params.set('q', query)
    setSearchParams(params)
  }

  return (
    <section className="news-section section-space">
      <div className="page-width">
        <SectionHeading
          eyebrow="Kabar terbaru"
          title="Berita & informasi"
          description="Kabar dan cerita kegiatan dari PRM Manang."
        />
        <NewsSearchForm
          key={query}
          initialQuery={query}
          onSearch={updateSearch}
          onReset={() => setSearchParams({})}
        />
        <ResourceNotice
          resource={newsResource}
          emptyMessage={query ? 'Tidak ada berita yang cocok dengan pencarian.' : 'Belum ada berita yang dipublikasikan.'}
        />
        {!newsResource.loading && !newsResource.error && newsResource.items.length > 0 && (
          <div className="news-page-grid">
            {newsResource.items.map((item) => (
              <NewsCard item={item} key={item.id} />
            ))}
          </div>
        )}
        {!newsResource.loading && !newsResource.error && (newsResource.count > 6 || page > 1) && (
          <nav className="news-pagination" aria-label="Navigasi halaman berita">
            <button
              className="button button-outline"
              type="button"
              onClick={() => goToPage(page - 1)}
              disabled={!newsResource.hasPrevious}
            >
              Sebelumnya
            </button>
            <span>Halaman {page} dari {Math.max(1, Math.ceil(newsResource.count / 6))}</span>
            <button
              className="button button-outline"
              type="button"
              onClick={() => goToPage(page + 1)}
              disabled={!newsResource.hasNext}
            >
              Berikutnya
            </button>
          </nav>
        )}
      </div>
    </section>
  )
}
