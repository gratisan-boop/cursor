import React from "react";
import { useLocation } from "react-router-dom";

export type PageState = "ok" | "loading" | "empty" | "error";

export function PageStateGate(props: {
  state: PageState;
  title: string;
  subtitle?: string;
  onRetry?(): void;
  emptyTitle?: string;
  emptyDescription?: string;
  errorTitle?: string;
  errorDescription?: string;
  children: React.ReactNode;
}) {
  if (props.state === "loading") {
    return (
      <div className="card cardPad">
        <div className="skeleton" style={{ height: 18, width: 260 }} />
        <div style={{ height: 10 }} />
        <div className="skeleton" style={{ height: 12, width: 420 }} />
        <div style={{ height: 14 }} />
        <div className="grid3">
          <div className="skeleton" style={{ height: 92 }} />
          <div className="skeleton" style={{ height: 92 }} />
          <div className="skeleton" style={{ height: 92 }} />
        </div>
        <div style={{ height: 14 }} />
        <div className="skeleton" style={{ height: 240 }} />
      </div>
    );
  }

  if (props.state === "empty") {
    return (
      <div className="card cardPad">
        <div style={{ fontWeight: 750, fontSize: 16 }}>
          {props.emptyTitle ?? "Belum ada data"}
        </div>
        <div className="pageSubtitle" style={{ marginTop: 6 }}>
          {props.emptyDescription ??
            "Tidak ada data untuk ditampilkan. Ubah filter/periode atau tambah data baru."}
        </div>
        <div style={{ height: 12 }} />
        <div className="toolbar" style={{ justifyContent: "flex-start" }}>
          {props.onRetry ? (
            <button className="btn" onClick={props.onRetry}>
              Muat ulang
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  if (props.state === "error") {
    return (
      <div className="card cardPad">
        <div style={{ fontWeight: 750, fontSize: 16, color: "#ffd0d1" }}>
          {props.errorTitle ?? "Terjadi kesalahan"}
        </div>
        <div className="pageSubtitle" style={{ marginTop: 6 }}>
          {props.errorDescription ??
            "Maaf, data gagal dimuat. Silakan coba lagi atau periksa koneksi Anda."}
        </div>
        <div style={{ height: 12 }} />
        <div className="toolbar" style={{ justifyContent: "flex-start" }}>
          <button className="btn btnPrimary" onClick={props.onRetry}>
            Coba lagi
          </button>
        </div>
      </div>
    );
  }

  return <>{props.children}</>;
}

export function useQueryState(): PageState {
  const loc = useLocation();
  return React.useMemo(() => {
    const url = new URL(loc.pathname + loc.search, window.location.origin);
    const s = url.searchParams.get("state");
    if (s === "loading" || s === "empty" || s === "error" || s === "ok") return s;
    return "ok";
  }, [loc.pathname, loc.search]);
}

