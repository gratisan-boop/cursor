import React, { useState, useEffect, useRef } from 'react';
import { FileDown, FileSpreadsheet, RefreshCw, Calendar, Building2 } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { Button } from '../../components/ui/Button';
import { TableSkeleton, ErrorState } from '../../components/ui/States';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { exportToPDF, exportToExcel } from '../../utils/exportUtils';

interface BalanceSheetRow {
  accountCode: string;
  accountName: string;
  amount: number;
  level: number;
  isHeader?: boolean;
  isTotal?: boolean;
}

export function BalanceSheet() {
  const { company, showToast } = useApp();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const tableRef = useRef<HTMLDivElement>(null);
  
  const [filters, setFilters] = useState({
    date: '2025-12-31',
    branch: '',
  });

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Mock balance sheet data
  const assetsData: BalanceSheetRow[] = [
    { accountCode: '', accountName: 'ASET', amount: 0, level: 0, isHeader: true },
    { accountCode: '', accountName: 'Aset Lancar', amount: 0, level: 0, isHeader: true },
    { accountCode: '1-1000', accountName: 'Kas', amount: 50000000, level: 1 },
    { accountCode: '1-1100', accountName: 'Bank BCA', amount: 250000000, level: 1 },
    { accountCode: '1-1200', accountName: 'Piutang Usaha', amount: 75000000, level: 1 },
    { accountCode: '1-2000', accountName: 'Persediaan', amount: 100000000, level: 1 },
    { accountCode: '', accountName: 'Total Aset Lancar', amount: 475000000, level: 0, isTotal: true },
    { accountCode: '', accountName: '', amount: 0, level: 0 },
    { accountCode: '', accountName: 'Aset Tetap', amount: 0, level: 0, isHeader: true },
    { accountCode: '1-3000', accountName: 'Aset Tetap', amount: 500000000, level: 1 },
    { accountCode: '1-3100', accountName: 'Akumulasi Penyusutan', amount: -50000000, level: 1 },
    { accountCode: '', accountName: 'Total Aset Tetap', amount: 450000000, level: 0, isTotal: true },
    { accountCode: '', accountName: '', amount: 0, level: 0 },
    { accountCode: '', accountName: 'TOTAL ASET', amount: 925000000, level: 0, isTotal: true },
  ];

  const liabilitiesEquityData: BalanceSheetRow[] = [
    { accountCode: '', accountName: 'LIABILITAS', amount: 0, level: 0, isHeader: true },
    { accountCode: '', accountName: 'Liabilitas Jangka Pendek', amount: 0, level: 0, isHeader: true },
    { accountCode: '2-1000', accountName: 'Utang Usaha', amount: 45000000, level: 1 },
    { accountCode: '2-1100', accountName: 'Utang Pajak', amount: 15000000, level: 1 },
    { accountCode: '', accountName: 'Total Liabilitas Jangka Pendek', amount: 60000000, level: 0, isTotal: true },
    { accountCode: '', accountName: '', amount: 0, level: 0 },
    { accountCode: '', accountName: 'Liabilitas Jangka Panjang', amount: 0, level: 0, isHeader: true },
    { accountCode: '2-2000', accountName: 'Utang Bank', amount: 200000000, level: 1 },
    { accountCode: '', accountName: 'Total Liabilitas Jangka Panjang', amount: 200000000, level: 0, isTotal: true },
    { accountCode: '', accountName: '', amount: 0, level: 0 },
    { accountCode: '', accountName: 'TOTAL LIABILITAS', amount: 260000000, level: 0, isTotal: true },
    { accountCode: '', accountName: '', amount: 0, level: 0 },
    { accountCode: '', accountName: 'EKUITAS', amount: 0, level: 0, isHeader: true },
    { accountCode: '3-1000', accountName: 'Modal Disetor', amount: 500000000, level: 1 },
    { accountCode: '3-2000', accountName: 'Laba Ditahan', amount: 165000000, level: 1 },
    { accountCode: '', accountName: 'TOTAL EKUITAS', amount: 665000000, level: 0, isTotal: true },
    { accountCode: '', accountName: '', amount: 0, level: 0 },
    { accountCode: '', accountName: 'TOTAL LIABILITAS & EKUITAS', amount: 925000000, level: 0, isTotal: true },
  ];

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      await exportToPDF('Neraca', company, `Per ${formatDate(filters.date)}`, tableRef.current);
      showToast('success', 'Berhasil', 'Laporan berhasil diekspor ke PDF');
    } catch (error) {
      showToast('error', 'Gagal', 'Gagal mengekspor PDF');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportExcel = () => {
    const headers = ['Kode Akun', 'Nama Akun', 'Jumlah'];
    const rows = [...assetsData, ...liabilitiesEquityData]
      .filter(row => row.accountName)
      .map(row => [row.accountCode, row.accountName, row.amount]);
    
    exportToExcel('Neraca', headers, rows, 'neraca');
    showToast('success', 'Berhasil', 'Laporan berhasil diekspor ke Excel');
  };

  const handleRetry = () => {
    setIsLoading(true);
    setHasError(false);
    setTimeout(() => setIsLoading(false), 1000);
  };

  const renderRows = (data: BalanceSheetRow[]) => (
    data.map((row, idx) => (
      <tr
        key={idx}
        className={`
          ${row.isHeader ? 'bg-gray-100' : ''}
          ${row.isTotal ? 'bg-gray-50 font-semibold border-t border-gray-200' : ''}
          ${!row.accountName ? 'h-2' : ''}
        `}
      >
        <td className="px-4 py-2 text-sm font-mono text-gray-600">{row.accountCode}</td>
        <td className={`px-4 py-2 text-sm ${row.level > 0 ? 'pl-8' : ''} ${row.isHeader ? 'font-semibold text-gray-700' : ''}`}>
          {row.accountName}
        </td>
        <td className={`px-4 py-2 text-sm text-right ${row.isTotal ? 'font-semibold' : ''}`}>
          {row.amount !== 0 ? formatCurrency(row.amount) : ''}
        </td>
      </tr>
    ))
  );

  if (hasError) {
    return (
      <>
        <Header title="Neraca" subtitle="Balance Sheet" />
        <div className="p-6">
          <ErrorState message="Gagal memuat data laporan." onRetry={handleRetry} />
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title="Neraca"
        subtitle="Balance Sheet"
        actions={
          <div className="flex items-center gap-2">
            <Button variant="secondary" leftIcon={<FileSpreadsheet size={16} />} onClick={handleExportExcel}>
              Export Excel
            </Button>
            <Button variant="secondary" leftIcon={<FileDown size={16} />} onClick={handleExportPDF} isLoading={isExporting}>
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
                <Calendar size={14} /> Per Tanggal
              </label>
              <input
                type="date"
                value={filters.date}
                onChange={(e) => setFilters({ ...filters, date: e.target.value })}
                className="input w-40"
              />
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
            <h3 className="font-semibold text-gray-900">Neraca</h3>
            <p className="text-sm text-gray-500">Per {formatDate(filters.date)}</p>
          </div>

          {isLoading ? (
            <TableSkeleton rows={20} columns={3} />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 divide-x divide-gray-200">
              {/* Assets */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-primary-50 border-b border-primary-200">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase" colSpan={3}>
                        ASET
                      </th>
                    </tr>
                  </thead>
                  <tbody>{renderRows(assetsData)}</tbody>
                </table>
              </div>

              {/* Liabilities & Equity */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-primary-50 border-b border-primary-200">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-primary-700 uppercase" colSpan={3}>
                        LIABILITAS & EKUITAS
                      </th>
                    </tr>
                  </thead>
                  <tbody>{renderRows(liabilitiesEquityData)}</tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
