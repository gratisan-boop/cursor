import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Modal } from "./Modal";

type Item = {
  label: string;
  to: string;
  comingSoon?: boolean;
};

export function Sidebar() {
  const nav = useNavigate();
  const [soon, setSoon] = React.useState<{ open: boolean; label: string }>({
    open: false,
    label: ""
  });

  const group = (label: string, items: Item[]) => (
    <div className="navGroup">
      <div className="navLabel">{label}</div>
      {items.map((it) =>
        it.comingSoon ? (
          <a
            key={it.label}
            className="navItem"
            href={it.to}
            onClick={(e) => {
              e.preventDefault();
              setSoon({ open: true, label: it.label });
            }}
          >
            <span>{it.label}</span>
            <span className="badge">Segera hadir</span>
          </a>
        ) : (
          <NavLink
            key={it.label}
            to={it.to}
            className={({ isActive }) =>
              isActive ? "navItem navItemActive" : "navItem"
            }
          >
            <span>{it.label}</span>
          </NavLink>
        )
      )}
    </div>
  );

  return (
    <aside className="sidebar">
      <div className="brand">
        <div>
          <div className="brandTitle">Accounting Prototype</div>
          <div className="pageSubtitle" style={{ margin: "4px 0 0" }}>
            Klik semua menu (tanpa dummy)
          </div>
        </div>
        <span className="badge">Prototype</span>
      </div>

      {group("Ringkasan", [{ label: "Dashboard", to: "/" }])}

      {group("Transaksi", [
        { label: "Invoice", to: "/transactions/invoices" },
        { label: "Bill", to: "/transactions/bills" },
        { label: "Journal", to: "/transactions/journals" }
      ])}

      {group("Import", [
        { label: "Import PDF (Ekstrak Data)", to: "/import/pdf-extract" }
      ])}

      {group("Laporan", [
        { label: "Laba/Rugi", to: "/reports/pl" },
        { label: "Neraca", to: "/reports/balance-sheet" },
        { label: "Arus Kas", to: "/reports/cash-flow" },
        { label: "Neraca Saldo", to: "/reports/trial-balance" },
        { label: "General Ledger", to: "/reports/general-ledger" }
      ])}

      {group("Lainnya", [
        { label: "Pengaturan (Period lock)", to: "/settings" },
        { label: "Integrasi Bank", to: "/coming-soon/bank", comingSoon: true },
        { label: "Payroll", to: "/coming-soon/payroll", comingSoon: true }
      ])}

      <div style={{ marginTop: 18 }} className="card cardPad">
        <div style={{ fontWeight: 700 }}>Quick QA</div>
        <div className="pageSubtitle" style={{ marginTop: 6 }}>
          Tambahkan <span className="kbd">?state=loading</span> /{" "}
          <span className="kbd">empty</span> / <span className="kbd">error</span>{" "}
          untuk memastikan tidak ada layar kosong + ada tombol “Coba lagi”.
        </div>
        <div style={{ height: 10 }} />
        <div className="toolbar" style={{ justifyContent: "flex-start" }}>
          <button className="btn" onClick={() => nav("/transactions/journals/new")}>
            Buat Journal (cek Debit=Kredit)
          </button>
        </div>
      </div>

      <Modal
        open={soon.open}
        title="Segera hadir"
        description="Fitur ini belum tersedia di prototype saat ini. Semua tombol tetap punya end-state jelas (info), bukan dummy."
        onClose={() => setSoon({ open: false, label: "" })}
      >
        <div className="card cardPad" style={{ background: "rgba(0,0,0,0.12)" }}>
          <div style={{ fontWeight: 700 }}>Yang Anda klik</div>
          <div className="pageSubtitle" style={{ marginTop: 6 }}>
            {soon.label}
          </div>
          <div style={{ height: 10 }} />
          <div className="pageSubtitle">
            Saran: lanjutkan dengan modul transaksi, laporan, dan Import PDF (Lampiran / Ekstrak Data) yang sudah lengkap state + flow.
          </div>
        </div>
      </Modal>
    </aside>
  );
}

