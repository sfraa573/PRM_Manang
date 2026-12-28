# Website PRM Manang

Website profil, informasi, layanan/program, berita, dan agenda untuk **Pimpinan Ranting Muhammadiyah (PRM) Manang**, dibangun dengan arsitektur terpisah (*decoupled full-stack*) menggunakan **Django REST Framework (DRF)** pada sisi backend dan **Vite + React** pada sisi frontend.

Proyek ini dikembangkan untuk memenuhi **Tugas 2 Mata Kuliah Pemrograman Web berbasis Framework (TIF1336)**, Program Studi Teknik Informatika, Universitas Muhammadiyah Surakarta (UMS).

> **Status Persetujuan Organisasi:** Pihak PRM Manang telah menyetujui penggunaan dan keberlanjutan website ini sebagai media informasi organisasi.

---

## 1. Anggota Kelompok & Pembagian Kontribusi

| Nama Lengkap | NIM | Username GitHub | Kontribusi Utama |
|---|---|---|---|
| **Sekar Khaltsum A.P.** | `L200240220` | `@xxzkar` | Perancangan arsitektur dan fondasi awal *full-stack* (setup backend Django, REST API, database, implementasi awal seluruh halaman frontend, serta fitur admin dasar). |
| **Safira Salsabilah Ramadani** | `L200240204` | `@sfraa573` | Pengembangan fitur lanjutan (Majelis & Bidang, autentikasi JWT, integrasi Supabase Storage, upload gambar hero), konfigurasi deployment (Docker, Nginx, Vercel), serta penyempurnaan UI/UX responsif & transisi halaman. |

---

## 2. Objek & Sumber Data

* **Objek:** Pimpinan Ranting Muhammadiyah (PRM) Manang
* **Jenis:** PRM (Pimpinan Ranting Muhammadiyah)
* **Pemberi Izin & Narasumber:** Bapak Dr. Edy Muslimin, S.Ag., M.S.I.

### Tabel Sumber Data

| Jenis Data | Sumber | Tanggal Diambil |
|---|---|---|
| Profil, Sejarah, Visi & Misi | Bapak Dr. Edy Muslimin, S.Ag., M.S.I. | 19 & 23 Desember 2026 |
| Susunan Pengurus & Majelis/Bidang | Bapak Dr. Edy Muslimin, S.Ag., M.S.I. | 19 & 23 Desember 2026 |
| Layanan / Program Kerja | Bapak Dr. Edy Muslimin, S.Ag., M.S.I. | 19 & 23 Desember 2026 |
| Berita, Agenda & Dokumentasi Foto | Bapak Dr. Edy Muslimin, S.Ag., M.S.I. | 19 & 23 Desember 2026 |
| Logo Muhammadiyah | K. H. Siradj Dahlan, vektor oleh Hibensis via Wikimedia Commons (lisensi CC BY-SA 4.0) | — |

---

## 3. Arsitektur & Platform Produksi

```text
Browser (Pengguna)
    │
    ▼
Frontend — Vite + React (Vercel)
[https://www.prmmanang.web.id](https://www.prmmanang.web.id)
    │  REST API (HTTPS / JSON)
    │  Auth: Authorization: Bearer <JWT>
    ▼
Backend — Django + DRF (Railway)
[https://api.prmmanang.web.id](https://api.prmmanang.web.id)
    ├──► Database: PostgreSQL (Cloud)
    └──► Media Storage: Supabase Storage (S3 via django-storages)
```

| Komponen | URL Produksi | Platform |
|---|---|---|
| **Frontend (Publik & Dashboard)** | `https://www.prmmanang.web.id` | Vercel |
| **Backend (REST API)** | `https://api.prmmanang.web.id` | Railway |
| **Dokumentasi API (Swagger UI)** | `https://api.prmmanang.web.id/api/docs/` | Railway (`drf-spectacular`) |
| **OpenAPI Schema** | `https://api.prmmanang.web.id/api/schema/` | Railway (`drf-spectacular`) |
| **Database** | Managed PostgreSQL | Cloud PostgreSQL |
| **Media / Object Storage** | S3-compatible Bucket | Supabase Storage |

### Domain & DNS

* **Domain Utama:** `prmmanang.web.id`
* **Subdomain Frontend:** `www.prmmanang.web.id` (CNAME → Vercel)
* **Subdomain Backend API:** `api.prmmanang.web.id` (CNAME → Railway)

---

## 4. Struktur Repository

```text
PRM_Manang/
├── backend/
│   ├── config/                         # Pengaturan utama, URL, WSGI, & ASGI Django
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── asgi.py
│   │   └── wsgi.py
│   ├── content/                        # Aplikasi utama (model, API, admin, test)
│   │   ├── management/commands/
│   │   │   └── seed_data.py            # Seeder data simulasi/awal
│   │   ├── migrations/                 # Riwayat migrasi database (0001–0007)
│   │   ├── admin.py                    # Konfigurasi panel Django Admin
│   │   ├── models.py                   # Model data (Profil, Pengurus, Berita, dll.)
│   │   ├── serializers.py              # Serializer & validasi DRF
│   │   ├── tests.py                    # Unit & API tests (APITestCase)
│   │   ├── urls.py                     # Routing endpoint /api/
│   │   └── views.py                    # ViewSet publik & kelola (JWT)
│   ├── .dockerignore
│   ├── .env.example                    # Template environment variable backend
│   ├── Dockerfile                      # Image produksi backend (Gunicorn + WhiteNoise)
│   ├── manage.py
│   ├── pyproject.toml                  # Metadata & dependensi Python (uv)
│   ├── requirements.txt
│   └── uv.lock                         # Lockfile dependensi backend
│
├── frontend/
│   ├── public/                         # Aset statis publik
│   │   ├── logo-muhammadiyah.webp
│   │   ├── pelantikan-prm.jpeg
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── src/
│   │   ├── admin/                      # Dashboard pengurus (/kelola)
│   │   │   ├── AdminDashboardPage.jsx
│   │   │   ├── ContentManager.jsx
│   │   │   ├── MessageInbox.jsx
│   │   │   ├── admin.css
│   │   │   └── resources.js
│   │   ├── components/                 # Layout & komponen bersama
│   │   │   ├── PublicContent.jsx
│   │   │   └── PublicLayout.jsx
│   │   ├── config/
│   │   │   └── api.js                  # Konfigurasi base URL API dari env
│   │   ├── hooks/
│   │   │   └── usePublicData.js        # Custom hook fetch data publik
│   │   ├── pages/                      # Halaman publik & login
│   │   │   ├── Home.jsx
│   │   │   ├── Profil.jsx
│   │   │   ├── StrukturOrganisasi.jsx
│   │   │   ├── Program.jsx
│   │   │   ├── DetailProgram.jsx
│   │   │   ├── Berita.jsx
│   │   │   ├── DetailBerita.jsx
│   │   │   ├── Agenda.jsx
│   │   │   ├── DetailAgenda.jsx
│   │   │   ├── Kontak.jsx
│   │   │   ├── AdminLoginPage.jsx
│   │   │   └── NotFound.jsx
│   │   ├── services/
│   │   │   └── adminApi.js             # Client API khusus dashboard pengurus
│   │   ├── utils/                      # Helper tanggal, SEO (<title>), & teks
│   │   │   ├── date.js
│   │   │   ├── seo.js
│   │   │   └── text.js
│   │   ├── api.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .dockerignore
│   ├── .env.example                    # Template environment variable frontend
│   ├── Dockerfile                      # Multi-stage build frontend (Vite + Nginx)
│   ├── index.html
│   ├── nginx.conf                      # Konfigurasi Nginx + fallback SPA
│   ├── package.json
│   ├── package-lock.json               # Lockfile dependensi frontend
│   ├── vercel.json                     # Konfigurasi rewrite SPA untuk Vercel
│   └── vite.config.js
│
├── .gitignore
├── compose.yaml                        # Orkestrasi Docker (db, api, web)
└── README.md                           # Dokumentasi utama proyek
```

---

## 5. Model Database

Semua model berada di aplikasi `content` dan dapat dikelola melalui Django Admin:
* **`Profil`**: nama organisasi, tagline, sejarah, visi, misi, alamat, email, telepon, dan gambar/hero.
* **`Pengurus`**: nama, jabatan, periode, biografi, foto, dan urutan tampil.
* **`MajelisBidang`**: data majelis dan bidang beserta daftar anggota.
* **`ProgramLayanan`**: nama, ringkasan, deskripsi, sasaran, jadwal, gambar, penanggung jawab (opsional), dan urutan tampil.
* **`Berita`**: judul, ringkasan, isi (*rich text*), gambar sampul, penulis (opsional), dan waktu publikasi.
* **`Agenda`**: nama kegiatan, deskripsi, waktu mulai/selesai, lokasi, URL pendaftaran, dan program terkait (opsional).
* **`PesanMasuk`**: nama pengirim, email, telepon, subjek, isi pesan, dan penanda `sudah_dibaca` (baca-saja di dashboard/admin).
* **`TautanTerkait`**: nama, URL, deskripsi, dan urutan tampil.

Seluruh model memiliki `is_dummy`, `created_at`, dan `updated_at`. Konten publik hanya menampilkan data dengan status `published` dan `is_dummy=False`.

---

## 6. Endpoint API & Autentikasi

Dokumentasi lengkap interaktif tersedia di `https://api.prmmanang.web.id/api/docs/`.

### Endpoint Publik (Tanpa Login)
* `GET /api/profil/` — Profil organisasi (1 objek)
* `GET /api/pengurus/` & `GET /api/pengurus/<id>/`
* `GET /api/layanan/` & `GET /api/layanan/<slug>/`
* `GET /api/berita/` & `GET /api/berita/<slug>/` (paginasi 6 item/halaman `?page=`, pencarian `?search=`)
* `GET /api/agenda/` & `GET /api/agenda/<id>/` (filter `?waktu=akan-datang` atau `?waktu=selesai`)
* `GET /api/tautan/`
* `POST /api/pesan/` — Kirim pesan kontak (*throttling:* maks. **5 permintaan/jam/IP**)

### Autentikasi & Kelola (Khusus Staf, `is_staff=True`)
* `POST /api/auth/token/` — Login & peroleh JWT `access` dan `refresh` (*throttling:* maks. **5 permintaan/menit/IP**)
* `POST /api/auth/token/refresh/` — Perbarui `access` token
* `GET /api/kelola/dashboard/`
* CRUD `/api/kelola/berita/` (mendukung upload gambar sampul `multipart/form-data`)
* `GET /api/kelola/pesan/` & `PATCH /api/kelola/pesan/<id>/` (tandai `sudah_dibaca`)
* CRUD `/api/kelola/profil/`, `/api/kelola/pengurus/`, `/api/kelola/program-layanan/`, `/api/kelola/agenda/`, dan `/api/kelola/tautan-terkait/`

### Penyimpanan & Keamanan Token JWT
* **Login Dashboard:** melalui `/masuk` (`POST /api/auth/token/`). Halaman `/kelola` dilindungi dan otomatis mengarahkan ke `/masuk` jika belum login.
* **Pengiriman Token:** `access` token dikirim pada header `Authorization: Bearer <access>` di setiap request ke endpoint `/api/kelola/`.
* **Risiko & Penanganan Kedaluwarsa:** Token yang disimpan di sisi klien memiliki risiko akses oleh skrip berbahaya (XSS), sehingga input/output harus tetap disanitasi. Ketika `access` token kedaluwarsa, aplikasi dapat meminta token baru menggunakan `refresh` token ke `POST /api/auth/token/refresh/`; jika `refresh` token ikut kedaluwarsa/tidak valid, pengguna akan otomatis dikeluarkan dan diarahkan kembali ke halaman `/masuk`.

---

## 7. Environment Variable

Salin file template `.env.example` di masing-masing folder (`backend/.env.example` dan `frontend/.env.example`) menjadi `.env`. Jangan pernah meng-commit file `.env` ke Git.

* **Backend (`backend/.env.example`):** `DJANGO_SECRET_KEY`, `DJANGO_DEBUG`, `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`, `CORS_ALLOWED_ORIGINS`, `DATABASE_URL`, dan kredensial object storage (Supabase S3).
* **Frontend (`frontend/.env.example`):** `VITE_API_URL` (URL base backend API).

---

## 8. Cara Menjalankan di Laptop (Lokal)

### Langkah Awal: Clone Repositori
```bash
git clone [https://github.com/sfraa573/PRM_Manang.git](https://github.com/sfraa573/PRM_Manang.git)
cd PRM_Manang
```

### Opsi A — Menggunakan Docker Compose (Direkomendasikan)
Pastikan Docker Desktop sudah berjalan, lalu dari root folder proyek:

```bash
docker compose up --build -d
docker compose ps
```

* **Frontend:** `http://localhost:3000`
* **Backend API:** `http://localhost:8000/api/`
* **Swagger UI:** `http://localhost:8000/api/docs/`
* **Django Admin:** `http://localhost:8000/admin/`

Membuat data contoh (`seed_data`) dan akun admin:
```bash
docker compose exec api python manage.py seed_data
docker compose exec api python manage.py createsuperuser
```

Menguji persistensi volume (`postgres_data` & `media_data`):
```bash
docker compose down
docker compose up -d
```
*(Jangan gunakan flag `-v` agar volume database dan media tetap tersimpan.)*

---

### Opsi B — Menjalankan Secara Manual (Windows PowerShell)

#### 1. Backend (Django + `uv`)
```powershell
cd backend
Copy-Item .env.example .env
python -m uv sync --locked
python -m uv run --locked python manage.py migrate
python -m uv run --locked python manage.py createsuperuser
python -m uv run --locked python manage.py runserver
```
Backend berjalan di `http://127.0.0.1:8000/`.

*(Opsional) Mengisi data contoh berlabel `SIMULASI -` (`is_dummy=True`):*
```powershell
python -m uv run --locked python manage.py seed_data
```

#### 2. Frontend (Vite + React)
Buka terminal kedua dari root folder proyek:
```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```
Frontend berjalan di `http://localhost:5173/`.

Perintah pengecekan kualitas & build frontend:
```powershell
npm.cmd run lint
npm.cmd run build
```

---

## 9. Akun Demo Staf

Akun demo staf (`is_staff=True`) untuk pengujian dashboard `/kelola` dikirimkan secara terpisah melalui Google Classroom demi keamanan (tidak dicantumkan di repositori).
