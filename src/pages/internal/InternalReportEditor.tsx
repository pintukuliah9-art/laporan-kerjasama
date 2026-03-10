import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '../../hooks/useAppStore';
import { InternalReportForm } from '../../components/InternalReportForm';
import { InternalReportPreview } from '../../components/InternalReportPreview';
import { InternalReportData, initialInternalReportData } from '../../types';
import { SavedInternalReport } from '../../types/app';
import { Save, Download, ArrowLeft, CheckCircle } from 'lucide-react';
import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';

export default function InternalReportEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { internalReports, addInternalReport, updateInternalReport, settings } = useAppStore();
  const [data, setData] = useState<InternalReportData>(initialInternalReportData);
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
        
        const dataUrl = await toPng(page, {
          quality: 0.95,
          pixelRatio: 2,
          backgroundColor: '#ffffff',
          style: {
            boxShadow: 'none',
            margin: '0',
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

      pdf.save(`Laporan_Internal_${data.month}_${data.year}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Gagal mengunduh PDF. Silakan coba lagi.');
    } finally {
      setIsDownloading(false);
    }
  };

  useEffect(() => {
    if (id) {
      const existingReport = internalReports.find(r => r.id === id);
      if (existingReport) {
        setData(existingReport);
      }
    } else {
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
  }, [id, internalReports, settings]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (id) {
        updateInternalReport(id, { ...data, status: 'final' });
      } else {
        const newId = addInternalReport({ ...data, status: 'final' });
        navigate(`/internal/edit/${newId}`, { replace: true });
      }
      await new Promise(resolve => setTimeout(resolve, 500));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/internal/reports')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={24} className="text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {id ? 'Edit Laporan Internal' : 'Buat Laporan Internal'}
            </h1>
            <p className="text-gray-500">Isi data laporan internal bulanan</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            {isSaving ? (
              <div className="w-5 h-5 border-2 border-gray-600 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save size={20} />
            )}
            Simpan Draft
          </button>
          <button
            onClick={handleDownloadPDF}
            disabled={isDownloading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-sm"
          >
            {isDownloading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Download size={20} />
            )}
            Unduh PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-900">Formulir Laporan</h2>
          </div>
          <div className="p-6">
            <InternalReportForm data={data} onChange={setData} />
          </div>
        </div>

        <div className="xl:sticky xl:top-8 h-fit">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-900">Preview Dokumen</h2>
              <span className="text-sm text-gray-500">Ukuran F4 (210 x 330 mm)</span>
            </div>
            <div className="p-6 bg-gray-100 overflow-auto max-h-[calc(100vh-12rem)]">
              <div className="flex justify-center">
                <div ref={componentRef}>
                  <InternalReportPreview data={data} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
