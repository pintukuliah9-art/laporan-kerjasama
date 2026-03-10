import { useAppStore } from '../hooks/useAppStore';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Legend
} from 'recharts';
import { Users, TrendingUp, Wallet, ArrowUpRight, ArrowDownRight, FileText, Calendar, Activity, DollarSign } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { motion } from 'motion/react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function Dashboard() {
  const { reports, transactions } = useAppStore();

  // Sort reports by date (oldest to newest) for charts
  const sortedReports = [...reports].sort((a, b) => {
    return a.createdAt - b.createdAt;
  });

  // Calculate totals
  const totalStudents = reports.reduce((acc, r) => {
    const pintu = (r.pintuKuliah || []).reduce((sum, item) => sum + item.count, 0);
    const kunci = (r.kunciSarjana || []).reduce((sum, item) => sum + item.count, 0);
    return acc + pintu + kunci;
  }, 0);

  const totalIncome = reports.reduce((acc, r) => acc + (r.detailedIncome || []).reduce((sum, item) => sum + item.amount, 0), 0);
  const totalExpense = reports.reduce((acc, r) => acc + (r.detailedExpense || []).reduce((sum, item) => sum + item.amount, 0), 0);
  const netProfit = totalIncome - totalExpense;

  // Prepare Chart Data
  const chartData = sortedReports.map(r => {
    const income = (r.detailedIncome || []).reduce((sum, item) => sum + item.amount, 0);
    const expense = (r.detailedExpense || []).reduce((sum, item) => sum + item.amount, 0);
    return {
      name: `${r.month.substring(0, 3)} ${r.year}`,
      students: (r.pintuKuliah || []).reduce((s, i) => s + i.count, 0) + (r.kunciSarjana || []).reduce((s, i) => s + i.count, 0),
      income,
      expense,
      profit: income - expense
    };
  });

  // Get recent transactions (last 5)
  const recentTransactions = [...transactions]
    .sort((a, b) => b.date - a.date)
    .slice(0, 5);

  const StatCard = ({ title, value, subtext, icon: Icon, trend, color }: any) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden group"
    >
      <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${color}`}>
        <Icon size={64} />
      </div>
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div className={`p-3 rounded-xl ${color} bg-opacity-10 text-white`}>
            <Icon size={24} className="text-gray-900" />
          </div>
          {trend && (
            <div className={`flex items-center text-xs font-bold px-2 py-1 rounded-full ${trend === 'up' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {trend === 'up' ? <ArrowUpRight size={14} className="mr-1" /> : <ArrowDownRight size={14} className="mr-1" />}
              {trend === 'up' ? '+2.5%' : '-1.2%'}
            </div>
          )}
        </div>
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
          <h3 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">{value}</h3>
          {subtext && <p className="text-xs text-gray-400 mt-2">{subtext}</p>}
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-8 pb-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-gray-500 mt-1">Monitoring kinerja dan aktivitas terbaru.</p>
        </div>
        <div className="flex items-center bg-white px-4 py-2 rounded-full shadow-sm border border-gray-200 text-sm font-medium text-gray-600">
          <Calendar size={16} className="mr-2 text-blue-500" />
          {format(new Date(), 'EEEE, dd MMMM yyyy', { locale: id })}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Mahasiswa" 
          value={totalStudents} 
          subtext="Akumulasi seluruh periode"
          icon={Users}
          trend="up"
          color="bg-blue-500"
        />
        <StatCard 
          title="Total Pendapatan" 
          value={formatCurrency(totalIncome)} 
          subtext="Gross Revenue"
          icon={Wallet}
          trend="up"
          color="bg-emerald-500"
        />
        <StatCard 
          title="Saldo Bersih" 
          value={formatCurrency(netProfit)} 
          subtext="Surplus Dana"
          icon={TrendingUp}
          trend="up"
          color="bg-indigo-500"
        />
        <StatCard 
          title="Laporan Tersimpan" 
          value={reports.length} 
          subtext="Dokumen arsip"
          icon={FileText}
          trend="neutral"
          color="bg-orange-500"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Charts (Span 2) */}
        <div className="lg:col-span-2 space-y-8">
          {/* Financial Chart */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
          >
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Analisis Keuangan</h3>
                <p className="text-sm text-gray-500">Perbandingan Pemasukan vs Pengeluaran</p>
              </div>
              <div className="p-2 bg-gray-50 rounded-lg">
                <Activity size={20} className="text-gray-400" />
              </div>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} tickFormatter={(value) => `${value / 1000000}M`} />
                  <Tooltip 
                    cursor={{ fill: '#f9fafb' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                  <Bar dataKey="income" name="Pemasukan" fill="#10B981" radius={[6, 6, 0, 0]} barSize={30} />
                  <Bar dataKey="expense" name="Pengeluaran" fill="#EF4444" radius={[6, 6, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Student Trend Chart */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
          >
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Tren Pertumbuhan Mahasiswa</h3>
                <p className="text-sm text-gray-500">Akumulasi jumlah mahasiswa baru per bulan</p>
              </div>
              <div className="p-2 bg-gray-50 rounded-lg">
                <Users size={20} className="text-gray-400" />
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorStudents" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                  />
                  <Area type="monotone" dataKey="students" name="Mahasiswa Baru" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorStudents)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Recent Activity (Span 1) */}
        <div className="lg:col-span-1 space-y-8">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-full"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-6">Aktivitas Terbaru</h3>
            <div className="space-y-6">
              {recentTransactions.length > 0 ? (
                recentTransactions.map((t) => (
                  <div key={t.id} className="flex items-start gap-4">
                    <div className={`p-2 rounded-full mt-1 shrink-0 ${
                      t.type === 'INCOME' ? 'bg-green-100 text-green-600' :
                      t.type === 'EXPENSE' ? 'bg-red-100 text-red-600' :
                      'bg-blue-100 text-blue-600'
                    }`}>
                      {t.type === 'INCOME' ? <DollarSign size={16} /> :
                       t.type === 'EXPENSE' ? <ArrowDownRight size={16} /> :
                       <Users size={16} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{t.description || t.category}</p>
                      <p className="text-xs text-gray-500">
                        {format(t.date, 'dd MMM yyyy', { locale: id })} • {t.partnerName}
                      </p>
                    </div>
                    <div className={`text-sm font-semibold whitespace-nowrap ${
                      t.type === 'INCOME' ? 'text-green-600' :
                      t.type === 'EXPENSE' ? 'text-red-600' :
                      'text-blue-600'
                    }`}>
                      {t.type.includes('STUDENT') ? `+${t.amount}` : formatCurrency(t.amount)}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-10 text-gray-400">
                  <p>Belum ada aktivitas</p>
                </div>
              )}
            </div>
            
            <div className="mt-8 pt-6 border-t border-gray-100">
              <button className="w-full py-2 text-sm text-blue-600 font-medium hover:bg-blue-50 rounded-lg transition-colors">
                Lihat Semua Transaksi
              </button>
            </div>
          </motion.div>
        </div>

      </div>
    </div>
  );
}
