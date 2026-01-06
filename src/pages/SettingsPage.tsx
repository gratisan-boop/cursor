import React from "react";
import { PageLayout } from "../components/PageLayout";
import { useToast } from "../components/Toast";
import { useStore } from "../core/store";
import { formatDate } from "../core/utils";

export function SettingsPage() {
  const { settings, saveSettings } = useStore();
  const { push } = useToast();
  const [lockedThrough, setLockedThrough] = React.useState<string>(
    settings.periodLock.lockedThroughISO ?? ""
  );

  const hasLock = Boolean(lockedThrough.trim());

  return (
    <PageLayout
      title="Pengaturan"
      subtitle="Period lock: jika periode ditutup, tombol edit nonaktif + ada tooltip alasan (wajib)."
      actions={
        <button
          className="btn btnPrimary"
          onClick={() => {
            saveSettings({
              ...settings,
              periodLock: { lockedThroughISO: lockedThrough.trim() || null }
            });
            push({
              kind: "success",
              title: "Pengaturan tersimpan",
              description: hasLock
                ? `Periode ditutup hingga ${formatDate(lockedThrough)} (inklusif).`
                : "Period lock dinonaktifkan."
            });
          }}
        >
          Simpan
        </button>
      }
    >
      <div className="grid2">
        <div className="card cardPad">
          <div style={{ fontWeight: 750, fontSize: 16 }}>Period lock</div>
          <div className="pageSubtitle" style={{ marginTop: 6 }}>
            Transaksi dengan tanggal ≤ tanggal ini akan terkunci untuk edit jika status masih Draft. Jika status Posted, tetap terkunci (lebih ketat).
          </div>
          <div style={{ height: 12 }} />
          <div className="field">
            <div className="labelRow">
              <label className="label">
                Tanggal lock sampai (inklusif)
                <span className="req">*</span>
              </label>
            </div>
            <input
              className="input"
              type="date"
              value={lockedThrough}
              onChange={(e) => setLockedThrough(e.target.value)}
            />
            <div className="helper">
              Kosongkan untuk menonaktifkan period lock. Di form transaksi, tombol edit akan nonaktif + tooltip alasan.
            </div>
          </div>

          <div style={{ height: 12 }} />
          <div className="card cardPad" style={{ background: "rgba(0,0,0,0.12)" }}>
            <div style={{ fontWeight: 700 }}>Contoh perilaku</div>
            <div className="pageSubtitle" style={{ marginTop: 6 }}>
              Jika Anda set lock sampai <b>{lockedThrough ? formatDate(lockedThrough) : "-"}</b>, lalu buka Invoice Draft dengan tanggal sebelum itu, tombol “Edit” akan disable + tooltip.
            </div>
          </div>
        </div>

        <div className="card cardPad">
          <div style={{ fontWeight: 750, fontSize: 16 }}>Perusahaan</div>
          <div className="pageSubtitle" style={{ marginTop: 6 }}>
            Digunakan di template export PDF (header & footer).
          </div>
          <div style={{ height: 12 }} />
          <div className="grid2">
            <div className="field">
              <div className="labelRow">
                <label className="label">
                  Nama perusahaan<span className="req">*</span>
                </label>
              </div>
              <input
                className="input"
                value={settings.companyName}
                onChange={(e) =>
                  saveSettings({ ...settings, companyName: e.target.value })
                }
              />
              <div className="helper">Ditampilkan di header PDF.</div>
            </div>
            <div className="field">
              <div className="labelRow">
                <label className="label">
                  Logo text<span className="req">*</span>
                </label>
              </div>
              <input
                className="input"
                value={settings.companyLogoText}
                onChange={(e) =>
                  saveSettings({ ...settings, companyLogoText: e.target.value })
                }
              />
              <div className="helper">Simulasi logo (inisial) untuk PDF.</div>
            </div>
          </div>
          <div style={{ height: 12 }} />
          <div className="card cardPad" style={{ background: "rgba(0,0,0,0.12)" }}>
            <div style={{ fontWeight: 700 }}>Catatan</div>
            <div className="pageSubtitle" style={{ marginTop: 6 }}>
              Prototype ini tidak menyimpan logo gambar, hanya text placeholder. Fokusnya adalah template PDF rapi + margin aman + footer halaman/timestamp.
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

