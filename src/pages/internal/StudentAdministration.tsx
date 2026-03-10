import React, { useState, useMemo } from 'react';
import { useAppStore } from '../../hooks/useAppStore';
import { Student } from '../../types/app';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { 
  Users, 
  FileCheck, 
  FileWarning, 
  FileX, 
  Plus, 
  Search, 
  Filter,
  Upload,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';

export default function StudentAdministration() {
  const { students, addStudent, updateStudent, deleteStudent, settings } = useAppStore();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterMonth, setFilterMonth] = useState<string>(new Date().getMonth().toString());
  const [filterYear, setFilterYear] = useState<string>(new Date().getFullYear().toString());

  // Form State
  const [formData, setFormData] = useState<Omit<Student, 'id'>>({
    name: '',
    phone: '',
    program: settings.programPaths[0] || '',
    registrationDate: Date.now(),
    fileStatus: 'BELUM_LENGKAP',
    documents: {
      ktp: false,
      kk: false,
      ijazah: false,
      pasFoto: false,
      transkrip: false,
    },
    notes: '',
  });

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      program: settings.programPaths[0] || '',
      registrationDate: Date.now(),
      fileStatus: 'BELUM_LENGKAP',
      documents: {
        ktp: false,
        kk: false,
        ijazah: false,
        pasFoto: false,
        transkrip: false,
      },
      notes: '',
    });
    setEditingStudent(null);
  };

  const handleOpenForm = (student?: Student) => {
    if (student) {
      setEditingStudent(student);
      setFormData({
        name: student.name,
        phone: student.phone,
        program: student.program,
        registrationDate: student.registrationDate,
        fileStatus: student.fileStatus,
        documents: { ...student.documents },
        notes: student.notes,
      });
    } else {
      resetForm();
    }
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Auto-determine status based on documents
    const requiredDocs = ['ktp', 'kk', 'ijazah', 'pasFoto'];
    const hasAllRequired = requiredDocs.every(doc => formData.documents[doc]);
    const hasSome = Object.values(formData.documents).some(val => val);
    
    let finalStatus: Student['fileStatus'] = 'BELUM_LENGKAP';
    if (hasAllRequired) finalStatus = 'LENGKAP';
    else if (hasSome) finalStatus = 'PROSES';

    const dataToSave = { ...formData, fileStatus: finalStatus };

    if (editingStudent) {
      updateStudent(editingStudent.id, dataToSave);
    } else {
      addStudent(dataToSave);
    }
    setIsFormOpen(false);
    resetForm();
  };

  const handleDocumentChange = (docKey: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      documents: {
        ...prev.documents,
        [docKey]: checked
      }
    }));
  };

  // Filtering and Stats
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const date = new Date(s.registrationDate);
      const matchMonth = date.getMonth().toString() === filterMonth;
      const matchYear = date.getFullYear().toString() === filterYear;
      const matchStatus = filterStatus === 'ALL' || s.fileStatus === filterStatus;
      const matchSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          s.phone.includes(searchTerm);
      
      return matchMonth && matchYear && matchStatus && matchSearch;
    }).sort((a, b) => b.registrationDate - a.registrationDate);
  }, [students, filterMonth, filterYear, filterStatus, searchTerm]);

  const stats = useMemo(() => {
    const currentMonthStudents = students.filter(s => {
      const d = new Date(s.registrationDate);
      return d.getMonth().toString() === filterMonth && d.getFullYear().toString() === filterYear;
    });

    const previousMonthsIncomplete = students.filter(s => {
      const d = new Date(s.registrationDate);
      const isBeforeCurrentMonth = d.getFullYear() < parseInt(filterYear) || 
                                  (d.getFullYear() === parseInt(filterYear) && d.getMonth() < parseInt(filterMonth));
      return isBeforeCurrentMonth && s.fileStatus !== 'LENGKAP';
    });

    return {
      totalCurrentMonth: currentMonthStudents.length,
      lengkapCurrentMonth: currentMonthStudents.filter(s => s.fileStatus === 'LENGKAP').length,
      prosesCurrentMonth: currentMonthStudents.filter(s => s.fileStatus === 'PROSES').length,
      belumLengkapCurrentMonth: currentMonthStudents.filter(s => s.fileStatus === 'BELUM_LENGKAP').length,
      pendingPreviousMonths: previousMonthsIncomplete.length
    };
  }, [students, filterMonth, filterYear]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'LENGKAP':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800"><CheckCircle size={12}/> Lengkap</span>;
      case 'PROSES':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"><Clock size={12}/> Proses</span>;
      case 'BELUM_LENGKAP':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800"><XCircle size={12}/> Belum Lengkap</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Administrasi Mahasiswa</h1>
          <p className="text-gray-500">Kelola data mahasiswa dan status kelengkapan berkas</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenForm()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            <Plus size={20} />
            Tambah Mahasiswa
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-gray-400" />
            <select 
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
            >
              {Array.from({length: 12}).map((_, i) => (
                <option key={i} value={i}>{format(new Date(2024, i, 1), 'MMMM', { locale: id })}</option>
              ))}
            </select>
            <select 
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
            >
              {[2024, 2025, 2026, 2027].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
          >
            <option value="ALL">Semua Status Berkas</option>
            <option value="LENGKAP">Lengkap</option>
            <option value="PROSES">Proses</option>
            <option value="BELUM_LENGKAP">Belum Lengkap</option>
          </select>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Cari nama atau no HP..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm"
          />
        </div>
      </div>

      {/* Stats Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
              <Users size={20} />
            </div>
            <p className="text-sm font-medium text-gray-600">Total Masuk</p>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{stats.totalCurrentMonth}</h3>
          <p className="text-xs text-gray-500 mt-1">Bulan ini</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 text-green-600 rounded-lg">
              <FileCheck size={20} />
            </div>
            <p className="text-sm font-medium text-gray-600">Berkas Lengkap</p>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{stats.lengkapCurrentMonth}</h3>
          <p className="text-xs text-gray-500 mt-1">Bulan ini</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-yellow-100 text-yellow-600 rounded-lg">
              <FileWarning size={20} />
            </div>
            <p className="text-sm font-medium text-gray-600">Sedang Proses</p>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{stats.prosesCurrentMonth}</h3>
          <p className="text-xs text-gray-500 mt-1">Bulan ini</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-red-100 text-red-600 rounded-lg">
              <FileX size={20} />
            </div>
            <p className="text-sm font-medium text-gray-600">Belum Lengkap</p>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">{stats.belumLengkapCurrentMonth}</h3>
          <p className="text-xs text-gray-500 mt-1">Bulan ini</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-orange-200 bg-orange-50">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
              <Clock size={20} />
            </div>
            <p className="text-sm font-medium text-orange-800">Tunggakan Berkas</p>
          </div>
          <h3 className="text-2xl font-bold text-orange-900">{stats.pendingPreviousMonths}</h3>
          <p className="text-xs text-orange-700 mt-1">Bulan-bulan sebelumnya</p>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 font-semibold text-gray-900">Nama Mahasiswa</th>
                <th className="px-6 py-4 font-semibold text-gray-900">Program/Prodi</th>
                <th className="px-6 py-4 font-semibold text-gray-900">Tgl Daftar</th>
                <th className="px-6 py-4 font-semibold text-gray-900">Status Berkas</th>
                <th className="px-6 py-4 font-semibold text-gray-900">Kelengkapan</th>
                <th className="px-6 py-4 font-semibold text-gray-900 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{student.name}</div>
                    <div className="text-gray-500 text-xs">{student.phone}</div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{student.program}</td>
                  <td className="px-6 py-4 text-gray-600 whitespace-nowrap">
                    {format(student.registrationDate, 'dd MMM yyyy', { locale: id })}
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(student.fileStatus)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1">
                      {['ktp', 'kk', 'ijazah', 'pasFoto'].map(doc => (
                        <span 
                          key={doc} 
                          title={doc.toUpperCase()}
                          className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold ${
                            student.documents[doc] ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'
                          }`}
                        >
                          {doc.substring(0, 2).toUpperCase()}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenForm(student)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                        title="Edit Data"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => {
                          if(window.confirm('Yakin ingin menghapus data mahasiswa ini?')) {
                            deleteStudent(student.id);
                          }
                        }}
                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                        title="Hapus Data"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    Tidak ada data mahasiswa yang sesuai dengan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-lg text-gray-900">
                {editingStudent ? 'Edit Data Mahasiswa' : 'Tambah Mahasiswa Baru'}
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="overflow-y-auto p-6">
              <form id="studentForm" onSubmit={handleSubmit} className="space-y-6">
                
                {/* Personal Info */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-gray-700 border-b pb-2">Informasi Pribadi</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">No. WhatsApp / HP</label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Program / Prodi</label>
                      <input
                        type="text"
                        list="programs"
                        required
                        value={formData.program}
                        onChange={(e) => setFormData({ ...formData, program: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                      <datalist id="programs">
                        {settings.programPaths.map(p => <option key={p} value={p} />)}
                        {settings.studyPrograms.map(p => <option key={p} value={p} />)}
                      </datalist>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Daftar</label>
                      <input
                        type="date"
                        required
                        value={format(formData.registrationDate, 'yyyy-MM-dd')}
                        onChange={(e) => setFormData({ ...formData, registrationDate: new Date(e.target.value).getTime() })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                  </div>
                </div>

                {/* Document Checklist */}
                <div className="space-y-4">
                  <div className="flex justify-between items-end border-b pb-2">
                    <h4 className="font-semibold text-gray-700">Kelengkapan Berkas</h4>
                    <span className="text-xs text-gray-500">Status akan otomatis menyesuaikan</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { key: 'ktp', label: 'KTP' },
                      { key: 'kk', label: 'Kartu Keluarga' },
                      { key: 'ijazah', label: 'Ijazah Terakhir' },
                      { key: 'pasFoto', label: 'Pas Foto' },
                      { key: 'transkrip', label: 'Transkrip Nilai' }
                    ].map(doc => (
                      <label key={doc.key} className="flex items-center gap-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                        <input
                          type="checkbox"
                          checked={formData.documents[doc.key] || false}
                          onChange={(e) => handleDocumentChange(doc.key, e.target.checked)}
                          className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                        />
                        <span className="text-sm font-medium text-gray-700">{doc.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Catatan Tambahan</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    rows={3}
                    placeholder="Catatan terkait kekurangan berkas atau info lainnya..."
                  />
                </div>
              </form>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium"
              >
                Batal
              </button>
              <button
                type="submit"
                form="studentForm"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                Simpan Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
