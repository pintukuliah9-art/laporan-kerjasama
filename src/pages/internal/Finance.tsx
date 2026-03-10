import React from 'react';
import { DollarSign, PieChart, CreditCard } from 'lucide-react';

export default function FinanceDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Keuangan Internal</h1>
        <p className="text-gray-500">Laporan kasbon, gaji, dan operasional kantor.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Kas Operasional</h3>
          <p className="text-2xl font-bold text-gray-900 mt-2">Rp 0</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Pengeluaran Bulan Ini</h3>
          <p className="text-2xl font-bold text-red-600 mt-2">Rp 0</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-500">Sisa Anggaran</h3>
          <p className="text-2xl font-bold text-green-600 mt-2">Rp 0</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="font-semibold text-lg">Riwayat Pengeluaran Internal</h3>
        </div>
        <div className="p-8 text-center text-gray-500">
          Belum ada data transaksi internal.
        </div>
      </div>
    </div>
  );
}
