import React from "react";
import { Drawer } from "./Drawer";

export type SortDir = "asc" | "desc";

export type Column<T> = {
  id: string;
  header: string;
  width?: number | string;
  render(row: T): React.ReactNode;
  sortValue?: (row: T) => string | number;
  searchableText?: (row: T) => string;
};

function defaultSearchableText<T>(row: T): string {
  try {
    return JSON.stringify(row);
  } catch {
    return String(row);
  }
}

export function DataTable<T>(props: {
  titleForA11y: string;
  rows: T[];
  columns: Array<Column<T>>;
  getRowId(row: T): string;
  defaultSort?: { columnId: string; dir: SortDir };
  emptyTitle?: string;
  emptyDescription?: string;
  searchPlaceholder?: string;
  onViewRowsChange?: (rows: T[]) => void;
  renderFilters?: (args: {
    draftFilters: Record<string, unknown>;
    setDraftFilters: React.Dispatch<
      React.SetStateAction<Record<string, unknown>>
    >;
  }) => React.ReactNode;
  initialFilters?: Record<string, unknown>;
  applyFilters?: (rows: T[], filters: Record<string, unknown>) => T[];
}) {
  const [q, setQ] = React.useState("");
  const [sort, setSort] = React.useState<{ columnId: string; dir: SortDir }>(
    props.defaultSort ?? { columnId: props.columns[0]?.id ?? "0", dir: "asc" }
  );
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [filters, setFilters] = React.useState<Record<string, unknown>>(
    props.initialFilters ?? {}
  );
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [draftFilters, setDraftFilters] = React.useState<Record<string, unknown>>(
    props.initialFilters ?? {}
  );

  React.useEffect(() => {
    setPage(1);
  }, [q, sort.columnId, sort.dir, pageSize, filters]);

  const filtered = React.useMemo(() => {
    const base = props.applyFilters ? props.applyFilters(props.rows, filters) : props.rows;
    const query = q.trim().toLowerCase();
    if (!query) return base;

    return base.filter((row) => {
      const textParts = props.columns.map((c) =>
        (c.searchableText ? c.searchableText(row) : defaultSearchableText(row)) ?? ""
      );
      const joined = textParts.join(" ").toLowerCase();
      return joined.includes(query);
    });
  }, [props.rows, props.columns, q, filters, props.applyFilters]);

  const sorted = React.useMemo(() => {
    const col = props.columns.find((c) => c.id === sort.columnId);
    const get = col?.sortValue;
    if (!get) return filtered;
    const copy = [...filtered];
    copy.sort((a, b) => {
      const va = get(a);
      const vb = get(b);
      if (typeof va === "number" && typeof vb === "number") return va - vb;
      return String(va).localeCompare(String(vb), "id");
    });
    return sort.dir === "asc" ? copy : copy.reverse();
  }, [filtered, props.columns, sort.columnId, sort.dir]);

  React.useEffect(() => {
    props.onViewRowsChange?.(sorted);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sorted]);

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(page, 1), totalPages);
  const start = (safePage - 1) * pageSize;
  const pageRows = sorted.slice(start, start + pageSize);

  const appliedFilterCount = React.useMemo(() => {
    return Object.values(filters).filter((v) => {
      if (v == null) return false;
      if (typeof v === "string") return v.trim().length > 0;
      if (Array.isArray(v)) return v.length > 0;
      if (typeof v === "boolean") return v;
      return true;
    }).length;
  }, [filters]);

  const onHeaderClick = (colId: string) => {
    setSort((prev) => {
      if (prev.columnId !== colId) return { columnId: colId, dir: "asc" };
      return { columnId: colId, dir: prev.dir === "asc" ? "desc" : "asc" };
    });
  };

  return (
    <div className="card cardPad">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="field" style={{ minWidth: 260, flex: 1 }}>
          <label className="label">{props.titleForA11y}</label>
          <input
            className="input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={props.searchPlaceholder ?? "Cari… (nomor, nama, status, total)"}
          />
          <div className="helper">
            Tips: gunakan <span className="kbd">state=loading|empty|error</span> di URL untuk cek state.
          </div>
        </div>
        <div className="toolbar" style={{ alignSelf: "flex-end" }}>
          <button
            className="btn"
            onClick={() => {
              setDraftFilters(filters);
              setFiltersOpen(true);
            }}
            aria-label="Buka filter"
          >
            Filter{appliedFilterCount ? ` (${appliedFilterCount})` : ""}
          </button>
        </div>
      </div>

      <div style={{ height: 12 }} />

      {total === 0 ? (
        <div className="card cardPad" style={{ background: "rgba(0,0,0,0.12)" }}>
          <div style={{ fontWeight: 750, fontSize: 16 }}>
            {props.emptyTitle ?? "Tidak ada data yang cocok"}
          </div>
          <div className="pageSubtitle" style={{ marginTop: 6 }}>
            {props.emptyDescription ??
              "Coba ubah kata kunci pencarian, reset filter, atau tambah data baru."}
          </div>
          <div style={{ height: 12 }} />
          <div className="toolbar" style={{ justifyContent: "flex-start" }}>
            <button
              className="btn"
              onClick={() => {
                setQ("");
                setFilters(props.initialFilters ?? {});
              }}
            >
              Reset pencarian & filter
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="tableWrap">
            <table aria-label={props.titleForA11y}>
              <thead>
                <tr>
                  {props.columns.map((c) => (
                    <th
                      key={c.id}
                      className={c.sortValue ? "thSort" : undefined}
                      onClick={c.sortValue ? () => onHeaderClick(c.id) : undefined}
                      style={{ width: c.width }}
                      title={c.sortValue ? "Klik untuk sorting" : undefined}
                    >
                      {c.header}
                      {sort.columnId === c.id ? (
                        <span style={{ marginLeft: 8, color: "rgba(255,255,255,0.7)" }}>
                          {sort.dir === "asc" ? "▲" : "▼"}
                        </span>
                      ) : null}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.map((row) => (
                  <tr key={props.getRowId(row)}>
                    {props.columns.map((c) => (
                      <td key={c.id}>{c.render(row)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination">
            <div style={{ color: "rgba(255,255,255,0.75)", fontSize: 13 }}>
              Menampilkan <b>{start + 1}</b>–<b>{Math.min(start + pageSize, total)}</b> dari{" "}
              <b>{total}</b>
            </div>
            <div className="toolbar">
              <label className="label" style={{ alignSelf: "center" }}>
                Baris/halaman
              </label>
              <select
                className="select"
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                style={{ width: 130 }}
              >
                {[10, 20, 50].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <button className="btn" onClick={() => setPage(1)} disabled={safePage === 1}>
                «
              </button>
              <button
                className="btn"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
              >
                Sebelumnya
              </button>
              <div className="pill">
                Hal <b>{safePage}</b> / {totalPages}
              </div>
              <button
                className="btn"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage === totalPages}
              >
                Berikutnya
              </button>
              <button
                className="btn"
                onClick={() => setPage(totalPages)}
                disabled={safePage === totalPages}
              >
                »
              </button>
            </div>
          </div>
        </>
      )}

      <Drawer
        open={filtersOpen}
        title="Filter"
        onClose={() => setFiltersOpen(false)}
        footer={
          <div className="toolbar" style={{ justifyContent: "space-between" }}>
            <button
              className="btn"
              onClick={() => {
                setDraftFilters(props.initialFilters ?? {});
              }}
            >
              Reset
            </button>
            <div className="toolbar">
              <button className="btn" onClick={() => setFiltersOpen(false)}>
                Batal
              </button>
              <button
                className="btn btnPrimary"
                onClick={() => {
                  setFilters(draftFilters);
                  setFiltersOpen(false);
                }}
              >
                Terapkan filter
              </button>
            </div>
          </div>
        }
      >
        {props.renderFilters ? (
          props.renderFilters({ draftFilters, setDraftFilters })
        ) : (
          <div className="pageSubtitle">
            Tidak ada filter khusus di halaman ini.
          </div>
        )}
      </Drawer>
    </div>
  );
}

