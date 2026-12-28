import { Link } from 'react-router-dom'
import { ResourceNotice, SectionHeading } from '../components/PublicContent.jsx'
import { usePublicCollection } from '../hooks/usePublicData.js'
import { useDocumentMeta } from '../utils/seo.js'
import '../App.css'

export default function Program() {
  const programsResource = usePublicCollection('layanan')
  const peopleResource = usePublicCollection('pengurus')
  const peopleById = new Map(peopleResource.items.map((person) => [String(person.id), person]))
  useDocumentMeta('Program & layanan', 'Program dan layanan yang dikelola PRM Manang.')

  return (
    <section className="program-section section-space">
      <div className="page-width">
        <SectionHeading
          eyebrow="Bergerak bersama"
          title="Program & layanan"
          description="Kegiatan dan layanan yang dikelola PRM Manang."
        />
        <ResourceNotice resource={programsResource} emptyMessage="Belum ada program atau layanan yang dipublikasikan." />
        {peopleResource.loading && <p className="resource-notice" role="status">Memuat data pengurus...</p>}
        {peopleResource.error && <p className="resource-notice resource-error" role="alert">{peopleResource.error}</p>}
        {!programsResource.loading && !programsResource.error && programsResource.items.length > 0 && (
          <div className="program-grid">
            {programsResource.items.map((program, index) => {
              const responsible = peopleById.get(String(program.penanggung_jawab))

              return (
                <Link className="program-card program-card-link" key={program.id} to={`/program/${program.slug}`}>
                  <span className="program-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="program-icon" aria-hidden="true">{['✳', '◉', '⌂'][index % 3]}</span>
                  <h3>{program.nama}</h3>
                  <p>{program.ringkasan || program.deskripsi}</p>
                  {(program.sasaran || program.jadwal) && (
                    <dl className="program-details">
                      {program.sasaran && <div><dt>Sasaran</dt><dd>{program.sasaran}</dd></div>}
                      {program.jadwal && <div><dt>Jadwal</dt><dd>{program.jadwal}</dd></div>}
                    </dl>
                  )}
                  {responsible && (
                    <span className="program-owner">
                      <strong>Penanggung jawab:</strong> {responsible.nama}
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
