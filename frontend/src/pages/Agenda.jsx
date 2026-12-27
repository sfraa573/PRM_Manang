import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ResourceNotice, SectionHeading } from '../components/PublicContent.jsx'
import { compareAgendaStartTimes, formatDate, getJakartaDateKey } from '../utils/date.js'
import { usePublicCollection } from '../hooks/usePublicData.js'
import { useDocumentMeta } from '../utils/seo.js'
import '../App.css'

function AgendaCards({ items, completed = false }) {
  return (
    <div className="agenda-list">
      {items.map((item) => (
        <Link className="agenda-card agenda-card-link" key={item.id} to={`/agenda/${item.id}`}>
          <div className="agenda-date">
            <span>{formatDate(item.mulai_pada, { day: '2-digit' })}</span>
            <small>{formatDate(item.mulai_pada, { month: 'short' })}</small>
          </div>
          <div className="agenda-copy">
            {completed && <span className="agenda-status-badge">Terlaksana</span>}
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
  )
}

function AgendaGroup({ title, items, emptyMessage, completed = false }) {
  return (
    <section className="agenda-group" aria-label={title}>
      <h2>{title}</h2>
      {items.length > 0
        ? <AgendaCards items={items} completed={completed} />
        : <p className="agenda-empty">{emptyMessage}</p>}
    </section>
  )
}

export default function Agenda() {
  const agendaResource = usePublicCollection('agenda')
  useDocumentMeta('Agenda kegiatan', 'Agenda mendatang dan riwayat kegiatan PRM Manang.')
  const [today] = useState(() => getJakartaDateKey(new Date()))
  const upcoming = agendaResource.items
    .filter((item) => getJakartaDateKey(item.mulai_pada) >= today)
    .sort(compareAgendaStartTimes)
  const history = agendaResource.items
    .filter((item) => getJakartaDateKey(item.mulai_pada) < today)
    .sort((first, second) => compareAgendaStartTimes(second, first))

  return (
    <section className="agenda-section section-space">
      <div className="page-width">
        <SectionHeading
          eyebrow="Catat tanggalnya"
          title="Agenda kegiatan"
          description="Informasi kegiatan mendatang dan aktivitas PRM Manang."
        />
        {(agendaResource.loading || agendaResource.error) ? (
          <ResourceNotice resource={agendaResource} />
        ) : (
          <div className="agenda-groups">
            <AgendaGroup
              title="Agenda Mendatang"
              items={upcoming}
              emptyMessage="Belum ada agenda mendatang saat ini."
            />
            <AgendaGroup
              title="Riwayat / Agenda Terlaksana"
              items={history}
              emptyMessage="Belum ada agenda terlaksana."
              completed
            />
          </div>
        )}
      </div>
    </section>
  )
}
