import { ResourceNotice, SectionHeading } from '../components/PublicContent.jsx'
import { usePublicCollection } from '../hooks/usePublicData.js'
import '../App.css'

export default function Profil() {
  const profileResource = usePublicCollection('profil')
  const peopleResource = usePublicCollection('pengurus')
  const profile = profileResource.items[0]

  return (
    <>
      <section className="profile-section section-space">
        <div className="page-width profile-layout">
          <div className="profile-intro">
            <SectionHeading
              eyebrow="Tentang kami"
              title={profile?.nama || 'PRM Manang'}
              description="Mengenal profil dan arah gerak organisasi."
            />
            <ResourceNotice resource={profileResource} />
            {profile && (
              <div className="profile-history">
                <h3>Sejarah organisasi</h3>
                <p>{profile.sejarah || 'Informasi sejarah belum tersedia.'}</p>
              </div>
            )}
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
              <h3>PRM Manang</h3>
              <p>{profile?.tagline || 'Informasi identitas belum tersedia.'}</p>
            </article>
          </div>
        </div>
      </section>
      <section className="people-strip" aria-label="Pengurus PRM Manang">
        <div className="page-width people-strip-inner">
          <div>
            <span className="eyebrow">Penggerak organisasi</span>
            <h2>Pengurus PRM Manang</h2>
          </div>
          <ResourceNotice resource={peopleResource} />
          {!peopleResource.loading && !peopleResource.error && peopleResource.items.length > 0 && (
            <div className="people-list">
              {peopleResource.items.map((person) => (
                <div className="person-chip" key={person.id}>
                  {person.foto || person.foto_url ? (
                    <img src={person.foto || person.foto_url} alt="" loading="lazy" />
                  ) : (
                    <span className="person-initial" aria-hidden="true">{person.nama?.trim().charAt(0) || '?'}</span>
                  )}
                  <span>
                    <strong>{person.nama}</strong>
                    <small>{person.jabatan}{person.periode ? ` · ${person.periode}` : ''}</small>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
