import React, { useState } from 'react';
import { useAppStore } from '../../hooks/useAppStore';
import { Plus, Trash2, Calendar, DollarSign, PieChart, ArrowLeft, ArrowUpRight, ArrowDownRight, ArrowRightLeft } from 'lucide-react';
import { KasLedgerEntry } from '../../types/app';
import { StudentPaymentsTab } from '../../components/StudentPaymentsTab';

const KAS_LIST = [
  { id: 'savingDireksi', name: 'Kas Saving Direksi', color: 'bg-green-100 text-green-600', border: 'border-green-200' },
  { id: 'fee', name: 'Kas Fee', color: 'bg-blue-100 text-blue-600', border: 'border-blue-200' },
  { id: 'yayasanStisDarulUlum', name: 'Kas Yayasan STIS Darul Ulum', color: 'bg-orange-100 text-orange-600', border: 'border-orange-200' },
  { id: 'yayasanStisBda', name: 'Kas Yayasan STIS BDA', color: 'bg-purple-100 text-purple-600', border: 'border-purple-200' },
  { id: 'sewaGedung', name: 'Kas Sewa Gedung', color: 'bg-gray-100 text-gray-600', border: 'border-gray-200' },
  { id: 'operasionalKunciSarjana', name: 'Kas Operasional Kunci Sarjana', color: 'bg-teal-100 text-teal-600', border: 'border-teal-200' },
  { id: 'gaji', name: 'Kas Gaji', color: 'bg-rose-100 text-rose-600', border: 'border-rose-200' },
];

export default function InternalFinance() {
  const { dailyAllocations, kasLedger, addDailyAllocation, deleteDailyAllocation, addKasLedgerEntry, deleteKasLedgerEntry } = useAppStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedKas, setSelectedKas] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'kas' | 'payments'>('kas');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  
  // Form state for Daily Allocation
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [totalIncome, setTotalIncome] = useState<number>(0);
  const [savingDireksi, setSavingDireksi] = useState<number>(0);
  const [fee, setFee] = useState<number>(0);
  const [yayasanStisDarulUlum, setYayasanStisDarulUlum] = useState<number>(0);
  const [yayasanStisBda, setYayasanStisBda] = useState<number>(0);
  const [sewaGedung, setSewaGedung] = useState<number>(0);
  const [operasionalKunciSarjana, setOperasionalKunciSarjana] = useState<number>(0);
  const [gaji, setGaji] = useState<number>(0);
  const [notes, setNotes] = useState('');

  // Form state for Ledger Entry
  const [ledgerDate, setLedgerDate] = useState(new Date().toISOString().split('T')[0]);
  const [ledgerDepositDate, setLedgerDepositDate] = useState(new Date().toISOString().split('T')[0]);
  const [ledgerType, setLedgerType] = useState<'in' | 'out' | 'loanOut' | 'borrow'>('out');
  const [ledgerAmount, setLedgerAmount] = useState<number>(0);
  const [ledgerNotes, setLedgerNotes] = useState('');

  // Form state for Student Payment
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentStudentName, setPaymentStudentName] = useState('');
  const [paymentProgram, setPaymentProgram] = useState('');
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentSource, setPaymentSource] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');

  const totalAllocated = savingDireksi + fee + yayasanStisDarulUlum + yayasanStisBda + sewaGedung + operasionalKunciSarjana + gaji;
  const remaining = totalIncome - totalAllocated;

  const handleSaveAllocation = (e: React.FormEvent) => {
    e.preventDefault();
    
    addDailyAllocation({
      date,
      totalIncome,
      allocations: {
        savingDireksi,
        fee,
        yayasanStisDarulUlum,
        yayasanStisBda,
        sewaGedung,
        operasionalKunciSarjana,
        gaji,
      },
      notes
    });
    
    setIsModalOpen(false);
    // Reset form
    setTotalIncome(0);
    setSavingDireksi(0);
    setFee(0);
    setYayasanStisDarulUlum(0);
    setYayasanStisBda(0);
    setSewaGedung(0);
    setOperasionalKunciSarjana(0);
    setGaji(0);
    setNotes('');
  };

  const handleSaveLedgerEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedKas) return;

    addKasLedgerEntry({
      kasId: selectedKas,
      date: ledgerDate,
      depositDate: ledgerType === 'borrow' ? ledgerDepositDate : undefined,
      inAmount: ledgerType === 'in' ? ledgerAmount : 0,
      outAmount: ledgerType === 'out' ? ledgerAmount : 0,
      loanedOutAmount: ledgerType === 'loanOut' ? ledgerAmount : 0,
      borrowedAmount: ledgerType === 'borrow' ? ledgerAmount : 0,
      notes: ledgerNotes,
    });

    setIsLedgerModalOpen(false);
    setLedgerAmount(0);
    setLedgerNotes('');
  };

  const handleSaveStudentPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const { addStudentPayment } = useAppStore.getState();
    addStudentPayment({
      date: paymentDate,
      studentName: paymentStudentName,
      program: paymentProgram,
      amount: paymentAmount,
      source: paymentSource,
      notes: paymentNotes,
    });
    setIsPaymentModalOpen(false);
    setPaymentStudentName('');
    setPaymentProgram('');
    setPaymentAmount(0);
    setPaymentSource('');
    setPaymentNotes('');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const calculateKasBalance = (kasId: string) => {
    const entries = kasLedger.filter(e => e.kasId === kasId);
    return entries.reduce((acc, curr) => acc + curr.inAmount - curr.outAmount - curr.loanedOutAmount + curr.borrowedAmount, 0);
  };

  if (selectedKas) {
    const kasInfo = KAS_LIST.find(k => k.id === selectedKas);
    const entries = kasLedger.filter(e => e.kasId === selectedKas).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    let runningBalance = 0;
    const entriesWithBalance = entries.map(entry => {
      runningBalance += (entry.inAmount - entry.outAmount - entry.loanedOutAmount + entry.borrowedAmount);
      return { ...entry, balance: runningBalance };
    });

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setSelectedKas(null)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft size={24} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{kasInfo?.name}</h1>
            <p className="text-gray-500">Buku besar dan riwayat transaksi kas.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-sm font-medium text-gray-500">Total Dana Masuk</h3>
            <p className="text-xl font-bold text-green-600 mt-2">
              {formatCurrency(entries.reduce((acc, curr) => acc + curr.inAmount, 0))}
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-sm font-medium text-gray-500">Total Dipakai</h3>
            <p className="text-xl font-bold text-red-600 mt-2">
              {formatCurrency(entries.reduce((acc, curr) => acc + curr.outAmount, 0))}
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-sm font-medium text-gray-500">Total Dipinjamkan</h3>
            <p className="text-xl font-bold text-orange-600 mt-2">
              {formatCurrency(entries.reduce((acc, curr) => acc + curr.loanedOutAmount, 0))}
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-sm font-medium text-gray-500">Total Meminjam</h3>
            <p className="text-xl font-bold text-blue-600 mt-2">
              {formatCurrency(entries.reduce((acc, curr) => acc + curr.borrowedAmount, 0))}
            </p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 bg-blue-50">
            <h3 className="text-sm font-medium text-blue-800">Saldo Akhir</h3>
            <p className="text-2xl font-bold text-blue-900 mt-2">
              {formatCurrency(runningBalance)}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex justify-between items-center">
            <h3 className="font-semibold text-lg">Riwayat Transaksi</h3>
            <button
              onClick={() => setIsLedgerModalOpen(true)}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
            >
              <Plus size={16} />
              Tambah Transaksi
            </button>
          </div>
          
          {entriesWithBalance.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              Belum ada data transaksi untuk kas ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-sm">
                    <th className="p-4 font-medium text-gray-600">Tanggal Transaksi</th>
                    <th className="p-4 font-medium text-gray-600">Tanggal Deposit</th>
                    <th className="p-4 font-medium text-gray-600">Keterangan</th>
                    <th className="p-4 font-medium text-gray-600 text-right">Dana Masuk</th>
                    <th className="p-4 font-medium text-gray-600 text-right">Dipakai</th>
                    <th className="p-4 font-medium text-gray-600 text-right">Dipinjamkan</th>
                    <th className="p-4 font-medium text-gray-600 text-right">Meminjam</th>
                    <th className="p-4 font-medium text-gray-600 text-right">Saldo</th>
                    <th className="p-4 font-medium text-gray-600 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {entriesWithBalance.reverse().map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="p-4 whitespace-nowrap">{item.date}</td>
                      <td className="p-4 whitespace-nowrap">{item.depositDate || '-'}</td>
                      <td className="p-4">{item.notes}</td>
                      <td className="p-4 text-right text-green-600">{item.inAmount > 0 ? formatCurrency(item.inAmount) : '-'}</td>
                      <td className="p-4 text-right text-red-600">{item.outAmount > 0 ? formatCurrency(item.outAmount) : '-'}</td>
                      <td className="p-4 text-right text-orange-600">{item.loanedOutAmount > 0 ? formatCurrency(item.loanedOutAmount) : '-'}</td>
                      <td className="p-4 text-right text-blue-600">{item.borrowedAmount > 0 ? formatCurrency(item.borrowedAmount) : '-'}</td>
                      <td className="p-4 text-right font-medium text-gray-900">{formatCurrency(item.balance)}</td>
                      <td className="p-4 text-center">
                        {!item.referenceId && (
                          <button
                            onClick={() => deleteKasLedgerEntry(item.id)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Hapus"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal Tambah Transaksi Kas */}
        {isLedgerModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900">Tambah Transaksi Kas</h2>
                <button onClick={() => setIsLedgerModalOpen(false)} className="text-gray-500 hover:text-gray-700">✕</button>
              </div>
              
              <form onSubmit={handleSaveLedgerEntry} className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Transaksi</label>
                    <input
                      type="date"
                      required
                      value={ledgerDate}
                      onChange={(e) => setLedgerDate(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  {ledgerType === 'borrow' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Deposit</label>
                      <input
                        type="date"
                        required
                        value={ledgerDepositDate}
                        onChange={(e) => setLedgerDepositDate(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Transaksi</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => setLedgerType('in')}
                      className={`p-2 text-sm rounded-lg border flex items-center justify-center gap-1 ${ledgerType === 'in' ? 'bg-green-50 border-green-500 text-green-700' : 'border-gray-200 text-gray-600'}`}
                    >
                      <ArrowDownRight size={16} /> Masuk
                    </button>
                    <button
                      type="button"
                      onClick={() => setLedgerType('out')}
                      className={`p-2 text-sm rounded-lg border flex items-center justify-center gap-1 ${ledgerType === 'out' ? 'bg-red-50 border-red-500 text-red-700' : 'border-gray-200 text-gray-600'}`}
                    >
                      <ArrowUpRight size={16} /> Keluar
                    </button>
                    <button
                      type="button"
                      onClick={() => setLedgerType('loanOut')}
                      className={`p-2 text-sm rounded-lg border flex items-center justify-center gap-1 ${ledgerType === 'loanOut' ? 'bg-orange-50 border-orange-500 text-orange-700' : 'border-gray-200 text-gray-600'}`}
                    >
                      <ArrowUpRight size={16} /> Dipinjamkan
                    </button>
                    <button
                      type="button"
                      onClick={() => setLedgerType('borrow')}
                      className={`p-2 text-sm rounded-lg border flex items-center justify-center gap-1 ${ledgerType === 'borrow' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-gray-200 text-gray-600'}`}
                    >
                      <ArrowDownRight size={16} /> Meminjam
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nominal (Rp)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={ledgerAmount || ''}
                    onChange={(e) => setLedgerAmount(Number(e.target.value))}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Keterangan</label>
                  <textarea
                    required
                    value={ledgerNotes}
                    onChange={(e) => setLedgerNotes(e.target.value)}
                    placeholder={ledgerType === 'borrow' ? 'Contoh: Dipinjam oleh Budi' : 'Keterangan transaksi...'}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={3}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button type="button" onClick={() => setIsLedgerModalOpen(false)} className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg">Batal</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Simpan</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Keuangan Internal</h1>
          <p className="text-gray-500">Kelola alokasi harian dan pantau buku besar masing-masing kas.</p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'kas' ? (
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={20} />
              Alokasi Dana Harian
            </button>
          ) : (
            <button
              onClick={() => setIsPaymentModalOpen(true)}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={20} />
              Tambah Pembayaran
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-4 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('kas')}
          className={`pb-3 px-1 font-medium text-sm transition-colors relative ${
            activeTab === 'kas' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Buku Kas
          {activeTab === 'kas' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`pb-3 px-1 font-medium text-sm transition-colors relative ${
            activeTab === 'payments' ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Dana Masuk Mahasiswa
          {activeTab === 'payments' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full" />
          )}
        </button>
      </div>

      {activeTab === 'kas' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {KAS_LIST.map((kas) => (
            <div 
              key={kas.id}
              onClick={() => setSelectedKas(kas.id)}
              className={`bg-white p-6 rounded-xl shadow-sm border ${kas.border} hover:shadow-md transition-all cursor-pointer group`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${kas.color}`}>
                  <DollarSign size={24} />
                </div>
                <ArrowUpRight size={20} className="text-gray-400 group-hover:text-blue-500 transition-colors" />
              </div>
              <h3 className="text-gray-600 font-medium">{kas.name}</h3>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {formatCurrency(calculateKasBalance(kas.id))}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <StudentPaymentsTab />
      )}

      {/* Modal Tambah Alokasi */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
              <h2 className="text-xl font-bold text-gray-900">Tambah Alokasi Harian</h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleSaveAllocation} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total Dana Masuk (Rp)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={totalIncome || ''}
                    onChange={(e) => setTotalIncome(Number(e.target.value))}
                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-bold text-blue-700"
                  />
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-4">
                <h3 className="font-semibold text-gray-800 border-b border-gray-200 pb-2">Rincian Alokasi ke Kas</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kas Saving Direksi</label>
                    <input
                      type="number"
                      min="0"
                      value={savingDireksi || ''}
                      onChange={(e) => setSavingDireksi(Number(e.target.value))}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kas Fee</label>
                    <input
                      type="number"
                      min="0"
                      value={fee || ''}
                      onChange={(e) => setFee(Number(e.target.value))}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kas Yayasan/Kampus STIS Darul Ulum</label>
                    <input
                      type="number"
                      min="0"
                      value={yayasanStisDarulUlum || ''}
                      onChange={(e) => setYayasanStisDarulUlum(Number(e.target.value))}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kas Yayasan/Kampus STIS BDA</label>
                    <input
                      type="number"
                      min="0"
                      value={yayasanStisBda || ''}
                      onChange={(e) => setYayasanStisBda(Number(e.target.value))}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kas Sewa Gedung</label>
                    <input
                      type="number"
                      min="0"
                      value={sewaGedung || ''}
                      onChange={(e) => setSewaGedung(Number(e.target.value))}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kas Operasional Kunci Sarjana</label>
                    <input
                      type="number"
                      min="0"
                      value={operasionalKunciSarjana || ''}
                      onChange={(e) => setOperasionalKunciSarjana(Number(e.target.value))}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kas Gaji</label>
                    <input
                      type="number"
                      min="0"
                      value={gaji || ''}
                      onChange={(e) => setGaji(Number(e.target.value))}
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className={`p-3 rounded-lg flex justify-between items-center font-medium ${remaining < 0 ? 'bg-red-100 text-red-700' : remaining > 0 ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                  <span>Sisa Belum Dialokasikan:</span>
                  <span>{formatCurrency(remaining)}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catatan Tambahan (Opsional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={2}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Simpan Alokasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal Tambah Pembayaran Mahasiswa */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">Tambah Pembayaran Mahasiswa</h2>
              <button onClick={() => setIsPaymentModalOpen(false)} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>
            
            <form onSubmit={handleSaveStudentPayment} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Pembayaran</label>
                <input
                  type="date"
                  required
                  value={paymentDate}
                  onChange={(e) => setPaymentDate(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Mahasiswa</label>
                <input
                  type="text"
                  required
                  value={paymentStudentName}
                  onChange={(e) => setPaymentStudentName(e.target.value)}
                  placeholder="Nama lengkap mahasiswa"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Program Studi</label>
                <input
                  type="text"
                  required
                  value={paymentProgram}
                  onChange={(e) => setPaymentProgram(e.target.value)}
                  placeholder="Contoh: Reguler / RPL"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sumber Pembayaran</label>
                <input
                  type="text"
                  required
                  value={paymentSource}
                  onChange={(e) => setPaymentSource(e.target.value)}
                  placeholder="Contoh: Transfer Bank / Tunai"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nominal (Rp)</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={paymentAmount || ''}
                  onChange={(e) => setPaymentAmount(Number(e.target.value))}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Keterangan</label>
                <textarea
                  required
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  placeholder="Contoh: Pembayaran SPP Semester 1"
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={2}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <button type="button" onClick={() => setIsPaymentModalOpen(false)} className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg">Batal</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

