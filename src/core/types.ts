export type UUID = string;

export type Branch = {
  id: UUID;
  name: string;
};

export type TxStatus = "Draft" | "Posted";

export type Money = number;

export type Attachment = {
  id: UUID;
  fileName: string;
  fileSizeBytes: number;
  uploadedAtISO: string;
  mimeType: string;
  objectUrl?: string;
};

export type PeriodLockSettings = {
  lockedThroughISO: string | null; // inclusive
};

export type AppSettings = {
  companyName: string;
  companyLogoText: string;
  branches: Branch[];
  periodLock: PeriodLockSettings;
};

export type Invoice = {
  id: UUID;
  number: string;
  customerName: string;
  dateISO: string;
  dueDateISO: string;
  branchId: UUID;
  status: TxStatus;
  total: Money;
  tax: Money;
  attachments: Attachment[];
  createdAtISO: string;
  updatedAtISO: string;
};

export type Bill = {
  id: UUID;
  number: string;
  vendorName: string;
  dateISO: string;
  dueDateISO: string;
  branchId: UUID;
  status: TxStatus;
  total: Money;
  tax: Money;
  attachments: Attachment[];
  createdAtISO: string;
  updatedAtISO: string;
};

export type JournalLine = {
  id: UUID;
  accountName: string;
  memo: string;
  debit: Money;
  credit: Money;
};

export type Journal = {
  id: UUID;
  number: string;
  dateISO: string;
  branchId: UUID;
  memo: string;
  status: TxStatus;
  lines: JournalLine[];
  attachments: Attachment[];
  createdAtISO: string;
  updatedAtISO: string;
  source?: {
    kind: "Reversal" | "Adjustment";
    originalJournalId: UUID;
  };
};

export type ExtractConfidence = "Tinggi" | "Sedang" | "Rendah";

export type ExtractedField<T> = {
  value: T;
  confidence: ExtractConfidence;
  needsReview: boolean;
  reason?: string;
};

export type PdfExtractResult = {
  documentType: "Invoice" | "Bill" | "Statement";
  fields: {
    dateISO: ExtractedField<string>;
    partyName: ExtractedField<string>;
    number: ExtractedField<string>;
    total: ExtractedField<number>;
    tax: ExtractedField<number>;
  };
  notes: string[];
};

