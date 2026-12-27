import { ResourceNotice, SectionHeading } from '../components/PublicContent.jsx'
import { useMajelis, usePublicCollection } from '../hooks/usePublicData.js'
import { useDocumentMeta } from '../utils/seo.js'
import '../App.css'

const leadershipRoles = ['Ketua', 'Wakil Ketua 1', 'Wakil Ketua 2', 'Sekretaris 1', 'Sekretaris 2', 'Bendahara 1', 'Bendahara 2']

function clean(value) {
  return value.toLocaleLowerCase('id').replace(/[^a-z0-9]+/g, ' ').trim()
}

function formatPeriod(value) {
  const period = value?.trim()
  if (!period) return ''

  if (/^periode\b/i.test(period) && /muktamar/i.test(period)) return period

  const number = period
    .replace(/^periode\s*/i, '')
    .replace(/^muktamar\s*/i, '')
    .replace(/^ke[-\s]*/i, '')
  if (/^\d+$/.test(number)) return `Periode Muktamar ke-${number}`

  return /^periode\b/i.test(period) ? period : `Periode ${period}`
}

function classifyPerson(person, majelisDefinitions = []) {
  const role = clean(person.jabatan || '')
  const majelis = majelisDefinitions.find((name) => role.includes(clean(name)))
  if (majelis) {
    const roleLabel = role.includes('sekretaris')
      ? 'Sekretaris'
      : role.includes('anggota')
        ? 'Anggota'
        : role.includes('ketua')
          ? 'Ketua'
          : person.jabatan.trim()
    return { type: 'majelis', group: majelis, roleLabel }
  }

  const leadership = leadershipRoles.find((label) => role === clean(label) || role.startsWith(`${clean(label)} `))
  if (leadership) return { type: 'leadership', roleLabel: person.jabatan.trim() }
  if (['wakil ketua', 'ketua', 'sekretaris', 'bendahara'].some((prefix) => role.startsWith(prefix))) {
    return { type: 'leadership', roleLabel: person.jabatan.trim() }
  }
  return { type: 'other', group: 'Pengurus lainnya', roleLabel: person.jabatan?.trim() || 'Pengurus' }
}

function LeaderRow({ label, people }) {
  if (people.length === 0) return null

  const singleColumn = people.length === 1

  return (
    <div
      className={`organization-leader-row${singleColumn ? ' organization-leader-row-single' : ''}`}
      role="group"
      aria-label={label}
    >
      {people.map(({ person, roleLabel }) => (
        <PersonCard key={person.id} person={person} roleLabel={roleLabel} />
      ))}
    </div>
  )
}

function PersonCard({ person, roleLabel, featured = false }) {
  return (
    <article className={`organization-person${featured ? ' organization-person-featured' : ''}`}>
      {person.foto || person.foto_url ? (
        <img className="organization-person-photo" src={person.foto || person.foto_url} alt={`Foto ${person.nama}`} loading="lazy" />
      ) : (
        <span className="organization-person-initial" aria-hidden="true">{person.nama?.trim().charAt(0) || '?'}</span>
      )}
      <div className="organization-person-copy">
        <span className="organization-person-role">{roleLabel}</span>
        <h3>{person.nama}</h3>
      </div>
    </article>
  )
}

function MajelisCard({ majelis, people, index }) {
  const members = [majelis.anggota_1, majelis.anggota_2, majelis.anggota_3]
    .map((name) => name?.trim())
    .filter(Boolean)
  const hasStructuredNames = Boolean(majelis.ketua?.trim() || majelis.sekretaris?.trim() || members.length)
  const roleGroups = new Map()
  for (const person of people) {
    const { roleLabel } = classifyPerson(person, [majelis.nama])
    if (!roleGroups.has(roleLabel)) roleGroups.set(roleLabel, [])
    roleGroups.get(roleLabel).push(person)
  }
  const orderedRoles = ['Ketua', 'Sekretaris', 'Anggota']
  const roles = [...roleGroups.entries()].sort(([a], [b]) => {
    const ai = orderedRoles.indexOf(a)
    const bi = orderedRoles.indexOf(b)
    return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi)
  })

  return (
    <section className="organization-majelis-card" aria-labelledby={`majelis-${index}`}>
      <header className="organization-majelis-heading">
        <span className="organization-majelis-index">Majelis {String(index + 1).padStart(2, '0')}</span>
        <h2 id={`majelis-${index}`}>{majelis.nama}</h2>
        {majelis.deskripsi && <p>{majelis.deskripsi}</p>}
      </header>
      <div className="organization-majelis-roles">
        {majelis.ketua?.trim() && (
          <p className="organization-majelis-person-line"><strong>Ketua:</strong> {majelis.ketua.trim()}</p>
        )}
        {majelis.sekretaris?.trim() && (
          <p className="organization-majelis-person-line"><strong>Sekretaris:</strong> {majelis.sekretaris.trim()}</p>
        )}
        {members.length > 0 && (
          <div className="organization-majelis-members">
            <h3 className="organization-role-label">Anggota</h3>
            <ol>
              {members.map((name, memberIndex) => <li key={`${memberIndex}-${name}`}>{name}</li>)}
            </ol>
          </div>
        )}
        {!hasStructuredNames && roles.map(([role, peopleInRole]) => (
          <div className="organization-role-group" key={role}>
            <h3 className="organization-role-label">{role}</h3>
            <div className="organization-role-people">
              {peopleInRole.map((person) => <PersonCard key={person.id} person={person} roleLabel={role} />)}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function StrukturOrganisasi() {
  const peopleResource = usePublicCollection('pengurus')
  const majelisResource = useMajelis()
  useDocumentMeta('Struktur Organisasi', 'Susunan pimpinan, pengurus, majelis, dan bidang PRM Manang.')
  const majelisDefinitions = majelisResource.items.map((majelis) => majelis.nama)
  const leaders = []
  const majelisPeople = new Map(majelisDefinitions.map((name) => [name, []]))

  for (const person of peopleResource.items) {
    const classified = classifyPerson(person, majelisDefinitions)
    if (classified.type === 'majelis' && majelisPeople.has(classified.group)) {
      majelisPeople.get(classified.group).push(person)
    } else {
      leaders.push({ person, roleLabel: classified.roleLabel })
    }
  }

  const leaderOrder = ['Ketua', 'Wakil Ketua 1', 'Wakil Ketua 2', 'Sekretaris 1', 'Sekretaris 2', 'Bendahara 1', 'Bendahara 2']
  leaders.sort((a, b) => {
    const indexOf = (label) => leaderOrder.findIndex((role) => clean(label) === clean(role) || clean(label).startsWith(`${clean(role)} `))
    const ai = indexOf(a.roleLabel)
    const bi = indexOf(b.roleLabel)
    return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi)
  })
  const chairIndex = leaders.findIndex(({ roleLabel }) => {
    const role = clean(roleLabel)
    return role.startsWith('ketua') && !role.startsWith('wakil ketua')
  })
  const [chair] = chairIndex >= 0 ? leaders.splice(chairIndex, 1) : []
  const viceLeaders = leaders.filter(({ roleLabel }) => clean(roleLabel).startsWith('wakil ketua'))
  const secretaries = leaders.filter(({ roleLabel }) => clean(roleLabel).startsWith('sekretaris'))
  const treasurers = leaders.filter(({ roleLabel }) => clean(roleLabel).startsWith('bendahara'))
  const otherLeaders = leaders.filter(({ roleLabel }) => {
    const role = clean(roleLabel)
    return !['wakil ketua', 'sekretaris', 'bendahara'].some((prefix) => role.startsWith(prefix))
  })
  const visibleCount = peopleResource.items.length
  const period = formatPeriod(peopleResource.items.find((person) => person.periode?.trim())?.periode)

  return (
    <section className="organization-section">
      <header className="organization-hero">
        <div className="organization-page-width organization-hero-content">
          <SectionHeading
            eyebrow="Penggerak organisasi"
            title="Struktur Organisasi PRM Manang"
            description="Susunan pimpinan dan majelis PRM Manang."
          />
        </div>
      </header>
      <div className="organization-page-width organization-content">
        <ResourceNotice resource={peopleResource} emptyMessage="Data pengurus belum tersedia." />
        <ResourceNotice resource={majelisResource} emptyMessage="Data majelis dan bidang belum tersedia." />
        {(peopleResource.items.length > 0 || majelisResource.items.length > 0) && (
          <div className="organization-chart" aria-label={`Struktur organisasi PRM Manang, ${visibleCount} pengurus`}>
            <section className="organization-leadership" aria-labelledby="organization-leadership-title">
              <header className="organization-chart-heading">
                <span className="organization-chart-eyebrow">Pimpinan utama</span>
                <h2 id="organization-leadership-title">Pimpinan Ranting</h2>
                {period && <span className="organization-period-badge">{period}</span>}
              </header>
              {chair && (
                <div className="organization-chair-wrap">
                  <PersonCard person={chair.person} roleLabel={chair.roleLabel} featured />
                </div>
              )}
              <div className="organization-leader-rows">
                <LeaderRow label="Wakil Ketua" people={viceLeaders} />
                <LeaderRow label="Sekretaris" people={secretaries} />
                <LeaderRow label="Bendahara" people={treasurers} />
                <LeaderRow label="Jabatan lainnya" people={otherLeaders} />
              </div>
            </section>
            <div className="organization-hierarchy-connector" aria-hidden="true"><span /></div>
            <section className="organization-majelis-section" aria-labelledby="organization-majelis-title">
              <header className="organization-majelis-section-heading">
                <span className="eyebrow">Bidang pengabdian</span>
                <h2 id="organization-majelis-title">Majelis dan Bidang</h2>
              </header>
              <div className="organization-majelis-grid">
                {majelisResource.items.map((majelis, index) => (
                  <MajelisCard key={majelis.id} majelis={majelis} people={majelisPeople.get(majelis.nama)} index={index} />
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </section>
  )
}
