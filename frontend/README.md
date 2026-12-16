# Frontend PRM Manang

Frontend publik dan dashboard admin menggunakan React, React Router, dan Vite.
Node.js dan npm harus tersedia.

## Menjalankan secara lokal

Jalankan backend terlebih dahulu mengikuti petunjuk di [README utama](../README.md).
Dari root repository, buka terminal kedua:

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Vite menampilkan website di `http://localhost:5173/` dan meneruskan request `/api/`
ke backend `http://127.0.0.1:8000`. Login dashboard ada di
`http://localhost:5173/admin/login/`; dashboard ada di
`http://localhost:5173/admin/`.

## Pemeriksaan

```powershell
npm.cmd run lint
npm.cmd run build
```

Informasi API, autentikasi, sumber data, dan atribusi aset ada di
[README utama](../README.md). Docker dan deployment tidak termasuk tahap ini.
