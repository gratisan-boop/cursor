import React, { useState, useCallback } from 'react';
import {
  Upload,
  FileText,
  ChevronLeft,
  ChevronRight,
  Check,
  AlertTriangle,
  AlertCircle,
  Eye,
  Edit,
  Save,
  FileDown,
  CheckCircle,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { Button } from '../../components/ui/Button';
import { Modal, ConfirmModal } from '../../components/ui/Modal';
import { ConfidenceBadge, Badge } from '../../components/ui/Badge';
import { ErrorState } from '../../components/ui/States';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatFileSize, generateId } from '../../utils/formatters';
import { ExtractedField, ExtractedItem, ConfidenceLevel, PDFExtractResult } from '../../types';

const STEPS = [
  { number: 1, title: 'Upload PDF', description: 'Pilih file PDF untuk diekstrak' },
  { number: 2, title: 'Pilih Halaman', description: 'Pilih halaman yang akan diproses' },
  { number: 3, title: 'Review Data', description: 'Periksa dan edit hasil ekstraksi' },
  { number: 4, title: 'Konfirmasi', description: 'Simpan sebagai draft transaksi' },
];

// Mock extracted data
const mockExtractedData: PDFExtractResult = {
  documentType: 'invoice',
  fields: [
    { field: 'Nomor Dokumen', value: 'INV-2025-1234', confidence: 'high', needsReview: false },
    { field: 'Tanggal', value: '2025-12-15', confidence: 'high', needsReview: false },
    { field: 'Nama Vendor/Customer', value: 'PT Supplier Utama', confidence: 'medium', needsReview: true },
    { field: 'Total', value: '15500000', confidence: 'high', needsReview: false },
    { field: 'PPN', value: '1550000', confidence: 'medium', needsReview: true },
    { field: 'Jatuh Tempo', value: '2026-01-15', confidence: 'low', needsReview: true },
  ],
  items: [
    { description: 'Jasa Konsultasi IT', quantity: 1, unitPrice: 10000000, amount: 10000000, confidence: 'high' },
    { description: 'Lisensi Software', quantity: 5, unitPrice: 1000000, amount: 5000000, confidence: 'medium' },
    { description: 'Support Maintenance', quantity: 1, unitPrice: 500000, amount: 500000, confidence: 'low' },
  ],
  overallConfidence: 'medium',
  pages: [1, 2],
  rawText: 'Sample extracted text...',
};

interface UploadedPDF {
  id: string;
  fileName: string;
  fileSize: number;
  pages: number;
  thumbnails: string[];
}

export function PDFExtract() {
  const { showToast, addInvoice } = useApp();
  const [currentStep, setCurrentStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  // Step 1: Upload
  const [uploadedPDF, setUploadedPDF] = useState<UploadedPDF | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  
  // Step 2: Page Selection
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  
  // Step 3: Extracted Data
  const [extractedData, setExtractedData] = useState<PDFExtractResult | null>(null);
  const [editingField, setEditingField] = useState<string | null>(null);
  
  // Step 4: Confirmation
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showFallbackModal, setShowFallbackModal] = useState(false);
  const [createdTransactionNumber, setCreatedTransactionNumber] = useState('');

  const handleFileUpload = async (file: File) => {
    if (file.type !== 'application/pdf') {
      showToast('error', 'Format tidak didukung', 'Hanya file PDF yang diizinkan.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showToast('error', 'File terlalu besar', 'Maksimal ukuran file 10MB.');
      return;
    }

    setIsProcessing(true);
    setUploadProgress(0);

    // Simulate upload
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 200);

    // Simulate processing
    setTimeout(() => {
      setUploadedPDF({
        id: generateId(),
        fileName: file.name,
        fileSize: file.size,
        pages: 3, // Mock: assume 3 pages
        thumbnails: ['page1.jpg', 'page2.jpg', 'page3.jpg'],
      });
      setSelectedPages([1]); // Pre-select first page
      setIsProcessing(false);
      setUploadProgress(0);
      showToast('success', 'Berhasil', 'File berhasil diunggah');
    }, 2500);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
  }, []);

  const handleNextStep = async () => {
    if (currentStep === 1 && !uploadedPDF) {
      showToast('error', 'File diperlukan', 'Silakan unggah file PDF terlebih dahulu.');
      return;
    }

    if (currentStep === 2 && selectedPages.length === 0) {
      showToast('error', 'Pilih halaman', 'Silakan pilih minimal satu halaman untuk diproses.');
      return;
    }

    if (currentStep === 2) {
      // Simulate extraction
      setIsProcessing(true);
      try {
        await new Promise(resolve => setTimeout(resolve, 3000));
        setExtractedData(mockExtractedData);
        setCurrentStep(3);
      } catch (error) {
        setHasError(true);
        setErrorMessage('Gagal mengekstrak data dari PDF. Silakan coba lagi.');
      } finally {
        setIsProcessing(false);
      }
      return;
    }

    if (currentStep === 3) {
      // Check if there are fields that need review
      const unreviewedFields = extractedData?.fields.filter(f => f.needsReview && f.confidence === 'low');
      if (unreviewedFields && unreviewedFields.length > 0) {
        showToast('warning', 'Perhatian', 'Masih ada field dengan confidence rendah yang perlu direview.');
      }
    }

    setCurrentStep(prev => Math.min(prev + 1, 4));
  };

  const handlePrevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSaveAsDraft = async () => {
    if (!extractedData) return;

    setIsProcessing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));

      const invoiceNumber = `INV-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}`;
      
      // Create invoice from extracted data
      addInvoice({
        number: invoiceNumber,
        type: 'bill',
        contactId: '4', // Mock contact
        contactName: extractedData.fields.find(f => f.field === 'Nama Vendor/Customer')?.value || 'Unknown',
        date: extractedData.fields.find(f => f.field === 'Tanggal')?.value || new Date().toISOString().split('T')[0],
        dueDate: extractedData.fields.find(f => f.field === 'Jatuh Tempo')?.value || '',
        items: extractedData.items.map((item, idx) => ({
          id: String(idx + 1),
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          taxRate: 11,
          amount: item.amount * 1.11,
        })),
        subtotal: extractedData.items.reduce((sum, i) => sum + i.amount, 0),
        taxAmount: Number(extractedData.fields.find(f => f.field === 'PPN')?.value || 0),
        total: Number(extractedData.fields.find(f => f.field === 'Total')?.value || 0),
        status: 'draft',
        notes: 'Diimpor dari PDF',
        attachments: uploadedPDF ? [{
          id: generateId(),
          fileName: uploadedPDF.fileName,
          fileSize: uploadedPDF.fileSize,
          fileType: 'application/pdf',
          uploadedAt: new Date().toISOString(),
          url: '#',
        }] : [],
        periodId: '1',
      });

      setCreatedTransactionNumber(invoiceNumber);
      setShowSuccessModal(true);
    } catch (error) {
      showToast('error', 'Gagal', 'Terjadi kesalahan saat menyimpan.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveAsAttachment = () => {
    setShowFallbackModal(false);
    showToast('success', 'Berhasil', 'File disimpan sebagai lampiran.');
    // Reset state
    setCurrentStep(1);
    setUploadedPDF(null);
    setExtractedData(null);
  };

  const updateFieldValue = (field: string, newValue: string) => {
    if (!extractedData) return;
    setExtractedData({
      ...extractedData,
      fields: extractedData.fields.map(f =>
        f.field === field ? { ...f, value: newValue, needsReview: false } : f
      ),
    });
    setEditingField(null);
  };

  const togglePageSelection = (page: number) => {
    setSelectedPages(prev =>
      prev.includes(page) ? prev.filter(p => p !== page) : [...prev, page]
    );
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      {/* Upload Area */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all ${
          isDragging
            ? 'border-primary-500 bg-primary-50'
            : uploadedPDF
              ? 'border-success-300 bg-success-50'
              : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
        }`}
      >
        <input
          type="file"
          accept=".pdf"
          onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={isProcessing}
        />

        {isProcessing ? (
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center mb-4 animate-pulse">
              <FileText size={32} className="text-primary-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Memproses File...</h3>
            <div className="w-64 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-600 transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-sm text-gray-500 mt-2">{uploadProgress}%</p>
          </div>
        ) : uploadedPDF ? (
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-success-100 flex items-center justify-center mb-4">
              <Check size={32} className="text-success-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">{uploadedPDF.fileName}</h3>
            <p className="text-gray-500">
              {formatFileSize(uploadedPDF.fileSize)} • {uploadedPDF.pages} halaman
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setUploadedPDF(null);
              }}
              className="mt-4 text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              Ganti File
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
              <Upload size={32} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Upload PDF untuk Ekstraksi</h3>
            <p className="text-gray-500 mb-4">
              Seret & lepas file PDF di sini, atau klik untuk memilih
            </p>
            <p className="text-sm text-gray-400">
              Mendukung: Invoice, Nota, Statement Bank (maks. 10MB)
            </p>
          </div>
        )}
      </div>

      {/* Supported Documents */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {['Invoice/Faktur', 'Nota/Receipt', 'Statement Bank'].map((type, idx) => (
          <div key={idx} className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-center">
            <FileText className="mx-auto text-gray-400 mb-2" size={24} />
            <p className="text-sm font-medium text-gray-700">{type}</p>
          </div>
        ))}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
        <p className="text-sm text-primary-700">
          <strong>Pilih halaman</strong> yang berisi data transaksi yang ingin Anda ekstrak. 
          Halaman yang tidak dipilih akan dilewati.
        </p>
      </div>

      <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
        {Array.from({ length: uploadedPDF?.pages || 0 }, (_, i) => i + 1).map(page => (
          <div
            key={page}
            onClick={() => togglePageSelection(page)}
            className={`relative cursor-pointer rounded-lg border-2 overflow-hidden transition-all ${
              selectedPages.includes(page)
                ? 'border-primary-500 ring-2 ring-primary-200'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            {/* Mock page thumbnail */}
            <div className="aspect-[3/4] bg-gray-100 flex items-center justify-center">
              <FileText size={48} className="text-gray-300" />
            </div>
            <div className="p-2 bg-white border-t border-gray-100 text-center">
              <p className="text-sm font-medium text-gray-700">Halaman {page}</p>
            </div>
            {selectedPages.includes(page) && (
              <div className="absolute top-2 right-2 w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center">
                <Check size={14} className="text-white" />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={() => setSelectedPages(Array.from({ length: uploadedPDF?.pages || 0 }, (_, i) => i + 1))}
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          Pilih Semua
        </button>
        <button
          onClick={() => setSelectedPages([])}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          Batal Pilih Semua
        </button>
      </div>
    </div>
  );

  const renderStep3 = () => {
    if (!extractedData) return null;

    return (
      <div className="space-y-6">
        {/* Overall Confidence */}
        <div className={`p-4 rounded-lg flex items-center justify-between ${
          extractedData.overallConfidence === 'high' ? 'bg-success-50 border border-success-200' :
          extractedData.overallConfidence === 'medium' ? 'bg-warning-50 border border-warning-200' :
          'bg-danger-50 border border-danger-200'
        }`}>
          <div className="flex items-center gap-3">
            {extractedData.overallConfidence === 'high' ? (
              <CheckCircle className="text-success-600" size={24} />
            ) : extractedData.overallConfidence === 'medium' ? (
              <AlertTriangle className="text-warning-600" size={24} />
            ) : (
              <XCircle className="text-danger-600" size={24} />
            )}
            <div>
              <p className="font-medium text-gray-900">
                Tingkat Keyakinan: <ConfidenceBadge level={extractedData.overallConfidence} />
              </p>
              <p className="text-sm text-gray-600">
                {extractedData.fields.filter(f => f.needsReview).length} field perlu direview
              </p>
            </div>
          </div>
          <Badge variant={extractedData.documentType === 'invoice' ? 'primary' : 'default'}>
            {extractedData.documentType === 'invoice' ? 'Invoice' : 'Dokumen'}
          </Badge>
        </div>

        {/* Extracted Fields */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Data Terekstrak</h3>
          <div className="border border-gray-200 rounded-lg divide-y divide-gray-100">
            {extractedData.fields.map((field, idx) => (
              <div key={idx} className={`p-4 flex items-center gap-4 ${field.needsReview ? 'bg-warning-50' : ''}`}>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-medium text-gray-500">{field.field}</p>
                    <ConfidenceBadge level={field.confidence} />
                    {field.needsReview && (
                      <span className="text-xs text-warning-600 bg-warning-100 px-2 py-0.5 rounded">
                        Perlu Review
                      </span>
                    )}
                  </div>
                  {editingField === field.field ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        defaultValue={field.value}
                        className="input flex-1"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            updateFieldValue(field.field, (e.target as HTMLInputElement).value);
                          } else if (e.key === 'Escape') {
                            setEditingField(null);
                          }
                        }}
                      />
                      <Button
                        size="sm"
                        onClick={(e) => {
                          const input = (e.target as HTMLElement).parentElement?.querySelector('input');
                          if (input) updateFieldValue(field.field, input.value);
                        }}
                      >
                        <Save size={14} />
                      </Button>
                    </div>
                  ) : (
                    <p className="text-gray-900 font-medium">{field.value || '-'}</p>
                  )}
                </div>
                {editingField !== field.field && (
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Edit size={14} />}
                    onClick={() => setEditingField(field.field)}
                  >
                    Edit
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Extracted Items */}
        <div>
          <h3 className="font-semibold text-gray-900 mb-3">Item</h3>
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Deskripsi</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Qty</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Harga</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase">Jumlah</th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Keyakinan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {extractedData.items.map((item, idx) => (
                  <tr key={idx} className={item.confidence === 'low' ? 'bg-warning-50' : ''}>
                    <td className="px-4 py-3 text-sm text-gray-900">{item.description}</td>
                    <td className="px-4 py-3 text-sm text-center text-gray-600">{item.quantity}</td>
                    <td className="px-4 py-3 text-sm text-right text-gray-600">{formatCurrency(item.unitPrice)}</td>
                    <td className="px-4 py-3 text-sm text-right font-medium text-gray-900">{formatCurrency(item.amount)}</td>
                    <td className="px-4 py-3 text-center">
                      <ConfidenceBadge level={item.confidence} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Warning for low confidence */}
        {extractedData.fields.some(f => f.confidence === 'low') && (
          <div className="flex items-start gap-3 p-4 bg-warning-50 border border-warning-200 rounded-lg">
            <AlertTriangle className="text-warning-600 mt-0.5" size={20} />
            <div>
              <p className="font-medium text-warning-800">Beberapa data memiliki tingkat keyakinan rendah</p>
              <p className="text-sm text-warning-700 mt-1">
                Harap periksa dan edit field yang ditandai sebelum menyimpan. 
                Jika ekstraksi tidak akurat, Anda dapat menyimpan file sebagai lampiran saja.
              </p>
              <button
                onClick={() => setShowFallbackModal(true)}
                className="text-sm text-warning-800 hover:text-warning-900 font-medium mt-2 underline"
              >
                Simpan sebagai lampiran saja →
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderStep4 = () => {
    if (!extractedData) return null;

    return (
      <div className="space-y-6">
        <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="text-primary-600" size={24} />
            <div>
              <p className="font-medium text-primary-900">Data akan disimpan sebagai DRAFT</p>
              <p className="text-sm text-primary-700">
                Transaksi tidak akan langsung diposting. Anda dapat mengedit dan memverifikasi data sebelum memposting.
              </p>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="card">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Ringkasan Transaksi</h3>
          </div>
          <div className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Tipe Dokumen</p>
                <p className="font-medium">{extractedData.documentType === 'invoice' ? 'Tagihan (Bill)' : 'Dokumen'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Nomor Dokumen</p>
                <p className="font-medium">{extractedData.fields.find(f => f.field === 'Nomor Dokumen')?.value || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Vendor/Supplier</p>
                <p className="font-medium">{extractedData.fields.find(f => f.field === 'Nama Vendor/Customer')?.value || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Total</p>
                <p className="font-medium text-lg text-primary-600">
                  {formatCurrency(Number(extractedData.fields.find(f => f.field === 'Total')?.value || 0))}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-500 mb-2">Item: {extractedData.items.length} baris</p>
              <div className="max-h-32 overflow-y-auto">
                {extractedData.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm py-1">
                    <span className="text-gray-600">{item.description}</span>
                    <span className="font-medium">{formatCurrency(item.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* File info */}
        {uploadedPDF && (
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <FileText className="text-danger-500" size={24} />
            <div className="flex-1">
              <p className="font-medium text-gray-900">{uploadedPDF.fileName}</p>
              <p className="text-sm text-gray-500">File ini akan dilampirkan ke transaksi</p>
            </div>
            <Check className="text-success-600" size={20} />
          </div>
        )}
      </div>
    );
  };

  if (hasError) {
    return (
      <>
        <Header title="Import PDF (Ekstrak Data)" />
        <div className="p-6">
          <ErrorState
            message={errorMessage}
            onRetry={() => {
              setHasError(false);
              setCurrentStep(2);
            }}
          />
          <div className="text-center mt-4">
            <button
              onClick={() => setShowFallbackModal(true)}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              Atau simpan sebagai lampiran saja →
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header
        title="Import PDF (Ekstrak Data)"
        subtitle="Ekstrak data dari PDF invoice/nota menjadi transaksi"
      />

      <div className="p-6">
        {/* Stepper */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {STEPS.map((step, idx) => (
              <React.Fragment key={step.number}>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                    currentStep > step.number
                      ? 'bg-success-600 text-white'
                      : currentStep === step.number
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-200 text-gray-500'
                  }`}>
                    {currentStep > step.number ? <Check size={20} /> : step.number}
                  </div>
                  <div className="hidden md:block">
                    <p className={`font-medium ${currentStep >= step.number ? 'text-gray-900' : 'text-gray-400'}`}>
                      {step.title}
                    </p>
                    <p className="text-xs text-gray-500">{step.description}</p>
                  </div>
                </div>
                {idx < STEPS.length - 1 && (
                  <div className={`flex-1 h-1 mx-4 rounded ${
                    currentStep > step.number ? 'bg-success-600' : 'bg-gray-200'
                  }`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="card p-6">
          {isProcessing && currentStep === 2 ? (
            <div className="py-16 text-center">
              <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Mengekstrak Data...</h3>
              <p className="text-gray-500">Sistem sedang menganalisis dokumen PDF Anda</p>
            </div>
          ) : (
            <>
              {currentStep === 1 && renderStep1()}
              {currentStep === 2 && renderStep2()}
              {currentStep === 3 && renderStep3()}
              {currentStep === 4 && renderStep4()}
            </>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6">
          <Button
            variant="secondary"
            leftIcon={<ChevronLeft size={16} />}
            onClick={handlePrevStep}
            disabled={currentStep === 1 || isProcessing}
          >
            Kembali
          </Button>

          {currentStep < 4 ? (
            <Button
              rightIcon={<ChevronRight size={16} />}
              onClick={handleNextStep}
              disabled={isProcessing || (currentStep === 1 && !uploadedPDF)}
              isLoading={isProcessing}
            >
              {currentStep === 2 ? 'Ekstrak Data' : 'Lanjutkan'}
            </Button>
          ) : (
            <Button
              leftIcon={<Save size={16} />}
              onClick={handleSaveAsDraft}
              isLoading={isProcessing}
            >
              Simpan sebagai Draft
            </Button>
          )}
        </div>
      </div>

      {/* Success Modal */}
      <Modal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="Berhasil!"
        size="sm"
      >
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-success-600" size={32} />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Data Berhasil Diimpor</h3>
          <p className="text-gray-600 mb-4">
            Transaksi telah disimpan sebagai <strong>Draft</strong> dengan nomor:
          </p>
          <p className="text-xl font-bold text-primary-600 mb-4">{createdTransactionNumber}</p>
          <p className="text-sm text-gray-500">
            Anda dapat mengedit dan memposting transaksi ini di halaman Tagihan.
          </p>
        </div>
        <div className="flex justify-center gap-3 mt-4">
          <Button
            variant="secondary"
            onClick={() => {
              setShowSuccessModal(false);
              setCurrentStep(1);
              setUploadedPDF(null);
              setExtractedData(null);
            }}
          >
            Import Lagi
          </Button>
          <Button onClick={() => window.location.href = '/bills'}>
            Lihat Tagihan
          </Button>
        </div>
      </Modal>

      {/* Fallback Modal */}
      <ConfirmModal
        isOpen={showFallbackModal}
        onClose={() => setShowFallbackModal(false)}
        onConfirm={handleSaveAsAttachment}
        title="Simpan Sebagai Lampiran?"
        message="File PDF akan disimpan sebagai lampiran tanpa mengekstrak data. Anda dapat melampirkan file ini ke transaksi secara manual."
        confirmText="Ya, Simpan Lampiran"
        variant="info"
      />
    </>
  );
}
