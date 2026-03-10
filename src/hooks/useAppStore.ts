import { useState, useEffect } from 'react';
import { SavedReport, SavedInternalReport, AppSettings, defaultSettings, Transaction, DailyAllocation, KasLedgerEntry, Student } from '../types/app';
import { initialReportData } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { fetchFromGoogleSheets, postToGoogleSheets } from '../services/googleSheets';

const STORAGE_KEYS = {
  REPORTS: 'app_reports',
  SETTINGS: 'app_settings',
  TRANSACTIONS: 'app_transactions',
  DAILY_ALLOCATIONS: 'app_daily_allocations',
  KAS_LEDGER: 'app_kas_ledger',
  STUDENTS: 'app_students',
  STUDENT_PAYMENTS: 'app_student_payments',
  MARKETING_REPORTS: 'app_marketing_reports',
  INTERNAL_REPORTS: 'app_internal_reports',
};

export function useAppStore() {
  const [reports, setReports] = useState<SavedReport[]>([]);
  const [internalReports, setInternalReports] = useState<SavedInternalReport[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [dailyAllocations, setDailyAllocations] = useState<DailyAllocation[]>([]);
  const [kasLedger, setKasLedger] = useState<KasLedgerEntry[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [studentPayments, setStudentPayments] = useState<StudentPayment[]>([]);
  const [marketingReports, setMarketingReports] = useState<any[]>([]);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Load from storage on mount
  useEffect(() => {
    const loadedReports = localStorage.getItem(STORAGE_KEYS.REPORTS);
    const loadedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    const loadedTransactions = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    const loadedAllocations = localStorage.getItem(STORAGE_KEYS.DAILY_ALLOCATIONS);
    const loadedLedger = localStorage.getItem(STORAGE_KEYS.KAS_LEDGER);
    const loadedStudents = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    const loadedStudentPayments = localStorage.getItem(STORAGE_KEYS.STUDENT_PAYMENTS);
    const loadedMarketingReports = localStorage.getItem(STORAGE_KEYS.MARKETING_REPORTS);
    const loadedInternalReports = localStorage.getItem(STORAGE_KEYS.INTERNAL_REPORTS);

    if (loadedReports) {
      setReports(JSON.parse(loadedReports));
    } else {
      const seedReport: SavedReport = {
        ...initialReportData,
        id: uuidv4(),
        createdAt: Date.now(),
        updatedAt: Date.now(),
        status: 'final',
      };
      setReports([seedReport]);
    }

    if (loadedInternalReports) {
      setInternalReports(JSON.parse(loadedInternalReports));
    }

    if (loadedSettings) {
      const parsed = JSON.parse(loadedSettings);
      // Merge with default settings to ensure new keys (like googleScriptUrl) are present
      setSettings({ 
        ...defaultSettings, 
        ...parsed, 
        googleScriptUrl: parsed.googleScriptUrl || defaultSettings.googleScriptUrl,
        adAccounts: parsed.adAccounts || defaultSettings.adAccounts,
        admins: parsed.admins || defaultSettings.admins,
        coordinators: parsed.coordinators || defaultSettings.coordinators,
        campusesReguler: parsed.campusesReguler || defaultSettings.campusesReguler,
        campusesRPL: parsed.campusesRPL || defaultSettings.campusesRPL,
        campusesAkselerasi: parsed.campusesAkselerasi || defaultSettings.campusesAkselerasi,
      });
    }

    if (loadedTransactions) {
      setTransactions(JSON.parse(loadedTransactions));
    }

    if (loadedAllocations) {
      setDailyAllocations(JSON.parse(loadedAllocations));
    }

    if (loadedLedger) {
      setKasLedger(JSON.parse(loadedLedger));
    }

    if (loadedStudents) {
      setStudents(JSON.parse(loadedStudents));
    }

    if (loadedStudentPayments) {
      setStudentPayments(JSON.parse(loadedStudentPayments));
    }

    if (loadedMarketingReports) {
      setMarketingReports(JSON.parse(loadedMarketingReports));
    }

    setIsLoaded(true);
  }, []);

  // Initial Sync with Cloud if URL exists
  useEffect(() => {
    if (isLoaded && settings.googleScriptUrl) {
      syncFromCloud();
    }
  }, [isLoaded, settings.googleScriptUrl]);

  // Save to storage whenever state changes
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(reports));
    }
  }, [reports, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    }
  }, [settings, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
    }
  }, [transactions, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEYS.DAILY_ALLOCATIONS, JSON.stringify(dailyAllocations));
    }
  }, [dailyAllocations, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEYS.KAS_LEDGER, JSON.stringify(kasLedger));
    }
  }, [kasLedger, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    }
  }, [students, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEYS.STUDENT_PAYMENTS, JSON.stringify(studentPayments));
    }
  }, [studentPayments, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEYS.MARKETING_REPORTS, JSON.stringify(marketingReports));
    }
  }, [marketingReports, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEYS.INTERNAL_REPORTS, JSON.stringify(internalReports));
    }
  }, [internalReports, isLoaded]);

  const syncFromCloud = async () => {
    if (!settings.googleScriptUrl) return;
    setIsSyncing(true);
    try {
      const data = await fetchFromGoogleSheets(settings.googleScriptUrl);
      if (data) {
        if (data.reports && data.reports.length > 0) setReports(data.reports);
        if (data.transactions && data.transactions.length > 0) setTransactions(data.transactions);
        if (data.settings) setSettings(prev => ({ ...prev, ...data.settings }));
      }
    } catch (error) {
      // Suppress console.error to avoid spamming the console on network/CORS errors
      // console.error("Failed to sync from cloud", error);
    } finally {
      setIsSyncing(false);
    }
  };

  const pushToCloud = async (action: string, data: any) => {
    let targetUrl = settings.googleScriptUrl; // Fallback to main URL

    if (action.includes('MARKETING')) {
      targetUrl = settings.googleScriptUrl_marketing || targetUrl;
    } else if (action.includes('TRANSACTION') || action.includes('ALLOCATION') || action.includes('KAS_LEDGER')) {
      targetUrl = settings.googleScriptUrl_finance || targetUrl;
    } else if (action.includes('STUDENT')) {
      targetUrl = settings.googleScriptUrl_admin || targetUrl;
    } else if (action.includes('REPORT')) {
      targetUrl = settings.googleScriptUrl_reports || targetUrl;
    }

    if (!targetUrl) return;

    // Don't await this to keep UI responsive, or handle error silently
    postToGoogleSheets(targetUrl, action, data).catch(() => {
      // Suppress console.error
    });
  };

  const addReport = (report: Omit<SavedReport, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newReport: SavedReport = {
      ...report,
      id: uuidv4(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    
    setReports((prev) => [newReport, ...prev]);
    syncReportToTransactions(newReport);
    pushToCloud('SAVE_REPORT', newReport);
    return newReport.id;
  };

  const updateReport = (id: string, updates: Partial<SavedReport>) => {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const updatedReport = { ...r, ...updates, updatedAt: Date.now() };
          syncReportToTransactions(updatedReport);
          pushToCloud('SAVE_REPORT', updatedReport);
          return updatedReport;
        }
        return r;
      })
    );
  };

  const deleteReport = (id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
    setTransactions((prev) => prev.filter((t) => t.reportId !== id));
    pushToCloud('DELETE_REPORT', { id });
  };

  const addInternalReport = (report: Omit<SavedInternalReport, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newReport: SavedInternalReport = {
      ...report,
      id: uuidv4(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    
    setInternalReports((prev) => [newReport, ...prev]);
    pushToCloud('SAVE_INTERNAL_REPORT', newReport);
    return newReport.id;
  };

  const updateInternalReport = (id: string, updates: Partial<SavedInternalReport>) => {
    setInternalReports((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const updatedReport = { ...r, ...updates, updatedAt: Date.now() };
          pushToCloud('SAVE_INTERNAL_REPORT', updatedReport);
          return updatedReport;
        }
        return r;
      })
    );
  };

  const deleteInternalReport = (id: string) => {
    setInternalReports((prev) => prev.filter((r) => r.id !== id));
    pushToCloud('DELETE_INTERNAL_REPORT', { id });
  };

  const syncReportToTransactions = (report: SavedReport) => {
    setTransactions(prevTransactions => {
      const filtered = prevTransactions.filter(t => t.reportId !== report.id);
      
      const newTransactions: Transaction[] = [];
      const getReportDate = () => {
        const months: Record<string, number> = {
          'JANUARI': 0, 'FEBRUARI': 1, 'MARET': 2, 'APRIL': 3, 'MEI': 4, 'JUNI': 5,
          'JULI': 6, 'AGUSTUS': 7, 'SEPTEMBER': 8, 'OKTOBER': 9, 'NOVEMBER': 10, 'DESEMBER': 11
        };
        const monthIndex = months[report.month.toUpperCase()] || 0;
        const year = parseInt(report.year) || new Date().getFullYear();
        return new Date(year, monthIndex + 1, 0).getTime(); 
      };

      const date = getReportDate();
      const desc = `Generated from Report ${report.month} ${report.year}`;

      (report.pintuKuliah || []).forEach(item => {
        if (item.count > 0) {
          newTransactions.push({
            id: uuidv4(),
            reportId: report.id,
            date,
            partnerName: report.partnerName,
            type: 'STUDENT_PINTU',
            category: item.label,
            amount: item.count,
            description: desc
          });
        }
      });

      (report.kunciSarjana || []).forEach(item => {
        if (item.count > 0) {
          newTransactions.push({
            id: uuidv4(),
            reportId: report.id,
            date,
            partnerName: report.partnerName,
            type: 'STUDENT_KUNCI',
            category: item.label,
            amount: item.count,
            description: desc
          });
        }
      });

      const totalIncome = (report.detailedIncome || []).reduce((acc, item) => acc + item.amount, 0);
      const totalExpense = (report.detailedExpense || []).reduce((acc, item) => acc + item.amount, 0);

      if (totalIncome > 0) {
        newTransactions.push({
          id: uuidv4(),
          reportId: report.id,
          date,
          partnerName: report.partnerName,
          type: 'INCOME',
          category: 'Total Pemasukan Laporan',
          amount: totalIncome,
          description: desc
        });
      }

      if (totalExpense > 0) {
        newTransactions.push({
          id: uuidv4(),
          reportId: report.id,
          date,
          partnerName: report.partnerName,
          type: 'EXPENSE',
          category: 'Total Pengeluaran Laporan',
          amount: totalExpense,
          description: desc
        });
      }

      // Sync these new transactions to cloud as well
      const transactionsToDelete = prevTransactions.filter(t => t.reportId === report.id).map(t => t.id);
      
      if (newTransactions.length > 0 || transactionsToDelete.length > 0) {
        pushToCloud('BATCH_TRANSACTIONS', {
          adds: newTransactions,
          deletes: transactionsToDelete
        });
      }

      return [...newTransactions, ...filtered];
    });
  };

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    pushToCloud('SAVE_SETTINGS', updated);
  };

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: uuidv4(),
    };
    setTransactions((prev) => [newTransaction, ...prev]);
    pushToCloud('SAVE_TRANSACTION', newTransaction);
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    pushToCloud('DELETE_TRANSACTION', { id });
  };

  const addDailyAllocation = (allocation: Omit<DailyAllocation, 'id' | 'transactionId'>) => {
    const transactionId = uuidv4();
    const newAllocation: DailyAllocation = {
      ...allocation,
      id: uuidv4(),
      transactionId,
    };
    setDailyAllocations((prev) => [newAllocation, ...prev]);
    pushToCloud('SAVE_DAILY_ALLOCATION', newAllocation);

    // Auto-generate transaction for total income
    if (allocation.totalIncome > 0) {
      const newTransaction: Transaction = {
        id: transactionId,
        date: new Date(allocation.date).getTime(),
        partnerName: 'INTERNAL',
        type: 'INCOME',
        category: 'Alokasi Harian',
        amount: allocation.totalIncome,
        description: `Total Pemasukan Harian: ${allocation.notes || '-'}`,
      };
      setTransactions((prev) => [newTransaction, ...prev]);
      pushToCloud('SAVE_TRANSACTION', newTransaction);
    }

    // Auto-generate ledger entries
    const ledgerEntries: KasLedgerEntry[] = [];
    Object.entries(allocation.allocations).forEach(([kasId, amount]) => {
      if (amount > 0) {
        ledgerEntries.push({
          id: uuidv4(),
          kasId,
          date: allocation.date,
          depositDate: allocation.date,
          inAmount: amount,
          outAmount: 0,
          loanedOutAmount: 0,
          borrowedAmount: 0,
          notes: `Alokasi Harian: ${allocation.notes || '-'}`,
          referenceId: newAllocation.id,
        });
      }
    });

    if (ledgerEntries.length > 0) {
      setKasLedger((prev) => [...ledgerEntries, ...prev]);
    }
  };

  const deleteDailyAllocation = (id: string) => {
    setDailyAllocations((prev) => {
      const allocation = prev.find((a) => a.id === id);
      if (allocation && allocation.transactionId) {
        setTransactions((tPrev) => tPrev.filter((t) => t.id !== allocation.transactionId));
        pushToCloud('DELETE_TRANSACTION', { id: allocation.transactionId });
      }
      return prev.filter((a) => a.id !== id);
    });
    setKasLedger((prev) => prev.filter((l) => l.referenceId !== id));
    pushToCloud('DELETE_DAILY_ALLOCATION', { id });
  };

  const addKasLedgerEntry = (entry: Omit<KasLedgerEntry, 'id' | 'transactionId'>) => {
    const transactionId = uuidv4();
    const newEntry: KasLedgerEntry = {
      ...entry,
      id: uuidv4(),
      transactionId,
    };

    // Create transaction if it's not from daily allocation
    if (!entry.referenceId) {
      let type: 'INCOME' | 'EXPENSE' | null = null;
      let amount = 0;
      let category = '';
      
      if (entry.inAmount > 0) {
        type = 'INCOME';
        amount = entry.inAmount;
        category = `Pemasukan Kas (${entry.kasId})`;
      } else if (entry.outAmount > 0) {
        type = 'EXPENSE';
        amount = entry.outAmount;
        category = `Pengeluaran Kas (${entry.kasId})`;
      } else if (entry.loanedOutAmount > 0) {
        type = 'EXPENSE';
        amount = entry.loanedOutAmount;
        category = `Piutang Kas (${entry.kasId})`;
      } else if (entry.borrowedAmount > 0) {
        type = 'INCOME';
        amount = entry.borrowedAmount;
        category = `Hutang Kas (${entry.kasId})`;
      }
      
      if (type && amount > 0) {
        const newTransaction: Transaction = {
          id: transactionId,
          date: new Date(entry.date).getTime(),
          partnerName: 'INTERNAL',
          type,
          category,
          amount,
          description: entry.notes,
        };
        setTransactions((prev) => [newTransaction, ...prev]);
        pushToCloud('SAVE_TRANSACTION', newTransaction);
      }
    }

    setKasLedger((prev) => [newEntry, ...prev]);
  };

  const deleteKasLedgerEntry = (id: string) => {
    setKasLedger((prev) => {
      const entry = prev.find((e) => e.id === id);
      if (entry && entry.transactionId) {
        setTransactions((tPrev) => tPrev.filter((t) => t.id !== entry.transactionId));
        pushToCloud('DELETE_TRANSACTION', { id: entry.transactionId });
      }
      return prev.filter((e) => e.id !== id);
    });
  };

  const addStudent = (student: Omit<Student, 'id'>) => {
    const newStudent: Student = {
      ...student,
      id: uuidv4(),
    };
    setStudents((prev) => [newStudent, ...prev]);
    pushToCloud('SAVE_STUDENT', newStudent);
  };

  const updateStudent = (id: string, updates: Partial<Student>) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const updatedStudent = { ...s, ...updates };
          pushToCloud('SAVE_STUDENT', updatedStudent);
          return updatedStudent;
        }
        return s;
      })
    );
  };

  const deleteStudent = (id: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== id));
    pushToCloud('DELETE_STUDENT', { id });
  };

  const addStudentPayment = (payment: Omit<StudentPayment, 'id'>) => {
    const transactionId = uuidv4();
    const newPayment: StudentPayment = {
      ...payment,
      id: uuidv4(),
      transactionId,
    };

    const newTransaction: Transaction = {
      id: transactionId,
      date: new Date(payment.date).getTime(),
      partnerName: 'INTERNAL',
      type: 'INCOME',
      category: 'Pembayaran Mahasiswa',
      amount: payment.amount,
      description: `${payment.studentName} - ${payment.program} - ${payment.notes}`,
    };

    setTransactions((prev) => [newTransaction, ...prev]);
    pushToCloud('SAVE_TRANSACTION', newTransaction);

    setStudentPayments((prev) => [newPayment, ...prev]);
    pushToCloud('SAVE_STUDENT_PAYMENT', newPayment);
  };

  const deleteStudentPayment = (id: string) => {
    setStudentPayments((prev) => {
      const payment = prev.find((p) => p.id === id);
      if (payment && payment.transactionId) {
        setTransactions((tPrev) => tPrev.filter((t) => t.id !== payment.transactionId));
        pushToCloud('DELETE_TRANSACTION', { id: payment.transactionId });
      }
      return prev.filter((p) => p.id !== id);
    });
    pushToCloud('DELETE_STUDENT_PAYMENT', { id });
  };

  const addMarketingReport = (report: any) => {
    const newReport = {
      ...report,
      id: uuidv4(),
    };
    setMarketingReports((prev) => [newReport, ...prev]);
    pushToCloud('SAVE_MARKETING_REPORT', newReport);
  };

  const deleteMarketingReport = (id: string) => {
    setMarketingReports((prev) => prev.filter((r) => r.id !== id));
    pushToCloud('DELETE_MARKETING_REPORT', { id });
  };

  const syncAllToCloud = async () => {
    if (!settings.googleScriptUrl) return;
    setIsSyncing(true);
    try {
      await postToGoogleSheets(settings.googleScriptUrl, 'SYNC_ALL', {
        reports,
        transactions,
        settings,
        students,
        marketingReports
      });
      alert('Data berhasil disinkronkan ke Google Sheets!');
    } catch (e: any) {
      if (e.message && e.message.includes('Failed to fetch')) {
        alert('Gagal sinkronisasi: Tidak dapat terhubung ke server. Pastikan URL Google Apps Script sudah benar dan dapat diakses.');
      } else {
        alert('Gagal sinkronisasi: ' + e);
      }
    } finally {
      setIsSyncing(false);
    }
  };

  return {
    reports,
    internalReports,
    settings,
    transactions,
    dailyAllocations,
    kasLedger,
    students,
    studentPayments,
    marketingReports,
    addReport,
    updateReport,
    deleteReport,
    addInternalReport,
    updateInternalReport,
    deleteInternalReport,
    updateSettings,
    addTransaction,
    deleteTransaction,
    addDailyAllocation,
    deleteDailyAllocation,
    addKasLedgerEntry,
    deleteKasLedgerEntry,
    addStudent,
    updateStudent,
    deleteStudent,
    addStudentPayment,
    deleteStudentPayment,
    addMarketingReport,
    deleteMarketingReport,
    syncAllToCloud,
    isLoaded,
    isSyncing,
  };
}
