# Sidebar & Site Map (Figma Prototype)

Dokumen ini adalah **sumber rute** untuk memastikan: *semua menu sidebar membuka halaman yang benar* dan *tidak ada tombol dummy*.

## Aturan umum navigasi prototype

- **Semua item sidebar**: klik → masuk ke layar list/index terkait (bukan kosong).
- **Semua tombol/CTA**:
  - Jika fiturnya tersedia: klik → screen/flow yang tepat.
  - Jika belum tersedia: tampilkan badge **“Segera hadir”** + klik → **modal info** (dengan CTA “Mengerti”).
- **Setiap halaman wajib punya state**: Loading skeleton, Empty state, Error state + tombol **“Coba lagi”**.
- **Setiap tabel/listing wajib punya**:
  - Search (input)
  - Sorting (klik header kolom)
  - Pagination (page size + next/prev)
  - Filter via **Drawer** (bukan quick filter)

## Struktur menu (disarankan)

> Nama screen gunakan pola: `Modul / Nama Halaman - Varian` agar gampang linking di Figma.

### Dashboard
- **Dashboard / Ringkasan**
  - Kartu KPI + grafik ringkas
  - CTA cepat: “Buat Invoice”, “Buat Bill”, “Buat Jurnal”

### Penjualan
- **Invoice / Daftar**
  - CTA: “Tambah Invoice”
  - Aksi baris: Detail, Edit, Hapus (confirm modal), Export PDF/Excel
- **Invoice / Tambah**
- **Invoice / Detail**
  - Badge status: Draft / Posted / Void / Reversed
  - CTA: “Posting” (Draft saja), “Reversal” (Posted saja), “Export PDF/Excel”
- **Pelanggan / Daftar** *(opsional; jika belum ada: Segera hadir)*

### Pembelian
- **Bill / Daftar**
- **Bill / Tambah**
- **Bill / Detail**
- **Vendor / Daftar** *(opsional; jika belum ada: Segera hadir)*

### Akuntansi
- **Jurnal / Daftar**
- **Jurnal / Tambah**
- **Jurnal / Detail**
- **Buku Besar (GL) / Laporan**
- **Neraca Saldo / Laporan**
- **Laba Rugi / Laporan**
- **Neraca / Laporan**
- **Arus Kas / Laporan**

### Import
- **Import PDF (Ekstrak Data) / Wizard - Step 1 Upload**
- **Import PDF (Ekstrak Data) / Wizard - Step 2 Preview & Pilih Halaman**
- **Import PDF (Ekstrak Data) / Wizard - Step 3 Mapping Field**
- **Import PDF (Ekstrak Data) / Wizard - Step 4 Konfirmasi**
- **Import PDF (Ekstrak Data) / Sukses** (hasil jadi Draft)
- **Import PDF (Ekstrak Data) / Gagal** (fallback simpan lampiran)

### Master Data
- **Akun (COA) / Daftar** *(minimal workable)*
- **Pajak / Daftar** *(jika belum ada: Segera hadir)*
- **Cabang / Daftar** *(jika multi-branch; kalau belum: Segera hadir)*

### Pengaturan
- **Periode & Lock / Pengaturan**
  - List periode + status lock
  - Aksi: Lock/Unlock (dengan confirm + alasan)
- **Perusahaan / Profil** *(opsional; jika belum: Segera hadir)*

## Rute aksi standar (untuk semua listing)

Setiap modul listing (Invoice/Bill/Jurnal/COA) minimal punya link berikut:

- **Tambah**: tombol utama → form create
- **Detail**: klik row atau tombol “Detail” → screen detail
- **Edit**: dari detail atau aksi row → form edit
- **Hapus**: aksi row → confirm modal → end-state sukses/gagal
- **Export PDF/Excel**: tombol di toolbar → modal opsi (periode/cabang jika relevan) → end-state “File siap diunduh”

