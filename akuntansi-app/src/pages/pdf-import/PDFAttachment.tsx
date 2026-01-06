import React, { useState, useCallback } from 'react';
import {
  Upload,
  FileText,
  X,
  Check,
  AlertCircle,
  RefreshCw,
  Eye,
  Download,
  Trash2,
  FolderOpen,
} from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, ErrorState } from '../../components/ui/States';
import { useApp } from '../../context/AppContext';
import { formatFileSize, formatDateTime, generateId } from '../../utils/formatters';

interface UploadedFile {
  id: string;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
  status: 'uploading' | 'success' | 'error';
  progress: number;
  errorMessage?: string;
  linkedTo?: {
    type: 'invoice' | 'bill' | 'journal';
    number: string;
  };
}

export function PDFAttachment() {
  const { showToast } = useApp();
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<UploadedFile | null>(null);
  const [showViewer, setShowViewer] = useState(false);

  const simulateUpload = (file: File): Promise<UploadedFile> => {
    return new Promise((resolve, reject) => {
      const uploadFile: UploadedFile = {
        id: generateId(),
        fileName: file.name,
        fileSize: file.size,
        uploadedAt: new Date().toISOString(),
        status: 'uploading',
        progress: 0,
      };

      setFiles(prev => [uploadFile, ...prev]);

      // Validate file type
      if (file.type !== 'application/pdf') {
        setTimeout(() => {
          setFiles(prev =>
            prev.map(f =>
              f.id === uploadFile.id
                ? { ...f, status: 'error', errorMessage: 'Format tidak didukung. Hanya file PDF yang diizinkan.' }
                : f
            )
          );
          reject(new Error('Invalid file type'));
        }, 500);
        return;
      }

      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        setTimeout(() => {
          setFiles(prev =>
            prev.map(f =>
              f.id === uploadFile.id
                ? { ...f, status: 'error', errorMessage: 'Ukuran file terlalu besar. Maksimal 10MB. Coba kompres file PDF Anda terlebih dahulu.' }
                : f
            )
          );
          reject(new Error('File too large'));
        }, 500);
        return;
      }

      // Simulate upload progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 20;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          setFiles(prev =>
            prev.map(f =>
              f.id === uploadFile.id
                ? { ...f, status: 'success', progress: 100 }
                : f
            )
          );
          resolve({ ...uploadFile, status: 'success', progress: 100 });
        } else {
          setFiles(prev =>
            prev.map(f =>
              f.id === uploadFile.id ? { ...f, progress: Math.min(progress, 99) } : f
            )
          );
        }
      }, 300);
    });
  };

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFiles = Array.from(e.dataTransfer.files).filter(
      f => f.type === 'application/pdf'
    );

    if (droppedFiles.length === 0) {
      showToast('error', 'Format tidak didukung', 'Hanya file PDF yang diizinkan.');
      return;
    }

    for (const file of droppedFiles) {
      try {
        await simulateUpload(file);
        showToast('success', 'Berhasil', `${file.name} berhasil diunggah`);
      } catch (error) {
        // Error already handled in simulateUpload
      }
    }
  }, [showToast]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);

    for (const file of selectedFiles) {
      try {
        await simulateUpload(file);
        showToast('success', 'Berhasil', `${file.name} berhasil diunggah`);
      } catch (error) {
        // Error already handled in simulateUpload
      }
    }

    // Reset input
    e.target.value = '';
  };

  const handleRetry = async (fileId: string) => {
    const file = files.find(f => f.id === fileId);
    if (!file) return;

    // Reset status and retry
    setFiles(prev =>
      prev.map(f =>
        f.id === fileId ? { ...f, status: 'uploading', progress: 0, errorMessage: undefined } : f
      )
    );

    // Simulate retry (in real app, would re-upload the actual file)
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 25;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setFiles(prev =>
          prev.map(f =>
            f.id === fileId ? { ...f, status: 'success', progress: 100 } : f
          )
        );
        showToast('success', 'Berhasil', 'File berhasil diunggah ulang');
      } else {
        setFiles(prev =>
          prev.map(f => (f.id === fileId ? { ...f, progress: Math.min(progress, 99) } : f))
        );
      }
    }, 300);
  };

  const handleDelete = (fileId: string) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
    showToast('success', 'Berhasil', 'File berhasil dihapus');
  };

  const handleView = (file: UploadedFile) => {
    setSelectedFile(file);
    setShowViewer(true);
  };

  return (
    <>
      <Header
        title="Lampiran Dokumen PDF"
        subtitle="Unggah dan kelola lampiran PDF untuk transaksi Anda"
      />

      <div className="p-6 space-y-6">
        {/* Upload Area */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-xl p-12 text-center transition-all ${
            isDragging
              ? 'border-primary-500 bg-primary-50'
              : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
          }`}
        >
          <input
            type="file"
            accept=".pdf"
            multiple
            onChange={handleFileSelect}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
              isDragging ? 'bg-primary-100' : 'bg-gray-100'
            }`}>
              <Upload size={32} className={isDragging ? 'text-primary-600' : 'text-gray-400'} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {isDragging ? 'Lepas file di sini' : 'Unggah File PDF'}
            </h3>
            <p className="text-gray-500 mb-4">
              Seret & lepas file PDF di sini, atau klik untuk memilih file
            </p>
            <p className="text-sm text-gray-400">
              Format: PDF • Ukuran maksimal: 10MB per file
            </p>
          </div>
        </div>

        {/* Files List */}
        <div className="card">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">File Terunggah</h3>
          </div>

          {files.length === 0 ? (
            <EmptyState
              icon={<FolderOpen size={32} className="text-gray-400" />}
              title="Belum Ada File"
              description="File PDF yang Anda unggah akan muncul di sini. Anda dapat melampirkan file ini ke transaksi."
            />
          ) : (
            <div className="divide-y divide-gray-100">
              {files.map(file => (
                <div key={file.id} className="p-4 flex items-center gap-4">
                  {/* Icon */}
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                    file.status === 'error' ? 'bg-danger-100' : 'bg-danger-50'
                  }`}>
                    <FileText className={file.status === 'error' ? 'text-danger-600' : 'text-danger-500'} size={24} />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900 truncate">{file.fileName}</p>
                      {file.status === 'success' && (
                        <span className="flex items-center gap-1 text-xs text-success-600 bg-success-50 px-2 py-0.5 rounded-full">
                          <Check size={12} /> Terlampir
                        </span>
                      )}
                      {file.linkedTo && (
                        <span className="text-xs text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">
                          {file.linkedTo.type === 'invoice' ? 'Invoice' : file.linkedTo.type === 'bill' ? 'Tagihan' : 'Jurnal'}: {file.linkedTo.number}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">
                      {formatFileSize(file.fileSize)} • {formatDateTime(file.uploadedAt)}
                    </p>

                    {/* Progress Bar */}
                    {file.status === 'uploading' && (
                      <div className="mt-2">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-primary-600">Mengunggah...</span>
                          <span className="text-gray-500">{Math.round(file.progress)}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary-600 transition-all duration-300"
                            style={{ width: `${file.progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Error Message */}
                    {file.status === 'error' && file.errorMessage && (
                      <div className="mt-2 flex items-start gap-2 text-sm text-danger-600">
                        <AlertCircle size={16} className="mt-0.5 shrink-0" />
                        <span>{file.errorMessage}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    {file.status === 'success' && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Eye size={16} />}
                          onClick={() => handleView(file)}
                        >
                          Lihat
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Download size={16} />}
                        >
                          Unduh
                        </Button>
                      </>
                    )}
                    {file.status === 'error' && (
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<RefreshCw size={16} />}
                        onClick={() => handleRetry(file.id)}
                      >
                        Coba Lagi
                      </Button>
                    )}
                    {file.status !== 'uploading' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Trash2 size={16} />}
                        onClick={() => handleDelete(file.id)}
                        className="text-danger-500 hover:text-danger-600 hover:bg-danger-50"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tips */}
        <div className="card p-4 bg-primary-50 border-primary-200">
          <h4 className="font-medium text-primary-900 mb-2">💡 Tips Penggunaan</h4>
          <ul className="text-sm text-primary-700 space-y-1">
            <li>• File PDF dapat dilampirkan ke Invoice, Tagihan, atau Jurnal</li>
            <li>• Anda dapat mengunggah beberapa file sekaligus</li>
            <li>• Ukuran maksimal per file adalah 10MB</li>
            <li>• Jika file terlalu besar, gunakan tools kompresi PDF online</li>
          </ul>
        </div>
      </div>

      {/* PDF Viewer Modal */}
      <Modal
        isOpen={showViewer}
        onClose={() => setShowViewer(false)}
        title="Preview Dokumen"
        subtitle={selectedFile?.fileName}
        size="xl"
      >
        <div className="h-[60vh] flex items-center justify-center bg-gray-100 rounded-lg">
          <div className="text-center">
            <FileText size={64} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 mb-2">Preview PDF</p>
            <p className="text-sm text-gray-400">
              (Dalam aplikasi produksi, PDF akan ditampilkan di sini menggunakan PDF.js atau react-pdf)
            </p>
            <Button variant="secondary" leftIcon={<Download size={16} />} className="mt-4">
              Unduh File
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
