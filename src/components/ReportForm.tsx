import React from 'react';
import { ReportData } from '../types';
import { Plus, Trash2 } from 'lucide-react';

interface ReportFormProps {
  data: ReportData;
  onChange: (data: ReportData) => void;
}

export const ReportForm: React.FC<ReportFormProps> = ({ data, onChange }) => {
  const handleChange = (field: keyof ReportData, value: any) => {
    onChange({ ...data, [field]: value });
  };

  const handleSignatureChange = (field: keyof typeof data.signature, value: string) => {
    onChange({
      ...data,
      signature: { ...data.signature, [field]: value },
    });
  };

  const updateFinancialItem = (
    arrayField: 'detailedIncome' | 'detailedExpense',
    index: number,
    field: keyof import('../types').FinancialItem,
    value: string | number
  ) => {
    const newArray = [...(data[arrayField] || [])];
    newArray[index] = { ...newArray[index], [field]: value };
    onChange({ ...data, [arrayField]: newArray });
  };

  const addFinancialItem = (arrayField: 'detailedIncome' | 'detailedExpense') => {
    const newItem: import('../types').FinancialItem = {
      source: '',
      detail: '',
      amount: 0,
      ...(arrayField === 'detailedExpense' ? { date: '' } : {})
    };
    onChange({
      ...data,
      [arrayField]: [...(data[arrayField] || []), newItem],
    });
  };

  const removeFinancialItem = (arrayField: 'detailedIncome' | 'detailedExpense', index: number) => {
    const newArray = (data[arrayField] || []).filter((_, i) => i !== index);
    onChange({ ...data, [arrayField]: newArray });
  };

  const addArrayItem = (field: 'pintuKuliah' | 'kunciSarjana') => {
    const newItem = { label: '', count: 0 };
    onChange({
      ...data,
      [field]: [...(data[field] || []), newItem],
    });
  };

  const updateArrayItem = (
    field: 'pintuKuliah' | 'kunciSarjana',
    index: number,
    key: 'label' | 'count',
    value: string | number
  ) => {
    const newArray = [...(data[field] || [])];
    newArray[index] = { ...newArray[index], [key]: value };
    onChange({ ...data, [field]: newArray });
  };

  const removeArrayItem = (field: 'pintuKuliah' | 'kunciSarjana', index: number) => {
    const newArray = (data[field] || []).filter((_, i) => i !== index);
    onChange({ ...data, [field]: newArray });
  };

  return (
    <div className="space-y-8 p-6 bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Informasi Laporan</h3>
        <div className="grid grid-cols-1 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Mitra Kampus</label>
            <input
              type="text"
              value={data.partnerName}
              onChange={(e) => handleChange('partnerName', e.target.value.toUpperCase())}
              placeholder="CONTOH: STIS DARUL ULUM"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bulan</label>
            <input
              type="text"
              value={data.month}
              onChange={(e) => handleChange('month', e.target.value.toUpperCase())}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tahun</label>
            <input
              type="text"
              value={data.year}
              onChange={(e) => handleChange('year', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">I. Ringkasan Kerjasama</h3>
        <textarea
          value={data.summary}
          onChange={(e) => handleChange('summary', e.target.value)}
          rows={8}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-sans text-sm"
        />
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center border-b pb-2">
          <h3 className="text-lg font-semibold text-gray-900">II. Data Pintu Kuliah</h3>
          <button
            onClick={() => addArrayItem('pintuKuliah')}
            className="text-sm flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
          >
            <Plus size={16} /> Tambah Baris
          </button>
        </div>
        <div className="space-y-2">
          {(data.pintuKuliah || []).map((item, idx) => (
            <div key={idx} className="flex gap-2 items-center">
              <input
                type="text"
                value={item.label}
                onChange={(e) => updateArrayItem('pintuKuliah', idx, 'label', e.target.value)}
                className="flex-grow px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Nama Program"
              />
              <input
                type="number"
                value={item.count}
                onChange={(e) => updateArrayItem('pintuKuliah', idx, 'count', parseInt(e.target.value) || 0)}
                className="w-24 px-3 py-2 border border-gray-300 rounded-md text-sm text-right"
              />
              <button
                onClick={() => removeArrayItem('pintuKuliah', idx)}
                className="p-2 text-red-500 hover:bg-red-50 rounded-md"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center border-b pb-2">
          <h3 className="text-lg font-semibold text-gray-900">III. Data Kunci Sarjana</h3>
          <button
            onClick={() => addArrayItem('kunciSarjana')}
            className="text-sm flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
          >
            <Plus size={16} /> Tambah Baris
          </button>
        </div>
        <div className="space-y-2">
          {(data.kunciSarjana || []).map((item, idx) => (
            <div key={idx} className="flex gap-2 items-center">
              <input
                type="text"
                value={item.label}
                onChange={(e) => updateArrayItem('kunciSarjana', idx, 'label', e.target.value)}
                className="flex-grow px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Program Studi"
              />
              <input
                type="number"
                value={item.count}
                onChange={(e) => updateArrayItem('kunciSarjana', idx, 'count', parseInt(e.target.value) || 0)}
                className="w-24 px-3 py-2 border border-gray-300 rounded-md text-sm text-right"
              />
              <button
                onClick={() => removeArrayItem('kunciSarjana', idx)}
                className="p-2 text-red-500 hover:bg-red-50 rounded-md"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* IV. Rincian Dana Masuk */}
      <div className="space-y-4">
        <div className="flex justify-between items-center border-b pb-2">
          <h3 className="text-lg font-semibold text-gray-900">IV. Rincian Dana Masuk</h3>
          <button
            onClick={() => addFinancialItem('detailedIncome')}
            className="text-sm flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
          >
            <Plus size={16} /> Tambah Baris
          </button>
        </div>
        <div className="space-y-2">
          {(data.detailedIncome || []).map((item, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row gap-2 items-start sm:items-center bg-gray-50 p-2 rounded-md">
              <input
                type="text"
                value={item.source}
                onChange={(e) => updateFinancialItem('detailedIncome', idx, 'source', e.target.value)}
                className="w-full sm:w-1/4 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Sumber Program"
              />
              <input
                type="text"
                value={item.detail}
                onChange={(e) => updateFinancialItem('detailedIncome', idx, 'detail', e.target.value)}
                className="w-full sm:flex-grow px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Detail Penerimaan"
              />
              <input
                type="number"
                value={item.amount}
                onChange={(e) => updateFinancialItem('detailedIncome', idx, 'amount', parseInt(e.target.value) || 0)}
                className="w-full sm:w-32 px-3 py-2 border border-gray-300 rounded-md text-sm text-right"
                placeholder="Nilai"
              />
              <button
                onClick={() => removeFinancialItem('detailedIncome', idx)}
                className="p-2 text-red-500 hover:bg-red-50 rounded-md self-end sm:self-center"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* V. Rincian Dana Keluar */}
      <div className="space-y-4">
        <div className="flex justify-between items-center border-b pb-2">
          <h3 className="text-lg font-semibold text-gray-900">V. Rincian Dana Keluar</h3>
          <button
            onClick={() => addFinancialItem('detailedExpense')}
            className="text-sm flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
          >
            <Plus size={16} /> Tambah Baris
          </button>
        </div>
        <div className="space-y-2">
          {(data.detailedExpense || []).map((item, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row gap-2 items-start sm:items-center bg-gray-50 p-2 rounded-md">
              <input
                type="text"
                value={item.date || ''}
                onChange={(e) => updateFinancialItem('detailedExpense', idx, 'date', e.target.value)}
                className="w-full sm:w-32 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Tanggal"
              />
              <input
                type="text"
                value={item.source}
                onChange={(e) => updateFinancialItem('detailedExpense', idx, 'source', e.target.value)}
                className="w-full sm:w-1/4 px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Sumber Program"
              />
              <input
                type="text"
                value={item.detail}
                onChange={(e) => updateFinancialItem('detailedExpense', idx, 'detail', e.target.value)}
                className="w-full sm:flex-grow px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Detail Pengeluaran"
              />
              <input
                type="number"
                value={item.amount}
                onChange={(e) => updateFinancialItem('detailedExpense', idx, 'amount', parseInt(e.target.value) || 0)}
                className="w-full sm:w-32 px-3 py-2 border border-gray-300 rounded-md text-sm text-right"
                placeholder="Nilai"
              />
              <button
                onClick={() => removeFinancialItem('detailedExpense', idx)}
                className="p-2 text-red-500 hover:bg-red-50 rounded-md self-end sm:self-center"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Tanda Tangan</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kota</label>
            <input
              type="text"
              value={data.signature.city}
              onChange={(e) => handleSignatureChange('city', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal</label>
            <input
              type="text"
              value={data.signature.date}
              onChange={(e) => handleSignatureChange('date', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Jabatan</label>
            <input
              type="text"
              value={data.signature.role}
              onChange={(e) => handleSignatureChange('role', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap & Gelar</label>
            <input
              type="text"
              value={data.signature.name}
              onChange={(e) => handleSignatureChange('name', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <div className="col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Upload Tanda Tangan</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      handleSignatureChange('signatureImage', reader.result as string);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              {data.signature.signatureImage && (
                <div className="mt-2 relative w-fit">
                  <img src={data.signature.signatureImage} alt="Preview Tanda Tangan" className="h-16 object-contain border rounded p-1" />
                  <button
                    onClick={() => handleSignatureChange('signatureImage', '')}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-sm hover:bg-red-600"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Upload Cap Basah</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      handleSignatureChange('stampImage', reader.result as string);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              {data.signature.stampImage && (
                <div className="mt-2 relative w-fit">
                  <img src={data.signature.stampImage} alt="Preview Cap" className="h-16 object-contain border rounded p-1" />
                  <button
                    onClick={() => handleSignatureChange('stampImage', '')}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-sm hover:bg-red-600"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
