import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Upload, FileText, X, AlertCircle, Check } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useApp } from '../../context/AppContext';
import { Invoice, InvoiceItem, Attachment } from '../../types';
import { formatCurrency, generateId, formatFileSize } from '../../utils/formatters';

interface InvoiceFormProps {
  invoice?: Invoice | null;
  type: 'invoice' | 'bill';
  onClose: () => void;
}

interface FormErrors {
  contact?: string;
  date?: string;
  dueDate?: string;
  items?: string;
}

export function InvoiceForm({ invoice, type, onClose }: InvoiceFormProps) {
  const { contacts, addInvoice, updateInvoice, showToast } = useApp();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const filteredContacts = contacts.filter(c => 
    type === 'invoice' ? c.type === 'customer' || c.type === 'both' : c.type === 'vendor' || c.type === 'both'
  );

  const [formData, setFormData] = useState({
    contactId: invoice?.contactId || '',
    date: invoice?.date || new Date().toISOString().split('T')[0],
    dueDate: invoice?.dueDate || '',
    notes: invoice?.notes || '',
  });

  const [items, setItems] = useState<InvoiceItem[]>(
    invoice?.items || [
      { id: generateId(), description: '', quantity: 1, unitPrice: 0, taxRate: 11, amount: 0 },
    ]
  );

  const [attachments, setAttachments] = useState<Attachment[]>(invoice?.attachments || []);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Calculate totals
  const calculateItemAmount = (item: InvoiceItem) => {
    const baseAmount = item.quantity * item.unitPrice;
    const taxAmount = baseAmount * (item.taxRate / 100);
    return baseAmount + taxAmount;
  };

  const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
  const taxAmount = items.reduce((sum, item) => sum + (item.quantity * item.unitPrice * (item.taxRate / 100)), 0);
  const total = subtotal + taxAmount;

  const addItem = () => {
    setItems([
      ...items,
      { id: generateId(), description: '', quantity: 1, unitPrice: 0, taxRate: 11, amount: 0 },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id));
    }
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setItems(items.map(item => {
      if (item.id !== id) return item;
      const updated = { ...item, [field]: value };
      updated.amount = calculateItemAmount(updated);
      return updated;
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (file.type !== 'application/pdf') {
      setUploadError('Format file tidak didukung. Hanya file PDF yang diizinkan.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      setUploadError('Ukuran file terlalu besar. Maksimal 10MB. Coba kompres file PDF Anda.');
      return;
    }

    setUploadError(null);
    setUploadProgress(0);

    // Simulate upload progress
    const uploadInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev === null) return null;
        if (prev >= 100) {
          clearInterval(uploadInterval);
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    // Simulate upload completion
    setTimeout(() => {
      clearInterval(uploadInterval);
      setUploadProgress(null);
      
      const newAttachment: Attachment = {
        id: generateId(),
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        uploadedAt: new Date().toISOString(),
        url: URL.createObjectURL(file),
      };
      
      setAttachments([...attachments, newAttachment]);
      showToast('success', 'Berhasil', 'File berhasil diunggah');
    }, 2500);
  };

  const removeAttachment = (id: string) => {
    setAttachments(attachments.filter(a => a.id !== id));
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.contactId) {
      newErrors.contact = type === 'invoice' ? 'Pilih pelanggan' : 'Pilih supplier';
    }

    if (!formData.date) {
      newErrors.date = 'Tanggal wajib diisi';
    }

    if (!formData.dueDate) {
      newErrors.dueDate = 'Tanggal jatuh tempo wajib diisi';
    } else if (formData.dueDate < formData.date) {
      newErrors.dueDate = 'Jatuh tempo tidak boleh sebelum tanggal transaksi';
    }

    const validItems = items.filter(item => item.description && item.unitPrice > 0);
    if (validItems.length === 0) {
      newErrors.items = 'Minimal harus ada 1 item dengan deskripsi dan harga';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      const contact = contacts.find(c => c.id === formData.contactId);
      const validItems = items.filter(item => item.description && item.unitPrice > 0)
        .map(item => ({ ...item, amount: calculateItemAmount(item) }));

      const invoiceData = {
        number: invoice?.number || `${type === 'invoice' ? 'INV' : 'BILL'}-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}`,
        type: type,
        contactId: formData.contactId,
        contactName: contact?.name || '',
        date: formData.date,
        dueDate: formData.dueDate,
        items: validItems,
        subtotal,
        taxAmount,
        total,
        status: 'draft' as const,
        notes: formData.notes,
        attachments,
        periodId: '1',
      };

      if (invoice) {
        updateInvoice(invoice.id, invoiceData);
      } else {
        addInvoice(invoiceData);
      }

      onClose();
    } catch (error) {
      showToast('error', 'Gagal', 'Terjadi kesalahan saat menyimpan data');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Contact & Dates */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="label">
            {type === 'invoice' ? 'Pelanggan' : 'Supplier'} <span className="text-danger-500">*</span>
          </label>
          <select
            value={formData.contactId}
            onChange={(e) => setFormData({ ...formData, contactId: e.target.value })}
            className={`input ${errors.contact ? 'input-error' : ''}`}
          >
            <option value="">Pilih {type === 'invoice' ? 'pelanggan' : 'supplier'}...</option>
            {filteredContacts.map(contact => (
              <option key={contact.id} value={contact.id}>{contact.name}</option>
            ))}
          </select>
          {errors.contact && (
            <p className="text-sm text-danger-500 mt-1 flex items-center gap-1">
              <AlertCircle size={14} /> {errors.contact}
            </p>
          )}
          <p className="text-xs text-gray-500 mt-1">
            Pilih dari daftar kontak yang sudah terdaftar
          </p>
        </div>

        <div>
          <label className="label">
            Tanggal <span className="text-danger-500">*</span>
          </label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className={`input ${errors.date ? 'input-error' : ''}`}
          />
          {errors.date && (
            <p className="text-sm text-danger-500 mt-1 flex items-center gap-1">
              <AlertCircle size={14} /> {errors.date}
            </p>
          )}
        </div>

        <div>
          <label className="label">
            Jatuh Tempo <span className="text-danger-500">*</span>
          </label>
          <input
            type="date"
            value={formData.dueDate}
            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            className={`input ${errors.dueDate ? 'input-error' : ''}`}
          />
          {errors.dueDate && (
            <p className="text-sm text-danger-500 mt-1 flex items-center gap-1">
              <AlertCircle size={14} /> {errors.dueDate}
            </p>
          )}
        </div>
      </div>

      {/* Items */}
      <div>
        <label className="label">
          Item <span className="text-danger-500">*</span>
        </label>
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Deskripsi</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase w-24">Qty</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase w-36">Harga</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase w-24">PPN %</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase w-36">Jumlah</th>
                <th className="w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((item, index) => (
                <tr key={item.id}>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                      placeholder="Nama produk/jasa"
                      className="input"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
                      min="1"
                      className="input text-center"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      value={item.unitPrice}
                      onChange={(e) => updateItem(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                      min="0"
                      className="input text-right"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={item.taxRate}
                      onChange={(e) => updateItem(item.id, 'taxRate', parseFloat(e.target.value))}
                      className="input text-center"
                    >
                      <option value="0">0%</option>
                      <option value="11">11%</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900">
                    {formatCurrency(calculateItemAmount(item))}
                  </td>
                  <td className="px-2 py-3">
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      disabled={items.length === 1}
                      className="p-1 text-gray-400 hover:text-danger-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {errors.items && (
          <p className="text-sm text-danger-500 mt-2 flex items-center gap-1">
            <AlertCircle size={14} /> {errors.items}
          </p>
        )}

        <button
          type="button"
          onClick={addItem}
          className="mt-3 flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          <Plus size={16} />
          Tambah Item
        </button>
      </div>

      {/* Totals */}
      <div className="flex justify-end">
        <div className="w-72 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-medium">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">PPN</span>
            <span className="font-medium">{formatCurrency(taxAmount)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold border-t border-gray-200 pt-2 mt-2">
            <span>Total</span>
            <span className="text-primary-600">{formatCurrency(total)}</span>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="label">Catatan</label>
        <textarea
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          rows={3}
          placeholder="Catatan tambahan (opsional)"
          className="input"
        />
        <p className="text-xs text-gray-500 mt-1">
          Catatan ini akan muncul di dokumen invoice
        </p>
      </div>

      {/* Attachments */}
      <div>
        <label className="label">Lampiran PDF</label>
        
        {/* Existing attachments */}
        {attachments.length > 0 && (
          <div className="space-y-2 mb-3">
            {attachments.map(att => (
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
                    <p className="text-xs text-gray-500">{formatFileSize(att.fileSize)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="badge badge-success flex items-center gap-1">
                    <Check size={12} /> Terlampir
                  </span>
                  <button
                    type="button"
                    onClick={() => removeAttachment(att.id)}
                    className="p-1 text-gray-400 hover:text-danger-500"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upload progress */}
        {uploadProgress !== null && (
          <div className="mb-3 p-3 bg-primary-50 rounded-lg border border-primary-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-primary-700">Mengunggah...</span>
              <span className="text-sm font-medium text-primary-700">{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 bg-primary-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-600 transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Upload error */}
        {uploadError && (
          <div className="mb-3 p-3 bg-danger-50 rounded-lg border border-danger-200 flex items-start gap-2">
            <AlertCircle className="text-danger-500 mt-0.5" size={16} />
            <div>
              <p className="text-sm text-danger-700">{uploadError}</p>
              <button
                type="button"
                onClick={() => setUploadError(null)}
                className="text-sm text-danger-600 hover:text-danger-700 font-medium mt-1"
              >
                Coba lagi
              </button>
            </div>
          </div>
        )}

        {/* Upload button */}
        <label className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-400 hover:bg-primary-50 cursor-pointer transition-colors">
          <Upload size={20} className="text-gray-400" />
          <span className="text-sm text-gray-600">
            Klik untuk mengunggah PDF (maks. 10MB)
          </span>
          <input
            type="file"
            accept=".pdf"
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
        <Button type="button" variant="secondary" onClick={onClose}>
          Batal
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {invoice ? 'Simpan Perubahan' : 'Buat Invoice'}
        </Button>
      </div>
    </form>
  );
}
