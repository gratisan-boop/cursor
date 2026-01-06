import React, { useState, useEffect, useRef } from 'react';
import { FileDown, FileSpreadsheet, RefreshCw, Calendar, Building2 } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { Button } from '../../components/ui/Button';
import { TableSkeleton, EmptyState, ErrorState } from '../../components/ui/States';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { exportToPDF, exportToExcel } from '../../utils/exportUtils';

interface IncomeStatementRow {
  accountCode: string;
  accountName: string;
  amount: number;
  level: number;
  isTotal?: boolean;
  isGrandTotal?: boolean;
}

export function IncomeStatement() {
  const { company, showToast } = useApp();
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

  // Mock income statement data
  const incomeData: IncomeStatementRow[] = [
    { accountCode: '', accountName: 'PENDAPATAN', amount: 0, level: 0, isTotal: true },
    { accountCode: '4-1000', accountName: 'Pendapatan Penjualan', amount: 350000000, level: 1 },
    { accountCode: '4-2000', accountName: 'Pendapatan Jasa', amount: 50000000, level: 1 },
    { accountCode: '', accountName: 'Total Pendapatan', amount: 400000000, level: 0, isTotal: true },
    { accountCode: '', accountName: '', amount: 0, level: 0 },
    { accountCode: '', accountName: 'BEBAN', amount: 0, level: 0, isTotal: true },
    { accountCode: '5-1000', accountName: 'Harga Pokok Penjualan', amount: 175000000, level: 1 },
    { accountCode: '', accountName: 'Laba Kotor', amount: 225000000, level: 0, isTotal: true },
    { accountCode: '', accountName: '', amount: 0, level: 0 },
    { accountCode: '', accountName: 'BEBAN OPERASIONAL', amount: 0, level: 0, isTotal: true },
    { accountCode: '5-2000', accountName: 'Beban Gaji', amount: 60000000, level: 1 },
    { accountCode: '5-3000', accountName: 'Beban Sewa', amount: 24000000, level: 1 },
    { accountCode: '5-4000', accountName: 'Beban Utilitas', amount: 6000000, level: 1 },
    { accountCode: '5-5000', accountName: 'Beban Penyusutan', amount: 10000000, level: 1 },
    { accountCode: '', accountName: 'Total Beban Operasional', amount: 100000000, level: 0, isTotal: true },
    { accountCode: '', accountName: '', amount: 0, level: 0 },
    { accountCode: '', accountName: 'LABA BERSIH', amount: 125000000, level: 0, isGrandTotal: true },
  ];

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      await exportToPDF(
        'Laporan Laba Rugi',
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
    const headers = ['Kode Akun', 'Nama Akun', 'Jumlah'];
    const rows = incomeData.filter(row => row.accountName).map(row => [
      row.accountCode,
      row.accountName,
      row.amount,
    ]);
    
    exportToExcel('Laporan Laba Rugi', headers, rows, 'laba-rugi');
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
        <Header title="Laporan Laba Rugi" subtitle="Income Statement" />
        <div className="p-6">
          <ErrorState message="Gagal memuat data laporan." onRetry={handleRetry} />
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title="Laporan Laba Rugi"
        subtitle="Income Statement"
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
              </select>
            </div>
            <Button variant="secondary" leftIcon={<RefreshCw size={16} />} onClick={handleRetry}>
              Refresh
            </Button>
          </div>
        </div>

        {/* Report */}
        <div className="card" ref={tableRef}>
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Laporan Laba Rugi</h3>
            <p className="text-sm text-gray-500">
              Periode: {formatDate(filters.startDate)} - {formatDate(filters.endDate)}
            </p>
          </div>

          {isLoading ? (
            <TableSkeleton rows={15} columns={3} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase w-32">Kode</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Keterangan</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase w-48">Jumlah</th>
                  </tr>
                </thead>
                <tbody>
                  {incomeData.map((row, idx) => (
                    <tr
                      key={idx}
                      className={`
                        ${row.isGrandTotal ? 'bg-primary-50 border-t-2 border-primary-200' : ''}
                        ${row.isTotal && !row.isGrandTotal ? 'bg-gray-50 font-semibold' : ''}
                        ${!row.accountName ? 'h-4' : ''}
                      `}
                    >
                      <td className="px-4 py-2 text-sm font-mono text-gray-600">{row.accountCode}</td>
                      <td className={`px-4 py-2 text-sm ${row.level > 0 ? 'pl-8' : ''} ${row.isGrandTotal ? 'font-bold text-primary-700' : ''}`}>
                        {row.accountName}
                      </td>
                      <td className={`px-4 py-2 text-sm text-right ${row.isGrandTotal ? 'font-bold text-primary-700 text-lg' : row.isTotal ? 'font-semibold' : ''}`}>
                        {row.amount > 0 ? formatCurrency(row.amount) : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
