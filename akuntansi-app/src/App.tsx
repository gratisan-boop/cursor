import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/layout/Layout';

// Pages
import { Dashboard } from './pages/dashboard/Dashboard';
import { InvoiceList } from './pages/transactions/InvoiceList';
import { BillList } from './pages/transactions/BillList';
import { JournalList } from './pages/transactions/JournalList';
import { PDFAttachment } from './pages/pdf-import/PDFAttachment';
import { PDFExtract } from './pages/pdf-import/PDFExtract';
import { TrialBalance } from './pages/reports/TrialBalance';
import { BalanceSheet } from './pages/reports/BalanceSheet';
import { IncomeStatement } from './pages/reports/IncomeStatement';
import { GeneralLedger } from './pages/reports/GeneralLedger';
import { AccountList } from './pages/master/AccountList';
import { ContactList } from './pages/master/ContactList';
import { CompanySettings } from './pages/settings/CompanySettings';
import { PeriodSettings } from './pages/settings/PeriodSettings';

// Coming Soon Page
function ComingSoon({ title }: { title: string }) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-4xl">🚀</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
        <p className="text-gray-500 max-w-md">
          Fitur ini sedang dalam pengembangan dan akan segera tersedia. 
          Pantau terus update terbaru kami!
        </p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            {/* Dashboard */}
            <Route path="/" element={<Dashboard />} />
            
            {/* Transactions */}
            <Route path="/invoices" element={<InvoiceList />} />
            <Route path="/bills" element={<BillList />} />
            <Route path="/journals" element={<JournalList />} />
            <Route path="/payments" element={<ComingSoon title="Pembayaran" />} />
            
            {/* PDF Import */}
            <Route path="/pdf-import/attachment" element={<PDFAttachment />} />
            <Route path="/pdf-import/extract" element={<PDFExtract />} />
            
            {/* Reports */}
            <Route path="/reports/trial-balance" element={<TrialBalance />} />
            <Route path="/reports/balance-sheet" element={<BalanceSheet />} />
            <Route path="/reports/income-statement" element={<IncomeStatement />} />
            <Route path="/reports/cash-flow" element={<ComingSoon title="Laporan Arus Kas" />} />
            <Route path="/reports/general-ledger" element={<GeneralLedger />} />
            
            {/* Master Data */}
            <Route path="/accounts" element={<AccountList />} />
            <Route path="/contacts" element={<ContactList />} />
            <Route path="/products" element={<ComingSoon title="Produk/Jasa" />} />
            <Route path="/taxes" element={<ComingSoon title="Pajak" />} />
            
            {/* Settings */}
            <Route path="/settings/company" element={<CompanySettings />} />
            <Route path="/settings/periods" element={<PeriodSettings />} />
            
            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
}
