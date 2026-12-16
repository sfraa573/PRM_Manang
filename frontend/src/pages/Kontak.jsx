import { useState } from 'react'
import { createMessage } from '../api.js'
import { ResourceNotice, SectionHeading } from '../components/PublicContent.jsx'
import { usePublicCollection } from '../hooks/usePublicData.js'
import '../App.css'

export default function Kontak() {
  const profileResource = usePublicCollection('profil')
  const linksResource = usePublicCollection('tautan')
  const profile = profileResource.items[0]
  const [contactState, setContactState] = useState({ loading: false, error: '', success: '' })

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

    setContactState({ loading: true, error: '', success: '' })
    try {
      await createMessage(message)
      form.reset()
      setContactState({
        loading: false,
        error: '',
        success: 'Pesan berhasil dikirim. Terima kasih telah menghubungi kami.',
      })
    } catch (error) {
      setContactState({
        loading: false,
        error: error.message || 'Pesan belum dapat dikirim. Silakan coba kembali.',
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
          <label>Nama<input name="nama_pengirim" type="text" autoComplete="name" required maxLength={150} /></label>
          <div className="form-row">
            <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} /></label>
            <label>Nomor telepon<input name="telepon" type="tel" autoComplete="tel" maxLength={30} /></label>
          </div>
          <label>Subjek<input name="subjek" type="text" required maxLength={200} /></label>
          <label>Pesan<textarea name="isi" rows="4" required /></label>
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
