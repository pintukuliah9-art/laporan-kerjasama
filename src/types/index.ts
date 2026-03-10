export interface FinancialItem {
  date?: string;
  source: string;
  detail: string;
  amount: number;
}

export interface InternalReportData {
  month: string;
  year: string;
  summary: string;
  marketing: {
    spend: number;
    leads: number;
    clicks: number;
    closing: number;
  };
  finance: {
    income: number;
    expense: number;
    saldo: number;
    studentPayments: {
      date: string;
      studentName: string;
      program: string;
      amount: number;
      source: string;
      notes: string;
    }[];
  };
  admin: {
    activeStudents: number;
    dropout: number;
    graduated: number;
  };
  hr: {
    activeEmployees: number;
    resigned: number;
    recruited: number;
  };
  signature: {
    city: string;
    date: string;
    role: string;
    name: string;
    signatureImage?: string;
    stampImage?: string;
  };
}

export const initialInternalReportData: InternalReportData = {
  month: 'FEBRUARI',
  year: '2026',
  summary: `Laporan internal bulan Februari 2026 menunjukkan performa yang stabil di seluruh divisi.`,
  marketing: {
    spend: 15000000,
    leads: 1200,
    clicks: 4500,
    closing: 150,
  },
  finance: {
    income: 285458569,
    expense: 80009889,
    saldo: 205448680,
    studentPayments: [
      { date: '01 Feb 2026', studentName: 'Ahmad Dahlan', program: 'Reguler', amount: 1500000, source: 'Transfer Bank', notes: 'SPP Semester 1' },
      { date: '05 Feb 2026', studentName: 'Siti Aminah', program: 'RPL 1 Tahun', amount: 5000000, source: 'Tunai', notes: 'Biaya Pendaftaran & SPP' },
      { date: '12 Feb 2026', studentName: 'Budi Santoso', program: 'S1 Ekonomi Syariah', amount: 2500000, source: 'Transfer Bank', notes: 'Cicilan 1' }
    ]
  },
  admin: {
    activeStudents: 1500,
    dropout: 5,
    graduated: 120,
  },
  hr: {
    activeEmployees: 45,
    resigned: 1,
    recruited: 3,
  },
  signature: {
    city: 'Lampung',
    date: '08 Maret 2026',
    role: 'General Manajer',
    name: 'Muhammad Zidane, S.E., M.M.',
  },
};

export interface ReportData {
  partnerName: string;
  month: string;
  year: string;
  summary: string;
  pintuKuliah: { label: string; count: number }[];
  kunciSarjana: { label: string; count: number }[];
  detailedIncome: FinancialItem[];
  detailedExpense: FinancialItem[];
  signature: {
    city: string;
    date: string;
    role: string;
    name: string;
    signatureImage?: string;
    stampImage?: string;
  };
}

export const initialReportData: ReportData = {
  partnerName: 'STIS DARUL ULUM',
  month: 'FEBRUARI',
  year: '2026',
  summary: `Kerjasama antara Pintu Kuliah, Kunci Sarjana dan STIS Darul Ulum pada bulan Februari 2026 menunjukkan perkembangan yang positif dalam kegiatan rekrutmen mahasiswa serta pengelolaan program akselerasi pendidikan. Melalui strategi pemasaran digital serta program Rekognisi Pembelajaran Lampau (RPL), total 103 mahasiswa berhasil direkrut selama periode laporan. Secara finansial program ini mencatat total dana masuk sebesar Rp285.458.569 dengan pengeluaran sebesar Rp80.009.889 sehingga menghasilkan saldo akhir sebesar Rp205.448.680.`,
  pintuKuliah: [
    { label: 'Reguler', count: 2 },
    { label: 'RPL 1 Tahun', count: 3 },
    { label: 'RPL 2 Tahun', count: 4 },
    { label: 'RPL 6 Bulan', count: 20 },
  ],
  kunciSarjana: [
    { label: 'S1 Ekonomi Syariah', count: 9 },
    { label: 'S1 Hukum Ekonomi Syariah', count: 65 },
  ],
  detailedIncome: [
    { source: 'Pintu Kuliah', detail: 'Saldo Awal Operasional Januari 2026', amount: 50578869 },
    { source: 'Pintu Kuliah', detail: 'Pembayaran Mahasiswa Program RPL', amount: 96900000 },
    { source: 'Pintu Kuliah', detail: 'Pembayaran Kelas Karyawan', amount: 700000 },
    { source: 'Kunci Sarjana', detail: 'Pembayaran Mahasiswa Program Akselerasi', amount: 137279700 },
  ],
  detailedExpense: [
    { date: '04 Feb 2026', source: 'Pintu Kuliah', detail: 'Biaya Operasional PMB', amount: 28207389 },
    { date: '08 Feb 2026', source: 'Kunci Sarjana', detail: 'Setor Yayasan', amount: 10002500 },
    { date: '10 Feb 2026', source: 'Pintu Kuliah', detail: 'Pengembangan Program Studi', amount: 15000000 },
    { date: '15 Feb 2026', source: 'Kunci Sarjana', detail: 'Amply STIS Darul Ulum', amount: 6500000 },
    { date: '16 Feb 2026', source: 'Kunci Sarjana', detail: 'Pembelian Mobil Operasional', amount: 20000000 },
    { date: '26 Feb 2026', source: 'Kunci Sarjana', detail: 'Administrasi PDDikti', amount: 300000 },
  ],
  signature: {
    city: 'Lampung',
    date: '08 Maret 2026',
    role: 'General Manajer',
    name: 'Muhammad Zidane, S.E., M.M.',
  },
};
