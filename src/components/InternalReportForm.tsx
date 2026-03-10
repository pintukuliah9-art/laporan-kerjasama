import React from 'react';
import { InternalReportData } from '../types';
import { formatCurrency } from '../lib/utils';
import { Plus, Trash2 } from 'lucide-react';

interface Props {
  data: InternalReportData;
  onChange: (data: InternalReportData) => void;
}

export function InternalReportForm({ data, onChange }: Props) {
  const handleChange = (field: keyof InternalReportData, value: any) => {
    onChange({ ...data, [field]: value });
  };

  const handleNestedChange = (section: keyof InternalReportData, field: string, value: any) => {
    onChange({
      ...data,
      [section]: {
        ...(data[section] as any),
        [field]: value
      }
    });
  };

  const handleAddStudentPayment = () => {
    const newPayment = {
      date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
      studentName: '',
      program: '',
      amount: 0,
      source: '',
      notes: ''
    };
    
    onChange({
      ...data,
      finance: {
        ...data.finance,
        studentPayments: [...(data.finance.studentPayments || []), newPayment]
      }
    });
  };

  const handleUpdateStudentPayment = (index: number, field: string, value: any) => {
    const updatedPayments = [...(data.finance.studentPayments || [])];
    updatedPayments[index] = { ...updatedPayments[index], [field]: value };
    
    onChange({
      ...data,
      finance: {
        ...data.finance,
        studentPayments: updatedPayments
      }
    });
  };

  const handleRemoveStudentPayment = (index: number) => {
    const updatedPayments = [...(data.finance.studentPayments || [])];
    updatedPayments.splice(index, 1);
    
    onChange({
      ...data,
      finance: {
        ...data.finance,
        studentPayments: updatedPayments
      }
    });
  };

  return (
    <div className="space-y-8">
      {/* Basic Info */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bulan</label>
          <select
            value={data.month}
            onChange={(e) => handleChange('month', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          >
            {['JANUARI', 'FEBRUARI', 'MARET', 'APRIL', 'MEI', 'JUNI', 'JULI', 'AGUSTUS', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DESEMBER'].map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tahun</label>
          <input
            type="text"
            value={data.year}
            onChange={(e) => handleChange('year', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>
      </div>

      {/* Summary */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Ringkasan Laporan</label>
        <textarea
          value={data.summary}
          onChange={(e) => handleChange('summary', e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
          placeholder="Tuliskan ringkasan laporan bulan ini..."
        />
      </div>

      {/* Marketing */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Marketing</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Total Pengeluaran Iklan</label>
            <input
              type="number"
              value={data.marketing.spend}
              onChange={(e) => handleNestedChange('marketing', 'spend', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Total Leads</label>
            <input
              type="number"
              value={data.marketing.leads}
              onChange={(e) => handleNestedChange('marketing', 'leads', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Total Clicks</label>
            <input
              type="number"
              value={data.marketing.clicks}
              onChange={(e) => handleNestedChange('marketing', 'clicks', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Total Closing</label>
            <input
              type="number"
              value={data.marketing.closing}
              onChange={(e) => handleNestedChange('marketing', 'closing', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Finance */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Keuangan (Finance)</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Total Pemasukan</label>
            <input
              type="number"
              value={data.finance.income}
              onChange={(e) => handleNestedChange('finance', 'income', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Total Pengeluaran</label>
            <input
              type="number"
              value={data.finance.expense}
              onChange={(e) => handleNestedChange('finance', 'expense', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Saldo Akhir</label>
            <input
              type="number"
              value={data.finance.saldo}
              onChange={(e) => handleNestedChange('finance', 'saldo', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="mt-6">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-md font-medium text-gray-800">Rincian Dana Masuk Mahasiswa</h4>
            <button
              onClick={handleAddStudentPayment}
              className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
            >
              <Plus size={16} />
              Tambah Data
            </button>
          </div>
          
          <div className="space-y-3">
            {(data.finance.studentPayments || []).map((payment, index) => (
              <div key={index} className="flex gap-3 items-start bg-gray-50 p-3 rounded-lg border border-gray-200">
                <div className="grid grid-cols-6 gap-3 flex-1">
                  <div className="col-span-1">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Tanggal</label>
                    <input
                      type="text"
                      value={payment.date}
                      onChange={(e) => handleUpdateStudentPayment(index, 'date', e.target.value)}
                      placeholder="DD MMM YYYY"
                      className="w-full px-2 py-1.5 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Nama Mahasiswa</label>
                    <input
                      type="text"
                      value={payment.studentName}
                      onChange={(e) => handleUpdateStudentPayment(index, 'studentName', e.target.value)}
                      placeholder="Nama lengkap"
                      className="w-full px-2 py-1.5 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Program</label>
                    <input
                      type="text"
                      value={payment.program}
                      onChange={(e) => handleUpdateStudentPayment(index, 'program', e.target.value)}
                      placeholder="Program studi"
                      className="w-full px-2 py-1.5 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Sumber</label>
                    <input
                      type="text"
                      value={payment.source}
                      onChange={(e) => handleUpdateStudentPayment(index, 'source', e.target.value)}
                      placeholder="Transfer/Tunai"
                      className="w-full px-2 py-1.5 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>
                  <div className="col-span-1">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Nominal</label>
                    <input
                      type="number"
                      value={payment.amount}
                      onChange={(e) => handleUpdateStudentPayment(index, 'amount', Number(e.target.value))}
                      className="w-full px-2 py-1.5 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>
                  <div className="col-span-6">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Keterangan</label>
                    <input
                      type="text"
                      value={payment.notes}
                      onChange={(e) => handleUpdateStudentPayment(index, 'notes', e.target.value)}
                      placeholder="Keterangan pembayaran"
                      className="w-full px-2 py-1.5 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-sm"
                    />
                  </div>
                </div>
                <button
                  onClick={() => handleRemoveStudentPayment(index)}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors mt-5"
                  title="Hapus"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
            {(!data.finance.studentPayments || data.finance.studentPayments.length === 0) && (
              <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                <p className="text-sm text-gray-500">Belum ada data rincian dana masuk.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Admin */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Administrasi Mahasiswa</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mahasiswa Aktif</label>
            <input
              type="number"
              value={data.admin.activeStudents}
              onChange={(e) => handleNestedChange('admin', 'activeStudents', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Drop Out (DO)</label>
            <input
              type="number"
              value={data.admin.dropout}
              onChange={(e) => handleNestedChange('admin', 'dropout', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lulus</label>
            <input
              type="number"
              value={data.admin.graduated}
              onChange={(e) => handleNestedChange('admin', 'graduated', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
        </div>
      </div>

      {/* HR */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">SDM (HR)</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Karyawan Aktif</label>
            <input
              type="number"
              value={data.hr.activeEmployees}
              onChange={(e) => handleNestedChange('hr', 'activeEmployees', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Resign</label>
            <input
              type="number"
              value={data.hr.resigned}
              onChange={(e) => handleNestedChange('hr', 'resigned', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rekrutmen Baru</label>
            <input
              type="number"
              value={data.hr.recruited}
              onChange={(e) => handleNestedChange('hr', 'recruited', Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Signature */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Tanda Tangan</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Kota</label>
            <input
              type="text"
              value={data.signature.city}
              onChange={(e) => handleNestedChange('signature', 'city', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal</label>
            <input
              type="text"
              value={data.signature.date}
              onChange={(e) => handleNestedChange('signature', 'date', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Jabatan</label>
            <input
              type="text"
              value={data.signature.role}
              onChange={(e) => handleNestedChange('signature', 'role', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
            <input
              type="text"
              value={data.signature.name}
              onChange={(e) => handleNestedChange('signature', 'name', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
