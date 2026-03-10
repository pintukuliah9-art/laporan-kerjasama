import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import ReportList from './pages/ReportList';
import ReportEditor from './pages/ReportEditor';
import Settings from './pages/Settings';
import Transactions from './pages/Transactions';
import MarketingDashboard from './pages/internal/Marketing';
import AdminDashboard from './pages/internal/Admin';
import StudentAdministration from './pages/internal/StudentAdministration';
import FinanceDashboard from './pages/internal/Finance';
import InternalFinance from './pages/internal/InternalFinance';
import HRDashboard from './pages/internal/HR';

import InternalReportList from './pages/internal/InternalReportList';
import InternalReportEditor from './pages/internal/InternalReportEditor';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          
          {/* Laporan Mitra */}
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/reports" element={<ReportList />} />
          <Route path="/create" element={<ReportEditor />} />
          <Route path="/edit/:id" element={<ReportEditor />} />
          
          {/* Internal Tim */}
          <Route path="/internal/marketing" element={<MarketingDashboard />} />
          <Route path="/internal/admin" element={<StudentAdministration />} />
          <Route path="/internal/finance" element={<InternalFinance />} />
          <Route path="/internal/hr" element={<HRDashboard />} />
          <Route path="/internal/reports" element={<InternalReportList />} />
          <Route path="/internal/create" element={<InternalReportEditor />} />
          <Route path="/internal/edit/:id" element={<InternalReportEditor />} />
          
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
