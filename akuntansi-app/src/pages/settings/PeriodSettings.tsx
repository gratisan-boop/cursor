import React, { useState } from 'react';
import { Lock, Unlock, Calendar, AlertTriangle, CheckCircle } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { Button } from '../../components/ui/Button';
import { ConfirmModal } from '../../components/ui/Modal';
import { PeriodBadge } from '../../components/ui/Badge';
import { useApp } from '../../context/AppContext';
import { formatDate, formatDateTime } from '../../utils/formatters';
import { AccountingPeriod } from '../../types';

export function PeriodSettings() {
  const { periods, closePeriod, showToast } = useApp();
  const [selectedPeriod, setSelectedPeriod] = useState<AccountingPeriod | null>(null);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const handleClosePeriod = (period: AccountingPeriod) => {
    if (period.isClosed) {
      showToast('warning', 'Periode Sudah Ditutup', 'Periode ini sudah ditutup sebelumnya.');
      return;
    }
    setSelectedPeriod(period);
    setShowCloseConfirm(true);
  };

  const confirmClosePeriod = async () => {
    if (!selectedPeriod) return;
    
    setIsClosing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    closePeriod(selectedPeriod.id);
    setShowCloseConfirm(false);
    setSelectedPeriod(null);
    setIsClosing(false);
  };

  const openPeriods = periods.filter(p => !p.isClosed);
  const closedPeriods = periods.filter(p => p.isClosed);

  return (
    <>
      <Header title="Periode Akuntansi" subtitle="Kelola periode dan penutupan buku" />

      <div className="p-6 space-y-6">
        {/* Warning */}
        <div className="bg-warning-50 border border-warning-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="text-warning-600 mt-0.5" size={20} />
            <div>
              <p className="font-medium text-warning-800">Perhatian Penutupan Periode</p>
              <p className="text-sm text-warning-700 mt-1">
                Setelah periode ditutup, semua transaksi pada periode tersebut tidak dapat diedit atau dihapus. 
                Pastikan semua jurnal sudah sesuai sebelum menutup periode.
              </p>
            </div>
          </div>
        </div>

        {/* Active Periods */}
        <div className="card">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Periode Aktif</h3>
            <p className="text-sm text-gray-500">Periode yang masih dapat menerima transaksi</p>
          </div>
          <div className="divide-y divide-gray-100">
            {openPeriods.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Unlock size={32} className="mx-auto mb-2 text-gray-300" />
                <p>Tidak ada periode aktif</p>
              </div>
            ) : (
              openPeriods.map(period => (
                <div key={period.id} className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center">
                      <Calendar className="text-success-600" size={24} />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{period.name}</p>
                      <p className="text-sm text-gray-500">
                        {formatDate(period.startDate)} - {formatDate(period.endDate)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <PeriodBadge isClosed={period.isClosed} />
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<Lock size={14} />}
                      onClick={() => handleClosePeriod(period)}
                    >
                      Tutup Periode
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Closed Periods */}
        <div className="card">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Periode Tertutup</h3>
            <p className="text-sm text-gray-500">Periode yang sudah dikunci dan tidak dapat diubah</p>
          </div>
          <div className="divide-y divide-gray-100">
            {closedPeriods.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Lock size={32} className="mx-auto mb-2 text-gray-300" />
                <p>Belum ada periode tertutup</p>
              </div>
            ) : (
              closedPeriods.map(period => (
                <div key={period.id} className="p-4 flex items-center justify-between bg-gray-50">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-200 rounded-xl flex items-center justify-center">
                      <Lock className="text-gray-500" size={24} />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{period.name}</p>
                      <p className="text-sm text-gray-500">
                        {formatDate(period.startDate)} - {formatDate(period.endDate)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <PeriodBadge isClosed={period.isClosed} />
                    <p className="text-xs text-gray-500 mt-1">
                      Ditutup: {formatDateTime(period.closedAt || '')} oleh {period.closedBy}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Period Lock Rules */}
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Aturan Penutupan Periode</h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle className="text-success-500 mt-0.5" size={18} />
              <div>
                <p className="font-medium text-gray-900">Transaksi Terkunci</p>
                <p className="text-sm text-gray-500">Semua transaksi (invoice, bill, jurnal) pada periode tertutup tidak dapat diedit atau dihapus</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="text-success-500 mt-0.5" size={18} />
              <div>
                <p className="font-medium text-gray-900">Reversal & Adjustment</p>
                <p className="text-sm text-gray-500">Untuk koreksi, gunakan jurnal penyesuaian atau pembalik pada periode aktif</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="text-success-500 mt-0.5" size={18} />
              <div>
                <p className="font-medium text-gray-900">Tidak Dapat Dibuka Kembali</p>
                <p className="text-sm text-gray-500">Periode yang sudah ditutup tidak dapat dibuka kembali untuk menjaga integritas data</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Close Period Confirmation */}
      <ConfirmModal
        isOpen={showCloseConfirm}
        onClose={() => setShowCloseConfirm(false)}
        onConfirm={confirmClosePeriod}
        title="Tutup Periode?"
        message={`Apakah Anda yakin ingin menutup periode "${selectedPeriod?.name}"? Semua transaksi pada periode ini akan terkunci dan tidak dapat diedit. Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Ya, Tutup Periode"
        variant="warning"
        isLoading={isClosing}
      />
    </>
  );
}
