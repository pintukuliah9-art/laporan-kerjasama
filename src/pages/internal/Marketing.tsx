import React, { useState } from 'react';
import { 
  Users, Target, TrendingUp, Calendar, DollarSign, 
  BarChart2, PieChart, UserCheck, Plus, ChevronDown, ChevronUp, Trash2 
} from 'lucide-react';
import { formatCurrency } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, Legend, PieChart as RechartsPieChart, Pie, Cell 
} from 'recharts';
import { useAppStore } from '../../hooks/useAppStore';

// --- Types ---

type ProgramType = 'Reguler' | 'RPL' | 'Akselerasi';

interface CampusClosing {
  campusName: string;
  count: number;
}

interface MarketingDailyReport {
  id: string;
  date: string;
  adminType?: 'Tim Internal' | 'Koordinator';
  adminName: string;
  adAccount: string;
  fbAds: {
    spend: number;
    leads: number;
    clicks: number;
  };
  closing: {
    reguler: CampusClosing[];
    rpl: CampusClosing[];
    akselerasi: CampusClosing[];
  };
  calonMahasiswaProspek: number; // Just a total count
}

// --- Mock Data ---

const MOCK_CAMPUSES = ['STIS Darul Ulum', 'Kampus A', 'Kampus B', 'Kampus C'];

const INITIAL_DATA: MarketingDailyReport[] = [
  {
    id: '1',
    date: '2023-10-01',
    adminType: 'Tim Internal',
    adminName: 'Admin 1',
    adAccount: 'Akun Utama',
    fbAds: { spend: 500000, leads: 15, clicks: 120 },
    closing: {
      reguler: [{ campusName: 'STIS Darul Ulum', count: 2 }],
      rpl: [{ campusName: 'Kampus A', count: 1 }],
      akselerasi: []
    },
    calonMahasiswaProspek: 0
  },
  {
    id: '2',
    date: '2023-10-02',
    adminType: 'Tim Internal',
    adminName: 'Admin 2',
    adAccount: 'Akun Cadangan',
    fbAds: { spend: 600000, leads: 20, clicks: 150 },
    closing: {
      reguler: [],
      rpl: [{ campusName: 'Kampus A', count: 3 }, { campusName: 'Kampus B', count: 1 }],
      akselerasi: [{ campusName: 'Kampus C', count: 1 }]
    },
    calonMahasiswaProspek: 5
  }
];

export default function MarketingDashboard() {
  const { settings, marketingReports, addMarketingReport } = useAppStore();
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Use store data if available, otherwise fallback to mock data for preview
  const reports: MarketingDailyReport[] = marketingReports.length > 0 ? marketingReports : INITIAL_DATA;

  // Form State
  const [formData, setFormData] = useState<Omit<MarketingDailyReport, 'id'>>({
    date: new Date().toISOString().split('T')[0],
    adminType: 'Tim Internal',
    adminName: '',
    adAccount: '',
    fbAds: { spend: 0, leads: 0, clicks: 0 },
    closing: {
      reguler: [],
      rpl: [],
      akselerasi: [],
    },
    calonMahasiswaProspek: 0
  });

  const handleFormChange = (section: string, field: string, value: any) => {
    setFormData(prev => {
      if (section === 'fbAds') {
        return { ...prev, fbAds: { ...prev.fbAds, [field]: Number(value) } };
      }
      return { ...prev, [field]: value };
    });
  };

  const handleAddClosingRow = (program: keyof typeof formData.closing) => {
    setFormData(prev => ({
      ...prev,
      closing: {
        ...prev.closing,
        [program]: [...prev.closing[program], { campusName: '', count: 0 }]
      }
    }));
  };

  const handleRemoveClosingRow = (program: keyof typeof formData.closing, index: number) => {
    setFormData(prev => ({
      ...prev,
      closing: {
        ...prev.closing,
        [program]: prev.closing[program].filter((_, i) => i !== index)
      }
    }));
  };

  const handleClosingRowChange = (program: keyof typeof formData.closing, index: number, field: keyof CampusClosing, value: any) => {
    setFormData(prev => {
      const newProgramRows = [...prev.closing[program]];
      newProgramRows[index] = { ...newProgramRows[index], [field]: field === 'count' ? Number(value) : value };
      return {
        ...prev,
        closing: {
          ...prev.closing,
          [program]: newProgramRows
        }
      };
    });
  };

  const handleSubmit = () => {
    if (!formData.adminName || !formData.adAccount) {
      alert('Mohon lengkapi Nama Admin dan Akun Iklan.');
      return;
    }
    
    const finalData = {
      ...formData,
      closing: {
        reguler: formData.closing.reguler.filter(c => c.campusName.trim() !== ''),
        rpl: formData.closing.rpl.filter(c => c.campusName.trim() !== ''),
        akselerasi: formData.closing.akselerasi.filter(c => c.campusName.trim() !== ''),
      }
    };
    
    addMarketingReport(finalData);
    setIsFormOpen(false);
    // Reset form
    setFormData({
      date: new Date().toISOString().split('T')[0],
      adminType: 'Tim Internal',
      adminName: '',
      adAccount: '',
      fbAds: { spend: 0, leads: 0, clicks: 0 },
      closing: {
        reguler: [],
        rpl: [],
        akselerasi: [],
      },
      calonMahasiswaProspek: 0
    });
  };

  // --- Calculations ---

  const totalSpend = reports.reduce((acc, r) => acc + r.fbAds.spend, 0);
  const totalLeads = reports.reduce((acc, r) => acc + r.fbAds.leads, 0);
  const totalClicks = reports.reduce((acc, r) => acc + r.fbAds.clicks, 0);
  
  const costPerLead = totalLeads > 0 ? totalSpend / totalLeads : 0;
  
  const totalClosingReguler = reports.reduce((acc, r) => acc + r.closing.reguler.reduce((s, c) => s + c.count, 0), 0);
  const totalClosingRPL = reports.reduce((acc, r) => acc + r.closing.rpl.reduce((s, c) => s + c.count, 0), 0);
  const totalClosingAkselerasi = reports.reduce((acc, r) => acc + r.closing.akselerasi.reduce((s, c) => s + c.count, 0), 0);
  const totalClosing = totalClosingReguler + totalClosingRPL + totalClosingAkselerasi;

  const totalCalonMahasiswaProspek = reports.reduce((acc, r) => acc + (r.calonMahasiswaProspek || 0), 0);

  const conversionRate = totalLeads > 0 ? (totalClosing / totalLeads) * 100 : 0;

  // Chart Data
  const trendData = reports.map(r => ({
    date: r.date,
    leads: r.fbAds.leads,
    closing: r.closing.reguler.reduce((s,c)=>s+c.count,0) + r.closing.rpl.reduce((s,c)=>s+c.count,0) + r.closing.akselerasi.reduce((s,c)=>s+c.count,0)
  }));

  const pieData = [
    { name: 'Reguler', value: totalClosingReguler, color: '#3B82F6' },
    { name: 'RPL', value: totalClosingRPL, color: '#10B981' },
    { name: 'Akselerasi', value: totalClosingAkselerasi, color: '#F59E0B' },
  ];

  // Admin Performance
  const adminPerformance = reports.reduce((acc, r) => {
    const total = r.closing.reguler.reduce((s,c)=>s+c.count,0) + r.closing.rpl.reduce((s,c)=>s+c.count,0) + r.closing.akselerasi.reduce((s,c)=>s+c.count,0);
    acc[r.adminName] = (acc[r.adminName] || 0) + total;
    return acc;
  }, {} as Record<string, number>);

  const sortedAdmins = Object.entries(adminPerformance).sort((a: [string, number], b: [string, number]) => b[1] - a[1]);

  // Ad Account Performance
  const adAccountPerformance = reports.reduce((acc, r) => {
    if (!acc[r.adAccount]) {
      acc[r.adAccount] = { spend: 0, leads: 0, clicks: 0, closing: 0 };
    }
    acc[r.adAccount].spend += r.fbAds.spend;
    acc[r.adAccount].leads += r.fbAds.leads;
    acc[r.adAccount].clicks += r.fbAds.clicks;
    const totalClosing = r.closing.reguler.reduce((s,c)=>s+c.count,0) + r.closing.rpl.reduce((s,c)=>s+c.count,0) + r.closing.akselerasi.reduce((s,c)=>s+c.count,0);
    acc[r.adAccount].closing += totalClosing;
    return acc;
  }, {} as Record<string, { spend: number, leads: number, clicks: number, closing: number }>);

  const sortedAdAccounts: [string, { spend: number, leads: number, clicks: number, closing: number }][] = Object.entries(adAccountPerformance).sort((a, b) => b[1].closing - a[1].closing);

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Marketing & Ads</h1>
          <p className="text-gray-500">Monitoring performa Facebook Ads, Leads, dan Closing Tim.</p>
        </div>
        <button 
          onClick={() => setIsFormOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus size={18} />
          Input Laporan Harian
        </button>
      </div>

      {/* FB Ads Performance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Leads (FB Ads)</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{totalLeads}</h3>
            </div>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Target size={20} />
            </div>
          </div>
          <div className="text-xs text-gray-500">
            <span className="text-green-600 font-medium">{(totalLeads / (totalClicks || 1) * 100).toFixed(1)}%</span> Click-to-Lead Ratio
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Ad Spend (Nominal)</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(totalSpend)}</h3>
            </div>
            <div className="p-2 bg-red-50 text-red-600 rounded-lg">
              <DollarSign size={20} />
            </div>
          </div>
          <div className="text-xs text-gray-500">
            Cost Per Lead (CPL): <span className="font-medium text-gray-900">{formatCurrency(costPerLead)}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Closing</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{totalClosing}</h3>
            </div>
            <div className="p-2 bg-green-50 text-green-600 rounded-lg">
              <UserCheck size={20} />
            </div>
          </div>
          <div className="text-xs text-gray-500">
            Conversion Rate: <span className="font-medium text-green-600">{conversionRate.toFixed(1)}%</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm font-medium text-gray-500">Calon Mahasiswa Prospek</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{totalCalonMahasiswaProspek}</h3>
            </div>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
              <Users size={20} />
            </div>
          </div>
          <div className="text-xs text-gray-500">
            Total akumulasi data
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Charts Section (2 Cols) */}
        <div className="lg:col-span-2 space-y-8">
          {/* Trend Chart */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Tren Leads vs Closing</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="leads" name="Leads Masuk" stroke="#3B82F6" strokeWidth={2} />
                  <Line type="monotone" dataKey="closing" name="Closing Berhasil" stroke="#10B981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Program Breakdown */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Detail Closing per Program</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Reguler */}
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-semibold text-blue-800">Reguler</h4>
                  <span className="text-xl font-bold text-blue-600">{totalClosingReguler}</span>
                </div>
                <div className="text-xs text-blue-600 opacity-80">Mahasiswa Baru</div>
              </div>
              
              {/* RPL */}
              <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-semibold text-green-800">RPL</h4>
                  <span className="text-xl font-bold text-green-600">{totalClosingRPL}</span>
                </div>
                <div className="text-xs text-green-600 opacity-80">Rekognisi Pembelajaran</div>
              </div>

              {/* Akselerasi */}
              <div className="p-4 bg-orange-50 rounded-lg border border-orange-100">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-semibold text-orange-800">Akselerasi</h4>
                  <span className="text-xl font-bold text-orange-600">{totalClosingAkselerasi}</span>
                </div>
                <div className="text-xs text-orange-600 opacity-80">Program Cepat</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Leaderboard & Pie (1 Col) */}
        <div className="space-y-8">
          {/* Pie Chart */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Distribusi Program</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36}/>
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Leaderboard */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Top Admin Closing</h3>
            <div className="space-y-4">
              {sortedAdmins.map(([name, count], index) => (
                <div key={name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                      index === 0 ? 'bg-yellow-100 text-yellow-700' : 
                      index === 1 ? 'bg-gray-200 text-gray-700' : 
                      index === 2 ? 'bg-orange-100 text-orange-700' : 
                      'bg-white border border-gray-200 text-gray-500'
                    }`}>
                      {index + 1}
                    </div>
                    <span className="font-medium text-gray-900">{name}</span>
                  </div>
                  <div className="font-bold text-blue-600">{count} <span className="text-xs font-normal text-gray-500">Maba</span></div>
                </div>
              ))}
            </div>
          </div>

          {/* Ad Account Performance */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Performa Akun Iklan</h3>
            <div className="space-y-4">
              {sortedAdAccounts.map(([name, data]) => (
                <div key={name} className="p-3 bg-gray-50 rounded-lg space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-900">{name}</span>
                    <span className="font-bold text-green-600">{data.closing} Closing</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                    <div>Spend: {formatCurrency(data.spend)}</div>
                    <div>Leads: {data.leads}</div>
                    <div>CPL: {formatCurrency(data.leads > 0 ? data.spend / data.leads : 0)}</div>
                    <div>CR: {data.leads > 0 ? ((data.closing / data.leads) * 100).toFixed(1) : 0}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-bold text-gray-900">Riwayat Laporan Harian</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 font-semibold text-gray-900">Tanggal</th>
                <th className="px-6 py-4 font-semibold text-gray-900">Tipe Admin</th>
                <th className="px-6 py-4 font-semibold text-gray-900">Nama Admin</th>
                <th className="px-6 py-4 font-semibold text-gray-900">Akun Iklan</th>
                <th className="px-6 py-4 font-semibold text-gray-900">Ad Spend</th>
                <th className="px-6 py-4 font-semibold text-gray-900">Leads</th>
                <th className="px-6 py-4 font-semibold text-gray-900">Closing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {reports.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((report) => {
                const totalClosing = report.closing.reguler.reduce((s,c)=>s+c.count,0) + 
                                     report.closing.rpl.reduce((s,c)=>s+c.count,0) + 
                                     report.closing.akselerasi.reduce((s,c)=>s+c.count,0);
                return (
                  <tr key={report.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">{report.date}</td>
                    <td className="px-6 py-4 text-gray-600">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${report.adminType === 'Koordinator' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                        {report.adminType || 'Tim Internal'}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">{report.adminName}</td>
                    <td className="px-6 py-4 text-gray-600">{report.adAccount}</td>
                    <td className="px-6 py-4 text-gray-600">{formatCurrency(report.fbAds.spend)}</td>
                    <td className="px-6 py-4 text-gray-600">{report.fbAds.leads}</td>
                    <td className="px-6 py-4 font-medium text-green-600">{totalClosing}</td>
                  </tr>
                );
              })}
              {reports.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    Belum ada data laporan harian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Input Form Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
                <h2 className="text-xl font-bold text-gray-900">Input Laporan Harian Marketing</h2>
                <button onClick={() => setIsFormOpen(false)} className="text-gray-500 hover:text-gray-700">
                  ✕
                </button>
              </div>
              
              <div className="p-6 space-y-8">
                {/* 1. Identitas & Tanggal */}
                <section className="space-y-4">
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b pb-2">1. Data Pelapor</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Laporan</label>
                      <input 
                        type="date" 
                        value={formData.date}
                        onChange={(e) => handleFormChange('main', 'date', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tipe Admin</label>
                      <select 
                        value={formData.adminType || 'Tim Internal'}
                        onChange={(e) => {
                          handleFormChange('main', 'adminType', e.target.value);
                          handleFormChange('main', 'adminName', ''); // Reset admin name when type changes
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="Tim Internal">Tim Internal</option>
                        <option value="Koordinator">Koordinator</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Nama Admin</label>
                      <select 
                        value={formData.adminName}
                        onChange={(e) => handleFormChange('main', 'adminName', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Pilih Nama...</option>
                        {formData.adminType === 'Koordinator' 
                          ? settings.coordinators?.map(a => <option key={a} value={a}>{a}</option>)
                          : settings.admins?.map(a => <option key={a} value={a}>{a}</option>)
                        }
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Akun Iklan (FB Ads)</label>
                      <select 
                        value={formData.adAccount}
                        onChange={(e) => handleFormChange('main', 'adAccount', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Pilih Akun Iklan...</option>
                        {settings.adAccounts?.map(a => <option key={a} value={a}>{a}</option>)}
                      </select>
                    </div>
                  </div>
                </section>

                {/* 2. FB Ads Data */}
                <section className="space-y-4">
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b pb-2">2. Performa Facebook Ads</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Ad Spend (Nominal)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-2 text-gray-500">Rp</span>
                        <input 
                          type="number" 
                          value={formData.fbAds.spend || ''}
                          onChange={(e) => handleFormChange('fbAds', 'spend', e.target.value)}
                          className="w-full pl-10 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
                          placeholder="0" 
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Total Leads (Masuk)</label>
                      <input 
                        type="number" 
                        value={formData.fbAds.leads || ''}
                        onChange={(e) => handleFormChange('fbAds', 'leads', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
                        placeholder="0" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Total Clicks (Link)</label>
                      <input 
                        type="number" 
                        value={formData.fbAds.clicks || ''}
                        onChange={(e) => handleFormChange('fbAds', 'clicks', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
                        placeholder="0" 
                      />
                    </div>
                  </div>
                </section>

                {/* 3. Closing Data */}
                <section className="space-y-4">
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b pb-2">3. Data Closing (Mahasiswa Baru)</h3>
                  
                  {/* Reguler */}
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-semibold text-blue-800">Program Reguler</h4>
                      <button 
                        onClick={() => handleAddClosingRow('reguler')}
                        className="text-xs flex items-center gap-1 bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700"
                      >
                        <Plus size={14} /> Tambah Data
                      </button>
                    </div>
                    <div className="space-y-2">
                      {formData.closing.reguler.length === 0 && (
                        <p className="text-sm text-gray-500 italic text-center py-2">Belum ada data</p>
                      )}
                      {formData.closing.reguler.map((campus, index) => (
                        <div key={`reg-${index}`} className="flex items-center gap-2">
                          <select
                            value={campus.campusName}
                            onChange={(e) => handleClosingRowChange('reguler', index, 'campusName', e.target.value)}
                            className="flex-1 px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Pilih Kampus...</option>
                            {settings.campusesReguler?.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                          <input 
                            type="number" 
                            value={campus.count || ''}
                            onChange={(e) => handleClosingRowChange('reguler', index, 'count', e.target.value)}
                            className="w-20 px-2 py-1.5 border border-gray-300 rounded text-sm text-right focus:ring-2 focus:ring-blue-500" 
                            placeholder="0" 
                          />
                          <button 
                            onClick={() => handleRemoveClosingRow('reguler', index)}
                            className="p-1.5 text-red-500 hover:bg-red-100 rounded"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* RPL */}
                  <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-semibold text-green-800">Program RPL</h4>
                      <button 
                        onClick={() => handleAddClosingRow('rpl')}
                        className="text-xs flex items-center gap-1 bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700"
                      >
                        <Plus size={14} /> Tambah Data
                      </button>
                    </div>
                    <div className="space-y-2">
                      {formData.closing.rpl.length === 0 && (
                        <p className="text-sm text-gray-500 italic text-center py-2">Belum ada data</p>
                      )}
                      {formData.closing.rpl.map((campus, index) => (
                        <div key={`rpl-${index}`} className="flex items-center gap-2">
                          <select
                            value={campus.campusName}
                            onChange={(e) => handleClosingRowChange('rpl', index, 'campusName', e.target.value)}
                            className="flex-1 px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-green-500"
                          >
                            <option value="">Pilih Kampus...</option>
                            {settings.campusesRPL?.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                          <input 
                            type="number" 
                            value={campus.count || ''}
                            onChange={(e) => handleClosingRowChange('rpl', index, 'count', e.target.value)}
                            className="w-20 px-2 py-1.5 border border-gray-300 rounded text-sm text-right focus:ring-2 focus:ring-green-500" 
                            placeholder="0" 
                          />
                          <button 
                            onClick={() => handleRemoveClosingRow('rpl', index)}
                            className="p-1.5 text-red-500 hover:bg-red-100 rounded"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Akselerasi */}
                  <div className="bg-orange-50 p-4 rounded-lg border border-orange-100">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-semibold text-orange-800">Program Akselerasi</h4>
                      <button 
                        onClick={() => handleAddClosingRow('akselerasi')}
                        className="text-xs flex items-center gap-1 bg-orange-600 text-white px-2 py-1 rounded hover:bg-orange-700"
                      >
                        <Plus size={14} /> Tambah Data
                      </button>
                    </div>
                    <div className="space-y-2">
                      {formData.closing.akselerasi.length === 0 && (
                        <p className="text-sm text-gray-500 italic text-center py-2">Belum ada data</p>
                      )}
                      {formData.closing.akselerasi.map((campus, index) => (
                        <div key={`acc-${index}`} className="flex items-center gap-2">
                          <select
                            value={campus.campusName}
                            onChange={(e) => handleClosingRowChange('akselerasi', index, 'campusName', e.target.value)}
                            className="flex-1 px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-orange-500"
                          >
                            <option value="">Pilih Kampus...</option>
                            {settings.campusesAkselerasi?.map(c => <option key={c} value={c}>{c}</option>)}
                          </select>
                          <input 
                            type="number" 
                            value={campus.count || ''}
                            onChange={(e) => handleClosingRowChange('akselerasi', index, 'count', e.target.value)}
                            className="w-20 px-2 py-1.5 border border-gray-300 rounded text-sm text-right focus:ring-2 focus:ring-orange-500" 
                            placeholder="0" 
                          />
                          <button 
                            onClick={() => handleRemoveClosingRow('akselerasi', index)}
                            className="p-1.5 text-red-500 hover:bg-red-100 rounded"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {/* 4. Calon Mahasiswa Prospek */}
                <section className="space-y-4">
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b pb-2">4. Lainnya</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Total Calon Mahasiswa Prospek (Input Angka Saja)</label>
                    <input 
                      type="number" 
                      value={formData.calonMahasiswaProspek || ''}
                      onChange={(e) => handleFormChange('main', 'calonMahasiswaProspek', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" 
                      placeholder="0" 
                    />
                    <p className="text-xs text-gray-500 mt-1">Masukkan total calon mahasiswa prospek yang terdata hari ini.</p>
                  </div>
                </section>
              </div>

              <div className="p-6 border-t border-gray-200 bg-gray-50 flex justify-end gap-3 sticky bottom-0">
                <button 
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg"
                >
                  Batal
                </button>
                <button 
                  onClick={handleSubmit}
                  className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 shadow-sm"
                >
                  Simpan Laporan
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
