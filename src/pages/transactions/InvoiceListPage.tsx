import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { DataTable, type Column } from "../../components/DataTable";
import { PageLayout } from "../../components/PageLayout";
import { StatusPill } from "../../components/Badges";
import { useToast } from "../../components/Toast";
import { exportExcelTable, exportPdfTable } from "../../core/exporters";
import { useStore } from "../../core/store";
import type { Invoice } from "../../core/types";
import { formatDate, formatMoney, nowISO } from "../../core/utils";

type Filters = {
  status?: "Draft" | "Posted" | "";
  branchId?: string;
  dateFrom?: string;
  dateTo?: string;
};

function applyInvoiceFilters(rows: Invoice[], f: Record<string, unknown>): Invoice[] {
  const ff = f as Filters;
  return rows.filter((x) => {
    if (ff.status && ff.status !== "" && x.status !== ff.status) return false;
    if (ff.branchId && ff.branchId !== "all" && x.branchId !== ff.branchId)
      return false;
    if (ff.dateFrom && x.dateISO < ff.dateFrom) return false;
    if (ff.dateTo && x.dateISO > ff.dateTo) return false;
    return true;
  });
}

export function InvoiceListPage() {
  const nav = useNavigate();
  const { push } = useToast();
  const { invoices, settings } = useStore();
  const [viewRows, setViewRows] = React.useState<Invoice[]>(invoices);

  const columns: Array<Column<Invoice>> = [
    {
      id: "number",
      header: "Nomor",
      render: (r) => (
        <Link className="btn" to={`/transactions/invoices/${r.id}`}>
          {r.number}
        </Link>
      ),
      sortValue: (r) => r.number,
      searchableText: (r) => r.number
    },
    {
      id: "customer",
      header: "Customer",
      render: (r) => r.customerName || <span style={{ color: "rgba(255,255,255,0.55)" }}>—</span>,
      sortValue: (r) => r.customerName || "",
      searchableText: (r) => r.customerName
    },
    {
      id: "date",
      header: "Tanggal",
      render: (r) => formatDate(r.dateISO),
      sortValue: (r) => r.dateISO,
      searchableText: (r) => r.dateISO
    },
    {
      id: "due",
      header: "Jatuh tempo",
      render: (r) => formatDate(r.dueDateISO),
      sortValue: (r) => r.dueDateISO
    },
    {
      id: "branch",
      header: "Cabang",
      render: (r) => settings.branches.find((b) => b.id === r.branchId)?.name ?? "-",
      sortValue: (r) => settings.branches.find((b) => b.id === r.branchId)?.name ?? ""
    },
    {
      id: "status",
      header: "Status",
      render: (r) => <StatusPill status={r.status} />,
      sortValue: (r) => r.status,
      searchableText: (r) => r.status
    },
    {
      id: "total",
      header: "Total",
      render: (r) => <b>{formatMoney(r.total)}</b>,
      sortValue: (r) => r.total
    },
    {
      id: "actions",
      header: "Aksi",
      render: (r) => (
        <div className="toolbar" style={{ justifyContent: "flex-start" }}>
          <button className="btn" onClick={() => nav(`/transactions/invoices/${r.id}`)}>
            Detail
          </button>
          <button
            className="btn"
            onClick={() => nav(`/transactions/invoices/${r.id}/edit`)}
            title={r.status === "Posted" ? "Posted terkunci" : undefined}
            disabled={r.status === "Posted"}
          >
            Edit
          </button>
        </div>
      )
    }
  ];

  const periodLabel = "Periode dipilih (lihat filter)";

  const exportPdf = () => {
    exportPdfTable({
      companyName: settings.companyName,
      logoText: settings.companyLogoText,
      title: "Daftar Invoice",
      periodLabel,
      generatedAtISO: nowISO(),
      columns: ["Nomor", "Customer", "Tanggal", "Jatuh tempo", "Cabang", "Status", "Total"],
      rows: viewRows.map((r) => [
        r.number,
        r.customerName,
        r.dateISO,
        r.dueDateISO,
        settings.branches.find((b) => b.id === r.branchId)?.name ?? "-",
        r.status,
        r.total
      ]),
      footerNote: "Export PDF — Accounting Prototype",
      fileName: "invoice-list.pdf"
    });
    push({ kind: "success", title: "Export PDF berhasil", description: "File sedang diunduh." });
  };

  const exportExcel = () => {
    exportExcelTable({
      sheetName: "Invoice",
      fileName: "invoice-list.xlsx",
      columns: ["Nomor", "Customer", "Tanggal", "Jatuh tempo", "Cabang", "Status", "Total"],
      rows: viewRows.map((r) => [
        r.number,
        r.customerName,
        r.dateISO,
        r.dueDateISO,
        settings.branches.find((b) => b.id === r.branchId)?.name ?? "-",
        r.status,
        r.total
      ])
    });
    push({ kind: "success", title: "Export Excel berhasil", description: "File sedang diunduh." });
  };

  return (
    <PageLayout
      title="Invoice"
      subtitle="Listing wajib: search, pagination, sorting, filter via drawer, serta export PDF/Excel."
      actions={
        <>
          <button className="btn" onClick={exportPdf}>
            Export PDF
          </button>
          <button className="btn" onClick={exportExcel}>
            Export Excel
          </button>
          <Link className="btn btnPrimary" to="/transactions/invoices/new">
            Tambah Invoice
          </Link>
        </>
      }
    >
      <DataTable
        titleForA11y="Daftar Invoice"
        rows={invoices}
        columns={columns}
        getRowId={(r) => r.id}
        defaultSort={{ columnId: "date", dir: "desc" }}
        onViewRowsChange={setViewRows}
        initialFilters={{ status: "", branchId: "all", dateFrom: "", dateTo: "" }}
        applyFilters={applyInvoiceFilters}
        renderFilters={({ draftFilters, setDraftFilters }) => {
          const f = draftFilters as Filters;
          return (
            <div className="grid2">
              <div className="field">
                <label className="label">Status</label>
                <select
                  className="select"
                  value={f.status ?? ""}
                  onChange={(e) =>
                    setDraftFilters((p) => ({ ...p, status: e.target.value }))
                  }
                >
                  <option value="">Semua</option>
                  <option value="Draft">Draft</option>
                  <option value="Posted">Posted</option>
                </select>
                <div className="helper">Filter ini tidak mengganggu (via drawer).</div>
              </div>
              <div className="field">
                <label className="label">Cabang</label>
                <select
                  className="select"
                  value={f.branchId ?? "all"}
                  onChange={(e) =>
                    setDraftFilters((p) => ({ ...p, branchId: e.target.value }))
                  }
                >
                  <option value="all">Semua</option>
                  {settings.branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="label">Tanggal dari</label>
                <input
                  className="input"
                  type="date"
                  value={f.dateFrom ?? ""}
                  onChange={(e) =>
                    setDraftFilters((p) => ({ ...p, dateFrom: e.target.value }))
                  }
                />
              </div>
              <div className="field">
                <label className="label">Tanggal sampai</label>
                <input
                  className="input"
                  type="date"
                  value={f.dateTo ?? ""}
                  onChange={(e) =>
                    setDraftFilters((p) => ({ ...p, dateTo: e.target.value }))
                  }
                />
              </div>
            </div>
          );
        }}
      />
    </PageLayout>
  );
}

