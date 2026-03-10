import React from 'react';
import { FileText, Archive, Mail } from 'lucide-react';

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Administrasi</h1>
        <p className="text-gray-500">Manajemen surat menyurat dan inventaris kantor.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <Mail size={20} className="text-blue-500" />
            Surat Masuk & Keluar
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Surat Masuk (Bulan Ini)</span>
              <span className="font-bold">0</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-sm text-gray-600">Surat Keluar (Bulan Ini)</span>
              <span className="font-bold">0</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <Archive size={20} className="text-orange-500" />
            Inventaris Kantor
          </h3>
          <div className="text-center py-8 text-gray-400">
            Belum ada data inventaris
          </div>
        </div>
      </div>
    </div>
  );
}
