import { useState } from 'react'
import { Link } from 'react-router-dom'
import { NewsCard, NewsImage, ResourceNotice, SectionHeading } from '../components/PublicContent.jsx'
import { compareAgendaStartTimes, formatDate, getJakartaDateKey } from '../utils/date.js'
import { usePublicCollection } from '../hooks/usePublicData.js'
import { useDocumentMeta } from '../utils/seo.js'
import { stripHtml } from '../utils/text.js'
import '../App.css'

export default function Home() {
  const profileResource = usePublicCollection('profil')
  const programsResource = usePublicCollection('layanan')
  const newsResource = usePublicCollection('berita')
  const agendaResource = usePublicCollection('agenda')
  const profile = profileResource.items[0]
  const statistics = [1, 2, 3]
    .map((index) => ({
      label: profile?.[`statistik_${index}_label`],
      value: profile?.[`statistik_${index}_nilai`],
    }))
    .filter(({ value }) => String(value ?? '').trim())
  useDocumentMeta('Beranda', profile?.tagline || 'Informasi profil, program, berita, dan agenda PRM Manang.')
  const [today] = useState(() => getJakartaDateKey(new Date()))
  const upcomingAgendas = agendaResource.items
    .filter((item) => getJakartaDateKey(item.mulai_pada) >= today)
    .sort(compareAgendaStartTimes)
  const showingAgendaHistory = upcomingAgendas.length === 0
  const homeAgendas = showingAgendaHistory
    ? agendaResource.items
      .filter((item) => getJakartaDateKey(item.mulai_pada) < today)
      .sort((first, second) => compareAgendaStartTimes(second, first))
    : upcomingAgendas

  return (
    <>
      <section className="hero-section page-width">
        <div className="hero-copy">
          <span className="eyebrow hero-eyebrow">Pimpinan Ranting Muhammadiyah</span>
          <h1>
            Selamat datang di
            <span>{profile?.nama || 'PRM Manang'}.</span>
          </h1>
          <p className="hero-description">
            {profile?.tagline || profile?.sejarah || 'Belum ada informasi profil tersedia.'}
          </p>
          <div className="hero-actions">
            <Link className="button button-green" to="/profil">
              Kenali PRM Manang <span aria-hidden="true">↗</span>
            </Link>
            <Link className="text-link" to="/program">
              Jelajahi program <span aria-hidden="true">→</span>
            </Link>
          </div>
          {statistics.length > 0 && (
            <div className="home-statistics" aria-label="Angka penting PRM Manang">
              {statistics.map(({ label, value }, index) => (
                <article className="home-stat-card" key={`stat-${index + 1}`}>
                  <strong>{value}</strong>
                  <span>{label || 'Angka penting'}</span>
                </article>
              ))}
            </div>
          )}
          {profileResource.loading && <p className="hero-loading" role="status">Memuat profil...</p>}
          {profileResource.error && <p className="hero-loading resource-error" role="alert">{profileResource.error}</p>}
        </div>

        <div
          className={`hero-visual${profile?.hero_image ? ' hero-visual-with-image' : ''}`}
          aria-hidden="true"
        >
          {profile?.hero_image ? (
            <>
              <img className="hero-image" src={profile.hero_image} alt="" />
              <span className="hero-image-badge">PRM Manang</span>
            </>
          ) : (
            <>
              <div className="visual-orbit orbit-one" />
              <div className="visual-orbit orbit-two" />
              <div className="visual-sun" />
              <div className="visual-arch">
                <div className="arch-inner">
                  <span className="arch-star">✳</span>
                  <span className="arch-word">MANANG</span>
                </div>
              </div>
              <div className="visual-leaf leaf-one" />
              <div className="visual-leaf leaf-two" />
              <span className="visual-caption">Bersama membangun umat</span>
            </>
          )}
        </div>
      </section>

      <section className="program-section home-program-section section-space">
        <div className="page-width">
          <div className="section-row">
            <SectionHeading
              eyebrow="Bergerak bersama"
              title="Program & layanan"
              description="Kegiatan dan layanan yang dikelola PRM Manang."
            />
            <Link className="text-link section-side-link" to="/program">Lihat semua <span aria-hidden="true">↗</span></Link>
          </div>
          <ResourceNotice resource={programsResource} />
          {!programsResource.loading && !programsResource.error && programsResource.items.length > 0 && (
            <div className="program-grid">
              {programsResource.items.slice(0, 3).map((program, index) => (
                <article className="program-card" key={program.id}>
                  <span className="program-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="program-icon" aria-hidden="true">{['✳', '◉', '⌂'][index % 3]}</span>
                  <h3>{program.nama}</h3>
                  <p>{program.ringkasan || program.deskripsi}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="news-section home-news-section section-space">
        <div className="page-width">
          <div className="section-row">
            <SectionHeading
              eyebrow="Kabar terbaru"
              title="Berita & informasi"
              description="Kabar dan cerita kegiatan dari PRM Manang."
            />
            <Link className="text-link section-side-link" to="/berita">Lihat semua <span aria-hidden="true">↗</span></Link>
          </div>
          <ResourceNotice resource={newsResource} />
          {!newsResource.loading && !newsResource.error && newsResource.items.length === 1 && (
            <Link
              className="featured-news featured-news-link home-featured-news"
              to={`/berita/${newsResource.items[0].slug}`}
            >
              <NewsImage item={newsResource.items[0]} featured />
              <div className="featured-news-copy">
                <span className="news-date">
                  {formatDate(newsResource.items[0].published_at || newsResource.items[0].created_at)}
                </span>
                <h3>{newsResource.items[0].judul}</h3>
                <p>
                  {stripHtml(newsResource.items[0].ringkasan || newsResource.items[0].isi || '')
                    || 'Ringkasan berita belum tersedia.'}
                </p>
                <span className="text-link">Baca berita <span aria-hidden="true">↗</span></span>
              </div>
            </Link>
          )}
          {!newsResource.loading && !newsResource.error && newsResource.items.length > 1 && (
            <div className={`home-news-grid${newsResource.items.length === 2 ? ' home-news-grid-two' : ''}`}>
              {newsResource.items.slice(0, 3).map((item) => <NewsCard item={item} key={item.id} />)}
            </div>
          )}
        </div>
      </section>

      <section className="agenda-section home-agenda-section section-space">
        <div className="page-width agenda-layout">
          <div className="agenda-intro">
            <SectionHeading
              eyebrow="Catat tanggalnya"
              title="Agenda kegiatan"
              description="Informasi kegiatan mendatang dan aktivitas PRM Manang."
            />
            <Link className="button button-outline" to="/agenda">Lihat agenda <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="agenda-list">
            <ResourceNotice resource={agendaResource} />
            {!agendaResource.loading && !agendaResource.error && homeAgendas.slice(0, 3).map((item) => (
              <Link className="agenda-card agenda-card-link" key={item.id} to={`/agenda/${item.id}`}>
                <div className="agenda-date">
                  <span>{formatDate(item.mulai_pada, { day: '2-digit' })}</span>
                  <small>{formatDate(item.mulai_pada, { month: 'short' })}</small>
                </div>
                <div className="agenda-copy">
                  {showingAgendaHistory && <span className="agenda-status-badge">Terlaksana</span>}
                  <span className="agenda-time">{formatDate(item.mulai_pada, { hour: '2-digit', minute: '2-digit' })}</span>
                  <h3>{item.nama}</h3>
                  <p>{item.deskripsi || 'Deskripsi kegiatan belum tersedia.'}</p>
                  {item.lokasi && <span className="agenda-location">⌖ {item.lokasi}</span>}
                </div>
                <span className="agenda-link" aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
