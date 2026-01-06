# Wajib: Page States, Tabel/Listing, dan End-State Flow (Figma)

Target dokumen ini: memastikan **tidak ada layar kosong** dan semua interaksi **workable** di prototype.

## 1) State wajib untuk setiap halaman

Setiap halaman **HARUS** punya varian berikut di Figma (bisa pakai component variants):

- **Loading (Skeleton)**:
  - Skeleton header + toolbar + body (tabel/kartu)
  - Microcopy: “Memuat data…”
- **Empty state**:
  - Ilustrasi sederhana + judul + deskripsi
  - CTA kontekstual (mis. “Tambah Invoice” / “Buat Jurnal”)
  - Contoh microcopy:
    - Judul: “Belum ada data”
    - Deskripsi: “Mulai dengan menambahkan transaksi pertama Anda.”
- **Error state**:
  - Alert error + alasan umum
  - Tombol **“Coba lagi”** (klik → kembali ke Loading → kemudian Normal)
  - Contoh microcopy:
    - “Gagal memuat data. Periksa koneksi Anda lalu coba lagi.”

## 2) Komponen tabel/listing (wajib konsisten)

Semua tabel/listing wajib memiliki **empat kontrol** berikut dan semuanya **clickable** di prototype:

- **Search** (input):
  - Placeholder: “Cari…”
  - Interaksi: ketik → menuju varian “Hasil pencarian” (bukan kosong).
- **Sorting**:
  - Klik header kolom → toggle: naik/turun (ikon berubah).
  - Minimal 1 kolom default sort (mis. Tanggal desc).
- **Pagination**:
  - Page selector (1,2,3) atau next/prev + page size (10/25/50).
  - Interaksi: klik page 2 → varian “Page 2”.
- **Filter via Drawer**:
  - Tombol: “Filter” → buka drawer dari kanan.
  - Drawer minimal berisi:
    - Periode (range)
    - Status (Draft/Posted/…)
    - Cabang (jika ada)
    - Tombol: “Terapkan” dan “Reset”
  - Interaksi:
    - Terapkan → varian “Terfilter”
    - Reset → kembali ke varian default

Larangan:
- **Tidak boleh** quick filter chips yang “mengganggu” di toolbar sebagai pengganti drawer.

## 3) CRUD & end-state (wajib)

Untuk modul utama (Invoice/Bill/Jurnal/COA minimal), setiap action wajib punya akhir yang jelas:

- **Tambah/Edit**:
  - Validasi field required (inline error)
  - Sukses: toast “Berhasil disimpan”
  - Gagal: toast/alert “Gagal menyimpan” + tombol “Coba lagi”
- **Hapus**:
  - Confirm modal:
    - Judul: “Hapus {objek}?”
    - Deskripsi: “Tindakan ini tidak bisa dibatalkan.”
    - Tombol: “Batal” dan “Hapus”
  - Sukses: toast “Berhasil dihapus”
  - Gagal: modal/alert error + “Coba lagi”

## 4) “Segera hadir” (untuk fitur yang belum dibangun)

Jika ada tombol/menu yang belum didesain, **tidak boleh dummy**.

- Tampilkan badge: **“Segera hadir”**
- Klik → **Modal Info**
  - Judul: “Fitur segera hadir”
  - Deskripsi: “Fitur ini sedang kami siapkan. Anda tetap dapat melanjutkan proses lain.”
  - Tombol: “Mengerti”

