import React, { useState } from 'react';
import { Save, Building2, Phone, Mail, MapPin, FileText, Upload } from 'lucide-react';
import { Header } from '../../components/layout/Header';
import { Button } from '../../components/ui/Button';
import { useApp } from '../../context/AppContext';

export function CompanySettings() {
  const { company, showToast } = useApp();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: company.name,
    address: company.address,
    phone: company.phone,
    email: company.email,
    taxId: company.taxId,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    showToast('success', 'Berhasil', 'Pengaturan perusahaan berhasil disimpan');
    setIsSubmitting(false);
  };

  return (
    <>
      <Header title="Pengaturan Perusahaan" subtitle="Kelola informasi dan profil perusahaan" />

      <div className="p-6">
        <div className="max-w-3xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Logo Section */}
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Logo Perusahaan</h3>
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 bg-primary-100 rounded-xl flex items-center justify-center">
                  <span className="text-3xl font-bold text-primary-600">
                    {company.name.charAt(0)}
                  </span>
                </div>
                <div>
                  <Button variant="secondary" leftIcon={<Upload size={16} />}>
                    Upload Logo
                  </Button>
                  <p className="text-sm text-gray-500 mt-2">
                    Format: PNG, JPG. Ukuran maksimal: 2MB. Rekomendasi: 200x200px
                  </p>
                </div>
              </div>
            </div>

            {/* Basic Info */}
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Informasi Dasar</h3>
              <div className="space-y-4">
                <div>
                  <label className="label flex items-center gap-2">
                    <Building2 size={14} /> Nama Perusahaan <span className="text-danger-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Nama ini akan muncul di semua dokumen dan laporan
                  </p>
                </div>

                <div>
                  <label className="label flex items-center gap-2">
                    <MapPin size={14} /> Alamat
                  </label>
                  <textarea
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="input"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="label flex items-center gap-2">
                      <Phone size={14} /> Telepon
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="label flex items-center gap-2">
                      <Mail size={14} /> Email
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="input"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Tax Info */}
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Informasi Pajak</h3>
              <div>
                <label className="label flex items-center gap-2">
                  <FileText size={14} /> NPWP
                </label>
                <input
                  type="text"
                  value={formData.taxId}
                  onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                  className="input"
                  placeholder="00.000.000.0-000.000"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Nomor Pokok Wajib Pajak untuk keperluan faktur
                </p>
              </div>
            </div>

            {/* Preferences */}
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Preferensi</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">Mata Uang Default</p>
                    <p className="text-sm text-gray-500">Mata uang untuk semua transaksi</p>
                  </div>
                  <select className="input w-48">
                    <option value="IDR">IDR - Rupiah Indonesia</option>
                    <option value="USD">USD - US Dollar</option>
                  </select>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">Format Tanggal</p>
                    <p className="text-sm text-gray-500">Format tampilan tanggal</p>
                  </div>
                  <select className="input w-48">
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">Tahun Fiskal</p>
                    <p className="text-sm text-gray-500">Bulan awal tahun fiskal</p>
                  </div>
                  <select className="input w-48">
                    <option value="1">Januari</option>
                    <option value="4">April</option>
                    <option value="7">Juli</option>
                    <option value="10">Oktober</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end">
              <Button type="submit" leftIcon={<Save size={16} />} isLoading={isSubmitting}>
                Simpan Perubahan
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
