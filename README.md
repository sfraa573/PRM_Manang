# PRM Manang

Project website resmi Pimpinan Ranting Muhammadiyah Manang.

## Status pengerjaan

Backend Django menyediakan model konten dan Django Admin. Endpoint API, autentikasi
khusus aplikasi, frontend, Docker, dan deployment belum dibuat.

## Model database

Model berada di aplikasi `content` dan seluruhnya dapat dikelola melalui Django Admin:

- **Profil**: nama organisasi, tagline, sejarah, visi, misi, alamat, email, telepon,
  dan URL logo.
- **Pengurus**: nama, jabatan, periode, biografi, URL foto, dan urutan tampilan.
- **ProgramLayanan**: nama, ringkasan, deskripsi, sasaran, jadwal, URL gambar,
  penanggung jawab (opsional, relasi ke Pengurus), dan urutan tampilan.
- **Berita**: judul, ringkasan, isi, URL gambar sampul, penulis (opsional, relasi ke
  Pengurus), dan waktu publikasi.
- **Agenda**: nama kegiatan, deskripsi, waktu mulai/selesai, lokasi, URL pendaftaran,
  serta program terkait (opsional, relasi ke ProgramLayanan).
- **PesanMasuk**: nama pengirim, email, telepon, subjek, isi pesan, dan penanda sudah
  dibaca.
- **TautanTerkait**: nama, URL, deskripsi, dan urutan tampilan.

Semua model memiliki `is_dummy`, `created_at`, dan `updated_at`. Model Profil,
Pengurus, ProgramLayanan, Berita, Agenda, dan TautanTerkait juga memiliki `status`
publikasi (`draft` atau `published`); PesanMasuk tidak memiliki status publikasi
karena merupakan data privat.

## Persiapan backend lokal (Windows PowerShell)

Diperlukan Python 3.12 atau lebih baru.

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py runserver
```

Server berjalan di `http://127.0.0.1:8000/`. Django Admin tersedia di
`http://127.0.0.1:8000/admin/`; buat akun admin dengan
`.\.venv\Scripts\python.exe manage.py createsuperuser`.

Database pengembangan menggunakan SQLite bawaan Django. Jangan menyimpan kata sandi
atau konfigurasi rahasia di repository. Untuk lingkungan selain pengembangan lokal,
atur `DJANGO_SECRET_KEY` melalui environment variable.
