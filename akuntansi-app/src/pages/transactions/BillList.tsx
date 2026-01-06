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

export function BillList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { bills, deleteInvoice, postInvoice, company, showToast, isPeriodLocked } = useApp();
  
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [selectedBill, setSelectedBill] = useState<Invoice | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showPostConfirm, setShowPostConfirm] = useState(false);
  const [actionMenuId, setActionMenuId] = useState<string | null>(null);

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

  const handleView = (bill: Invoice) => {
    setSelectedBill(bill);
    setShowDetail(true);
    setActionMenuId(null);
  };

  const handleEdit = (bill: Invoice) => {
    if (bill.status === 'posted') {
      showToast('warning', 'Tidak Dapat Diedit', 'Tagihan yang sudah diposting tidak dapat diedit.');
      return;
    }
    if (isPeriodLocked(bill.periodId)) {
      showToast('warning', 'Periode Terkunci', 'Periode akuntansi sudah ditutup.');
      return;
    }
    setSelectedBill(bill);
    setShowForm(true);
    setActionMenuId(null);
  };

  const handleDelete = (bill: Invoice) => {
    if (bill.status === 'posted') {
      showToast('warning', 'Tidak Dapat Dihapus', 'Tagihan yang sudah diposting tidak dapat dihapus.');
      return;
    }
    setSelectedBill(bill);
    setShowDeleteConfirm(true);
    setActionMenuId(null);
  };

  const handlePost = (bill: Invoice) => {
    if (bill.status === 'posted') return;
    setSelectedBill(bill);
    setShowPostConfirm(true);
    setActionMenuId(null);
  };

  const confirmDelete = () => {
    if (selectedBill) {
      deleteInvoice(selectedBill.id);
      setShowDeleteConfirm(false);
      setSelectedBill(null);
    }
  };

  const confirmPost = () => {
    if (selectedBill) {
      postInvoice(selectedBill.id);
      setShowPostConfirm(false);
      setSelectedBill(null);
    }
  };

  const handleExportPDF = async (bill: Invoice) => {
    try {
      await exportInvoicePDF(bill, company);
      showToast('success', 'Berhasil', 'Tagihan berhasil diekspor ke PDF');
    } catch (error) {
      showToast('error', 'Gagal', 'Gagal mengekspor PDF');
    }
    setActionMenuId(null);
  };

  const handleExportAllExcel = () => {
    const headers = ['Nomor', 'Supplier', 'Tanggal', 'Jatuh Tempo', 'Total', 'Status'];
    const rows = bills.map(bill => [
      bill.number,
      bill.contactName,
      formatDate(bill.date),
      formatDate(bill.dueDate),
      bill.total,
      bill.status,
    ]);
    exportToExcel('Daftar Tagihan', headers, rows, 'bills');
    showToast('success', 'Berhasil', 'Data berhasil diekspor ke Excel');
  };

  const columns = [
    {
      key: 'number',
      header: 'Nomor Tagihan',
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
      header: 'Supplier',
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
        <span className="font-semibold text-danger-600">{formatCurrency(value)}</span>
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
        <label className="label">Supplier</label>
        <select className="input">
          <option value="">Semua Supplier</option>
          <option value="4">PT Supplier Utama</option>
          <option value="5">CV Material Indo</option>
          <option value="6">PT Logistik Express</option>
        </select>
      </div>
      <div>
        <label className="label">Tanggal</label>
        <div className="grid grid-cols-2 gap-2">
          <input type="date" className="input" placeholder="Dari" />
          <input type="date" className="input" placeholder="Sampai" />
        </div>
      </div>
    </div>
  );

  if (hasError) {
    return (
      <>
        <Header title="Tagihan Pembelian" />
        <div className="p-6">
          <ErrorState
            message="Gagal memuat data tagihan. Silakan coba lagi."
            onRetry={handleRetry}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title="Tagihan Pembelian"
        subtitle="Kelola tagihan dari supplier"
      />

      <div className="p-6">
        <DataTable
          columns={columns}
          data={bills}
          keyExtractor={(row) => row.id}
          isLoading={isLoading}
          searchPlaceholder="Cari nomor tagihan, supplier..."
          searchKeys={['number', 'contactName']}
          onRowClick={handleView}
          emptyState={{
            title: 'Belum Ada Tagihan',
            description: 'Mulai catat tagihan pertama Anda dari supplier.',
            action: {
              label: 'Catat Tagihan',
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
                  setSelectedBill(null);
                  setShowForm(true);
                }}
              >
                Catat Tagihan
              </Button>
            </>
          }
        />
      </div>

      {/* Bill Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setSelectedBill(null);
        }}
        title={selectedBill ? 'Edit Tagihan' : 'Catat Tagihan Baru'}
        subtitle="Lengkapi informasi tagihan di bawah ini"
        size="xl"
      >
        <InvoiceForm
          invoice={selectedBill}
          type="bill"
          onClose={() => {
            setShowForm(false);
            setSelectedBill(null);
          }}
        />
      </Modal>

      {/* Bill Detail Modal */}
      <Modal
        isOpen={showDetail}
        onClose={() => {
          setShowDetail(false);
          setSelectedBill(null);
        }}
        title="Detail Tagihan"
        size="xl"
      >
        {selectedBill && (
          <InvoiceDetail
            invoice={selectedBill}
            onEdit={() => {
              setShowDetail(false);
              handleEdit(selectedBill);
            }}
            onPost={() => {
              setShowDetail(false);
              handlePost(selectedBill);
            }}
            onExportPDF={() => handleExportPDF(selectedBill)}
          />
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={confirmDelete}
        title="Hapus Tagihan"
        message={`Apakah Anda yakin ingin menghapus tagihan ${selectedBill?.number}? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Hapus"
        variant="danger"
      />

      {/* Post Confirmation */}
      <ConfirmModal
        isOpen={showPostConfirm}
        onClose={() => setShowPostConfirm(false)}
        onConfirm={confirmPost}
        title="Posting Tagihan"
        message={`Apakah Anda yakin ingin memposting tagihan ${selectedBill?.number}? Tagihan yang sudah diposting tidak dapat diedit atau dihapus.`}
        confirmText="Posting"
        variant="info"
      />
    </>
  );
}
