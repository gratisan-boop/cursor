import React from "react";
import { uuid } from "../core/utils";

export type ToastKind = "success" | "error" | "info";

export type ToastItem = {
  id: string;
  title: string;
  description?: string;
  kind: ToastKind;
};

type ToastCtx = {
  push(t: Omit<ToastItem, "id">): void;
};

const ToastContext = React.createContext<ToastCtx | null>(null);

export function ToastProvider(props: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastItem[]>([]);

  const push = React.useCallback((t: Omit<ToastItem, "id">) => {
    const id = uuid("toast");
    setItems((prev) => [{ ...t, id }, ...prev].slice(0, 4));
    window.setTimeout(() => {
      setItems((prev) => prev.filter((x) => x.id !== id));
    }, 4200);
  }, []);

  return (
    <ToastContext.Provider value={{ push }}>
      {props.children}
      <div className="toastArea" aria-live="polite" aria-relevant="additions">
        {items.map((t) => (
          <div
            key={t.id}
            className="toast"
            style={{
              borderColor:
                t.kind === "success"
                  ? "rgba(51,214,159,0.45)"
                  : t.kind === "error"
                    ? "rgba(255,90,95,0.55)"
                    : "rgba(124,92,255,0.45)"
            }}
          >
            <div className="toastTitle">{t.title}</div>
            {t.description ? <div className="toastDesc">{t.description}</div> : null}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastCtx {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("ToastProvider missing");
  return ctx;
}

