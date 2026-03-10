import { ReportData, InternalReportData } from './index';

export interface DailyAllocation {
  id: string;
  date: string; // YYYY-MM-DD
  totalIncome: number;
  allocations: {
    savingDireksi: number;
    fee: number;
    yayasanStisDarulUlum: number;
    yayasanStisBda: number;
    sewaGedung: number;
    operasionalKunciSarjana: number;
    gaji: number;
    [key: string]: number; // Allow dynamic additional categories
  };
  notes: string;
  transactionId?: string; // Link to auto-generated transaction
}

export interface StudentPayment {
  id: string;
  date: string;
  studentName: string;
  program: string;
  amount: number;
  source: string;
  notes: string;
  transactionId?: string;
}

export interface KasLedgerEntry {
  id: string;
  kasId: string;
  date: string;
  depositDate?: string;
  inAmount: number;
  outAmount: number;
  loanedOutAmount: number;
  borrowedAmount: number;
  notes: string;
  referenceId?: string; // Link to DailyAllocation ID if generated automatically
  transactionId?: string; // Link to auto-generated transaction
}

export interface AppSettings {
  googleScriptUrl?: string; // Backend URL Utama
  googleScriptUrl_reports?: string; // Backend Laporan Mitra
  googleScriptUrl_marketing?: string; // Backend Marketing
  googleScriptUrl_finance?: string; // Backend Keuangan
  googleScriptUrl_admin?: string; // Backend Administrasi
  defaultSigner: {
    name: string;
    role: string;
    city: string;
  };
  programPaths: string[]; // e.g., "Reguler", "RPL 1 Tahun"
  studyPrograms: string[]; // e.g., "S1 Ekonomi Syariah"
  adAccounts: string[]; // e.g., "Akun 1", "Akun 2"
  admins: string[]; // e.g., "Admin A", "Admin B"
  coordinators: string[]; // e.g., "Koordinator X"
  campusesReguler: string[];
  campusesRPL: string[];
  campusesAkselerasi: string[];
}

export interface Student {
  id: string;
  name: string;
  phone: string;
  program: string; // e.g., Reguler, S1 Ekonomi
  registrationDate: number; // timestamp
  fileStatus: 'BELUM_LENGKAP' | 'PROSES' | 'LENGKAP';
  documents: {
    ktp: boolean;
    kk: boolean;
    ijazah: boolean;
    pasFoto: boolean;
    transkrip: boolean;
    [key: string]: boolean;
  };
  notes: string;
}

export interface Transaction {
  id: string;
  reportId?: string; // Optional link to a report
  date: number; // timestamp
  partnerName: string;
  type: 'INCOME' | 'EXPENSE' | 'STUDENT_PINTU' | 'STUDENT_KUNCI';
  category: string; // e.g. "Reguler", "Operasional"
  amount: number; // Money for INCOME/EXPENSE, Count for STUDENT
  description: string;
}

export interface SavedReport extends ReportData {
  id: string;
  createdAt: number;
  updatedAt: number;
  status: 'draft' | 'final';
}

export interface SavedInternalReport extends InternalReportData {
  id: string;
  createdAt: number;
  updatedAt: number;
  status: 'draft' | 'final';
}

export const defaultSettings: AppSettings = {
  googleScriptUrl: 'https://script.google.com/macros/s/AKfycby5uMJZwY10z2NoeRt-XRjIvgG71IyxOVOuAMQOU-dagx_cNrE_Nv6Yr16xb0sUmJAc/exec',
  googleScriptUrl_reports: '',
  googleScriptUrl_marketing: '',
  googleScriptUrl_finance: '',
  googleScriptUrl_admin: '',
  defaultSigner: {
    name: 'Muhammad Zidane, S.E., M.M.',
    role: 'General Manajer',
    city: 'Lampung',
  },
  programPaths: ['Reguler', 'RPL 1 Tahun', 'RPL 2 Tahun', 'RPL 6 Bulan'],
  studyPrograms: ['S1 Ekonomi Syariah', 'S1 Hukum Ekonomi Syariah'],
  adAccounts: ['Akun Utama', 'Akun Cadangan'],
  admins: ['Admin 1', 'Admin 2'],
  coordinators: ['Koordinator 1'],
  campusesReguler: ['Institut Bustanul Ulum', 'Institut Bustanul Ulum 2'],
  campusesRPL: ['Institut Bustanul Ulum RPL'],
  campusesAkselerasi: ['Institut Bustanul Ulum Akselerasi'],
};
