import React from "react";
import { Link } from "react-router-dom";
import { PageLayout } from "../components/PageLayout";
import { useStore } from "../core/store";
import { formatMoney } from "../core/utils";

export function DashboardPage() {
  const { invoices, bills, journals } = useStore();

  const draftInvoices = invoices.filter((x) => x.status === "Draft").length;
  const draftBills = bills.filter((x) => x.status === "Draft").length;
  const draftJournals = journals.filter((x) => x.status === "Draft").length;

  const postedRevenue = invoices
    .filter((x) => x.status === "Posted")
    .reduce((s, x) => s + x.total, 0);

  return (
    <PageLayout
      title="Dashboard"
      subtitle="Ringkasan cepat + shortcut flow utama. Semua komponen punya state (loading/empty/error) via query param."
    >
      <div className="grid3">
        <div className="card cardPad">
          <div className="pageSubtitle">Invoice Draft</div>
          <div style={{ fontWeight: 800, fontSize: 26, marginTop: 6 }}>
            {draftInvoices}
          </div>
          <div style={{ height: 10 }} />
          <Link className="btn btnPrimary" to="/transactions/invoices">
            Buka Invoice
          </Link>
        </div>
        <div className="card cardPad">
          <div className="pageSubtitle">Bill Draft</div>
          <div style={{ fontWeight: 800, fontSize: 26, marginTop: 6 }}>
            {draftBills}
          </div>
          <div style={{ height: 10 }} />
          <Link className="btn btnPrimary" to="/transactions/bills">
            Buka Bill
          </Link>
        </div>
        <div className="card cardPad">
          <div className="pageSubtitle">Journal Draft</div>
          <div style={{ fontWeight: 800, fontSize: 26, marginTop: 6 }}>
            {draftJournals}
          </div>
          <div style={{ height: 10 }} />
          <Link className="btn btnPrimary" to="/transactions/journals">
            Buka Journal
          </Link>
        </div>
      </div>

      <div style={{ height: 12 }} />

      <div className="grid2">
        <div className="card cardPad">
          <div style={{ fontWeight: 750, fontSize: 16 }}>Status aturan akuntansi</div>
          <div style={{ height: 10 }} />
          <div className="row">
            <span className="pill">Debit = Kredit (real-time)</span>
            <span className="pill">Draft → Posted (lock)</span>
            <span className="pill">Period lock (disable edit)</span>
          </div>
          <div style={{ height: 10 }} />
          <div className="pageSubtitle">
            Coba buat Journal baru dan isi baris: indikator akan berubah & tombol simpan akan terkunci jika tidak balance.
          </div>
          <div style={{ height: 12 }} />
          <div className="toolbar" style={{ justifyContent: "flex-start" }}>
            <Link className="btn" to="/transactions/journals/new">
              Buat Journal baru
            </Link>
            <Link className="btn" to="/settings">
              Atur Period lock
            </Link>
          </div>
        </div>
        <div className="card cardPad">
          <div style={{ fontWeight: 750, fontSize: 16 }}>Ringkasan Posted</div>
          <div style={{ height: 10 }} />
          <div className="pageSubtitle">Total Invoice Posted (simulasi):</div>
          <div style={{ fontWeight: 800, fontSize: 24, marginTop: 6 }}>
            {formatMoney(postedRevenue)}
          </div>
          <div style={{ height: 12 }} />
          <div className="toolbar" style={{ justifyContent: "flex-start" }}>
            <Link className="btn" to="/reports/pl">
              Lihat Laba/Rugi
            </Link>
            <Link className="btn" to="/import/pdf-extract">
              Import PDF (Ekstrak Data)
            </Link>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

