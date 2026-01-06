import React from 'react';
import {
  Edit,
  CheckCircle,
  Calendar,
  Lock,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { StatusBadge, Badge } from '../../components/ui/Badge';
import { useApp } from '../../context/AppContext';
import { JournalEntry } from '../../types';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';

interface JournalDetailProps {
  journal: JournalEntry;
  onEdit: () => void;
  onPost: () => void;
}

export function JournalDetail({ journal, onEdit, onPost }: JournalDetailProps) {
  const { isPeriodLocked, periods } = useApp();
  
  const periodLocked = isPeriodLocked(journal.periodId);
  const period = periods.find(p => p.id === journal.periodId);
  const canEdit = journal.status === 'draft' && !periodLocked;
  const canPost = journal.status === 'draft' && !periodLocked && journal.isBalanced;

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'general': return 'Jurnal Umum';
      case 'adjustment': return 'Jurnal Penyesuaian';
      case 'reversal': return 'Jurnal Pembalik';
      default: return type;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-gray-900">{journal.number}</h2>
            <StatusBadge status={journal.status} />
            <Badge
              variant={journal.type === 'general' ? 'primary' : journal.type === 'adjustment' ? 'warning' : 'info'}
            >
              {getTypeLabel(journal.type)}
            </Badge>
          </div>
          <p className="text-gray-500 mt-1">{journal.description}</p>
        </div>
        <div className="flex items-center gap-2">
          {canEdit && (
            <Button variant="secondary" leftIcon={<Edit size={16} />} onClick={onEdit}>
              Edit
            </Button>
          )}
          {canPost && (
            <Button leftIcon={<CheckCircle size={16} />} onClick={onPost}>
              Posting
            </Button>
          )}
        </div>
      </div>

      {/* Status Messages */}
      {journal.status === 'posted' && (
        <div className="flex items-center gap-2 p-3 bg-success-50 text-success-700 rounded-lg">
          <Lock size={16} />
          <span className="text-sm">
            Jurnal ini sudah diposting dan tidak dapat diedit. Buat jurnal penyesuaian atau pembalik jika perlu koreksi.
          </span>
        </div>
      )}
      
      {periodLocked && (
        <div className="flex items-center gap-2 p-3 bg-warning-50 text-warning-700 rounded-lg">
          <Lock size={16} />
          <span className="text-sm">
            Periode {period?.name} sudah ditutup. Transaksi tidak dapat diubah.
          </span>
        </div>
      )}

      {!journal.isBalanced && (
        <div className="flex items-center gap-2 p-3 bg-danger-50 text-danger-700 rounded-lg">
          <AlertTriangle size={16} />
          <span className="text-sm">
            Jurnal tidak seimbang! Total debit ({formatCurrency(journal.totalDebit)}) tidak sama dengan total kredit ({formatCurrency(journal.totalCredit)}).
          </span>
        </div>
      )}

      {/* Details */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-start gap-3">
          <Calendar className="text-gray-400 mt-1" size={18} />
          <div>
            <p className="text-sm text-gray-500">Tanggal</p>
            <p className="font-medium text-gray-900">{formatDate(journal.date, 'dd MMMM yyyy')}</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Calendar className="text-gray-400 mt-1" size={18} />
          <div>
            <p className="text-sm text-gray-500">Periode</p>
            <p className="font-medium text-gray-900">{period?.name || '-'}</p>
          </div>
        </div>
      </div>

      {/* Journal Lines Table */}
      <div>
        <h3 className="font-semibold text-gray-900 mb-3">Baris Jurnal</h3>
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Kode Akun</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Nama Akun</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Keterangan</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Debit</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Kredit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {journal.lines.map(line => (
                <tr key={line.id}>
                  <td className="px-4 py-3 text-sm font-mono text-gray-600">{line.accountCode}</td>
                  <td className="px-4 py-3 text-sm text-gray-900">{line.accountName}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{line.description || '-'}</td>
                  <td className="px-4 py-3 text-sm text-right font-medium text-gray-900">
                    {line.debit > 0 ? formatCurrency(line.debit) : '-'}
                  </td>
                  <td className="px-4 py-3 text-sm text-right font-medium text-gray-900">
                    {line.credit > 0 ? formatCurrency(line.credit) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-50 border-t-2 border-gray-200">
              <tr>
                <td colSpan={3} className="px-4 py-3 text-right font-semibold text-gray-700">
                  Total
                </td>
                <td className="px-4 py-3 text-right font-bold text-gray-900">
                  {formatCurrency(journal.totalDebit)}
                </td>
                <td className="px-4 py-3 text-right font-bold text-gray-900">
                  {formatCurrency(journal.totalCredit)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Balance Check */}
      <div className={`p-4 rounded-lg flex items-center justify-between ${
        journal.isBalanced ? 'bg-success-50 border border-success-200' : 'bg-danger-50 border border-danger-200'
      }`}>
        <div className="flex items-center gap-3">
          {journal.isBalanced ? (
            <CheckCircle className="text-success-600" size={24} />
          ) : (
            <AlertTriangle className="text-danger-500" size={24} />
          )}
          <div>
            <p className={`font-medium ${journal.isBalanced ? 'text-success-700' : 'text-danger-700'}`}>
              {journal.isBalanced ? 'Jurnal Seimbang' : 'Jurnal Tidak Seimbang'}
            </p>
            {!journal.isBalanced && (
              <p className="text-sm text-danger-600">
                Selisih: {formatCurrency(Math.abs(journal.totalDebit - journal.totalCredit))}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Metadata */}
      <div className="pt-4 border-t border-gray-200 text-xs text-gray-500">
        <p>Dibuat: {formatDateTime(journal.createdAt)}</p>
        <p>Terakhir diubah: {formatDateTime(journal.updatedAt)}</p>
      </div>
    </div>
  );
}
