# Flow Fitur “Import PDF” (Wajib Sempurna)

Dokumen ini memecah 2 use-case:
- **A) PDF sebagai Lampiran** (wajib untuk transaksi)
- **B) Import PDF (Ekstrak Data)** (opsional secara fitur, tapi desain + flow wajib ada)

Semua screen/step **wajib punya**: Loading, Empty, Error + “Coba lagi” (jika relevan).

---

## A) PDF sebagai LAMPIRAN (Invoice / Bill / Jurnal)

### Entry points (wajib ada)
- Di form **Invoice / Tambah & Edit**: tombol **“Lampirkan PDF”**
- Di form **Bill / Tambah & Edit**: tombol **“Lampirkan PDF”**
- Di form **Jurnal / Tambah & Edit**: tombol **“Lampirkan PDF”**

### UI setelah terlampir (di form & detail)
Tampilkan kartu lampiran:
- Nama file
- Ukuran file
- Tanggal upload
- Badge status: **“Terlampir”**
- Tombol:
  - **“Lihat”** → buka modal viewer PDF
  - **“Ganti”** → ulang flow upload
  - **“Hapus”** → confirm modal

### Flow screen (modal/drawer) yang disarankan: “Lampirkan PDF”

#### A1) Upload
- Area dropzone + tombol “Pilih file”
- Helper text:
  - “Format: PDF. Ukuran maks: {X} MB.”

**State wajib**
- **Uploading (progress bar)**:
  - Progress 0–100%
  - Tombol “Batal upload”
- **Error: file terlalu besar**:
  - Pesan: “Ukuran file melebihi batas {X} MB.”
  - Saran: “Coba kompres PDF lalu upload ulang.”
  - CTA: “Pilih file lain”
- **Error: format tidak didukung**:
  - Pesan: “Format file tidak didukung. Gunakan PDF.”
  - CTA: “Pilih file lain”
- **Error: upload gagal**:
  - Pesan: “Upload gagal. Periksa koneksi Anda.”
  - CTA utama: **“Retry”**
  - CTA sekunder: “Batal”
- **Sukses upload**:
  - Pesan singkat: “Upload berhasil.”
  - Lanjut otomatis ke preview (A2)

#### A2) Preview PDF
Wajib tampil:
- **Thumbnail halaman** (list/strip) untuk semua halaman
- **Viewer** (embed area) untuk halaman terpilih
- Info file (nama, ukuran, tanggal upload)

CTA:
- “Simpan” (menutup modal dan mengisi kartu lampiran di form)
- “Ganti file”
- “Hapus”

**State tambahan**
- **Loading preview**: skeleton thumbnail + skeleton viewer
- **Error preview**: “Gagal memuat preview.” + “Coba lagi”

#### A3) Hapus/Replace
- Confirm modal hapus:
  - Judul: “Hapus lampiran?”
  - Deskripsi: “Lampiran PDF akan dihapus dari transaksi ini.”
  - Tombol: “Batal” dan “Hapus”
- Replace:
  - Klik “Ganti” → kembali ke A1

---

## B) Import PDF (Ekstrak Data) — Wizard 4 langkah

Nama menu sidebar: **“Import PDF (Ekstrak Data)”**

Aturan penting (wajib):
- **Jangan pernah auto-posting**. Hasil import **SELALU Draft**.
- Setiap step wajib punya: **Back**, **Next**, validasi agar tidak stuck.
- Jika ekstrak gagal: tampilkan fallback **“Simpan sebagai lampiran saja”**.

### Struktur wizard (screen per step)

#### Step 1 — Upload PDF
Tujuan: pilih file PDF untuk diproses.

Komponen:
- Dropzone + tombol “Pilih file”
- Pilihan tipe dokumen (radio):
  - Invoice / Nota / Statement (opsional, bisa “Auto-detect”)
- Helper text: “Pilih PDF yang berisi data transaksi.”

Validasi:
- File wajib dipilih untuk tombol “Next” aktif.

State wajib:
- Uploading progress
- Error (besar/format/upload gagal + retry)

CTA:
- Back (kembali ke halaman sebelumnya / dashboard import)
- Next (ke Step 2)

#### Step 2 — Preview & Pilih Halaman
Tujuan: user memilih halaman yang diproses.

Komponen:
- Thumbnail semua halaman + checkbox per halaman
- Preview viewer untuk halaman yang dipilih
- Info file (nama/ukuran)

Validasi:
- Minimal 1 halaman dicentang agar “Next” aktif.

State wajib:
- Loading preview
- Error preview + “Coba lagi”

CTA:
- Back (ke Step 1)
- Next (ke Step 3)

#### Step 3 — Mapping hasil ekstrak → field sistem
Tujuan: mapping & quality control sebelum simpan.

Layout disarankan:
- Panel kiri: highlight hasil ekstrak (teks yang terdeteksi)
- Panel kanan: form mapping field sistem

Field mapping minimal (wajib ditampilkan):
- Tanggal
- Vendor/Customer
- Nomor dokumen
- Item (nama, qty, harga) *(jika ada)*
- Total
- Pajak

Kontrol kualitas (wajib):
- **Confidence indicator** global: Tinggi / Sedang / Rendah
- Confidence per field (badge kecil)
- Field “tidak yakin”:
  - Highlight (warna kuning/merah muda)
  - Wajib review manual sebelum Next (buat rule: Next disabled sampai field wajib beres)
- Tombol **“Edit sebelum simpan”**:
  - Klik → membuka mode edit (user bisa ubah nilai mapping) lalu “Simpan perubahan”

Fallback (wajib):
- Jika ekstrak gagal/hasil kosong:
  - Alert: “Ekstraksi gagal. Anda tetap bisa menyimpan PDF sebagai lampiran.”
  - CTA utama: **“Simpan sebagai lampiran saja”** → end-state lampiran berhasil (Draft tetap dibuat atau hanya lampiran; pilih 1 dan konsisten di Figma)
  - CTA sekunder: “Coba ekstrak lagi”

CTA:
- Back (ke Step 2)
- Next (ke Step 4)

#### Step 4 — Konfirmasi
Tujuan: ringkasan sebelum membuat Draft.

Komponen:
- Summary: tipe dokumen, tanggal, pihak, total, pajak, jumlah item
- Banner aturan: “Hasil import akan disimpan sebagai Draft dan dapat Anda review sebelum posting.”

CTA:
- Back (ke Step 3)
- **Konfirmasi & Buat Draft** (primary)

End-state wajib:
- **Sukses**:
  - Screen: “Import berhasil”
  - Microcopy: “Draft berhasil dibuat. Silakan review sebelum posting.”
  - CTA: “Buka Draft” (ke detail transaksi Draft)
  - CTA sekunder: “Import lagi”
- **Gagal**:
  - Screen: “Import gagal”
  - Microcopy: “Terjadi kesalahan saat membuat Draft.”
  - CTA utama: **“Coba lagi”** (kembali ke Step 4 atau ulang proses)
  - CTA sekunder: “Simpan sebagai lampiran saja”

