import React, { useState, useEffect, useRef } from 'react';
import { FileDown, FileSpreadsheet, RefreshCw, Calendar, Search } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { Button } from '../../components/ui/Button';
import { TableSkeleton, EmptyState, ErrorState } from '../../components/ui/States';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { exportToPDF, exportToExcel } from '../../utils/exportUtils';

interface LedgerEntry {
  date: string;
  documentNumber: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
}

interface AccountLedger {
  accountCode: string;
  accountName: string;
  openingBalance: number;
  entries: LedgerEntry[];
  closingBalance: number;
}

export function GeneralLedger() {
  const { accounts, company, showToast } = useApp();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const tableRef = useRef<HTMLDivElement>(null);
  
  const [filters, setFilters] = useState({
    startDate: '2025-12-01',
    endDate: '2025-12-31',
    accountId: '',
  });

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Generate mock ledger data
  const generateMockEntries = (accountCode: string, balance: number): LedgerEntry[] => {
    const entries: LedgerEntry[] = [];
    let runningBalance = balance * 0.8;
    
    const mockTransactions = [
      { date: '2025-12-01', docNum: 'JV-2025-0001', desc: 'Saldo awal', debit: balance * 0.8, credit: 0 },
      { date: '2025-12-05', docNum: 'INV-2025-0001', desc: 'Penjualan ke PT ABC', debit: balance * 0.1, credit: 0 },
      { date: '2025-12-10', docNum: 'PAY-2025-0001', desc: 'Pembayaran supplier', debit: 0, credit: balance * 0.05 },
      { date: '2025-12-15', docNum: 'JV-2025-0002', desc: 'Penyesuaian', debit: balance * 0.15, credit: 0 },
    ];

    mockTransactions.forEach(tx => {
      runningBalance = runningBalance + tx.debit - tx.credit;
      entries.push({
        date: tx.date,
        documentNumber: tx.docNum,
        description: tx.desc,
        debit: tx.debit,
        credit: tx.credit,
        balance: runningBalance,
      });
    });

    return entries;
  };

  const selectedAccount = accounts.find(a => a.id === filters.accountId);
  const ledgerData: AccountLedger | null = selectedAccount ? {
    accountCode: selectedAccount.code,
    accountName: selectedAccount.name,
    openingBalance: Math.abs(selectedAccount.balance) * 0.8,
    entries: generateMockEntries(selectedAccount.code, Math.abs(selectedAccount.balance)),
    closingBalance: Math.abs(selectedAccount.balance),
  } : null;

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      await exportToPDF(
        'Buku Besar',
        company,
        `${formatDate(filters.startDate)} - ${formatDate(filters.endDate)}`,
        tableRef.current
      );
      showToast('success', 'Berhasil', 'Laporan berhasil diekspor ke PDF');
    } catch (error) {
      showToast('error', 'Gagal', 'Gagal mengekspor PDF');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportExcel = () => {
    if (!ledgerData) return;
    
    const headers = ['Tanggal', 'Nomor Dokumen', 'Keterangan', 'Debit', 'Kredit', 'Saldo'];
    const rows = ledgerData.entries.map(entry => [
      formatDate(entry.date),
      entry.documentNumber,
      entry.description,
      entry.debit,
      entry.credit,
      entry.balance,
    ]);
    
    exportToExcel(`Buku Besar - ${ledgerData.accountName}`, headers, rows, 'buku-besar');
    showToast('success', 'Berhasil', 'Laporan berhasil diekspor ke Excel');
  };

  const handleRetry = () => {
    setIsLoading(true);
    setHasError(false);
    setTimeout(() => setIsLoading(false), 1000);
  };

  if (hasError) {
    return (
      <>
        <Header title="Buku Besar" subtitle="General Ledger" />
        <div className="p-6">
          <ErrorState message="Gagal memuat data laporan." onRetry={handleRetry} />
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title="Buku Besar"
        subtitle="General Ledger"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              leftIcon={<FileSpreadsheet size={16} />}
              onClick={handleExportExcel}
              disabled={!ledgerData}
            >
              Export Excel
            </Button>
            <Button
              variant="secondary"
              leftIcon={<FileDown size={16} />}
              onClick={handleExportPDF}
              isLoading={isExporting}
              disabled={!ledgerData}
            >
              Export PDF
            </Button>
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {/* Filters */}
        <div className="card p-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="label flex items-center gap-2">
                <Search size={14} /> Akun
              </label>
              <select
                value={filters.accountId}
                onChange={(e) => setFilters({ ...filters, accountId: e.target.value })}
                className="input"
              >
                <option value="">Pilih akun...</option>
                {accounts.map(account => (
                  <option key={account.id} value={account.id}>
                    {account.code} - {account.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label flex items-center gap-2">
                <Calendar size={14} /> Periode
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                  className="input w-40"
                />
                <span className="text-gray-400">s/d</span>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                  className="input w-40"
                />
              </div>
            </div>
            <Button variant="secondary" leftIcon={<RefreshCw size={16} />} onClick={handleRetry}>
              Refresh
            </Button>
          </div>
        </div>

        {/* Report */}
        <div className="card" ref={tableRef}>
          {!filters.accountId ? (
            <EmptyState
              title="Pilih Akun"
              description="Pilih akun dari dropdown di atas untuk melihat buku besar."
            />
          ) : isLoading ? (
            <TableSkeleton rows={10} columns={6} />
          ) : ledgerData ? (
            <>
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {ledgerData.accountCode} - {ledgerData.accountName}
                    </h3>
                    <p className="text-sm text-gray-500">
                      Periode: {formatDate(filters.startDate)} - {formatDate(filters.endDate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Saldo Awal</p>
                    <p className="font-semibold text-gray-900">{formatCurrency(ledgerData.openingBalance)}</p>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Tanggal</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">No. Dokumen</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Keterangan</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Debit</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Kredit</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Saldo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {ledgerData.entries.map((entry, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-600">{formatDate(entry.date)}</td>
                        <td className="px-4 py-3 text-sm font-mono text-primary-600 hover:underline cursor-pointer">
                          {entry.documentNumber}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">{entry.description}</td>
                        <td className="px-4 py-3 text-sm text-right text-gray-700">
                          {entry.debit > 0 ? formatCurrency(entry.debit) : '-'}
                        </td>
                        <td className="px-4 py-3 text-sm text-right text-gray-700">
                          {entry.credit > 0 ? formatCurrency(entry.credit) : '-'}
                        </td>
                        <td className="px-4 py-3 text-sm text-right font-medium text-gray-900">
                          {formatCurrency(entry.balance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-primary-50 border-t-2 border-primary-200">
                    <tr>
                      <td colSpan={5} className="px-4 py-3 text-sm font-bold text-gray-900">Saldo Akhir</td>
                      <td className="px-4 py-3 text-sm text-right font-bold text-primary-700">
                        {formatCurrency(ledgerData.closingBalance)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </>
  );
}
