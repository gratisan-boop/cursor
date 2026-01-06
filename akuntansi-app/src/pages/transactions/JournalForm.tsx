import React, { useState, useMemo } from 'react';
import { Plus, Trash2, AlertCircle, CheckCircle, Upload, FileText, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useApp } from '../../context/AppContext';
import { JournalEntry, JournalLine, Attachment } from '../../types';
import { formatCurrency, generateId, formatFileSize } from '../../utils/formatters';

interface JournalFormProps {
  journal?: JournalEntry | null;
  onClose: () => void;
}

interface FormErrors {
  date?: string;
  description?: string;
  lines?: string;
}

export function JournalForm({ journal, onClose }: JournalFormProps) {
  const { accounts, addJournal, updateJournal, showToast } = useApp();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const [formData, setFormData] = useState({
    date: journal?.date || new Date().toISOString().split('T')[0],
    description: journal?.description || '',
    type: journal?.type || 'general' as 'general' | 'adjustment' | 'reversal',
  });

  const [lines, setLines] = useState<JournalLine[]>(
    journal?.lines || [
      { id: generateId(), accountId: '', accountCode: '', accountName: '', description: '', debit: 0, credit: 0 },
      { id: generateId(), accountId: '', accountCode: '', accountName: '', description: '', debit: 0, credit: 0 },
    ]
  );

  const [attachments, setAttachments] = useState<Attachment[]>(journal?.attachments || []);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  // Calculate totals
  const totalDebit = useMemo(() => lines.reduce((sum, line) => sum + (line.debit || 0), 0), [lines]);
  const totalCredit = useMemo(() => lines.reduce((sum, line) => sum + (line.credit || 0), 0), [lines]);
  const isBalanced = totalDebit === totalCredit && totalDebit > 0;
  const difference = Math.abs(totalDebit - totalCredit);

  const addLine = () => {
    setLines([
      ...lines,
      { id: generateId(), accountId: '', accountCode: '', accountName: '', description: '', debit: 0, credit: 0 },
    ]);
  };

  const removeLine = (id: string) => {
    if (lines.length > 2) {
      setLines(lines.filter(line => line.id !== id));
    }
  };

  const updateLine = (id: string, field: keyof JournalLine, value: string | number) => {
    setLines(lines.map(line => {
      if (line.id !== id) return line;
      
      if (field === 'accountId') {
        const account = accounts.find(a => a.id === value);
        return {
          ...line,
          accountId: value as string,
          accountCode: account?.code || '',
          accountName: account?.name || '',
        };
      }
      
      // If entering debit, clear credit and vice versa
      if (field === 'debit' && Number(value) > 0) {
        return { ...line, debit: Number(value), credit: 0 };
      }
      if (field === 'credit' && Number(value) > 0) {
        return { ...line, credit: Number(value), debit: 0 };
      }
      
      return { ...line, [field]: value };
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      showToast('error', 'Format tidak didukung', 'Hanya file PDF yang diizinkan.');
      return;
    }

    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev === null || prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 20;
      });
    }, 200);

    setTimeout(() => {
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
    }, 1500);
  };

  const removeAttachment = (id: string) => {
    setAttachments(attachments.filter(a => a.id !== id));
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.date) {
      newErrors.date = 'Tanggal wajib diisi';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Keterangan wajib diisi';
    }

    const validLines = lines.filter(line => line.accountId && (line.debit > 0 || line.credit > 0));
    if (validLines.length < 2) {
      newErrors.lines = 'Minimal harus ada 2 baris dengan akun dan nilai';
    } else if (!isBalanced) {
      newErrors.lines = 'Total debit harus sama dengan total kredit';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const validLines = lines.filter(line => line.accountId && (line.debit > 0 || line.credit > 0));

      const journalData = {
        number: journal?.number || `JV-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}`,
        date: formData.date,
        type: formData.type,
        description: formData.description,
        lines: validLines,
        totalDebit,
        totalCredit,
        isBalanced,
        status: 'draft' as const,
        attachments,
        periodId: '1',
      };

      if (journal) {
        updateJournal(journal.id, journalData);
      } else {
        addJournal(journalData);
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
      {/* Balance Indicator */}
      <div className={`p-4 rounded-lg flex items-center justify-between ${
        isBalanced 
          ? 'bg-success-50 border border-success-200' 
          : totalDebit === 0 && totalCredit === 0
            ? 'bg-gray-50 border border-gray-200'
            : 'bg-danger-50 border border-danger-200'
      }`}>
        <div className="flex items-center gap-3">
          {isBalanced ? (
            <CheckCircle className="text-success-600" size={24} />
          ) : (
            <AlertCircle className={totalDebit === 0 && totalCredit === 0 ? 'text-gray-400' : 'text-danger-500'} size={24} />
          )}
          <div>
            <p className={`font-medium ${
              isBalanced 
                ? 'text-success-700' 
                : totalDebit === 0 && totalCredit === 0
                  ? 'text-gray-600'
                  : 'text-danger-700'
            }`}>
              {isBalanced 
                ? 'Jurnal Seimbang' 
                : totalDebit === 0 && totalCredit === 0
                  ? 'Masukkan nilai debit dan kredit'
                  : 'Jurnal Tidak Seimbang'}
            </p>
            {!isBalanced && difference > 0 && (
              <p className="text-sm text-danger-600">
                Selisih: {formatCurrency(difference)} ({totalDebit > totalCredit ? 'Debit lebih besar' : 'Kredit lebih besar'})
              </p>
            )}
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-8">
            <div>
              <p className="text-xs text-gray-500 uppercase">Total Debit</p>
              <p className="font-bold text-lg">{formatCurrency(totalDebit)}</p>
            </div>
            <div className="text-2xl text-gray-300">=</div>
            <div>
              <p className="text-xs text-gray-500 uppercase">Total Kredit</p>
              <p className="font-bold text-lg">{formatCurrency(totalCredit)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Header Fields */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            <p className="text-sm text-danger-500 mt-1">{errors.date}</p>
          )}
        </div>

        <div>
          <label className="label">Tipe Jurnal</label>
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
            className="input"
          >
            <option value="general">Jurnal Umum</option>
            <option value="adjustment">Jurnal Penyesuaian</option>
            <option value="reversal">Jurnal Pembalik</option>
          </select>
        </div>

        <div className="md:col-span-1">
          <label className="label">
            Keterangan <span className="text-danger-500">*</span>
          </label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Deskripsi transaksi"
            className={`input ${errors.description ? 'input-error' : ''}`}
          />
          {errors.description && (
            <p className="text-sm text-danger-500 mt-1">{errors.description}</p>
          )}
        </div>
      </div>

      {/* Journal Lines */}
      <div>
        <label className="label">
          Baris Jurnal <span className="text-danger-500">*</span>
        </label>
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase w-48">Akun</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Keterangan</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase w-36">Debit</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase w-36">Kredit</th>
                <th className="w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {lines.map((line, index) => (
                <tr key={line.id} className={!line.accountId && (line.debit > 0 || line.credit > 0) ? 'bg-warning-50' : ''}>
                  <td className="px-4 py-3">
                    <select
                      value={line.accountId}
                      onChange={(e) => updateLine(line.id, 'accountId', e.target.value)}
                      className="input"
                    >
                      <option value="">Pilih akun...</option>
                      {accounts.map(account => (
                        <option key={account.id} value={account.id}>
                          {account.code} - {account.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={line.description}
                      onChange={(e) => updateLine(line.id, 'description', e.target.value)}
                      placeholder="Keterangan baris"
                      className="input"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      value={line.debit || ''}
                      onChange={(e) => updateLine(line.id, 'debit', parseFloat(e.target.value) || 0)}
                      placeholder="0"
                      min="0"
                      className="input text-right"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      value={line.credit || ''}
                      onChange={(e) => updateLine(line.id, 'credit', parseFloat(e.target.value) || 0)}
                      placeholder="0"
                      min="0"
                      className="input text-right"
                    />
                  </td>
                  <td className="px-2 py-3">
                    <button
                      type="button"
                      onClick={() => removeLine(line.id)}
                      disabled={lines.length <= 2}
                      className="p-1 text-gray-400 hover:text-danger-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-50 border-t-2 border-gray-200">
              <tr>
                <td colSpan={2} className="px-4 py-3 text-right font-semibold text-gray-700">
                  Total
                </td>
                <td className="px-4 py-3 text-right font-bold text-gray-900">
                  {formatCurrency(totalDebit)}
                </td>
                <td className="px-4 py-3 text-right font-bold text-gray-900">
                  {formatCurrency(totalCredit)}
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>

        {errors.lines && (
          <p className="text-sm text-danger-500 mt-2 flex items-center gap-1">
            <AlertCircle size={14} /> {errors.lines}
          </p>
        )}

        <button
          type="button"
          onClick={addLine}
          className="mt-3 flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          <Plus size={16} />
          Tambah Baris
        </button>
      </div>

      {/* Attachments */}
      <div>
        <label className="label">Lampiran PDF</label>
        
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
                <button
                  type="button"
                  onClick={() => removeAttachment(att.id)}
                  className="p-1 text-gray-400 hover:text-danger-500"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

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
        <Button type="submit" isLoading={isSubmitting} disabled={!isBalanced}>
          {journal ? 'Simpan Perubahan' : 'Buat Jurnal'}
        </Button>
      </div>
    </form>
  );
}
