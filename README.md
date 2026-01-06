# Akuntansi App — Figma Prototype Spec

Repo ini berisi **spesifikasi prototype Figma** agar memenuhi requirement:
- **Tidak ada layar kosong** (loading/empty/error + “Coba lagi”)
- **Semua CTA clickable** dan flow punya end-state sukses/gagal
- **Validasi akuntansi di UI** (Debit=Kredit, Draft→Posted locking, period lock)
- **Export PDF/Excel** dengan template PDF profesional
- **Import PDF** (Lampiran + Ekstrak Data) dengan state lengkap

## Dokumen utama

- **Site map & sidebar routes**: `docs/sidebar-sitemap.md`
- **Page states + tabel/listing rules**: `docs/components/page-states-and-tables.md`
- **Validasi akuntansi & locking rules**: `docs/components/accounting-validation-and-locking.md`
- **Flow Import PDF (Lampiran + Ekstrak Data)**: `docs/flows/import-pdf.md`
- **Export PDF/Excel + template PDF**: `docs/pdf-export-spec.md`
- **Figma linking checklist (CTA destinations)**: `docs/figma-linking-checklist.md`

## Definition of Done (cek cepat)

- Semua menu sidebar membuka halaman yang benar.
- Setiap halaman punya: loading skeleton, empty state, error state + tombol “Coba lagi”.
- Semua tabel/listing punya: search, pagination, sorting, filter via drawer.
- Semua CRUD utama ada: tambah, edit, detail, hapus (confirm modal).
- Semua form punya: helper text, required marker, error message, success toast.
- Semua transaksi punya status badges + locking rules.
- Semua laporan punya filter periode/cabang + export PDF/Excel.
- Import PDF (Attachment + Ekstrak Data) punya full states: loading, sukses, gagal, retry, validasi.
