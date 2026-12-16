import { Link } from 'react-router-dom'
import { ResourceNotice, SectionHeading } from '../components/PublicContent.jsx'
import { formatDate } from '../utils/date.js'
import { usePublicCollection } from '../hooks/usePublicData.js'
import '../App.css'

export default function Agenda() {
  const agendaResource = usePublicCollection('agenda')

  return (
    <section className="agenda-section section-space">
      <div className="page-width">
        <SectionHeading
          eyebrow="Catat tanggalnya"
          title="Agenda kegiatan"
          description="Informasi kegiatan mendatang dan aktivitas PRM Manang."
        />
        <ResourceNotice resource={agendaResource} emptyMessage="Belum ada agenda kegiatan yang dipublikasikan." />
        {!agendaResource.loading && !agendaResource.error && agendaResource.items.length > 0 && (
          <div className="agenda-list">
            {agendaResource.items.map((item) => (
              <Link className="agenda-card agenda-card-link" key={item.id} to={`/agenda/${item.id}`}>
                <div className="agenda-date">
                  <span>{formatDate(item.mulai_pada, { day: '2-digit' })}</span>
                  <small>{formatDate(item.mulai_pada, { month: 'short' })}</small>
                </div>
                <div className="agenda-copy">
                  <span className="agenda-time">
                    {formatDate(item.mulai_pada, { hour: '2-digit', minute: '2-digit' })}
                    {item.selesai_pada && <> — {formatDate(item.selesai_pada, { hour: '2-digit', minute: '2-digit' })}</>}
                  </span>
                  <h3>{item.nama}</h3>
                  <p>{item.deskripsi || 'Deskripsi kegiatan belum tersedia.'}</p>
                  {item.lokasi && <span className="agenda-location">⌖ {item.lokasi}</span>}
                </div>
                <span className="agenda-link" aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
