import React, { useState, useEffect } from 'react';
import { Plus, Eye, Edit, Trash2, MoreVertical, FileDown, Users, Building2, User } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { DataTable } from '../../components/ui/Table';
import { Modal, ConfirmModal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Button, IconButton } from '../../components/ui/Button';
import { ErrorState } from '../../components/ui/States';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';
import { exportToExcel } from '../../utils/exportUtils';
import { Contact } from '../../types';

export function ContactList() {
  const { contacts, addContact, updateContact, deleteContact, showToast } = useApp();
  
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [actionMenuId, setActionMenuId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'customer' as 'customer' | 'vendor' | 'both',
    email: '',
    phone: '',
    address: '',
    taxId: '',
  });

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleRetry = () => {
    setIsLoading(true);
    setHasError(false);
    setTimeout(() => setIsLoading(false), 800);
  };

  const handleEdit = (contact: Contact) => {
    setSelectedContact(contact);
    setFormData({
      name: contact.name,
      type: contact.type,
      email: contact.email,
      phone: contact.phone,
      address: contact.address,
      taxId: contact.taxId || '',
    });
    setShowForm(true);
    setActionMenuId(null);
  };

  const handleDelete = (contact: Contact) => {
    setSelectedContact(contact);
    setShowDeleteConfirm(true);
    setActionMenuId(null);
  };

  const confirmDelete = () => {
    if (selectedContact) {
      deleteContact(selectedContact.id);
      setShowDeleteConfirm(false);
      setSelectedContact(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (selectedContact) {
      updateContact(selectedContact.id, formData);
    } else {
      addContact({ ...formData, balance: 0, isActive: true });
    }
    
    setShowForm(false);
    setSelectedContact(null);
    setFormData({ name: '', type: 'customer', email: '', phone: '', address: '', taxId: '' });
  };

  const handleExportExcel = () => {
    const headers = ['Nama', 'Tipe', 'Email', 'Telepon', 'Alamat', 'NPWP', 'Saldo'];
    const rows = contacts.map(c => [
      c.name,
      c.type === 'customer' ? 'Pelanggan' : c.type === 'vendor' ? 'Supplier' : 'Keduanya',
      c.email,
      c.phone,
      c.address,
      c.taxId || '-',
      c.balance,
    ]);
    exportToExcel('Daftar Kontak', headers, rows, 'kontak');
    showToast('success', 'Berhasil', 'Data berhasil diekspor');
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'customer': return 'Pelanggan';
      case 'vendor': return 'Supplier';
      case 'both': return 'Keduanya';
      default: return type;
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Nama',
      sortable: true,
      render: (value: string, row: Contact) => (
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
            row.type === 'customer' ? 'bg-success-100' : row.type === 'vendor' ? 'bg-primary-100' : 'bg-purple-100'
          }`}>
            {row.type === 'customer' ? (
              <User className="text-success-600" size={18} />
            ) : row.type === 'vendor' ? (
              <Building2 className="text-primary-600" size={18} />
            ) : (
              <Users className="text-purple-600" size={18} />
            )}
          </div>
          <div>
            <p className="font-medium text-gray-900">{value}</p>
            <p className="text-sm text-gray-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Tipe',
      sortable: true,
      render: (value: string) => (
        <Badge variant={value === 'customer' ? 'success' : value === 'vendor' ? 'primary' : 'default'}>
          {getTypeLabel(value)}
        </Badge>
      ),
    },
    {
      key: 'phone',
      header: 'Telepon',
    },
    {
      key: 'balance',
      header: 'Saldo',
      sortable: true,
      render: (value: number, row: Contact) => (
        <span className={`font-medium ${row.type === 'customer' ? 'text-success-600' : 'text-danger-600'}`}>
          {formatCurrency(value)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      width: 'w-16',
      render: (_: any, row: Contact) => (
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
              <div className="fixed inset-0 z-10" onClick={() => setActionMenuId(null)} />
              <div className="absolute right-0 mt-1 w-40 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
                <button
                  onClick={() => handleEdit(row)}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Edit size={16} /> Edit
                </button>
                <button
                  onClick={() => handleDelete(row)}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-danger-600 hover:bg-danger-50"
                >
                  <Trash2 size={16} /> Hapus
                </button>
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
        <label className="label">Tipe Kontak</label>
        <select className="input">
          <option value="">Semua Tipe</option>
          <option value="customer">Pelanggan</option>
          <option value="vendor">Supplier</option>
          <option value="both">Keduanya</option>
        </select>
      </div>
      <div>
        <label className="label">Status</label>
        <select className="input">
          <option value="">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Non-aktif</option>
        </select>
      </div>
    </div>
  );

  if (hasError) {
    return (
      <>
        <Header title="Kontak" />
        <div className="p-6">
          <ErrorState message="Gagal memuat data kontak." onRetry={handleRetry} />
        </div>
      </>
    );
  }

  return (
    <>
      <Header title="Kontak" subtitle="Kelola data pelanggan dan supplier" />

      <div className="p-6">
        <DataTable
          columns={columns}
          data={contacts}
          keyExtractor={(row) => row.id}
          isLoading={isLoading}
          searchPlaceholder="Cari nama, email, telepon..."
          searchKeys={['name', 'email', 'phone']}
          emptyState={{
            title: 'Belum Ada Kontak',
            description: 'Mulai tambahkan pelanggan atau supplier baru.',
            action: { label: 'Tambah Kontak', onClick: () => setShowForm(true) },
          }}
          filterContent={filterContent}
          actions={
            <>
              <Button variant="secondary" leftIcon={<FileDown size={16} />} onClick={handleExportExcel}>
                Export Excel
              </Button>
              <Button leftIcon={<Plus size={16} />} onClick={() => {
                setSelectedContact(null);
                setFormData({ name: '', type: 'customer', email: '', phone: '', address: '', taxId: '' });
                setShowForm(true);
              }}>
                Tambah Kontak
              </Button>
            </>
          }
        />
      </div>

      {/* Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setSelectedContact(null); }}
        title={selectedContact ? 'Edit Kontak' : 'Tambah Kontak Baru'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Nama <span className="text-danger-500">*</span></label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input"
              required
            />
          </div>
          <div>
            <label className="label">Tipe Kontak <span className="text-danger-500">*</span></label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
              className="input"
            >
              <option value="customer">Pelanggan</option>
              <option value="vendor">Supplier</option>
              <option value="both">Keduanya</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label">Telepon</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="input"
              />
            </div>
          </div>
          <div>
            <label className="label">Alamat</label>
            <textarea
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="input"
              rows={2}
            />
          </div>
          <div>
            <label className="label">NPWP</label>
            <input
              type="text"
              value={formData.taxId}
              onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
              className="input"
              placeholder="00.000.000.0-000.000"
            />
            <p className="text-xs text-gray-500 mt-1">Opsional, untuk keperluan faktur pajak</p>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="secondary" onClick={() => { setShowForm(false); setSelectedContact(null); }}>
              Batal
            </Button>
            <Button type="submit">{selectedContact ? 'Simpan' : 'Tambah'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={confirmDelete}
        title="Hapus Kontak"
        message={`Apakah Anda yakin ingin menghapus ${selectedContact?.name}?`}
        confirmText="Hapus"
        variant="danger"
      />
    </>
  );
}
