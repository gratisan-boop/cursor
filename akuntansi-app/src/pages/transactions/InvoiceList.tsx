import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Eye,
  Edit,
  Trash2,
  MoreVertical,
  FileDown,
  CheckCircle,
  Upload,
  FileText,
} from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { DataTable } from '../../components/ui/Table';
import { Modal, ConfirmModal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/Badge';
import { Button, IconButton } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/States';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { exportInvoicePDF, exportToExcel } from '../../utils/exportUtils';
import { Invoice } from '../../types';
import { InvoiceForm } from './InvoiceForm';
import { InvoiceDetail } from './InvoiceDetail';

export function InvoiceList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { invoices, deleteInvoice, postInvoice, company, showToast, isPeriodLocked } = useApp();
  
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showPostConfirm, setShowPostConfirm] = useState(false);
  const [actionMenuId, setActionMenuId] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    
    if (searchParams.get('action') === 'new') {
      setShowForm(true);
      setSearchParams({});
    }
    
    return () => clearTimeout(timer);
  }, [searchParams, setSearchParams]);

  const handleRetry = () => {
    setIsLoading(true);
    setHasError(false);
    setTimeout(() => setIsLoading(false), 800);
  };

  const handleView = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setShowDetail(true);
    setActionMenuId(null);
  };

  const handleEdit = (invoice: Invoice) => {
    if (invoice.status === 'posted') {
      showToast('warning', 'Tidak Dapat Diedit', 'Invoice yang sudah diposting tidak dapat diedit.');
      return;
    }
    if (isPeriodLocked(invoice.periodId)) {
      showToast('warning', 'Periode Terkunci', 'Periode akuntansi sudah ditutup.');
      return;
    }
    setSelectedInvoice(invoice);
    setShowForm(true);
    setActionMenuId(null);
  };

  const handleDelete = (invoice: Invoice) => {
    if (invoice.status === 'posted') {
      showToast('warning', 'Tidak Dapat Dihapus', 'Invoice yang sudah diposting tidak dapat dihapus.');
      return;
    }
    setSelectedInvoice(invoice);
    setShowDeleteConfirm(true);
    setActionMenuId(null);
  };

  const handlePost = (invoice: Invoice) => {
    if (invoice.status === 'posted') return;
    setSelectedInvoice(invoice);
    setShowPostConfirm(true);
    setActionMenuId(null);
  };

  const confirmDelete = () => {
    if (selectedInvoice) {
      deleteInvoice(selectedInvoice.id);
      setShowDeleteConfirm(false);
      setSelectedInvoice(null);
    }
  };

  const confirmPost = () => {
    if (selectedInvoice) {
      postInvoice(selectedInvoice.id);
      setShowPostConfirm(false);
      setSelectedInvoice(null);
    }
  };

  const handleExportPDF = async (invoice: Invoice) => {
    try {
      setIsExporting(true);
      await exportInvoicePDF(invoice, company);
      showToast('success', 'Berhasil', 'Invoice berhasil diekspor ke PDF');
    } catch (error) {
      showToast('error', 'Gagal', 'Gagal mengekspor PDF');
    } finally {
      setIsExporting(false);
      setActionMenuId(null);
    }
  };

  const handleExportAllExcel = () => {
    const headers = ['Nomor', 'Pelanggan', 'Tanggal', 'Jatuh Tempo', 'Total', 'Status'];
    const rows = invoices.map(inv => [
      inv.number,
      inv.contactName,
      formatDate(inv.date),
      formatDate(inv.dueDate),
      inv.total,
      inv.status,
    ]);
    exportToExcel('Daftar Invoice', headers, rows, 'invoices');
    showToast('success', 'Berhasil', 'Data berhasil diekspor ke Excel');
  };

  const columns = [
    {
      key: 'number',
      header: 'Nomor Invoice',
      sortable: true,
      render: (value: string, row: Invoice) => (
        <div className="flex items-center gap-2">
          <span className="font-medium text-gray-900">{value}</span>
          {row.attachments.length > 0 && (
            <span className="text-gray-400" title="Memiliki lampiran">
              <FileText size={14} />
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'contactName',
      header: 'Pelanggan',
      sortable: true,
    },
    {
      key: 'date',
      header: 'Tanggal',
      sortable: true,
      render: (value: string) => formatDate(value),
    },
    {
      key: 'dueDate',
      header: 'Jatuh Tempo',
      sortable: true,
      render: (value: string) => formatDate(value),
    },
    {
      key: 'total',
      header: 'Total',
      sortable: true,
      render: (value: number) => (
        <span className="font-semibold text-gray-900">{formatCurrency(value)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (value: 'draft' | 'posted' | 'void') => <StatusBadge status={value} />,
    },
    {
      key: 'actions',
      header: '',
      width: 'w-16',
      render: (_: any, row: Invoice) => (
        <div className="relative">
          <IconButton
            icon={<MoreVertical size={16} />}
            onClick={(e) => {
              e.stopPropagation();
              setActionMenuId(actionMenuId === row.id ? null : row.id);
            }}
          />
          {actionMenuId === row.id && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setActionMenuId(null)}
              />
              <div className="absolute right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
                <button
                  onClick={() => handleView(row)}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Eye size={16} />
                  Lihat Detail
                </button>
                {row.status === 'draft' && (
                  <>
                    <button
                      onClick={() => handleEdit(row)}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <Edit size={16} />
                      Edit
                    </button>
                    <button
                      onClick={() => handlePost(row)}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-success-600 hover:bg-success-50"
                    >
                      <CheckCircle size={16} />
                      Posting
                    </button>
                  </>
                )}
                <button
                  onClick={() => handleExportPDF(row)}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <FileDown size={16} />
                  Export PDF
                </button>
                {row.status === 'draft' && (
                  <button
                    onClick={() => handleDelete(row)}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-danger-600 hover:bg-danger-50"
                  >
                    <Trash2 size={16} />
                    Hapus
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      ),
    },
  ];

  const filterContent = (
    <div className="space-y-4">
      <div>
        <label className="label">Status</label>
        <select className="input">
          <option value="">Semua Status</option>
          <option value="draft">Draft</option>
          <option value="posted">Posted</option>
        </select>
      </div>
      <div>
        <label className="label">Pelanggan</label>
        <select className="input">
          <option value="">Semua Pelanggan</option>
          <option value="1">PT Sukses Makmur</option>
          <option value="2">CV Jaya Abadi</option>
          <option value="3">PT Mitra Sejahtera</option>
        </select>
      </div>
      <div>
        <label className="label">Tanggal</label>
        <div className="grid grid-cols-2 gap-2">
          <input type="date" className="input" placeholder="Dari" />
          <input type="date" className="input" placeholder="Sampai" />
        </div>
      </div>
      <div>
        <label className="label">Rentang Nilai</label>
        <div className="grid grid-cols-2 gap-2">
          <input type="number" className="input" placeholder="Min" />
          <input type="number" className="input" placeholder="Max" />
        </div>
      </div>
    </div>
  );

  if (hasError) {
    return (
      <>
        <Header title="Invoice Penjualan" />
        <div className="p-6">
          <ErrorState
            message="Gagal memuat data invoice. Silakan coba lagi."
            onRetry={handleRetry}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title="Invoice Penjualan"
        subtitle="Kelola invoice dan tagihan ke pelanggan"
      />

      <div className="p-6">
        <DataTable
          columns={columns}
          data={invoices}
          keyExtractor={(row) => row.id}
          isLoading={isLoading}
          searchPlaceholder="Cari nomor invoice, pelanggan..."
          searchKeys={['number', 'contactName']}
          onRowClick={handleView}
          emptyState={{
            title: 'Belum Ada Invoice',
            description: 'Mulai buat invoice pertama Anda untuk mencatat penjualan.',
            action: {
              label: 'Buat Invoice',
              onClick: () => setShowForm(true),
            },
          }}
          filterContent={filterContent}
          actions={
            <>
              <Button
                variant="secondary"
                leftIcon={<FileDown size={16} />}
                onClick={handleExportAllExcel}
              >
                Export Excel
              </Button>
              <Button
                leftIcon={<Plus size={16} />}
                onClick={() => {
                  setSelectedInvoice(null);
                  setShowForm(true);
                }}
              >
                Buat Invoice
              </Button>
            </>
          }
        />
      </div>

      {/* Invoice Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setSelectedInvoice(null);
        }}
        title={selectedInvoice ? 'Edit Invoice' : 'Buat Invoice Baru'}
        subtitle="Lengkapi informasi invoice di bawah ini"
        size="xl"
      >
        <InvoiceForm
          invoice={selectedInvoice}
          type="invoice"
          onClose={() => {
            setShowForm(false);
            setSelectedInvoice(null);
          }}
        />
      </Modal>

      {/* Invoice Detail Modal */}
      <Modal
        isOpen={showDetail}
        onClose={() => {
          setShowDetail(false);
          setSelectedInvoice(null);
        }}
        title="Detail Invoice"
        size="xl"
      >
        {selectedInvoice && (
          <InvoiceDetail
            invoice={selectedInvoice}
            onEdit={() => {
              setShowDetail(false);
              handleEdit(selectedInvoice);
            }}
            onPost={() => {
              setShowDetail(false);
              handlePost(selectedInvoice);
            }}
            onExportPDF={() => handleExportPDF(selectedInvoice)}
          />
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={confirmDelete}
        title="Hapus Invoice"
        message={`Apakah Anda yakin ingin menghapus invoice ${selectedInvoice?.number}? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Hapus"
        variant="danger"
      />

      {/* Post Confirmation */}
      <ConfirmModal
        isOpen={showPostConfirm}
        onClose={() => setShowPostConfirm(false)}
        onConfirm={confirmPost}
        title="Posting Invoice"
        message={`Apakah Anda yakin ingin memposting invoice ${selectedInvoice?.number}? Invoice yang sudah diposting tidak dapat diedit atau dihapus.`}
        confirmText="Posting"
        variant="info"
      />
    </>
  );
}
