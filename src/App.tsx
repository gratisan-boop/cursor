import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Sidebar } from "./components/Sidebar";
import { ToastProvider } from "./components/Toast";
import { StoreProvider } from "./core/store";
import { DashboardPage } from "./pages/DashboardPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { SettingsPage } from "./pages/SettingsPage";
import { ComingSoonPage } from "./pages/ComingSoonPage";
import { InvoiceListPage } from "./pages/transactions/InvoiceListPage";
import { InvoiceFormPage } from "./pages/transactions/InvoiceFormPage";
import { InvoiceDetailPage } from "./pages/transactions/InvoiceDetailPage";
import { BillListPage } from "./pages/transactions/BillListPage";
import { BillFormPage } from "./pages/transactions/BillFormPage";
import { BillDetailPage } from "./pages/transactions/BillDetailPage";
import { JournalListPage } from "./pages/transactions/JournalListPage";
import { JournalFormPage } from "./pages/transactions/JournalFormPage";
import { JournalDetailPage } from "./pages/transactions/JournalDetailPage";
import { PLReportPage } from "./pages/reports/PLReportPage";
import { BalanceSheetReportPage } from "./pages/reports/BalanceSheetReportPage";
import { CashFlowReportPage } from "./pages/reports/CashFlowReportPage";
import { TrialBalanceReportPage } from "./pages/reports/TrialBalanceReportPage";
import { GeneralLedgerReportPage } from "./pages/reports/GeneralLedgerReportPage";
import { PdfExtractWizardPage } from "./pages/import/PdfExtractWizardPage";

export default function App() {
  return (
    <StoreProvider>
      <ToastProvider>
        <div className="appShell">
          <Sidebar />
          <main className="main">
            <Routes>
              <Route path="/" element={<DashboardPage />} />

              <Route path="/transactions/invoices" element={<InvoiceListPage />} />
              <Route path="/transactions/invoices/new" element={<InvoiceFormPage mode="create" />} />
              <Route path="/transactions/invoices/:id" element={<InvoiceDetailPage />} />
              <Route path="/transactions/invoices/:id/edit" element={<InvoiceFormPage mode="edit" />} />

              <Route path="/transactions/bills" element={<BillListPage />} />
              <Route path="/transactions/bills/new" element={<BillFormPage mode="create" />} />
              <Route path="/transactions/bills/:id" element={<BillDetailPage />} />
              <Route path="/transactions/bills/:id/edit" element={<BillFormPage mode="edit" />} />

              <Route path="/transactions/journals" element={<JournalListPage />} />
              <Route path="/transactions/journals/new" element={<JournalFormPage mode="create" />} />
              <Route path="/transactions/journals/:id" element={<JournalDetailPage />} />
              <Route path="/transactions/journals/:id/edit" element={<JournalFormPage mode="edit" />} />

              <Route path="/import/pdf-extract" element={<PdfExtractWizardPage />} />

              <Route path="/reports/pl" element={<PLReportPage />} />
              <Route path="/reports/balance-sheet" element={<BalanceSheetReportPage />} />
              <Route path="/reports/cash-flow" element={<CashFlowReportPage />} />
              <Route path="/reports/trial-balance" element={<TrialBalanceReportPage />} />
              <Route path="/reports/general-ledger" element={<GeneralLedgerReportPage />} />

              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/coming-soon/:feature" element={<ComingSoonPage />} />

              <Route path="/home" element={<Navigate to="/" replace />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
        </div>
      </ToastProvider>
    </StoreProvider>
  );
}

