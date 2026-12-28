const publicationFields = {
  status: {
    name: 'status',
    label: 'Status publikasi',
    type: 'select',
    defaultValue: 'draft',
    options: [
      { value: 'draft', label: 'Draft' },
      { value: 'published', label: 'Published' },
    ],
  },
  is_dummy: {
    name: 'is_dummy',
    label: 'Data sementara',
    type: 'checkbox',
  },
}

export const adminResources = [
  {
    key: 'profil',
    label: 'Profil',
    singular: 'Profil',
    description: 'Informasi organisasi yang tampil pada website publik.',
    fields: [
      { name: 'nama', label: 'Nama organisasi', required: true },
      { name: 'nama_singkat', label: 'Nama singkat' },
      {
        name: 'jenis',
        label: 'Jenis organisasi',
        type: 'select',
        options: [
          { value: 'prm', label: 'PRM' },
          { value: 'aum', label: 'AUM' },
        ],
      },
      { name: 'organisasi_induk', label: 'Organisasi induk' },
      { name: 'tagline', label: 'Tagline' },
      { name: 'tentang', label: 'Tentang', type: 'textarea' },
      { name: 'sejarah', label: 'Sejarah', type: 'textarea' },
      { name: 'visi', label: 'Visi', type: 'textarea' },
      { name: 'misi', label: 'Misi', type: 'textarea' },
      { name: 'alamat', label: 'Alamat', type: 'textarea' },
      { name: 'email', label: 'Email', type: 'email' },
      { name: 'telepon', label: 'Telepon', type: 'tel' },
      { name: 'logo_url', label: 'URL logo', type: 'url' },
      { name: 'jam_layanan', label: 'Jam layanan' },
      { name: 'hero_image', label: 'Gambar Hero (Beranda)', type: 'file' },
      { name: 'statistik_1_label', label: 'Metrik 1 - label' },
      { name: 'statistik_1_nilai', label: 'Metrik 1 - nilai' },
      { name: 'statistik_2_label', label: 'Metrik 2 - label' },
      { name: 'statistik_2_nilai', label: 'Metrik 2 - nilai' },
      { name: 'statistik_3_label', label: 'Metrik 3 - label' },
      { name: 'statistik_3_nilai', label: 'Metrik 3 - nilai' },
      publicationFields.status,
      publicationFields.is_dummy,
    ],
  },
  {
    key: 'pengurus',
    label: 'Pengurus',
    singular: 'Pengurus',
    description: 'Kelola nama, jabatan, dan periode kepengurusan.',
    fields: [
      { name: 'nama', label: 'Nama', required: true },
      { name: 'jabatan', label: 'Jabatan', required: true },
      { name: 'periode', label: 'Periode', required: true },
      { name: 'biografi', label: 'Biografi', type: 'textarea' },
      { name: 'foto_url', label: 'URL foto', type: 'url' },
      { name: 'foto', label: 'Foto', type: 'file' },
      { name: 'urutan', label: 'Urutan tampilan', type: 'number', defaultValue: 0 },
      publicationFields.status,
      publicationFields.is_dummy,
    ],
  },
  {
    key: 'majelis',
    label: 'Majelis dan Bidang',
    singular: 'Majelis/Bidang',
    description: 'Kelola nama, deskripsi, dan susunan pengurus majelis atau bidang.',
    fields: [
      { name: 'nama', label: 'Nama', required: true },
      { name: 'deskripsi', label: 'Deskripsi', type: 'textarea' },
      { name: 'ketua', label: 'Ketua' },
      { name: 'sekretaris', label: 'Sekretaris' },
      { name: 'anggota_1', label: 'Anggota 1' },
      { name: 'anggota_2', label: 'Anggota 2' },
      { name: 'anggota_3', label: 'Anggota 3' },
      { name: 'urutan', label: 'Urutan tampilan', type: 'number', defaultValue: 0 },
      publicationFields.status,
      publicationFields.is_dummy,
    ],
  },
  {
    key: 'program-layanan',
    label: 'Program dan Layanan',
    singular: 'Program/Layanan',
    description: 'Atur program, sasaran, jadwal, dan penanggung jawab.',
    fields: [
      { name: 'nama', label: 'Nama program', required: true },
      { name: 'ringkasan', label: 'Ringkasan' },
      { name: 'deskripsi', label: 'Deskripsi', type: 'textarea', required: true },
      { name: 'sasaran', label: 'Sasaran' },
      { name: 'jadwal', label: 'Jadwal' },
      { name: 'gambar_url', label: 'URL gambar', type: 'url' },
      { name: 'gambar', label: 'Gambar', type: 'file' },
      {
        name: 'penanggung_jawab',
        label: 'Penanggung jawab',
        type: 'relation',
        resource: 'pengurus',
        labelField: 'nama',
      },
      { name: 'urutan', label: 'Urutan tampilan', type: 'number', defaultValue: 0 },
      publicationFields.status,
      publicationFields.is_dummy,
    ],
  },
  {
    key: 'berita',
    label: 'Berita',
    singular: 'Berita',
    description: 'Kelola artikel dan status publikasi berita.',
    fields: [
      { name: 'judul', label: 'Judul', required: true },
      { name: 'ringkasan', label: 'Ringkasan' },
      { name: 'isi', label: 'Isi berita', type: 'textarea', required: true },
      { name: 'gambar_url', label: 'URL gambar sampul', type: 'url' },
      { name: 'gambar', label: 'Gambar sampul', type: 'file' },
      {
        name: 'penulis',
        label: 'Penulis',
        type: 'relation',
        resource: 'pengurus',
        labelField: 'nama',
      },
      { name: 'published_at', label: 'Waktu publikasi', type: 'datetime-local' },
      publicationFields.status,
      publicationFields.is_dummy,
    ],
  },
  {
    key: 'agenda',
    label: 'Agenda',
    singular: 'Agenda',
    description: 'Atur waktu dan informasi kegiatan PRM Manang.',
    fields: [
      { name: 'nama', label: 'Nama kegiatan', required: true },
      { name: 'deskripsi', label: 'Deskripsi', type: 'textarea' },
      { name: 'mulai_pada', label: 'Waktu mulai', type: 'datetime-local', required: true },
      { name: 'selesai_pada', label: 'Waktu selesai', type: 'datetime-local' },
      { name: 'lokasi', label: 'Lokasi' },
      { name: 'pendaftaran_url', label: 'URL pendaftaran', type: 'url' },
      {
        name: 'program',
        label: 'Program terkait',
        type: 'relation',
        resource: 'program-layanan',
        labelField: 'nama',
      },
      publicationFields.status,
      publicationFields.is_dummy,
    ],
  },
  {
    key: 'tautan-terkait',
    label: 'Tautan Terkait',
    singular: 'Tautan',
    description: 'Kelola tautan informasi dan media sosial resmi.',
    fields: [
      { name: 'nama', label: 'Nama tautan', required: true },
      { name: 'url', label: 'URL', type: 'url', required: true },
      { name: 'deskripsi', label: 'Deskripsi' },
      { name: 'urutan', label: 'Urutan tampilan', type: 'number', defaultValue: 0 },
      publicationFields.status,
      publicationFields.is_dummy,
    ],
  },
]

export function formatAdminValue(value, field) {
  if (field.type === 'datetime-local' && value) {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return ''
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat('en', {
        timeZone: 'Asia/Jakarta',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      })
        .formatToParts(date)
        .map(({ type, value: part }) => [type, part]),
    )
    return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`
  }
  if (field.type === 'relation') return value ?? ''
  if (value === null || value === undefined) return field.defaultValue ?? ''
  return value
}

export function serializeForm(formData, fields) {
  return fields.reduce((values, field) => {
    if (field.type === 'checkbox') {
      values[field.name] = formData.has(field.name)
      return values
    }

    const value = formData.get(field.name)
    if (field.type === 'file') {
      if (value instanceof File && value.size > 0) values[field.name] = value
    } else if (field.type === 'number') {
      values[field.name] = value === '' ? field.defaultValue ?? null : Number(value)
    } else if (field.type === 'relation') {
      values[field.name] = value === '' ? null : Number(value)
    } else if (field.type === 'datetime-local') {
      values[field.name] = value === '' ? null : value
    } else {
      values[field.name] = value
    }
    return values
  }, {})
}
