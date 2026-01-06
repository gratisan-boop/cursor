# Export PDF/Excel — Spesifikasi UI & Template PDF “Profesional” (Wajib)

## Cakupan (wajib ada tombol Export)

### Laporan
- Laba Rugi (P&L)
- Neraca
- Arus Kas
- Neraca Saldo
- Buku Besar (GL)

### Listing penting
- Invoice (Daftar & Detail)
- Bill (Daftar & Detail)
- Jurnal (Daftar & Detail)

Semua halaman di atas wajib memiliki tombol:
- **“Export PDF”**
- **“Export Excel”**

## UI tombol export (disarankan)

Di toolbar kanan atas:
- Tombol primary: “Export PDF”
- Tombol secondary: “Export Excel”

Interaksi prototype:
- Klik “Export …” → modal:
  - Judul: “Export {PDF/Excel}”
  - Opsi (sesuaikan halaman):
    - Periode (wajib untuk laporan)
    - Cabang (jika multi-branch)
    - Include detail (opsional; mis. GL detail)
  - Tombol: “Batal” dan “Export”
- End-state:
  - Sukses: “File siap diunduh.” + tombol “Unduh”
  - Gagal: “Gagal menyiapkan file.” + tombol “Coba lagi”

## Template PDF (wajib didesain di Figma)

> Buat 1 frame “PDF Template Base” + varian untuk Laporan & Listing.

### Spesifikasi layout (rekomendasi aman print)
- Ukuran kertas: A4 (portrait) untuk laporan standar
- Margin aman: 16–20 mm (semua sisi)
- Grid: 12 kolom (opsional) untuk alignment

### Header (wajib)
- Logo (kiri) + Nama Perusahaan
- Judul dokumen (mis. “Laba Rugi” / “Daftar Invoice”)
- Periode (mis. “Periode: 01 Jan 2026 – 31 Jan 2026”)
- Cabang (jika ada): “Cabang: …”

### Konten tabel (wajib rapi)
- Tabel dengan:
  - Header baris tebal + background light gray
  - Kolom angka align kanan
  - Pemisah ribuan konsisten
  - Subtotal/Total dengan styling berbeda (bold / separator)
- Jika multi-halaman:
  - Header tabel boleh “repeat” (di desain Figma: duplikasi header pada page berikutnya)

### Footer (wajib)
- Nomor halaman: “Halaman X dari Y”
- Timestamp: “Dicetak: {DD MMM YYYY, HH:mm}”
- (Opsional) Catatan: “Dokumen ini dihasilkan sistem.”

## Template per jenis dokumen (minimum)

### Listing Invoice/Bill/Jurnal
Kolom minimum:
- Tanggal
- Nomor
- Pihak (Customer/Vendor)
- Total
- Status (Draft/Posted)

### Detail Invoice/Bill/Jurnal
Bagian minimum:
- Ringkasan (nomor, tanggal, pihak, status)
- Rincian item/baris
- Pajak
- Total akhir
- (Jika ada) Lampiran: tampilkan “Lampiran tersedia di sistem” (bukan embed)

### Laporan GL / Neraca Saldo / Laba Rugi / Neraca / Arus Kas
Wajib ada:
- Filter periode & cabang tercetak di header
- Total/subtotal jelas
- Format angka konsisten

