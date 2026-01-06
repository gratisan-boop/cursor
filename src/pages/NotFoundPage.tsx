import React from "react";
import { Link } from "react-router-dom";
import { PageLayout } from "../components/PageLayout";

export function NotFoundPage() {
  return (
    <PageLayout
      title="Halaman tidak ditemukan"
      subtitle="Link yang Anda buka tidak tersedia. Tidak ada layar kosong—Anda selalu dapat kembali ke menu."
    >
      <div className="card cardPad">
        <div style={{ fontWeight: 750, fontSize: 16 }}>Apa yang bisa Anda lakukan?</div>
        <div className="pageSubtitle" style={{ marginTop: 6 }}>
          Periksa URL, atau gunakan menu sidebar. Anda juga bisa kembali ke Dashboard.
        </div>
        <div style={{ height: 12 }} />
        <div className="toolbar" style={{ justifyContent: "flex-start" }}>
          <Link className="btn btnPrimary" to="/">
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    </PageLayout>
  );
}

