# AkunPro - Aplikasi Akuntansi Modern

Aplikasi akuntansi lengkap berbasis web dengan fitur import PDF, validasi akuntansi real-time, dan export laporan profesional.

## 🚀 Fitur Utama

### Dashboard
- Ringkasan keuangan dengan statistik real-time
- Grafik pendapatan vs beban
- Aksi cepat untuk membuat transaksi

### Transaksi
- **Invoice Penjualan**: CRUD lengkap dengan status (Draft/Posted)
- **Tagihan Pembelian (Bill)**: Manajemen tagihan supplier
- **Jurnal Umum**: Dengan validasi Debit = Kredit real-time
- Lampiran PDF untuk setiap transaksi
- Period lock (periode tertutup tidak dapat diedit)

### Import PDF
- **Lampiran Dokumen**: Upload PDF sebagai lampiran transaksi
  - Progress bar upload
  - Validasi ukuran dan format file
  - Preview dokumen
- **Ekstrak Data**: Wizard 4 langkah untuk import data dari PDF
  1. Upload PDF (invoice/nota/statement)
  2. Pilih halaman yang akan diproses
  3. Review & edit hasil ekstraksi dengan confidence indicator
  4. Konfirmasi dan simpan sebagai Draft

### Laporan
- **Neraca Saldo (Trial Balance)**: Dengan filter periode dan cabang
- **Neraca (Balance Sheet)**: Posisi keuangan per tanggal
- **Laba Rugi (Income Statement)**: Kinerja periode tertentu
- **Buku Besar (General Ledger)**: Rincian per akun
- Export ke **PDF** dan **Excel** untuk semua laporan

### Master Data
- **Daftar Akun (Chart of Accounts)**
- **Kontak (Pelanggan & Supplier)**

### Pengaturan
- **Perusahaan**: Profil, logo, preferensi
- **Periode Akuntansi**: Penutupan periode dengan locking

## 🎯 Requirement Checklist

### Hard Requirements ✅
- [x] Tidak ada layar kosong - semua halaman memiliki loading skeleton, empty state, error state + tombol retry
- [x] Semua tabel memiliki search, pagination, sorting, filter via drawer
- [x] Semua tombol/CTA functional dengan navigasi yang benar
- [x] Fitur "Coming Soon" dengan badge dan modal info
- [x] Semua flow utama memiliki end-state (sukses/gagal)

### Validasi Akuntansi ✅
- [x] Jurnal: real-time indicator Debit = Kredit
- [x] Status transaksi: Draft → Posted (Posted terkunci)
- [x] Period lock: tombol edit nonaktif + tooltip jika periode ditutup

### Export PDF Profesional ✅
- [x] Semua laporan memiliki Export PDF dan Export Excel
- [x] Template PDF dengan header logo, nama perusahaan, periode
- [x] Footer dengan nomor halaman dan timestamp

### Import PDF ✅
- [x] **Lampiran**: Upload → progress → preview → simpan
- [x] State lengkap: file besar, format tidak didukung, gagal upload, retry, sukses
- [x] **Ekstrak Data**: Wizard 4 langkah lengkap
- [x] Confidence indicator (Tinggi/Sedang/Rendah)
- [x] Highlight field "tidak yakin" untuk review manual
- [x] Fallback "Simpan sebagai lampiran saja" jika ekstrak gagal
- [x] Semua hasil import masuk sebagai Draft (bukan auto-posting)

### Definition of Done ✅
- [x] Semua menu sidebar membuka halaman yang benar
- [x] Semua CRUD utama: tambah, edit, detail, hapus (dengan confirm modal)
- [x] Semua form memiliki: helper text, required marker, error message, success toast
- [x] Semua transaksi memiliki status badges + locking rules
- [x] Semua laporan memiliki filter periode/cabang + export PDF/Excel
- [x] Tidak ada elemen "blank" atau "broken flow"
- [x] Import PDF memiliki full states

## 🛠 Tech Stack

- **React 18** + **TypeScript**
- **Vite** (Build tool)
- **Tailwind CSS** (Styling)
- **React Router** (Routing)
- **Recharts** (Charts)
- **Lucide React** (Icons)
- **date-fns** (Date formatting)

## 📦 Instalasi

```bash
cd akuntansi-app

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## 📂 Struktur Folder

```
src/
├── components/
│   ├── layout/          # Sidebar, Header, Layout
│   ├── ui/              # Modal, Table, States, Badge, Button
│   └── forms/           # Form components
├── context/
│   └── AppContext.tsx   # Global state management
├── data/
│   └── mockData.ts      # Mock data untuk prototype
├── pages/
│   ├── dashboard/       # Dashboard page
│   ├── transactions/    # Invoice, Bill, Journal
│   ├── pdf-import/      # PDF Attachment & Extract
│   ├── reports/         # Semua laporan
│   ├── master/          # Accounts, Contacts
│   └── settings/        # Company, Periods
├── types/
│   └── index.ts         # TypeScript type definitions
└── utils/
    ├── formatters.ts    # Currency, date formatting
    └── exportUtils.ts   # PDF & Excel export
```

## 🔐 Aturan Bisnis

### Status Transaksi
- **Draft**: Dapat diedit dan dihapus
- **Posted**: Terkunci, hanya bisa reversal/adjustment
- **Void**: Transaksi dibatalkan

### Periode Akuntansi
- Periode aktif: menerima transaksi baru
- Periode tertutup: semua transaksi terkunci
- Tidak dapat dibuka kembali setelah ditutup

### Validasi Jurnal
- Total Debit HARUS sama dengan Total Kredit
- Tidak dapat diposting jika tidak seimbang
- Minimal 2 baris jurnal

## 📱 Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Invoice dengan Lampiran
![Invoice](screenshots/invoice.png)

### Import PDF Ekstrak Data
![PDF Extract](screenshots/pdf-extract.png)

### Laporan dengan Export
![Reports](screenshots/reports.png)

## 📄 License

MIT License - Free for personal and commercial use.

---

Dibuat dengan ❤️ untuk bisnis Indonesia
