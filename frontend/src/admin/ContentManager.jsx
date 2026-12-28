import { useCallback, useEffect, useState } from 'react'
import {
  deleteAdminRecord,
  getAdminCollection,
  saveAdminRecord,
} from '../services/adminApi.js'
import { formatAdminValue, serializeForm } from './resources.js'

function getRecordTitle(record) {
  return record.nama || record.judul || record.subjek || `Data #${record.id}`
}

function AdminField({ field, value, relationOptions = [] }) {
  if (field.type === 'checkbox') {
    return (
      <label className="admin-checkbox-field">
        <input name={field.name} type="checkbox" defaultChecked={Boolean(value)} />
        <span>{field.label}</span>
      </label>
    )
  }

  const commonProps = {
    name: field.name,
    required: Boolean(field.required),
  }
  if (field.type !== 'file') commonProps.defaultValue = formatAdminValue(value, field)

  let control
  if (field.type === 'file') {
    control = <input {...commonProps} type="file" accept="image/*" />
  } else if (field.type === 'textarea') {
    control = <textarea {...commonProps} rows="4" />
  } else if (field.type === 'select' || field.type === 'relation') {
    const options = field.options || relationOptions.map((item) => ({
      value: item.id,
      label: item[field.labelField] || `#${item.id}`,
    }))
    control = (
      <select {...commonProps}>
        {!field.required && <option value="">— Tidak dipilih —</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    )
  } else {
    control = (
      <input
        {...commonProps}
        type={field.type || 'text'}
        min={field.type === 'number' ? '0' : undefined}
        step={field.type === 'number' ? '1' : undefined}
      />
    )
  }

  return (
    <label className={`admin-field${field.type === 'textarea' ? ' admin-field-wide' : ''}`}>
      {field.label}
      {control}
      {field.name === 'hero_image' && typeof value === 'string' && value && (
        <img className="admin-image-preview" src={value} alt={`Pratinjau ${field.label.toLowerCase()} saat ini`} />
      )}
    </label>
  )
}

function RecordForm({ resource, record, relationOptions, onClose, onSave }) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    const values = serializeForm(new FormData(event.currentTarget), resource.fields)
    const hasUpload = Object.values(values).some((value) => value instanceof File)
    const payload = hasUpload
      ? Object.entries(values).reduce((formData, [name, value]) => {
          formData.append(name, value === null ? '' : value)
          return formData
        }, new FormData())
      : values
    setSaving(true)
    setError('')

    try {
      await onSave(record?.id, payload)
      onClose()
    } catch (saveError) {
      setError(saveError.message || 'Data tidak dapat disimpan.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="admin-modal-backdrop">
      <section
        className="admin-record-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="record-form-title"
      >
        <div className="admin-modal-heading">
          <div>
            <span className="admin-eyebrow">{record ? 'Perbarui data' : 'Data baru'}</span>
            <h2 id="record-form-title">{record ? `Edit ${resource.singular}` : `Tambah ${resource.singular}`}</h2>
          </div>
          <button className="admin-icon-button" type="button" onClick={onClose} aria-label="Tutup form">
            ×
          </button>
        </div>

        <form className="admin-record-form" onSubmit={handleSubmit}>
          <div className="admin-form-grid">
            {resource.fields.map((field) => (
              <AdminField
                key={field.name}
                field={field}
                value={record?.[field.name]}
                relationOptions={relationOptions[field.resource] || []}
              />
            ))}
          </div>
          {error && <p className="admin-form-error" role="alert">{error}</p>}
          <div className="admin-form-actions">
            <button className="admin-secondary-button" type="button" onClick={onClose}>
              Batal
            </button>
            <button className="admin-primary-button" type="submit" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan ke database'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default function ContentManager({ resource }) {
  const [items, setItems] = useState([])
  const [relationOptions, setRelationOptions] = useState({})
  const [relationsLoading, setRelationsLoading] = useState(() => (
    resource.fields.some((field) => field.type === 'relation')
  ))
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [formRecord, setFormRecord] = useState(undefined)
  const [deletingId, setDeletingId] = useState(null)

  const loadItems = useCallback(async () => {
    const data = await getAdminCollection(resource.key)
    if (!Array.isArray(data)) {
      throw new Error('Format data dari server tidak sesuai.')
    }
    setItems(data)
  }, [resource.key])

  useEffect(() => {
    let active = true
    const relatedResources = [...new Set(
      resource.fields
        .filter((field) => field.type === 'relation')
        .map((field) => field.resource),
    )]

    if (relatedResources.length === 0) {
      return undefined
    }

    Promise.all(relatedResources.map(async (key) => [key, await getAdminCollection(key)]))
      .then((entries) => {
        if (active) setRelationOptions(Object.fromEntries(entries))
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Pilihan relasi tidak dapat dimuat.')
      })
      .finally(() => {
        if (active) setRelationsLoading(false)
      })

    return () => {
      active = false
    }
  }, [resource])

  useEffect(() => {
    let active = true
    getAdminCollection(resource.key)
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error('Format data dari server tidak sesuai.')
        }
        if (active) setItems(data)
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Data tidak dapat dimuat.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [resource.key])

  async function handleSave(id, values) {
    setError('')
    await saveAdminRecord(resource.key, id, values)
    await loadItems()
    setNotice(`${resource.singular} berhasil disimpan.`)
  }

  async function handleDelete(record) {
    if (!window.confirm(`Hapus "${getRecordTitle(record)}"? Tindakan ini tidak dapat dibatalkan.`)) {
      return
    }

    setDeletingId(record.id)
    setError('')
    setNotice('')
    try {
      await deleteAdminRecord(resource.key, record.id)
      setItems((current) => current.filter((item) => item.id !== record.id))
      setNotice(`${resource.singular} berhasil dihapus.`)
    } catch (deleteError) {
      setError(deleteError.message || 'Data tidak dapat dihapus.')
    } finally {
      setDeletingId(null)
    }
  }

  const columns = resource.fields
    .filter((field) => !['checkbox', 'textarea', 'relation', 'url', 'file'].includes(field.type))
    .slice(0, 4)

  return (
    <section className="admin-content-panel">
      <div className="admin-panel-heading">
        <div>
          <span className="admin-eyebrow">Kelola konten</span>
          <h1>{resource.label}</h1>
          <p>{resource.description}</p>
        </div>
        {!(resource.key === 'profil' && items.length > 0) && (
          <button
            className="admin-primary-button"
            type="button"
            onClick={() => {
              setNotice('')
              setFormRecord(null)
            }}
          >
            <span aria-hidden="true">＋</span> Tambah {resource.singular}
          </button>
        )}
      </div>

      {notice && <p className="admin-success-notice" role="status">{notice}</p>}
      {error && <p className="admin-form-error" role="alert">{error}</p>}
      {relationsLoading && <p className="admin-loading" role="status">Memuat pilihan relasi...</p>}
      {loading ? (
        <p className="admin-loading">Memuat data...</p>
      ) : items.length === 0 ? (
        <div className="admin-empty-state">
          <span aria-hidden="true">◌</span>
          <h2>Belum ada data</h2>
          <p>Tambahkan data pertama untuk mulai mengelola bagian ini.</p>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>{resource.singular}</th>
                {columns.map((field) => (
                  field.name !== 'nama' && field.name !== 'judul' && (
                    <th key={field.name}>{field.label}</th>
                  )
                ))}
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{getRecordTitle(item)}</strong>
                    <small>ID #{item.id}</small>
                  </td>
                  {columns.map((field) => (
                    field.name !== 'nama' && field.name !== 'judul' && (
                      <td key={field.name}>
                        {field.name === 'status' ? (
                          <span className={`admin-status status-${item.status}`}>{item.status}</span>
                        ) : field.type === 'datetime-local' ? (
                          item[field.name]
                            ? new Intl.DateTimeFormat('id-ID', {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                                timeZone: 'Asia/Jakarta',
                              }).format(new Date(item[field.name]))
                            : '—'
                        ) : (
                          item[field.name] ?? '—'
                        )}
                      </td>
                    )
                  ))}
                  <td>
                    <div className="admin-row-actions">
                      <button
                        className="admin-small-button"
                        type="button"
                        onClick={() => {
                          setNotice('')
                          setFormRecord(item)
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="admin-small-button admin-delete-button"
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => handleDelete(item)}
                      >
                        {deletingId === item.id ? '...' : 'Hapus'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formRecord !== undefined && (
        <RecordForm
          key={formRecord?.id || 'new'}
          resource={resource}
          record={formRecord}
          relationOptions={relationOptions}
          onClose={() => setFormRecord(undefined)}
          onSave={handleSave}
        />
      )}
    </section>
  )
}
