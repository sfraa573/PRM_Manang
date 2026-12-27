import { useState } from 'react'
import { createMessage } from '../api.js'
import { ResourceNotice, SectionHeading } from '../components/PublicContent.jsx'
import { usePublicCollection } from '../hooks/usePublicData.js'
import { useDocumentMeta } from '../utils/seo.js'
import '../App.css'

const contactFieldMap = {
  nama: 'nama_pengirim',
  nama_pengirim: 'nama_pengirim',
  email: 'email',
  telepon: 'telepon',
  subjek: 'subjek',
  isi: 'isi',
}

function getContactErrors(error) {
  const fieldErrors = {}
  const generalErrors = []
  const payload = error.payload

  if (error.status === 400 && payload && typeof payload === 'object' && !Array.isArray(payload)) {
    for (const [field, value] of Object.entries(payload)) {
      const message = (Array.isArray(value) ? value : [value]).map(String).join(' ')
      const formField = contactFieldMap[field]
      if (formField) {
        fieldErrors[formField] = message
      } else if (message) {
        generalErrors.push(message)
      }
    }

    if (Object.keys(fieldErrors).length > 0 && generalErrors.length === 0) {
      return { fieldErrors, error: '' }
    }
  }

  return {
    fieldErrors,
    error: generalErrors.join(' ') || error.message || 'Pesan belum dapat dikirim. Silakan coba kembali.',
  }
}

export default function Kontak() {
  const profileResource = usePublicCollection('profil')
  const linksResource = usePublicCollection('tautan')
  const profile = profileResource.items[0]
  const [contactState, setContactState] = useState({
    loading: false,
    error: '',
    fieldErrors: {},
    success: '',
  })
  useDocumentMeta('Kontak', 'Informasi kontak resmi dan formulir pesan PRM Manang.')

  async function handleContactSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const message = {
      nama_pengirim: formData.get('nama_pengirim'),
      email: formData.get('email'),
      telepon: formData.get('telepon'),
      subjek: formData.get('subjek'),
      isi: formData.get('isi'),
    }

    setContactState({ loading: true, error: '', fieldErrors: {}, success: '' })
    try {
      await createMessage(message)
      form.reset()
      setContactState({
        loading: false,
        error: '',
        fieldErrors: {},
        success: 'Pesan berhasil dikirim. Terima kasih telah menghubungi kami.',
      })
    } catch (error) {
      const contactErrors = getContactErrors(error)
      setContactState({
        loading: false,
        ...contactErrors,
        success: '',
      })
    }
  }

  return (
    <section className="contact-section section-space">
      <div className="page-width contact-layout">
        <div className="contact-copy">
          <SectionHeading
            eyebrow="Kami siap menyapa"
            title="Mari terhubung."
            description="Sampaikan pertanyaan atau pesan untuk PRM Manang."
          />
          <ResourceNotice resource={profileResource} />
          <div className="contact-details">
            <div><span>Alamat</span><p>{profile?.alamat || 'Belum ada informasi tersedia.'}</p></div>
            <div>
              <span>Telepon</span>
              {profile?.telepon ? <a href={`tel:${profile.telepon}`}>{profile.telepon}</a> : <p>Belum ada informasi tersedia.</p>}
            </div>
            <div>
              <span>Email</span>
              {profile?.email ? <a href={`mailto:${profile.email}`}>{profile.email}</a> : <p>Belum ada informasi tersedia.</p>}
            </div>
          </div>
          <div className="social-links">
            <span>Tautan terkait</span>
            <ResourceNotice resource={linksResource} />
            {!linksResource.loading && !linksResource.error && linksResource.items.length > 0 && (
              <div className="social-link-list">
                {linksResource.items.map((link) => (
                  <a key={link.id} href={link.url} target="_blank" rel="noreferrer">
                    {link.nama} <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <form className="contact-form" onSubmit={handleContactSubmit}>
          <div className="form-heading">
            <span className="eyebrow">Kirim pesan</span>
            <h3>Ada yang ingin ditanyakan?</h3>
          </div>
          <label>
            Nama
            <input
              name="nama_pengirim"
              type="text"
              autoComplete="name"
              required
              maxLength={150}
              aria-invalid={Boolean(contactState.fieldErrors.nama_pengirim)}
              aria-describedby={contactState.fieldErrors.nama_pengirim ? 'contact-error-nama' : undefined}
            />
            {contactState.fieldErrors.nama_pengirim && (
              <span className="field-error-message" id="contact-error-nama" role="alert">
                {contactState.fieldErrors.nama_pengirim}
              </span>
            )}
          </label>
          <div className="form-row">
            <label>
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                aria-invalid={Boolean(contactState.fieldErrors.email)}
                aria-describedby={contactState.fieldErrors.email ? 'contact-error-email' : undefined}
              />
              {contactState.fieldErrors.email && (
                <span className="field-error-message" id="contact-error-email" role="alert">
                  {contactState.fieldErrors.email}
                </span>
              )}
            </label>
            <label>
              Nomor telepon
              <input
                name="telepon"
                type="tel"
                autoComplete="tel"
                maxLength={30}
                aria-invalid={Boolean(contactState.fieldErrors.telepon)}
                aria-describedby={contactState.fieldErrors.telepon ? 'contact-error-telepon' : undefined}
              />
              {contactState.fieldErrors.telepon && (
                <span className="field-error-message" id="contact-error-telepon" role="alert">
                  {contactState.fieldErrors.telepon}
                </span>
              )}
            </label>
          </div>
          <label>
            Subjek
            <input
              name="subjek"
              type="text"
              required
              maxLength={200}
              aria-invalid={Boolean(contactState.fieldErrors.subjek)}
              aria-describedby={contactState.fieldErrors.subjek ? 'contact-error-subjek' : undefined}
            />
            {contactState.fieldErrors.subjek && (
              <span className="field-error-message" id="contact-error-subjek" role="alert">
                {contactState.fieldErrors.subjek}
              </span>
            )}
          </label>
          <label>
            Pesan
            <textarea
              name="isi"
              rows="4"
              required
              aria-invalid={Boolean(contactState.fieldErrors.isi)}
              aria-describedby={contactState.fieldErrors.isi ? 'contact-error-isi' : undefined}
            />
            {contactState.fieldErrors.isi && (
              <span className="field-error-message" id="contact-error-isi" role="alert">
                {contactState.fieldErrors.isi}
              </span>
            )}
          </label>
          {contactState.error && <p className="form-feedback form-error" role="alert">{contactState.error}</p>}
          {contactState.success && <p className="form-feedback form-success" role="status">{contactState.success}</p>}
          <button className="button button-green submit-button" type="submit" disabled={contactState.loading}>
            {contactState.loading ? 'Mengirim...' : 'Kirim pesan'}
            {!contactState.loading && <span aria-hidden="true">↗</span>}
          </button>
        </form>
      </div>
    </section>
  )
}
