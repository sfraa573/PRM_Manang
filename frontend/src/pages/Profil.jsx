import { Link } from 'react-router-dom'
import { ResourceNotice, SectionHeading } from '../components/PublicContent.jsx'
import { usePublicCollection } from '../hooks/usePublicData.js'
import { useDocumentMeta } from '../utils/seo.js'
import '../App.css'

export default function Profil() {
  const profileResource = usePublicCollection('profil')
  const profile = profileResource.items[0]
  useDocumentMeta(profile?.nama || 'Profil', profile?.tagline || 'Profil, sejarah, visi, dan misi PRM Manang.')

  return (
    <section className="profile-section section-space">
      <div className="page-width profile-layout">
        <div className="profile-intro">
          <SectionHeading
            eyebrow="Tentang kami"
            title={profile?.nama || 'PRM Manang'}
            description={profile?.tagline || 'Mengenal profil dan arah gerak organisasi.'}
          />
          <ResourceNotice resource={profileResource} />
          {profile && (
            <img
              className="profile-logo"
              src={profile.logo_url || '/logo-muhammadiyah.webp'}
              alt={`Logo ${profile.nama || 'PRM Manang'}`}
              loading="lazy"
            />
          )}
          <div className="profile-about">
            <h3>Tentang organisasi</h3>
            <p>{profile?.tentang || 'Informasi tentang organisasi belum tersedia.'}</p>
          </div>
          <div className="profile-history">
            <h3>Sejarah organisasi</h3>
            <p>{profile?.sejarah || 'Informasi sejarah belum tersedia.'}</p>
          </div>
        </div>
        <div className="profile-cards">
          <article className="info-card vision-card">
            <span className="card-kicker">01 / Arah gerak</span>
            <h3>Visi</h3>
            <p>{profile?.visi || 'Informasi visi belum tersedia.'}</p>
          </article>
          <article className="info-card mission-card">
            <span className="card-kicker">02 / Langkah nyata</span>
            <h3>Misi</h3>
            <p>{profile?.misi || 'Informasi misi belum tersedia.'}</p>
          </article>
          <article className="info-card purpose-card">
            <span className="card-kicker">03 / Identitas</span>
            <h3>{profile?.nama_singkat || profile?.nama || 'PRM Manang'}</h3>
            <p>{profile?.tagline || 'Pimpinan Ranting Muhammadiyah Manang.'}</p>
          </article>
          <article className="info-card profile-address-card">
            <span className="card-kicker">04 / Informasi organisasi</span>
            <h3>Alamat & informasi</h3>
            <p>{profile?.alamat || 'Informasi alamat belum tersedia.'}</p>
            <dl className="profile-details">
              {profile?.jenis && <div><dt>Jenis organisasi</dt><dd>{profile.jenis}</dd></div>}
              {profile?.organisasi_induk && <div><dt>Organisasi induk</dt><dd>{profile.organisasi_induk}</dd></div>}
              {profile?.email && <div><dt>Email</dt><dd>{profile.email}</dd></div>}
              {profile?.telepon && <div><dt>Telepon</dt><dd>{profile.telepon}</dd></div>}
              {profile?.jam_layanan && <div><dt>Jam layanan</dt><dd>{profile.jam_layanan}</dd></div>}
            </dl>
          </article>
        </div>
      </div>
      <div className="page-width profile-structure-link">
        <Link className="button button-outline" to="/struktur-organisasi">
          Lihat Struktur Organisasi <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}
