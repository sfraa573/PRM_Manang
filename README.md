# Website PRM Manang

Proyek coursework berupa website untuk Pimpinan Ranting Muhammadiyah Manang.
Website ini **bukan website resmi** PRM Manang dan tidak menyatakan afiliasi,
dukungan, atau otorisasi dari PRM Manang maupun Muhammadiyah. Status resmi hanya
dapat dicantumkan setelah ada persetujuan pihak terkait.

## Status pengerjaan

Project menyediakan backend Django REST Framework dan frontend React + Vite,
termasuk dashboard pengurus dengan autentikasi JWT dan pengelolaan melalui Django
Admin. Docker Compose tersedia untuk menjalankan frontend, API, dan PostgreSQL.

## Struktur repository

```text
backend/
  config/              Pengaturan dan URL Django
  content/             Model, API, admin, dan migrasi
  manage.py
  pyproject.toml       Metadata dan dependency Python
  uv.lock              Lock dependency backend
  .env.example         Template konfigurasi lokal
frontend/
  public/              Aset statis frontend
  src/                 Halaman publik, dashboard, dan client API
  package.json         Script dan dependency frontend
  package-lock.json    Lock dependency frontend
README.md              Panduan project
.gitignore             Aturan file lokal yang tidak masuk Git
```

Database SQLite lokal berada di `backend/db.sqlite3` dan diabaikan Git. File
unggahan lokal berada di `backend/media/` dan juga diabaikan.

## Sumber data dan atribusi

Repository ini belum mencatat sumber atau persetujuan resmi untuk informasi
organisasi. Nama dan identitas pengurus, alamat, kontak, sejarah, visi-misi,
program, berita, serta agenda harus dikonfirmasi oleh pihak PRM Manang sebelum
dipublikasikan sebagai informasi resmi. Informasi yang belum dikonfirmasi menunggu
konfirmasi pihak PRM Manang.

Atribusi dan izin penggunaan logo Muhammadiyah belum terdokumentasi dan menunggu
konfirmasi pihak PRM Manang serta pemegang hak terkait. Sumber, kredit, dan
lisensi/izin untuk gambar juga belum tercatat dan menunggu konfirmasi sumber atau
pemiliknya, termasuk untuk aset lokal `frontend/src/assets/hero.png`. Lengkapi kredit
berdasarkan sumber yang benar-benar digunakan; jangan menganggap aset bebas lisensi
tanpa bukti.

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

## Menyiapkan backend lokal (Windows PowerShell)

Diperlukan Python 3.12 atau lebih baru dan uv. Pasang uv jika belum tersedia:

```powershell
python -m pip install --user uv
python -m uv --version
```

Kemudian, dari root repository:

```powershell
cd backend
Copy-Item .env.example .env
notepad .env
python -m uv sync --locked
python -m uv run --locked python manage.py migrate
python -m uv run --locked python manage.py runserver
```

Ganti nilai contoh `DJANGO_SECRET_KEY` di `.env` dengan secret lokal. File `.env`
dibaca otomatis dan diabaikan Git; jangan commit file tersebut. `.env.example`
berisi seluruh variabel yang dibaca pengaturan backend. Database default tetap
menggunakan `backend/db.sqlite3`; jangan hapus atau ganti database ini. `DJANGO_DEBUG`
aktif secara default untuk pengembangan lokal. Atur host, origin CORS, trusted origin
CSRF, dan lokasi media melalui `.env` bila diperlukan.

Backend berjalan di `http://127.0.0.1:8000/`. Buat akun staf/admin dengan:

```powershell
python -m uv run --locked python manage.py createsuperuser
```

Django Admin bawaan tersedia di `http://127.0.0.1:8000/admin/`. Untuk konfigurasi
`DJANGO_DEBUG=False`, `DJANGO_SECRET_KEY` wajib ditetapkan.

## Data contoh

Dari direktori `backend`, jalankan:

```powershell
python -m uv run --locked python manage.py seed_data
```

Command ini membuat satu data draft berlabel `SIMULASI -` untuk Profil, Pengurus,
Program/Layanan, Berita, Agenda, dan Tautan Terkait. Semua data memiliki
`is_dummy=True`, tidak ditampilkan pada API publik, dan pemanggilan berulang tidak
menggandakan atau menimpa data yang sudah ada.

Untuk membersihkannya, buka masing-masing model di Django Admin, gunakan filter
`is_dummy=True`, lalu pilih hanya data dengan nama berawalan `SIMULASI -`. Hapus
Agenda, Berita, dan Program/Layanan sebelum Pengurus; data asli tidak perlu dihapus.
Jangan gunakan `flush` atau penghapusan tanpa filter `is_dummy` dan label simulasi.

## API

API menggunakan prefiks `/api/`. Endpoint konten publik dapat diakses tanpa login.
Konten harus berstatus `published` dan bukan dummy; berita hanya tampil setelah waktu
publikasinya tercapai. Dokumentasi tersedia di:

- OpenAPI schema: `http://127.0.0.1:8000/api/schema/`
- Swagger UI: `http://127.0.0.1:8000/api/docs/`

Dokumentasi mencakup endpoint publik, autentikasi JWT, operasi admin khusus staf,
parameter pencarian/filter, bentuk respons, serta error umum `400`, `401`, `403`,
`404`, dan `429`.

- `GET /api/profil/` mengembalikan satu objek Profil; jika belum tersedia, responsnya
  `404` dengan detail `Profil belum tersedia.`
- `GET /api/pengurus/` dan `GET /api/pengurus/<id>/`
- `GET /api/layanan/` dan `GET /api/layanan/<slug>/`
- `GET /api/berita/` dan `GET /api/berita/<slug>/`
- `GET /api/agenda/` dan `GET /api/agenda/<id>/`
- `GET /api/tautan/`

Daftar berita dipaginasi enam item per halaman dengan parameter `?page=1` dan
mendukung pencarian `?search=` pada judul serta isi. Respons daftar berita memiliki
format `count`, `next`, `previous`, dan `results`. Agenda dapat difilter dengan
`?waktu=akan-datang` atau `?waktu=selesai`; nilai `waktu` lain menghasilkan respons
HTTP 400. Kedua endpoint tetap hanya menampilkan data published non-dummy.

Pengunjung dapat mengirim pesan melalui `POST /api/pesan/`; endpoint tersebut tidak
menyediakan operasi membaca pesan. Pengelolaan pesan tersedia di
`GET /api/kelola/pesan/` dan `PATCH /api/kelola/pesan/<id>/` (hanya field
`sudah_dibaca`). Endpoint ini tidak mengizinkan pengubahan isi atau penghapusan pesan.
Berita admin mendukung CRUD serta upload sampul menggunakan
`multipart/form-data`. Field gambar API menggunakan URL absolut; field URL gambar lama
tetap dipertahankan.

Untuk kompatibilitas sementara, alias lama `/api/program-layanan/`,
`/api/tautan-terkait/`, `/api/pesan-masuk/`, dan `/api/admin/...` tetap tersedia.

Throttling DRF membatasi `POST /api/pesan/` hingga 5 permintaan per jam per IP
dan `POST /api/auth/token/` hingga 5 permintaan per menit per IP. Jika batas tercapai,
API mengembalikan HTTP 429 (`Too Many Requests`) dan informasi waktu tunggu pada
header `Retry-After`. Endpoint GET publik tidak dikenai batas ini.

### Dashboard dan pengelolaan admin

Frontend dijalankan pada `http://localhost:5173`. Login dashboard tersedia di
`http://localhost:5173/admin/login/` dan dashboard di `http://localhost:5173/admin/`.
Autentikasi menggunakan session Django dengan perlindungan CSRF. Django Admin bawaan
berada di backend pada `http://127.0.0.1:8000/admin/`. API juga menyediakan JWT;
token hanya dapat diperoleh akun `is_staff=True`, dan endpoint CRUD memeriksa izin
model Django (`view`, `add`, `change`, atau `delete`).

- `GET /api/auth/csrf/`, `POST /api/auth/login/`, `GET /api/auth/session/`,
  `POST /api/auth/logout/`
- `POST /api/auth/token/` dengan JSON `{"username":"...","password":"..."}` untuk
  memperoleh `access` dan `refresh`.
- Gunakan access token pada header `Authorization: Bearer <access>` untuk request
  admin. Kirim `{"refresh":"<refresh>"}` ke `POST /api/auth/token/refresh/` untuk
  memperoleh access token baru.
- `GET /api/kelola/dashboard/`
- CRUD `/api/kelola/profil/`, `/api/kelola/pengurus/`,
  `/api/kelola/program-layanan/`, `/api/kelola/berita/`, `/api/kelola/agenda/`,
  dan `/api/kelola/tautan-terkait/`

### Menjalankan frontend

Jalankan backend di terminal pertama seperti di atas. Dari terminal kedua:

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Frontend publik tersedia di `http://localhost:5173/`. Vite meneruskan permintaan
`/api/` ke `http://127.0.0.1:8000`. Login dashboard menggunakan akun staf yang dibuat
dengan `createsuperuser` atau akun Django lain yang memiliki permission model yang
diperlukan. Perintah pemeriksaan frontend:

```powershell
npm.cmd run lint
npm.cmd run build
```

### Menjalankan dengan Docker Compose

Perlu Docker Desktop (atau Docker Engine dengan Compose v2). Dari direktori root:

```powershell
docker compose up --build -d
docker compose ps
```

Frontend tersedia di `http://localhost:3000/`, API di `http://localhost:8000/`,
dan Django Admin di `http://localhost:8000/admin/`. Migrasi basis data dijalankan
otomatis saat container API mulai. Untuk membuat data contoh dan akun pengurus:

```powershell
docker compose exec api python manage.py seed_data
docker compose exec api python manage.py createsuperuser
```

Untuk menguji persistensi, buat setidaknya satu data dan unggah gambar terlebih
dahulu, lalu jalankan:

```powershell
docker compose down
docker compose up -d
docker compose exec api python manage.py shell -c "from content.models import Profil; print('Profil:', Profil.objects.count())"
docker compose exec api sh -c "find /app/media -type f -print"
```

`postgres_data` menyimpan basis data dan `media_data` menyimpan unggahan. Perintah
`docker compose down` tidak menghapus kedua volume tersebut; jangan gunakan
`docker compose down -v` jika ingin mempertahankan data. Nilai credential default
di Compose hanya untuk penggunaan lokal. Sebelum deployment publik, atur
`DJANGO_SECRET_KEY`, `POSTGRES_PASSWORD`, dan `MEDIA_URL` melalui environment;
aktifkan kembali `SESSION_COOKIE_SECURE` dan `CSRF_COOKIE_SECURE` saat situs
diakses melalui HTTPS.
