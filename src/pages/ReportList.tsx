import { useAppStore } from '../hooks/useAppStore';
import { Link } from 'react-router-dom';
import { Plus, FileText, Trash2, Edit, Printer } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function ReportList() {
  const { reports, deleteReport } = useAppStore();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Daftar Laporan</h1>
          <p className="text-gray-500">Kelola semua laporan bulanan yang telah dibuat</p>
        </div>
        <Link
          to="/create"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          <Plus size={20} />
          Buat Laporan Baru
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 font-semibold text-gray-900">Mitra Kampus</th>
                <th className="px-6 py-4 font-semibold text-gray-900">Periode</th>
                <th className="px-6 py-4 font-semibold text-gray-900">Total Mahasiswa</th>
                <th className="px-6 py-4 font-semibold text-gray-900">Saldo Akhir</th>
                <th className="px-6 py-4 font-semibold text-gray-900">Status</th>
                <th className="px-6 py-4 font-semibold text-gray-900">Tanggal Dibuat</th>
                <th className="px-6 py-4 font-semibold text-gray-900 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {reports.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    Belum ada laporan yang dibuat.
                  </td>
                </tr>
              ) : (
                reports.map((report) => {
                  const totalStudents = 
                    (report.pintuKuliah || []).reduce((sum, i) => sum + i.count, 0) + 
                    (report.kunciSarjana || []).reduce((sum, i) => sum + i.count, 0);
                  const income = (report.detailedIncome || []).reduce((acc, item) => acc + item.amount, 0);
                  const expense = (report.detailedExpense || []).reduce((acc, item) => acc + item.amount, 0);
                  const saldo = income - expense;

                  return (
                    <tr key={report.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900">
                        {report.partnerName}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {report.month} {report.year}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {totalStudents} Orang
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-mono">
                        {formatCurrency(saldo)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          report.status === 'final' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {report.status === 'final' ? 'Final' : 'Draft'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500">
                        {format(report.createdAt, 'dd MMM yyyy', { locale: id })}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/edit/${report.id}`}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit size={18} />
                          </Link>
                          <button
                            onClick={() => {
                              if (confirm('Apakah Anda yakin ingin menghapus laporan ini?')) {
                                deleteReport(report.id);
                              }
                            }}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Hapus"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
