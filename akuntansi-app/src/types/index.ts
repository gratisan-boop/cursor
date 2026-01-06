// Core Types for Accounting Application

export type TransactionStatus = 'draft' | 'posted' | 'void';
export type InvoiceType = 'invoice' | 'bill';
export type JournalType = 'general' | 'adjustment' | 'reversal';
export type ConfidenceLevel = 'high' | 'medium' | 'low';
export type UploadStatus = 'idle' | 'uploading' | 'success' | 'error';

// Account Types
export interface Account {
  id: string;
  code: string;
  name: string;
  type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
  parentId?: string;
  balance: number;
  isActive: boolean;
}

// Contact Types
export interface Contact {
  id: string;
  name: string;
  type: 'customer' | 'vendor' | 'both';
  email: string;
  phone: string;
  address: string;
  taxId?: string;
  balance: number;
  isActive: boolean;
}

// Invoice/Bill Types
export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  amount: number;
}

export interface Invoice {
  id: string;
  number: string;
  type: InvoiceType;
  contactId: string;
  contactName: string;
  date: string;
  dueDate: string;
  items: InvoiceItem[];
  subtotal: number;
  taxAmount: number;
  total: number;
  status: TransactionStatus;
  notes?: string;
  attachments: Attachment[];
  periodId: string;
  createdAt: string;
  updatedAt: string;
}

// Journal Entry Types
export interface JournalLine {
  id: string;
  accountId: string;
  accountCode: string;
  accountName: string;
  description: string;
  debit: number;
  credit: number;
}

export interface JournalEntry {
  id: string;
  number: string;
  date: string;
  type: JournalType;
  description: string;
  lines: JournalLine[];
  totalDebit: number;
  totalCredit: number;
  isBalanced: boolean;
  status: TransactionStatus;
  attachments: Attachment[];
  periodId: string;
  createdAt: string;
  updatedAt: string;
}

// Attachment Types
export interface Attachment {
  id: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  uploadedAt: string;
  url: string;
}

// Period Lock Types
export interface AccountingPeriod {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isClosed: boolean;
  closedAt?: string;
  closedBy?: string;
}

// Report Types
export interface ReportFilter {
  startDate: string;
  endDate: string;
  branchId?: string;
  accountIds?: string[];
}

export interface TrialBalanceRow {
  accountId: string;
  accountCode: string;
  accountName: string;
  accountType: string;
  openingDebit: number;
  openingCredit: number;
  periodDebit: number;
  periodCredit: number;
  closingDebit: number;
  closingCredit: number;
}

export interface BalanceSheetRow {
  accountId: string;
  accountCode: string;
  accountName: string;
  amount: number;
  level: number;
  isTotal?: boolean;
}

export interface IncomeStatementRow {
  accountId: string;
  accountCode: string;
  accountName: string;
  amount: number;
  level: number;
  isTotal?: boolean;
}

// PDF Import Types
export interface PDFImportStep {
  step: 1 | 2 | 3 | 4;
  title: string;
  description: string;
}

export interface ExtractedField {
  field: string;
  value: string;
  confidence: ConfidenceLevel;
  needsReview: boolean;
}

export interface ExtractedItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  confidence: ConfidenceLevel;
}

export interface PDFExtractResult {
  documentType: 'invoice' | 'bill' | 'receipt' | 'statement' | 'unknown';
  fields: ExtractedField[];
  items: ExtractedItem[];
  overallConfidence: ConfidenceLevel;
  pages: number[];
  rawText?: string;
}

// Table Types
export interface Column<T> {
  key: keyof T | string;
  header: string;
  sortable?: boolean;
  width?: string;
  render?: (value: any, row: T) => React.ReactNode;
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

export interface SortConfig {
  key: string;
  direction: 'asc' | 'desc';
}

export interface FilterConfig {
  [key: string]: string | string[] | boolean | number | undefined;
}

// UI State Types
export interface LoadingState {
  isLoading: boolean;
  error: string | null;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
}

// Navigation Types
export interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  children?: MenuItem[];
  badge?: string;
  isComingSoon?: boolean;
}

// Company Types
export interface Company {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  taxId: string;
  logo?: string;
}
