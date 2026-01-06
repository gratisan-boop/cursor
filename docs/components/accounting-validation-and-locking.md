# Validasi Akuntansi & Locking Rules (Wajib di UI)

Dokumen ini mendefinisikan perilaku UI untuk transaksi akuntansi agar prototype “workable” dan sesuai aturan.

## 1) Validasi jurnal: Debit = Kredit (real-time)

Berlaku untuk: **Jurnal**, dan bagian jurnal/GL lines pada **Invoice/Bill** (jika ada).

- **Indikator real-time** (selalu terlihat di area ringkasan):
  - “Total Debit: Rp …”
  - “Total Kredit: Rp …”
  - Badge status:
    - **Seimbang** (hijau) jika Debit = Kredit
    - **Tidak seimbang** (merah) jika berbeda
- **Error state**:
  - Jika tidak seimbang:
    - Tombol “Simpan” dan “Posting” **disabled**
    - Tampilkan error inline: “Total Debit harus sama dengan total Kredit.”
    - Tampilkan delta: “Selisih: Rp …”
- **Microcopy** (contoh):
  - “Periksa baris jurnal Anda. Selisih harus 0 agar bisa disimpan.”

## 2) Status transaksi: Draft → Posted (Posted terkunci)

Berlaku untuk: **Invoice**, **Bill**, **Jurnal**.

### Status yang ditampilkan sebagai badge
- Draft
- Posted
- Void *(opsional)*
- Reversed *(opsional)*

### Aturan perubahan status
- **Draft**:
  - Boleh Edit, Hapus, Lampirkan PDF, Simpan, Posting
- **Posted**:
  - **Terkunci**: tidak boleh edit field inti dan tidak boleh hapus
  - Aksi yang boleh:
    - “Reversal” (buat transaksi pembalik)
    - “Adjustment” (buat jurnal penyesuaian terkait)
    - Export PDF/Excel

### UI locking (ketika Posted)
- Semua input form menjadi **read-only/disabled**
- Tombol “Edit” dan “Hapus” **disabled**
- Tooltip wajib saat hover:
  - “Transaksi sudah Posted dan terkunci. Gunakan Reversal atau Adjustment.”

## 3) Period lock (periode ditutup)

Jika periode transaksi berada pada periode yang **Locked**:

- Semua aksi edit/hapus/posting **disabled**
- Tooltip alasan (wajib):
  - “Periode {MMM YYYY} sudah ditutup. Buka lock periode untuk melakukan perubahan.”
- Jika user klik tombol yang disabled (di prototype):
  - Arahkan ke modal info:
    - Judul: “Periode ditutup”
    - Deskripsi: “Periode ini sudah dikunci. Hubungi admin atau buka menu Pengaturan → Periode & Lock.”
    - Tombol: “Mengerti” + CTA sekunder “Buka Pengaturan”

## 4) End-state flow wajib

Setiap aksi yang mengubah data harus punya:
- **Sukses**: toast + kembali ke detail/list dengan badge status terbaru
- **Gagal**: alert + “Coba lagi”

