# Frontend PRM Manang

Frontend publik dan dashboard admin menggunakan React, React Router, dan Vite.
Node.js dan npm harus tersedia.

## Menjalankan secara lokal

Jalankan backend terlebih dahulu mengikuti petunjuk di [README utama](../README.md).
Dari root repository, siapkan konfigurasi API lalu buka terminal kedua:

```powershell
cd frontend
Copy-Item .env.example .env
npm.cmd ci
npm.cmd run dev
```

Vite menampilkan website di `http://localhost:5173/` dan meneruskan request `/api/`
ke backend yang diatur melalui `VITE_API_URL`. Login dashboard ada di
`http://localhost:5173/admin/login/`; dashboard ada di
`http://localhost:5173/admin/`.

## Pemeriksaan

```powershell
npm.cmd run lint
npm.cmd run build
```

Informasi API, autentikasi, sumber data, dan atribusi aset ada di
[README utama](../README.md). Docker dan deployment tidak termasuk tahap ini.
