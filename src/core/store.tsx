import React, { createContext, useContext, useMemo, useReducer } from "react";
import type {
  AppSettings,
  Bill,
  Invoice,
  Journal,
  JournalLine,
  TxStatus,
  UUID
} from "./types";
import { loadJSON, saveJSON } from "./storage";
import { nowISO, uuid } from "./utils";

type EntityKind = "invoices" | "bills" | "journals";

type AppState = {
  settings: AppSettings;
  invoices: Invoice[];
  bills: Bill[];
  journals: Journal[];
};

const STORAGE_KEY = "acc_prototype_v1";

function todayISO(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function addDaysISO(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function demoSettings(): AppSettings {
  return {
    companyName: "PT Contoh Sejahtera",
    companyLogoText: "CS",
    branches: [
      { id: "br_jkt", name: "Jakarta (HQ)" },
      { id: "br_sby", name: "Surabaya" }
    ],
    periodLock: {
      lockedThroughISO: null
    }
  };
}

function demoState(): AppState {
  const now = nowISO();
  const t = todayISO();
  const tMinus5 = addDaysISO(t, -5);
  const tMinus20 = addDaysISO(t, -20);
  const tPlus10 = addDaysISO(t, 10);

  return {
    settings: demoSettings(),
    invoices: [
      {
        id: "inv_1001",
        number: "INV-2026-0001",
        customerName: "PT Pelanggan Makmur",
        dateISO: tMinus5,
        dueDateISO: tPlus10,
        branchId: "br_jkt",
        status: "Draft",
        total: 12500000,
        tax: 1250000,
        attachments: [],
        createdAtISO: now,
        updatedAtISO: now
      },
      {
        id: "inv_1002",
        number: "INV-2025-0123",
        customerName: "CV Sumber Rejeki",
        dateISO: tMinus20,
        dueDateISO: addDaysISO(tMinus20, 14),
        branchId: "br_sby",
        status: "Posted",
        total: 4200000,
        tax: 420000,
        attachments: [],
        createdAtISO: now,
        updatedAtISO: now
      }
    ],
    bills: [
      {
        id: "bill_2001",
        number: "BILL-2026-0007",
        vendorName: "PT Vendor Prima",
        dateISO: tMinus5,
        dueDateISO: tPlus10,
        branchId: "br_jkt",
        status: "Draft",
        total: 3300000,
        tax: 330000,
        attachments: [],
        createdAtISO: now,
        updatedAtISO: now
      }
    ],
    journals: [
      {
        id: "jr_3001",
        number: "JR-2026-0003",
        dateISO: tMinus5,
        branchId: "br_jkt",
        memo: "Biaya operasional Januari",
        status: "Draft",
        lines: [
          {
            id: "ln_1",
            accountName: "Beban Listrik",
            memo: "PLN",
            debit: 250000,
            credit: 0
          },
          {
            id: "ln_2",
            accountName: "Kas",
            memo: "Pembayaran",
            debit: 0,
            credit: 250000
          }
        ],
        attachments: [],
        createdAtISO: now,
        updatedAtISO: now
      },
      {
        id: "jr_3002",
        number: "JR-2025-0999",
        dateISO: tMinus20,
        branchId: "br_sby",
        memo: "Penyesuaian akhir tahun",
        status: "Posted",
        lines: [
          {
            id: "ln_1a",
            accountName: "Piutang Usaha",
            memo: "A/R",
            debit: 1000000,
            credit: 0
          },
          {
            id: "ln_2a",
            accountName: "Pendapatan",
            memo: "Accrual",
            debit: 0,
            credit: 1000000
          }
        ],
        attachments: [],
        createdAtISO: now,
        updatedAtISO: now
      }
    ]
  };
}

type Action =
  | { type: "hydrate"; payload: AppState }
  | { type: "settings:update"; payload: AppSettings }
  | { type: "entity:create"; kind: EntityKind; payload: Invoice | Bill | Journal }
  | {
      type: "entity:update";
      kind: EntityKind;
      id: UUID;
      payload: Partial<Invoice> | Partial<Bill> | Partial<Journal>;
    }
  | { type: "entity:delete"; kind: EntityKind; id: UUID };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "hydrate":
      return action.payload;
    case "settings:update":
      return { ...state, settings: action.payload };
    case "entity:create": {
      const list = state[action.kind] as Array<Invoice | Bill | Journal>;
      return { ...state, [action.kind]: [action.payload, ...list] } as AppState;
    }
    case "entity:update": {
      const list = state[action.kind] as Array<Invoice | Bill | Journal>;
      return {
        ...state,
        [action.kind]: list.map((it) =>
          it.id === action.id ? ({ ...it, ...action.payload } as any) : it
        )
      } as AppState;
    }
    case "entity:delete": {
      const list = state[action.kind] as Array<Invoice | Bill | Journal>;
      return {
        ...state,
        [action.kind]: list.filter((it) => it.id !== action.id)
      } as AppState;
    }
  }
}

type Store = {
  state: AppState;
  settings: AppSettings;
  saveSettings(next: AppSettings): void;

  invoices: Invoice[];
  bills: Bill[];
  journals: Journal[];

  isPeriodLocked(dateISO: string): boolean;
  canEditTx(status: TxStatus, dateISO: string): { ok: boolean; reason?: string };

  createInvoice(partial?: Partial<Invoice>): Invoice;
  updateInvoice(id: UUID, patch: Partial<Invoice>): void;
  deleteInvoice(id: UUID): void;
  postInvoice(id: UUID): void;

  createBill(partial?: Partial<Bill>): Bill;
  updateBill(id: UUID, patch: Partial<Bill>): void;
  deleteBill(id: UUID): void;
  postBill(id: UUID): void;

  createJournal(partial?: Partial<Journal>): Journal;
  updateJournal(id: UUID, patch: Partial<Journal>): void;
  deleteJournal(id: UUID): void;
  postJournal(id: UUID): void;
  createReversalForJournal(originalId: UUID): Journal | null;
  createAdjustmentForJournal(originalId: UUID): Journal | null;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider(props: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () =>
    loadJSON<AppState>(STORAGE_KEY, demoState())
  );

  React.useEffect(() => {
    saveJSON(STORAGE_KEY, state);
  }, [state]);

  const api: Store = useMemo(() => {
    const isPeriodLocked = (dateISO: string): boolean => {
      const lock = state.settings.periodLock.lockedThroughISO;
      if (!lock) return false;
      const tx = new Date(`${dateISO}T00:00:00.000Z`);
      const lk = new Date(`${lock}T00:00:00.000Z`);
      if (Number.isNaN(tx.getTime()) || Number.isNaN(lk.getTime())) return false;
      return tx.getTime() <= lk.getTime();
    };

    const canEditTx = (
      status: TxStatus,
      dateISO: string
    ): { ok: boolean; reason?: string } => {
      if (status === "Posted")
        return {
          ok: false,
          reason: "Transaksi Posted terkunci. Hanya bisa Reversal/Adjustment."
        };
      if (isPeriodLocked(dateISO))
        return {
          ok: false,
          reason:
            "Periode sudah ditutup (Period lock). Ubah pengaturan period lock untuk mengedit."
        };
      return { ok: true };
    };

    const saveSettings = (next: AppSettings) => {
      dispatch({ type: "settings:update", payload: next });
    };

    const createInvoice = (partial?: Partial<Invoice>): Invoice => {
      const now = nowISO();
      const inv: Invoice = {
        id: uuid("inv"),
        number: `INV-${new Date().getFullYear()}-${String(
          Math.floor(Math.random() * 9000 + 1000)
        )}`,
        customerName: "",
        dateISO: todayISO(),
        dueDateISO: todayISO(),
        branchId: state.settings.branches[0]?.id ?? "br_jkt",
        status: "Draft",
        total: 0,
        tax: 0,
        attachments: [],
        createdAtISO: now,
        updatedAtISO: now,
        ...partial
      };
      dispatch({ type: "entity:create", kind: "invoices", payload: inv });
      return inv;
    };

    const updateInvoice = (id: UUID, patch: Partial<Invoice>) => {
      dispatch({
        type: "entity:update",
        kind: "invoices",
        id,
        payload: { ...patch, updatedAtISO: nowISO() }
      });
    };

    const deleteInvoice = (id: UUID) => {
      dispatch({ type: "entity:delete", kind: "invoices", id });
    };

    const postInvoice = (id: UUID) => {
      dispatch({
        type: "entity:update",
        kind: "invoices",
        id,
        payload: { status: "Posted", updatedAtISO: nowISO() }
      });
    };

    const createBill = (partial?: Partial<Bill>): Bill => {
      const now = nowISO();
      const bill: Bill = {
        id: uuid("bill"),
        number: `BILL-${new Date().getFullYear()}-${String(
          Math.floor(Math.random() * 9000 + 1000)
        )}`,
        vendorName: "",
        dateISO: todayISO(),
        dueDateISO: todayISO(),
        branchId: state.settings.branches[0]?.id ?? "br_jkt",
        status: "Draft",
        total: 0,
        tax: 0,
        attachments: [],
        createdAtISO: now,
        updatedAtISO: now,
        ...partial
      };
      dispatch({ type: "entity:create", kind: "bills", payload: bill });
      return bill;
    };

    const updateBill = (id: UUID, patch: Partial<Bill>) => {
      dispatch({
        type: "entity:update",
        kind: "bills",
        id,
        payload: { ...patch, updatedAtISO: nowISO() }
      });
    };

    const deleteBill = (id: UUID) => {
      dispatch({ type: "entity:delete", kind: "bills", id });
    };

    const postBill = (id: UUID) => {
      dispatch({
        type: "entity:update",
        kind: "bills",
        id,
        payload: { status: "Posted", updatedAtISO: nowISO() }
      });
    };

    const createJournal = (partial?: Partial<Journal>): Journal => {
      const now = nowISO();
      const baseLines: JournalLine[] = [
        {
          id: uuid("ln"),
          accountName: "",
          memo: "",
          debit: 0,
          credit: 0
        }
      ];
      const jr: Journal = {
        id: uuid("jr"),
        number: `JR-${new Date().getFullYear()}-${String(
          Math.floor(Math.random() * 9000 + 1000)
        )}`,
        dateISO: todayISO(),
        branchId: state.settings.branches[0]?.id ?? "br_jkt",
        memo: "",
        status: "Draft",
        lines: baseLines,
        attachments: [],
        createdAtISO: now,
        updatedAtISO: now,
        ...partial
      };
      dispatch({ type: "entity:create", kind: "journals", payload: jr });
      return jr;
    };

    const updateJournal = (id: UUID, patch: Partial<Journal>) => {
      dispatch({
        type: "entity:update",
        kind: "journals",
        id,
        payload: { ...patch, updatedAtISO: nowISO() }
      });
    };

    const deleteJournal = (id: UUID) => {
      dispatch({ type: "entity:delete", kind: "journals", id });
    };

    const postJournal = (id: UUID) => {
      dispatch({
        type: "entity:update",
        kind: "journals",
        id,
        payload: { status: "Posted", updatedAtISO: nowISO() }
      });
    };

    const createReversalForJournal = (originalId: UUID): Journal | null => {
      const original = state.journals.find((j) => j.id === originalId);
      if (!original) return null;
      const now = nowISO();
      const reversal: Journal = {
        id: uuid("jr"),
        number: `JR-${new Date().getFullYear()}-REV-${String(
          Math.floor(Math.random() * 9000 + 1000)
        )}`,
        dateISO: todayISO(),
        branchId: original.branchId,
        memo: `Reversal: ${original.number} — ${original.memo}`.slice(0, 120),
        status: "Draft",
        lines: original.lines.map((ln) => ({
          ...ln,
          id: uuid("ln"),
          debit: ln.credit,
          credit: ln.debit,
          memo: `Reversal ${ln.memo}`.trim()
        })),
        attachments: [],
        createdAtISO: now,
        updatedAtISO: now,
        source: { kind: "Reversal", originalJournalId: original.id }
      };
      dispatch({ type: "entity:create", kind: "journals", payload: reversal });
      return reversal;
    };

    const createAdjustmentForJournal = (originalId: UUID): Journal | null => {
      const original = state.journals.find((j) => j.id === originalId);
      if (!original) return null;
      const now = nowISO();
      const adj: Journal = {
        id: uuid("jr"),
        number: `JR-${new Date().getFullYear()}-ADJ-${String(
          Math.floor(Math.random() * 9000 + 1000)
        )}`,
        dateISO: todayISO(),
        branchId: original.branchId,
        memo: `Adjustment: ${original.number}`.slice(0, 120),
        status: "Draft",
        lines: [
          {
            id: uuid("ln"),
            accountName: "",
            memo: "",
            debit: 0,
            credit: 0
          }
        ],
        attachments: [],
        createdAtISO: now,
        updatedAtISO: now,
        source: { kind: "Adjustment", originalJournalId: original.id }
      };
      dispatch({ type: "entity:create", kind: "journals", payload: adj });
      return adj;
    };

    return {
      state,
      settings: state.settings,
      saveSettings,
      invoices: state.invoices,
      bills: state.bills,
      journals: state.journals,
      isPeriodLocked,
      canEditTx,
      createInvoice,
      updateInvoice,
      deleteInvoice,
      postInvoice,
      createBill,
      updateBill,
      deleteBill,
      postBill,
      createJournal,
      updateJournal,
      deleteJournal,
      postJournal,
      createReversalForJournal,
      createAdjustmentForJournal
    };
  }, [state]);

  return (
    <StoreContext.Provider value={api}>{props.children}</StoreContext.Provider>
  );
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("StoreProvider missing");
  return ctx;
}

