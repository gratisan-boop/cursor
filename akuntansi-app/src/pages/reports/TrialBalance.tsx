import React, { useState, useEffect, useRef } from 'react';
import { FileDown, FileSpreadsheet, RefreshCw, Calendar, Building2 } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { Button } from '../../components/ui/Button';
import { TableSkeleton, EmptyState, ErrorState } from '../../components/ui/States';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { exportToPDF, exportToExcel } from '../../utils/exportUtils';

interface TrialBalanceRow {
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

export function TrialBalance() {
  const { accounts, company, showToast } = useApp();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const tableRef = useRef<HTMLDivElement>(null);
  
  const [filters, setFilters] = useState({
    startDate: '2025-12-01',
    endDate: '2025-12-31',
    branch: '',
  });

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Generate trial balance data from accounts
  const trialBalanceData: TrialBalanceRow[] = accounts.map(acc => ({
    accountCode: acc.code,
    accountName: acc.name,
    accountType: acc.type,
    openingDebit: acc.type === 'asset' || acc.type === 'expense' ? Math.abs(acc.balance) * 0.9 : 0,
    openingCredit: acc.type === 'liability' || acc.type === 'equity' || acc.type === 'revenue' ? Math.abs(acc.balance) * 0.9 : 0,
    periodDebit: acc.type === 'asset' || acc.type === 'expense' ? Math.abs(acc.balance) * 0.1 : Math.random() * 1000000,
    periodCredit: acc.type === 'liability' || acc.type === 'equity' || acc.type === 'revenue' ? Math.abs(acc.balance) * 0.1 : Math.random() * 1000000,
    closingDebit: acc.type === 'asset' || acc.type === 'expense' ? Math.abs(acc.balance) : 0,
    closingCredit: acc.type === 'liability' || acc.type === 'equity' || acc.type === 'revenue' ? Math.abs(acc.balance) : 0,
  }));

  const totals = trialBalanceData.reduce((acc, row) => ({
    openingDebit: acc.openingDebit + row.openingDebit,
    openingCredit: acc.openingCredit + row.openingCredit,
    periodDebit: acc.periodDebit + row.periodDebit,
    periodCredit: acc.periodCredit + row.periodCredit,
    closingDebit: acc.closingDebit + row.closingDebit,
    closingCredit: acc.closingCredit + row.closingCredit,
  }), { openingDebit: 0, openingCredit: 0, periodDebit: 0, periodCredit: 0, closingDebit: 0, closingCredit: 0 });

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      await exportToPDF(
        'Neraca Saldo',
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
    const headers = ['Kode Akun', 'Nama Akun', 'Saldo Awal (D)', 'Saldo Awal (K)', 'Mutasi (D)', 'Mutasi (K)', 'Saldo Akhir (D)', 'Saldo Akhir (K)'];
    const rows = trialBalanceData.map(row => [
      row.accountCode,
      row.accountName,
      row.openingDebit,
      row.openingCredit,
      row.periodDebit,
      row.periodCredit,
      row.closingDebit,
      row.closingCredit,
    ]);
    // Add totals row
    rows.push(['', 'TOTAL', totals.openingDebit, totals.openingCredit, totals.periodDebit, totals.periodCredit, totals.closingDebit, totals.closingCredit]);
    
    exportToExcel('Neraca Saldo', headers, rows, 'neraca-saldo');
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
        <Header title="Neraca Saldo" subtitle="Trial Balance" />
        <div className="p-6">
          <ErrorState message="Gagal memuat data laporan." onRetry={handleRetry} />
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title="Neraca Saldo"
        subtitle="Trial Balance"
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              leftIcon={<FileSpreadsheet size={16} />}
              onClick={handleExportExcel}
            >
              Export Excel
            </Button>
            <Button
              variant="secondary"
              leftIcon={<FileDown size={16} />}
              onClick={handleExportPDF}
              isLoading={isExporting}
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
            <div>
              <label className="label flex items-center gap-2">
                <Building2 size={14} /> Cabang
              </label>
              <select
                value={filters.branch}
                onChange={(e) => setFilters({ ...filters, branch: e.target.value })}
                className="input w-48"
              >
                <option value="">Semua Cabang</option>
                <option value="hq">Kantor Pusat</option>
                <option value="branch1">Cabang Jakarta</option>
              </select>
            </div>
            <Button variant="secondary" leftIcon={<RefreshCw size={16} />} onClick={handleRetry}>
              Refresh
            </Button>
          </div>
        </div>

        {/* Report Table */}
        <div className="card" ref={tableRef}>
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Neraca Saldo</h3>
            <p className="text-sm text-gray-500">
              Periode: {formatDate(filters.startDate)} - {formatDate(filters.endDate)}
            </p>
          </div>

          {isLoading ? (
            <TableSkeleton rows={10} columns={8} />
          ) : trialBalanceData.length === 0 ? (
            <EmptyState
              title="Tidak Ada Data"
              description="Tidak ada data neraca saldo untuk periode yang dipilih."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase" rowSpan={2}>
                      Kode
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase" rowSpan={2}>
                      Nama Akun
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase border-l border-gray-200" colSpan={2}>
                      Saldo Awal
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase border-l border-gray-200" colSpan={2}>
                      Mutasi Periode
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase border-l border-gray-200" colSpan={2}>
                      Saldo Akhir
                    </th>
                  </tr>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-4 py-2 text-right text-xs font-semibold text-gray-600 border-l border-gray-200">Debit</th>
                    <th className="px-4 py-2 text-right text-xs font-semibold text-gray-600">Kredit</th>
                    <th className="px-4 py-2 text-right text-xs font-semibold text-gray-600 border-l border-gray-200">Debit</th>
                    <th className="px-4 py-2 text-right text-xs font-semibold text-gray-600">Kredit</th>
                    <th className="px-4 py-2 text-right text-xs font-semibold text-gray-600 border-l border-gray-200">Debit</th>
                    <th className="px-4 py-2 text-right text-xs font-semibold text-gray-600">Kredit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {trialBalanceData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-mono text-gray-600">{row.accountCode}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{row.accountName}</td>
                      <td className="px-4 py-3 text-sm text-right text-gray-700 border-l border-gray-100">
                        {row.openingDebit > 0 ? formatCurrency(row.openingDebit) : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-gray-700">
                        {row.openingCredit > 0 ? formatCurrency(row.openingCredit) : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-gray-700 border-l border-gray-100">
                        {row.periodDebit > 0 ? formatCurrency(row.periodDebit) : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-gray-700">
                        {row.periodCredit > 0 ? formatCurrency(row.periodCredit) : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-right font-medium text-gray-900 border-l border-gray-100">
                        {row.closingDebit > 0 ? formatCurrency(row.closingDebit) : '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-right font-medium text-gray-900">
                        {row.closingCredit > 0 ? formatCurrency(row.closingCredit) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-primary-50 border-t-2 border-primary-200">
                  <tr>
                    <td colSpan={2} className="px-4 py-3 text-sm font-bold text-gray-900">TOTAL</td>
                    <td className="px-4 py-3 text-sm text-right font-bold text-gray-900 border-l border-primary-200">
                      {formatCurrency(totals.openingDebit)}
                    </td>
                    <td className="px-4 py-3 text-sm text-right font-bold text-gray-900">
                      {formatCurrency(totals.openingCredit)}
                    </td>
                    <td className="px-4 py-3 text-sm text-right font-bold text-gray-900 border-l border-primary-200">
                      {formatCurrency(totals.periodDebit)}
                    </td>
                    <td className="px-4 py-3 text-sm text-right font-bold text-gray-900">
                      {formatCurrency(totals.periodCredit)}
                    </td>
                    <td className="px-4 py-3 text-sm text-right font-bold text-gray-900 border-l border-primary-200">
                      {formatCurrency(totals.closingDebit)}
                    </td>
                    <td className="px-4 py-3 text-sm text-right font-bold text-gray-900">
                      {formatCurrency(totals.closingCredit)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
