import React from "react";

export function Modal(props: {
  open: boolean;
  title: string;
  description?: string;
  onClose(): void;
  children?: React.ReactNode;
  footer?: React.ReactNode;
}) {
  React.useEffect(() => {
    if (!props.open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") props.onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [props.open, props.onClose]);

  if (!props.open) return null;

  return (
    <div className="modalOverlay" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modalHeader">
          <div>
            <div style={{ fontWeight: 750, fontSize: 16 }}>{props.title}</div>
            {props.description ? (
              <div className="pageSubtitle" style={{ marginTop: 6 }}>
                {props.description}
              </div>
            ) : null}
          </div>
          <button className="btn" onClick={props.onClose} aria-label="Tutup">
            Tutup <span className="kbd">Esc</span>
          </button>
        </div>
        <div>{props.children}</div>
        {props.footer ? (
          <div style={{ marginTop: 14 }}>{props.footer}</div>
        ) : null}
      </div>
    </div>
  );
}

export function ConfirmModal(props: {
  open: boolean;
  title: string;
  description: string;
  confirmText?: string;
  danger?: boolean;
  onCancel(): void;
  onConfirm(): void;
}) {
  return (
    <Modal
      open={props.open}
      title={props.title}
      description={props.description}
      onClose={props.onCancel}
      footer={
        <div className="toolbar" style={{ justifyContent: "flex-end" }}>
          <button className="btn" onClick={props.onCancel}>
            Batal
          </button>
          <button
            className={props.danger ? "btn btnDanger" : "btn btnPrimary"}
            onClick={props.onConfirm}
          >
            {props.confirmText ?? "Konfirmasi"}
          </button>
        </div>
      }
    />
  );
}

