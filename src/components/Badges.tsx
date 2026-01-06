import React from "react";
import type { TxStatus } from "../core/types";

export function StatusPill(props: { status: TxStatus }) {
  if (props.status === "Posted") return <span className="pill pillPosted">Posted</span>;
  return <span className="pill pillDraft">Draft</span>;
}

export function LockPill(props: { label?: string }) {
  return <span className="pill pillLocked">{props.label ?? "Terkunci"}</span>;
}

