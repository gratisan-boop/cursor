import React, { useState } from 'react';
import {
  Edit,
  FileDown,
  CheckCircle,
  FileText,
  ExternalLink,
  Calendar,
  User,
  Clock,
  Lock,
  Eye,
  X,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/Badge';
import { useApp } from '../../context/AppContext';
import { Invoice } from '../../types';
import { formatCurrency, formatDate, formatDateTime, formatFileSize } from '../../utils/formatters';

interface InvoiceDetailProps {
  invoice: Invoice;
  onEdit: () => void;
  onPost: () => void;
  onExportPDF: () => void;
}

export function InvoiceDetail({ invoice, onEdit, onPost, onExportPDF }: InvoiceDetailProps) {
  const { isPeriodLocked, periods } = useApp();
  const [showPDFViewer, setShowPDFViewer] = useState(false);
  const [selectedAttachment, setSelectedAttachment] = useState<string | null>(null);
  
  const periodLocked = isPeriodLocked(invoice.periodId);
  const period = periods.find(p => p.id === invoice.periodId);
  const canEdit = invoice.status === 'draft' && !periodLocked;
  const canPost = invoice.status === 'draft' && !periodLocked;

  const viewAttachment = (url: string) => {
    setSelectedAttachment(url);
    setShowPDFViewer(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-gray-900">{invoice.number}</h2>
            <StatusBadge status={invoice.status} />
          </div>
          <p className="text-gray-500 mt-1">
            {invoice.type === 'invoice' ? 'Invoice Penjualan' : 'Tagihan Pembelian'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" leftIcon={<FileDown size={16} />} onClick={onExportPDF}>
            Export PDF
          </Button>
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
      {invoice.status === 'posted' && (
        <div className="flex items-center gap-2 p-3 bg-success-50 text-success-700 rounded-lg">
          <Lock size={16} />
          <span className="text-sm">
            Invoice ini sudah diposting dan tidak dapat diedit. Gunakan jurnal penyesuaian jika perlu koreksi.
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

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <User className="text-gray-400 mt-1" size={18} />
            <div>
              <p className="text-sm text-gray-500">
                {invoice.type === 'invoice' ? 'Pelanggan' : 'Supplier'}
              </p>
              <p className="font-medium text-gray-900">{invoice.contactName}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Calendar className="text-gray-400 mt-1" size={18} />
            <div>
              <p className="text-sm text-gray-500">Tanggal</p>
              <p className="font-medium text-gray-900">{formatDate(invoice.date, 'dd MMMM yyyy')}</p>
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <Clock className="text-gray-400 mt-1" size={18} />
            <div>
              <p className="text-sm text-gray-500">Jatuh Tempo</p>
              <p className="font-medium text-gray-900">{formatDate(invoice.dueDate, 'dd MMMM yyyy')}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <FileText className="text-gray-400 mt-1" size={18} />
            <div>
              <p className="text-sm text-gray-500">Periode</p>
              <p className="font-medium text-gray-900">{period?.name || '-'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div>
        <h3 className="font-semibold text-gray-900 mb-3">Item</h3>
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Deskripsi</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Qty</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Harga</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">PPN</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Jumlah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {invoice.items.map(item => (
                <tr key={item.id}>
                  <td className="px-4 py-3 text-sm text-gray-900">{item.description}</td>
                  <td className="px-4 py-3 text-sm text-center text-gray-600">{item.quantity}</td>
                  <td className="px-4 py-3 text-sm text-right text-gray-600">{formatCurrency(item.unitPrice)}</td>
                  <td className="px-4 py-3 text-sm text-center text-gray-600">{item.taxRate}%</td>
                  <td className="px-4 py-3 text-sm text-right font-medium text-gray-900">{formatCurrency(item.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Totals */}
      <div className="flex justify-end">
        <div className="w-72 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-medium">{formatCurrency(invoice.subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">PPN</span>
            <span className="font-medium">{formatCurrency(invoice.taxAmount)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold border-t border-gray-200 pt-2 mt-2">
            <span>Total</span>
            <span className="text-primary-600">{formatCurrency(invoice.total)}</span>
          </div>
        </div>
      </div>

      {/* Notes */}
      {invoice.notes && (
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">Catatan</h3>
          <p className="text-gray-600 bg-gray-50 p-3 rounded-lg">{invoice.notes}</p>
        </div>
      )}

      {/* Attachments */}
      {invoice.attachments.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Lampiran</h3>
          <div className="space-y-2">
            {invoice.attachments.map(att => (
              <div
                key={att.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-danger-100 rounded-lg flex items-center justify-center">
                    <FileText className="text-danger-600" size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{att.fileName}</p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(att.fileSize)} • Diunggah {formatDateTime(att.uploadedAt)}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<Eye size={16} />}
                  onClick={() => viewAttachment(att.url)}
                >
                  Lihat
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Metadata */}
      <div className="pt-4 border-t border-gray-200 text-xs text-gray-500">
        <p>Dibuat: {formatDateTime(invoice.createdAt)}</p>
        <p>Terakhir diubah: {formatDateTime(invoice.updatedAt)}</p>
      </div>

      {/* PDF Viewer Modal */}
      {showPDFViewer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl h-[80vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="font-semibold text-gray-900">Preview Dokumen</h3>
              <button
                onClick={() => setShowPDFViewer(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 p-4 bg-gray-100">
              <div className="h-full flex items-center justify-center bg-white rounded-lg border border-gray-200">
                <div className="text-center">
                  <FileText size={64} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500">Preview PDF</p>
                  <p className="text-sm text-gray-400 mt-1">
                    (Dalam aplikasi produksi, PDF akan ditampilkan di sini)
                  </p>
                  <Button
                    variant="secondary"
                    leftIcon={<ExternalLink size={16} />}
                    className="mt-4"
                    onClick={() => window.open(selectedAttachment || '#', '_blank')}
                  >
                    Buka di Tab Baru
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
