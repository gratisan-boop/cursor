import React from "react";
import { useParams } from "react-router-dom";
import { PageLayout } from "../components/PageLayout";

export function ComingSoonPage() {
  const { feature } = useParams();
  return (
    <PageLayout
      title="Segera hadir"
      subtitle="Tidak ada tombol dummy. Jika fitur belum tersedia, pengguna tetap mendapat end-state berupa info yang jelas."
    >
      <div className="card cardPad">
        <div style={{ fontWeight: 750, fontSize: 16 }}>Fitur</div>
        <div className="pageSubtitle" style={{ marginTop: 6 }}>
          {feature ?? "-"}
        </div>
        <div style={{ height: 12 }} />
        <div className="card cardPad" style={{ background: "rgba(0,0,0,0.12)" }}>
          <div style={{ fontWeight: 700 }}>Kenapa belum ada?</div>
          <div className="pageSubtitle" style={{ marginTop: 6 }}>
            Fokus prototype ini adalah transaksi inti, laporan, export PDF/Excel, serta Import PDF (Lampiran & Ekstrak Data) beserta state lengkap.
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

