# Figma Linking Checklist (Semua CTA Wajib Clickable)

Tujuan: tidak ada tombol/CTA/menu yang “dead-end”.

## Konvensi

- Gunakan nama frame konsisten:
  - `Modul / Halaman - State`
  - Contoh: `Invoice / Daftar - Loading`, `Invoice / Daftar - Error`, `Invoice / Detail - Posted (Locked)`
- Untuk tombol disabled di prototype:
  - Tetap berikan interaksi (On click) ke **modal alasan** (tooltip tidak cukup di Figma).

## Sidebar (wajib)

Klik menu sidebar → menuju layar daftar/laporan (state Normal).
- Dashboard → `Dashboard / Ringkasan`
- Invoice → `Invoice / Daftar`
- Bill → `Bill / Daftar`
- Jurnal → `Jurnal / Daftar`
- Laporan GL → `Buku Besar (GL) / Laporan`
- Neraca Saldo → `Neraca Saldo / Laporan`
- Laba Rugi → `Laba Rugi / Laporan`
- Neraca → `Neraca / Laporan`
- Arus Kas → `Arus Kas / Laporan`
- Import PDF (Ekstrak Data) → `Import PDF (Ekstrak Data) / Wizard - Step 1 Upload`
- Periode & Lock → `Periode & Lock / Pengaturan`

## Pola listing (Invoice/Bill/Jurnal/COA)

Di `… / Daftar`:
- **Search** → `… / Daftar - Hasil pencarian`
- **Sort header** → `… / Daftar - Sort A` ↔ `… / Daftar - Sort B`
- **Pagination** → `… / Daftar - Page 2`
- **Filter (Drawer)** → buka `Drawer / Filter - …`
  - Terapkan → `… / Daftar - Terfilter`
  - Reset → `… / Daftar - Normal`
- **Tambah** → `… / Tambah`
- **Klik row / Detail** → `… / Detail - Draft` (atau Posted sesuai contoh data)
- **Edit (row action)** → `… / Edit`
- **Hapus (row action)** → `Modal / Konfirmasi Hapus` → hasil:
  - Sukses → `… / Daftar - Setelah hapus (toast)`
  - Gagal → `Modal / Error Hapus` (ada “Coba lagi”)
- **Export PDF/Excel** → `Modal / Export` → hasil:
  - Sukses → `Modal / Export Sukses`
  - Gagal → `Modal / Export Gagal`

## Pola form transaksi (Invoice/Bill/Jurnal)

Di `… / Tambah` dan `… / Edit`:
- **Simpan** → `… / Detail - Draft (toast sukses)` atau `… / Tambah - Error simpan`
- **Posting** (hanya Draft) → `Modal / Konfirmasi Posting`
  - Konfirmasi → `… / Detail - Posted (Locked)` + toast sukses
  - Gagal → `Modal / Posting Gagal` + “Coba lagi”
- **Lampirkan PDF** → `Modal / Lampirkan PDF - Upload`

Ketika periode locked:
- Tombol Edit/Simpan/Posting disabled → klik → `Modal / Periode ditutup`

## Lampiran PDF (wajib)

Di `Modal / Lampirkan PDF - Upload`:
- Uploading → `Modal / Lampirkan PDF - Uploading`
- Error besar/format/upload gagal → `Modal / Lampirkan PDF - Error …`
  - **Retry** → kembali `… - Uploading`
- Sukses → `Modal / Lampirkan PDF - Preview`
- **Simpan** → kembali ke form dengan kartu lampiran “Terlampir”
- **Lihat** (di kartu) → `Modal / Viewer PDF`
- **Hapus** → `Modal / Konfirmasi Hapus Lampiran` → sukses/gagal

## Import PDF (Ekstrak Data) (wizard)

Step 1:
- Next → Step 2 (jika file valid)
Step 2:
- Next → Step 3 (jika minimal 1 halaman dipilih)
Step 3:
- Next → Step 4 (jika field wajib terisi & low confidence sudah direview)
- Jika ekstrak gagal → `Import PDF (Ekstrak Data) / Gagal` (ada fallback “Simpan sebagai lampiran saja”)
Step 4:
- Konfirmasi → `Import PDF (Ekstrak Data) / Sukses`
- Gagal buat draft → `Import PDF (Ekstrak Data) / Gagal`

End-state:
- Sukses → CTA “Buka Draft” → `Invoice/Bill/Jurnal / Detail - Draft` (sesuai jenis)

