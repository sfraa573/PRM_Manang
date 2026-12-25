import { useEffect, useState } from 'react'
import { deleteAdminRecord, getAdminCollection, saveAdminRecord } from '../services/adminApi.js'

function formatMessageDate(value) {
  if (!value) return 'Waktu tidak tersedia'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Waktu tidak tersedia'
    : new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Jakarta',
      }).format(date)
}

export default function MessageInbox() {
  const [messages, setMessages] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let active = true
    getAdminCollection('pesan')
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error('Format data pesan tidak sesuai.')
        }
        if (active) {
          setMessages(data)
          setSelectedId(data[0]?.id ?? null)
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Pesan tidak dapat dimuat.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const selected = messages.find((message) => message.id === selectedId)

  async function toggleReadStatus() {
    if (!selected) return
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const updated = await saveAdminRecord('pesan', selected.id, {
        sudah_dibaca: !selected.sudah_dibaca,
      })
      setMessages((current) => current.map((message) => (
        message.id === updated.id ? updated : message
      )))
      setNotice(updated.sudah_dibaca ? 'Pesan ditandai sudah dibaca.' : 'Pesan ditandai belum dibaca.')
    } catch (updateError) {
      setError(updateError.message || 'Status pesan tidak dapat diperbarui.')
    } finally {
      setSaving(false)
    }
  }

  async function deleteSelectedMessage() {
    if (!selected || deleting) return
    const confirmed = window.confirm(`Hapus pesan dari ${selected.nama_pengirim}? Pesan yang dihapus tidak dapat dipulihkan.`)
    if (!confirmed) return

    setDeleting(true)
    setError('')
    setNotice('')
    try {
      await deleteAdminRecord('pesan', selected.id)
      const remaining = messages.filter((message) => message.id !== selected.id)
      setMessages(remaining)
      setSelectedId(remaining[0]?.id ?? null)
      setNotice('Pesan berhasil dihapus.')
    } catch (deleteError) {
      setError(deleteError.message || 'Pesan tidak dapat dihapus.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section className="admin-content-panel">
      <div className="admin-panel-heading">
        <div>
          <span className="admin-eyebrow">Kotak masuk</span>
          <h1>Pesan Masuk</h1>
          <p>Pesan yang dikirim melalui formulir kontak website publik.</p>
        </div>
        <span className="admin-count-pill">{messages.length} pesan</span>
      </div>

      {notice && <p className="admin-success-notice" role="status">{notice}</p>}
      {error && <p className="admin-form-error" role="alert">{error}</p>}
      {loading ? (
        <p className="admin-loading">Memuat pesan...</p>
      ) : messages.length === 0 ? (
        <div className="admin-empty-state">
          <span aria-hidden="true">✉</span>
          <h2>Belum ada pesan masuk</h2>
          <p>Pesan pengunjung akan muncul di sini.</p>
        </div>
      ) : (
        <div className="inbox-layout">
          <div className="inbox-list" aria-label="Daftar pesan">
            {messages.map((message) => (
              <button
                className={`inbox-item${selectedId === message.id ? ' inbox-item-selected' : ''}`}
                key={message.id}
                type="button"
                onClick={() => setSelectedId(message.id)}
              >
                <span className={`inbox-indicator${message.sudah_dibaca ? '' : ' inbox-unread'}`} />
                <span className="inbox-item-copy">
                  <strong>{message.nama_pengirim}</strong>
                  <span>{message.subjek}</span>
                  <small>{formatMessageDate(message.created_at)}</small>
                </span>
              </button>
            ))}
          </div>

          {selected && (
            <article className="inbox-detail">
              <div className="inbox-detail-heading">
                <div>
                  <span className="admin-eyebrow">{formatMessageDate(selected.created_at)}</span>
                  <h2>{selected.subjek}</h2>
                </div>
                <span className={`admin-status ${selected.sudah_dibaca ? 'status-read' : 'status-unread'}`}>
                  {selected.sudah_dibaca ? 'Dibaca' : 'Baru'}
                </span>
              </div>
              <div className="message-sender">
                <span className="message-avatar" aria-hidden="true">
                  {selected.nama_pengirim?.trim().charAt(0) || '?'}
                </span>
                <div>
                  <strong>{selected.nama_pengirim}</strong>
                  {selected.email && <a href={`mailto:${selected.email}`}>{selected.email}</a>}
                  {selected.telepon && <a href={`tel:${selected.telepon}`}>{selected.telepon}</a>}
                </div>
              </div>
              <p className="message-body">{selected.isi}</p>
              <div className="message-actions">
                <button
                  className="admin-secondary-button"
                  type="button"
                  disabled={saving || deleting}
                  onClick={toggleReadStatus}
                >
                  Tandai {selected.sudah_dibaca ? 'belum dibaca' : 'sudah dibaca'}
                </button>
                <button
                  className="admin-secondary-button admin-danger-button"
                  type="button"
                  disabled={saving || deleting}
                  onClick={deleteSelectedMessage}
                >
                  {deleting ? 'Menghapus...' : 'Hapus Pesan'}
                </button>
              </div>
            </article>
          )}
        </div>
      )}
    </section>
  )
}
