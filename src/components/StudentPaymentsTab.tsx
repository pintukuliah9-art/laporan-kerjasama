import React, { useState } from 'react';
import { useAppStore } from '../hooks/useAppStore';
import { formatCurrency } from '../lib/utils';
import { Trash2, Search } from 'lucide-react';

export function StudentPaymentsTab() {
  const { studentPayments, deleteStudentPayment } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredPayments = studentPayments.filter(payment => 
    payment.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    payment.program.toLowerCase().includes(searchTerm.toLowerCase()) ||
    payment.notes.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-6 border-b border-gray-200 flex justify-between items-center">
        <h3 className="font-semibold text-lg">Riwayat Dana Masuk Mahasiswa</h3>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Cari mahasiswa..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>
      </div>
      
      {filteredPayments.length === 0 ? (
        <div className="p-8 text-center text-gray-500">
          Belum ada data pembayaran mahasiswa.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-sm">
                <th className="p-4 font-medium text-gray-600">Tanggal</th>
                <th className="p-4 font-medium text-gray-600">Nama Mahasiswa</th>
                <th className="p-4 font-medium text-gray-600">Program</th>
                <th className="p-4 font-medium text-gray-600">Sumber</th>
                <th className="p-4 font-medium text-gray-600">Keterangan</th>
                <th className="p-4 font-medium text-gray-600 text-right">Nominal</th>
                <th className="p-4 font-medium text-gray-600 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredPayments.map((payment) => (
                <tr key={payment.id} className="hover:bg-gray-50">
                  <td className="p-4 whitespace-nowrap">{payment.date}</td>
                  <td className="p-4 font-medium text-gray-900">{payment.studentName}</td>
                  <td className="p-4">{payment.program}</td>
                  <td className="p-4">{payment.source}</td>
                  <td className="p-4">{payment.notes}</td>
                  <td className="p-4 text-right font-medium text-green-600">
                    {formatCurrency(payment.amount)}
                  </td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => {
                        if (window.confirm('Hapus data pembayaran ini?')) {
                          deleteStudentPayment(payment.id);
                        }
                      }}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Hapus"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
