import React from "react";

export function Drawer(props: {
  open: boolean;
  title: string;
  onClose(): void;
  children: React.ReactNode;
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
    <>
      <div className="drawerOverlay" onClick={props.onClose} />
      <div className="drawerPanel" role="dialog" aria-modal="true">
        <div className="drawerHeader">
          <div style={{ fontWeight: 750 }}>{props.title}</div>
          <button className="btn" onClick={props.onClose}>
            Tutup <span className="kbd">Esc</span>
          </button>
        </div>
        <div>{props.children}</div>
        {props.footer ? <div style={{ marginTop: 14 }}>{props.footer}</div> : null}
      </div>
    </>
  );
}

