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
  AlertTriangle,
  FileText,
} from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { DataTable } from '../../components/ui/Table';
import { Modal, ConfirmModal } from '../../components/ui/Modal';
import { StatusBadge, Badge } from '../../components/ui/Badge';
import { Button, IconButton } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/States';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { exportToExcel } from '../../utils/exportUtils';
import { JournalEntry } from '../../types';
import { JournalForm } from './JournalForm';
import { JournalDetail } from './JournalDetail';

export function JournalList() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { journals, deleteJournal, postJournal, showToast, isPeriodLocked } = useApp();
  
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [selectedJournal, setSelectedJournal] = useState<JournalEntry | null>(null);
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

  const handleView = (journal: JournalEntry) => {
    setSelectedJournal(journal);
    setShowDetail(true);
    setActionMenuId(null);
  };

  const handleEdit = (journal: JournalEntry) => {
    if (journal.status === 'posted') {
      showToast('warning', 'Tidak Dapat Diedit', 'Jurnal yang sudah diposting tidak dapat diedit. Buat jurnal penyesuaian jika perlu koreksi.');
      return;
    }
    if (isPeriodLocked(journal.periodId)) {
      showToast('warning', 'Periode Terkunci', 'Periode akuntansi sudah ditutup.');
      return;
    }
    setSelectedJournal(journal);
    setShowForm(true);
    setActionMenuId(null);
  };

  const handleDelete = (journal: JournalEntry) => {
    if (journal.status === 'posted') {
      showToast('warning', 'Tidak Dapat Dihapus', 'Jurnal yang sudah diposting tidak dapat dihapus.');
      return;
    }
    setSelectedJournal(journal);
    setShowDeleteConfirm(true);
    setActionMenuId(null);
  };

  const handlePost = (journal: JournalEntry) => {
    if (journal.status === 'posted') return;
    if (!journal.isBalanced) {
      showToast('error', 'Jurnal Tidak Seimbang', 'Total debit harus sama dengan total kredit.');
      return;
    }
    setSelectedJournal(journal);
    setShowPostConfirm(true);
    setActionMenuId(null);
  };

  const confirmDelete = () => {
    if (selectedJournal) {
      deleteJournal(selectedJournal.id);
      setShowDeleteConfirm(false);
      setSelectedJournal(null);
    }
  };

  const confirmPost = () => {
    if (selectedJournal) {
      postJournal(selectedJournal.id);
      setShowPostConfirm(false);
      setSelectedJournal(null);
    }
  };

  const handleExportAllExcel = () => {
    const headers = ['Nomor', 'Tanggal', 'Keterangan', 'Tipe', 'Debit', 'Kredit', 'Status'];
    const rows = journals.map(j => [
      j.number,
      formatDate(j.date),
      j.description,
      j.type === 'general' ? 'Umum' : j.type === 'adjustment' ? 'Penyesuaian' : 'Pembalik',
      j.totalDebit,
      j.totalCredit,
      j.status,
    ]);
    exportToExcel('Daftar Jurnal Umum', headers, rows, 'journals');
    showToast('success', 'Berhasil', 'Data berhasil diekspor ke Excel');
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'general': return 'Umum';
      case 'adjustment': return 'Penyesuaian';
      case 'reversal': return 'Pembalik';
      default: return type;
    }
  };

  const columns = [
    {
      key: 'number',
      header: 'Nomor',
      sortable: true,
      render: (value: string, row: JournalEntry) => (
        <div className="flex items-center gap-2">
          <span className="font-medium text-gray-900">{value}</span>
          {!row.isBalanced && (
            <span className="text-warning-500" title="Jurnal tidak seimbang">
              <AlertTriangle size={14} />
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Tanggal',
      sortable: true,
      render: (value: string) => formatDate(value),
    },
    {
      key: 'description',
      header: 'Keterangan',
      sortable: true,
      render: (value: string) => (
        <span className="truncate max-w-xs block">{value}</span>
      ),
    },
    {
      key: 'type',
      header: 'Tipe',
      sortable: true,
      render: (value: string) => (
        <Badge
          variant={value === 'general' ? 'primary' : value === 'adjustment' ? 'warning' : 'info'}
        >
          {getTypeLabel(value)}
        </Badge>
      ),
    },
    {
      key: 'totalDebit',
      header: 'Debit',
      sortable: true,
      render: (value: number) => (
        <span className="font-medium text-gray-900">{formatCurrency(value)}</span>
      ),
    },
    {
      key: 'totalCredit',
      header: 'Kredit',
      sortable: true,
      render: (value: number) => (
        <span className="font-medium text-gray-900">{formatCurrency(value)}</span>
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
      render: (_: any, row: JournalEntry) => (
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
                      className={`w-full flex items-center gap-2 px-4 py-2 text-sm ${
                        row.isBalanced ? 'text-success-600 hover:bg-success-50' : 'text-gray-400 cursor-not-allowed'
                      }`}
                      disabled={!row.isBalanced}
                    >
                      <CheckCircle size={16} />
                      Posting
                    </button>
                  </>
                )}
                <button
                  onClick={() => {
                    handleExportAllExcel();
                    setActionMenuId(null);
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <FileDown size={16} />
                  Export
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
        <label className="label">Tipe Jurnal</label>
        <select className="input">
          <option value="">Semua Tipe</option>
          <option value="general">Umum</option>
          <option value="adjustment">Penyesuaian</option>
          <option value="reversal">Pembalik</option>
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
        <label className="label">Akun</label>
        <select className="input">
          <option value="">Semua Akun</option>
          <option value="1">1-1000 Kas</option>
          <option value="2">1-1100 Bank BCA</option>
          <option value="3">1-1200 Piutang Usaha</option>
        </select>
      </div>
    </div>
  );

  if (hasError) {
    return (
      <>
        <Header title="Jurnal Umum" />
        <div className="p-6">
          <ErrorState
            message="Gagal memuat data jurnal. Silakan coba lagi."
            onRetry={handleRetry}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title="Jurnal Umum"
        subtitle="Kelola entri jurnal akuntansi"
      />

      <div className="p-6">
        <DataTable
          columns={columns}
          data={journals}
          keyExtractor={(row) => row.id}
          isLoading={isLoading}
          searchPlaceholder="Cari nomor jurnal, keterangan..."
          searchKeys={['number', 'description']}
          onRowClick={handleView}
          emptyState={{
            title: 'Belum Ada Jurnal',
            description: 'Mulai buat jurnal pertama Anda untuk mencatat transaksi.',
            action: {
              label: 'Buat Jurnal',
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
                  setSelectedJournal(null);
                  setShowForm(true);
                }}
              >
                Buat Jurnal
              </Button>
            </>
          }
        />
      </div>

      {/* Journal Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setSelectedJournal(null);
        }}
        title={selectedJournal ? 'Edit Jurnal' : 'Buat Jurnal Baru'}
        subtitle="Lengkapi informasi jurnal di bawah ini"
        size="xl"
      >
        <JournalForm
          journal={selectedJournal}
          onClose={() => {
            setShowForm(false);
            setSelectedJournal(null);
          }}
        />
      </Modal>

      {/* Journal Detail Modal */}
      <Modal
        isOpen={showDetail}
        onClose={() => {
          setShowDetail(false);
          setSelectedJournal(null);
        }}
        title="Detail Jurnal"
        size="xl"
      >
        {selectedJournal && (
          <JournalDetail
            journal={selectedJournal}
            onEdit={() => {
              setShowDetail(false);
              handleEdit(selectedJournal);
            }}
            onPost={() => {
              setShowDetail(false);
              handlePost(selectedJournal);
            }}
          />
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={confirmDelete}
        title="Hapus Jurnal"
        message={`Apakah Anda yakin ingin menghapus jurnal ${selectedJournal?.number}? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Hapus"
        variant="danger"
      />

      {/* Post Confirmation */}
      <ConfirmModal
        isOpen={showPostConfirm}
        onClose={() => setShowPostConfirm(false)}
        onConfirm={confirmPost}
        title="Posting Jurnal"
        message={`Apakah Anda yakin ingin memposting jurnal ${selectedJournal?.number}? Jurnal yang sudah diposting tidak dapat diedit atau dihapus.`}
        confirmText="Posting"
        variant="info"
      />
    </>
  );
}
