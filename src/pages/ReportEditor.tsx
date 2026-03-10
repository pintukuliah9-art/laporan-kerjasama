import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '../hooks/useAppStore';
import { ReportForm } from '../components/ReportForm';
import { ReportPreview } from '../components/ReportPreview';
import { ReportData, initialReportData } from '../types';
import { SavedReport } from '../types/app';
import { Save, Download, ArrowLeft, CheckCircle } from 'lucide-react';
import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';

export default function ReportEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { reports, addReport, updateReport, settings } = useAppStore();
  const [data, setData] = useState<ReportData>(initialReportData);
  const [isSaving, setIsSaving] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const componentRef = useRef<HTMLDivElement>(null);

  const handleDownloadPDF = async () => {
    const element = componentRef.current;
    if (!element) return;

    setIsDownloading(true);
    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [210, 330], // F4 size
      });

      const pages = element.querySelectorAll('.report-page');
      
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i] as HTMLElement;
        
        // Use html-to-image to capture the specific page element
        const dataUrl = await toPng(page, {
          quality: 0.95,
          pixelRatio: 2, // Higher resolution
          backgroundColor: '#ffffff', // Ensure white background
          style: {
            boxShadow: 'none', // Remove shadow for capture
            margin: '0',       // Remove auto margins
          }
        });

        const imgProps = pdf.getImageProperties(dataUrl);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

        if (i > 0) {
          pdf.addPage();
        }

        pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight);
      }

      pdf.save(`Laporan_Kerjasama_${data.month}_${data.year}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Gagal mengunduh PDF. Silakan coba lagi.');
    } finally {
      setIsDownloading(false);
    }
  };

  useEffect(() => {
    if (id) {
      const existingReport = reports.find(r => r.id === id);
      if (existingReport) {
        setData(existingReport);
      }
    } else {
      // Initialize new report with settings defaults
      setData(prev => ({
        ...prev,
        signature: {
          ...prev.signature,
          name: settings.defaultSigner.name,
          role: settings.defaultSigner.role,
          city: settings.defaultSigner.city,
        }
      }));
    }
  }, [id, reports, settings]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (id) {
        updateReport(id, { ...data, status: 'final' });
      } else {
        const newId = addReport({ ...data, status: 'final' });
        navigate(`/edit/${newId}`, { replace: true });
      }
      // Simulate network delay for better UX
      await new Promise(resolve => setTimeout(resolve, 500));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-gray-200 shadow-sm sticky top-0 z-20 print:hidden">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/reports')}
            className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              {id ? 'Edit Laporan' : 'Laporan Baru'}
            </h1>
            <p className="text-sm text-gray-500">
              {data.partnerName} • {data.month} {data.year}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 sm:flex-none justify-center inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
          >
            {isSaving ? <span className="animate-spin">⏳</span> : <Save size={18} />}
            Simpan
          </button>
          <button
            onClick={handleDownloadPDF}
            disabled={isDownloading}
            className="flex-1 sm:flex-none justify-center inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors shadow-sm"
          >
            {isDownloading ? <span className="animate-spin">⏳</span> : <Download size={18} />}
            Download PDF
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 print:block">
        {/* Editor Column */}
        <div className="w-full lg:w-1/3 space-y-6 print:hidden">
          <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg flex items-start gap-3">
            <CheckCircle className="text-blue-600 mt-0.5" size={18} />
            <div className="text-sm text-blue-800">
              <p className="font-medium">Tips Pengisian</p>
              <p className="mt-1">Data yang Anda masukkan akan otomatis tersimpan di browser ini. Pastikan untuk menekan tombol Simpan untuk memfinalisasi laporan.</p>
            </div>
          </div>
          <ReportForm data={data} onChange={setData} />
        </div>

        {/* Preview Column */}
        <div className="w-full lg:w-2/3 print:w-full">
          <div className="sticky top-24 print:static">
            <div className="bg-gray-100 p-4 sm:p-8 rounded-xl border border-gray-200 overflow-auto max-h-[calc(100vh-8rem)] print:max-h-none print:overflow-visible print:bg-white print:border-none print:p-0">
              <ReportPreview ref={componentRef} data={data} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
