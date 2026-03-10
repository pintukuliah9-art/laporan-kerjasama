import React, { useState } from 'react';
import { useAppStore } from '../hooks/useAppStore';
import { Transaction } from '../types/app';
import { formatCurrency } from '../lib/utils';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Plus, Trash2, Filter, TrendingUp, TrendingDown, Users, GraduationCap } from 'lucide-react';

export default function Transactions() {
  const { transactions, addTransaction, deleteTransaction, settings } = useAppStore();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [filterYear, setFilterYear] = useState(new Date().getFullYear().toString());
  const [activeTab, setActiveTab] = useState<'list' | 'summary'>('list');

  // Form State
  const [formData, setFormData] = useState<Omit<Transaction, 'id'>>({
    date: Date.now(),
    partnerName: 'STIS DARUL ULUM',
    type: 'INCOME',
    category: '',
    amount: 0,
    description: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addTransaction(formData);
    setIsFormOpen(false);
    setFormData({ ...formData, amount: 0, description: '' }); // Reset some fields
  };

  // Group transactions by month for summary
  const getMonthlySummary = () => {
    const summary = Array(12).fill(0).map((_, i) => ({
      month: i,
      income: 0,
      expense: 0,
      studentPintu: 0,
      studentKunci: 0,
    }));

    transactions.forEach(t => {
      const date = new Date(t.date);
      if (date.getFullYear().toString() === filterYear) {
        const month = date.getMonth();
        if (t.type === 'INCOME') summary[month].income += t.amount;
        if (t.type === 'EXPENSE') summary[month].expense += t.amount;
        if (t.type === 'STUDENT_PINTU') summary[month].studentPintu += t.amount;
        if (t.type === 'STUDENT_KUNCI') summary[month].studentKunci += t.amount;
      }
    });

    return summary;
  };

  const monthlySummary = getMonthlySummary();
  const totalIncome = monthlySummary.reduce((acc, curr) => acc + curr.income, 0);
  const totalExpense = monthlySummary.reduce((acc, curr) => acc + curr.expense, 0);
  const totalStudents = monthlySummary.reduce((acc, curr) => acc + curr.studentPintu + curr.studentKunci, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Data Transaksi & Closing</h1>
          <p className="text-gray-500">Input dan rekap data harian (Keuangan & Mahasiswa)</p>
        </div>
        <div className="flex items-center gap-2">
          <select 
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
          >
            {[2024, 2025, 2026, 2027].map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <button
            onClick={() => setIsFormOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            <Plus size={20} />
            Input Data
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('list')}
            className={`${
              activeTab === 'list'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            Riwayat Transaksi
          </button>
          <button
            onClick={() => setActiveTab('summary')}
            className={`${
              activeTab === 'summary'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
          >
            Rekapitulasi Tahunan
          </button>
        </nav>
      </div>

      {activeTab === 'list' ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 font-semibold text-gray-900">Tanggal</th>
                  <th className="px-6 py-4 font-semibold text-gray-900">Mitra</th>
                  <th className="px-6 py-4 font-semibold text-gray-900">Jenis</th>
                  <th className="px-6 py-4 font-semibold text-gray-900">Kategori</th>
                  <th className="px-6 py-4 font-semibold text-gray-900">Keterangan</th>
                  <th className="px-6 py-4 font-semibold text-gray-900 text-right">Nilai/Jumlah</th>
                  <th className="px-6 py-4 font-semibold text-gray-900 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {transactions
                  .filter(t => new Date(t.date).getFullYear().toString() === filterYear)
                  .sort((a, b) => b.date - a.date)
                  .map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-600 whitespace-nowrap">
                      {format(t.date, 'dd MMM yyyy', { locale: id })}
                    </td>
                    <td className="px-6 py-4 text-gray-900 font-medium">{t.partnerName}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        t.type === 'INCOME' ? 'bg-green-100 text-green-800' :
                        t.type === 'EXPENSE' ? 'bg-red-100 text-red-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {t.type === 'INCOME' ? 'Pemasukan' :
                         t.type === 'EXPENSE' ? 'Pengeluaran' :
                         t.type === 'STUDENT_PINTU' ? 'Closing Pintu' : 'Closing Kunci'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{t.category}</td>
                    <td className="px-6 py-4 text-gray-600 max-w-xs truncate">{t.description}</td>
                    <td className="px-6 py-4 text-right font-mono">
                      {t.type.includes('STUDENT') ? `${t.amount} Org` : formatCurrency(t.amount)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => deleteTransaction(t.id)}
                        className="text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
                {transactions.filter(t => new Date(t.date).getFullYear().toString() === filterYear).length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      Tidak ada data transaksi untuk tahun {filterYear}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 text-green-600 rounded-lg">
                  <TrendingUp size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Pemasukan {filterYear}</p>
                  <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(totalIncome)}</h3>
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-red-100 text-red-600 rounded-lg">
                  <TrendingDown size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Pengeluaran {filterYear}</p>
                  <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(totalExpense)}</h3>
                </div>
              </div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                  <Users size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Mahasiswa {filterYear}</p>
                  <h3 className="text-2xl font-bold text-gray-900">{totalStudents} Orang</h3>
                </div>
              </div>
            </div>
          </div>

          {/* Monthly Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h3 className="font-semibold text-gray-900">Rekapitulasi Bulanan Tahun {filterYear}</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-white border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 font-semibold text-gray-900">Bulan</th>
                    <th className="px-6 py-3 font-semibold text-gray-900 text-right">Pemasukan</th>
                    <th className="px-6 py-3 font-semibold text-gray-900 text-right">Pengeluaran</th>
                    <th className="px-6 py-3 font-semibold text-gray-900 text-right">Surplus/Defisit</th>
                    <th className="px-6 py-3 font-semibold text-gray-900 text-center">Closing Pintu</th>
                    <th className="px-6 py-3 font-semibold text-gray-900 text-center">Closing Kunci</th>
                    <th className="px-6 py-3 font-semibold text-gray-900 text-center">Total Mhs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {monthlySummary.map((m, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="px-6 py-3 font-medium text-gray-900">
                        {format(new Date(parseInt(filterYear), idx, 1), 'MMMM', { locale: id })}
                      </td>
                      <td className="px-6 py-3 text-right text-green-600">{formatCurrency(m.income)}</td>
                      <td className="px-6 py-3 text-right text-red-600">{formatCurrency(m.expense)}</td>
                      <td className={`px-6 py-3 text-right font-medium ${m.income - m.expense >= 0 ? 'text-gray-900' : 'text-red-600'}`}>
                        {formatCurrency(m.income - m.expense)}
                      </td>
                      <td className="px-6 py-3 text-center">{m.studentPintu}</td>
                      <td className="px-6 py-3 text-center">{m.studentKunci}</td>
                      <td className="px-6 py-3 text-center font-bold">{m.studentPintu + m.studentKunci}</td>
                    </tr>
                  ))}
                  <tr className="bg-gray-100 font-bold">
                    <td className="px-6 py-3">TOTAL</td>
                    <td className="px-6 py-3 text-right">{formatCurrency(totalIncome)}</td>
                    <td className="px-6 py-3 text-right">{formatCurrency(totalExpense)}</td>
                    <td className="px-6 py-3 text-right">{formatCurrency(totalIncome - totalExpense)}</td>
                    <td className="px-6 py-3 text-center">{monthlySummary.reduce((acc, c) => acc + c.studentPintu, 0)}</td>
                    <td className="px-6 py-3 text-center">{monthlySummary.reduce((acc, c) => acc + c.studentKunci, 0)}</td>
                    <td className="px-6 py-3 text-center">{totalStudents}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Input Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="font-bold text-lg">Input Data Baru</h3>
              <button onClick={() => setIsFormOpen(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal</label>
                <input
                  type="date"
                  required
                  value={format(formData.date, 'yyyy-MM-dd')}
                  onChange={(e) => setFormData({ ...formData, date: new Date(e.target.value).getTime() })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mitra Kampus</label>
                <input
                  type="text"
                  required
                  value={formData.partnerName}
                  onChange={(e) => setFormData({ ...formData, partnerName: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Transaksi</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white"
                >
                  <option value="INCOME">Pemasukan Keuangan</option>
                  <option value="EXPENSE">Pengeluaran Operasional</option>
                  <option value="STUDENT_PINTU">Closing Mahasiswa (Pintu Kuliah)</option>
                  <option value="STUDENT_KUNCI">Closing Mahasiswa (Kunci Sarjana)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {formData.type.includes('STUDENT') ? 'Program / Prodi' : 'Kategori'}
                </label>
                {formData.type.includes('STUDENT') ? (
                   <input
                    type="text"
                    list="programs"
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    placeholder="Contoh: Reguler, S1 Ekonomi..."
                  />
                ) : (
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    placeholder="Contoh: Biaya Iklan, Pendaftaran..."
                  />
                )}
                <datalist id="programs">
                  {settings.programPaths.map(p => <option key={p} value={p} />)}
                  {settings.studyPrograms.map(p => <option key={p} value={p} />)}
                </datalist>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {formData.type.includes('STUDENT') ? 'Jumlah Mahasiswa' : 'Nominal (Rp)'}
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={formData.amount || ''}
                  onChange={(e) => setFormData({ ...formData, amount: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Keterangan (Opsional)</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  rows={2}
                />
              </div>
              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                >
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
