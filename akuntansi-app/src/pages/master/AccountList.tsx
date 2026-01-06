import React, { useState, useEffect } from 'react';
import { Plus, FileDown, BookOpen, TrendingUp, TrendingDown, Wallet, CreditCard, DollarSign } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { DataTable } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/States';
import { ComingSoonModal } from '../../components/ui/Modal';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';
import { exportToExcel } from '../../utils/exportUtils';
import { Account } from '../../types';

export function AccountList() {
  const { accounts, showToast } = useApp();
  
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [showComingSoon, setShowComingSoon] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleRetry = () => {
    setIsLoading(true);
    setHasError(false);
    setTimeout(() => setIsLoading(false), 800);
  };

  const handleExportExcel = () => {
    const headers = ['Kode', 'Nama Akun', 'Tipe', 'Saldo'];
    const rows = accounts.map(a => [
      a.code,
      a.name,
      getTypeLabel(a.type),
      a.balance,
    ]);
    exportToExcel('Daftar Akun', headers, rows, 'akun');
    showToast('success', 'Berhasil', 'Data berhasil diekspor');
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'asset': return 'Aset';
      case 'liability': return 'Liabilitas';
      case 'equity': return 'Ekuitas';
      case 'revenue': return 'Pendapatan';
      case 'expense': return 'Beban';
      default: return type;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'asset': return <Wallet size={18} />;
      case 'liability': return <CreditCard size={18} />;
      case 'equity': return <DollarSign size={18} />;
      case 'revenue': return <TrendingUp size={18} />;
      case 'expense': return <TrendingDown size={18} />;
      default: return <BookOpen size={18} />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'asset': return 'bg-blue-100 text-blue-600';
      case 'liability': return 'bg-orange-100 text-orange-600';
      case 'equity': return 'bg-purple-100 text-purple-600';
      case 'revenue': return 'bg-success-100 text-success-600';
      case 'expense': return 'bg-danger-100 text-danger-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const columns = [
    {
      key: 'code',
      header: 'Kode',
      sortable: true,
      render: (value: string) => (
        <span className="font-mono font-medium text-gray-900">{value}</span>
      ),
    },
    {
      key: 'name',
      header: 'Nama Akun',
      sortable: true,
      render: (value: string, row: Account) => (
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getTypeColor(row.type)}`}>
            {getTypeIcon(row.type)}
          </div>
          <span className="font-medium text-gray-900">{value}</span>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Tipe',
      sortable: true,
      render: (value: string) => (
        <Badge variant={
          value === 'asset' ? 'primary' :
          value === 'liability' ? 'warning' :
          value === 'equity' ? 'info' :
          value === 'revenue' ? 'success' : 'danger'
        }>
          {getTypeLabel(value)}
        </Badge>
      ),
    },
    {
      key: 'balance',
      header: 'Saldo',
      sortable: true,
      render: (value: number, row: Account) => (
        <span className={`font-semibold ${
          row.type === 'asset' || row.type === 'expense' ? 'text-gray-900' :
          row.type === 'revenue' ? 'text-success-600' : 'text-gray-900'
        }`}>
          {formatCurrency(Math.abs(value))}
        </span>
      ),
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (value: boolean) => (
        <Badge variant={value ? 'success' : 'default'}>
          {value ? 'Aktif' : 'Non-aktif'}
        </Badge>
      ),
    },
  ];

  const filterContent = (
    <div className="space-y-4">
      <div>
        <label className="label">Tipe Akun</label>
        <select className="input">
          <option value="">Semua Tipe</option>
          <option value="asset">Aset</option>
          <option value="liability">Liabilitas</option>
          <option value="equity">Ekuitas</option>
          <option value="revenue">Pendapatan</option>
          <option value="expense">Beban</option>
        </select>
      </div>
      <div>
        <label className="label">Status</label>
        <select className="input">
          <option value="">Semua</option>
          <option value="active">Aktif</option>
          <option value="inactive">Non-aktif</option>
        </select>
      </div>
    </div>
  );

  // Group accounts by type for summary
  const summary = accounts.reduce((acc, account) => {
    acc[account.type] = (acc[account.type] || 0) + Math.abs(account.balance);
    return acc;
  }, {} as Record<string, number>);

  if (hasError) {
    return (
      <>
        <Header title="Daftar Akun" />
        <div className="p-6">
          <ErrorState message="Gagal memuat data akun." onRetry={handleRetry} />
        </div>
      </>
    );
  }

  return (
    <>
      <Header title="Daftar Akun" subtitle="Chart of Accounts" />

      <div className="p-6 space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { type: 'asset', label: 'Aset', icon: <Wallet size={20} /> },
            { type: 'liability', label: 'Liabilitas', icon: <CreditCard size={20} /> },
            { type: 'equity', label: 'Ekuitas', icon: <DollarSign size={20} /> },
            { type: 'revenue', label: 'Pendapatan', icon: <TrendingUp size={20} /> },
            { type: 'expense', label: 'Beban', icon: <TrendingDown size={20} /> },
          ].map(item => (
            <div key={item.type} className="card p-4">
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getTypeColor(item.type)}`}>
                  {item.icon}
                </div>
                <span className="text-sm text-gray-500">{item.label}</span>
              </div>
              <p className="text-lg font-bold text-gray-900">
                {formatCurrency(summary[item.type] || 0)}
              </p>
            </div>
          ))}
        </div>

        {/* Accounts Table */}
        <DataTable
          columns={columns}
          data={accounts}
          keyExtractor={(row) => row.id}
          isLoading={isLoading}
          searchPlaceholder="Cari kode atau nama akun..."
          searchKeys={['code', 'name']}
          emptyState={{
            title: 'Belum Ada Akun',
            description: 'Daftar akun akan ditampilkan di sini.',
          }}
          filterContent={filterContent}
          actions={
            <>
              <Button variant="secondary" leftIcon={<FileDown size={16} />} onClick={handleExportExcel}>
                Export Excel
              </Button>
              <Button leftIcon={<Plus size={16} />} onClick={() => setShowComingSoon(true)}>
                Tambah Akun
              </Button>
            </>
          }
        />
      </div>

      <ComingSoonModal
        isOpen={showComingSoon}
        onClose={() => setShowComingSoon(false)}
        featureName="Tambah/Edit Akun"
      />
    </>
  );
}
