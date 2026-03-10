import React from 'react';
import { ReportData } from '../types';

interface ReportPreviewProps {
  data: ReportData;
}

export const ReportPreview = React.forwardRef<HTMLDivElement, ReportPreviewProps>(({ data }, ref) => {
  const totalPintuKuliah = (data.pintuKuliah || []).reduce((acc, curr) => acc + curr.count, 0);
  const totalKunciSarjana = (data.kunciSarjana || []).reduce((acc, curr) => acc + curr.count, 0);
  const totalMahasiswa = totalPintuKuliah + totalKunciSarjana;
  
  const totalIncome = (data.detailedIncome || []).reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = (data.detailedExpense || []).reduce((acc, curr) => acc + curr.amount, 0);
  const saldo = totalIncome - totalExpense;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);
  };

  const currentDate = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div ref={ref} className="print:w-full">
      {/* Page 1 */}
      <div className="report-page bg-white text-black p-[25mm] w-[210mm] h-[330mm] mx-auto shadow-2xl mb-8 overflow-hidden relative flex flex-col box-border font-serif leading-relaxed text-[11pt]">
        {/* Title */}
        <div className="text-center font-bold mb-8 uppercase">
          <h1 className="text-[14pt] leading-tight">LAPORAN KERJASAMA<br />CLOSING MAHASISWA & PENDAPATAN<br />PINTU KULIAH – {data.partnerName}</h1>
          <h2 className="text-[12pt] mt-2">PERIODE BULAN {data.month} {data.year}</h2>
        </div>

        {/* BAB I - RINGKASAN KERJASAMA */}
        <div className="mb-6">
          <h3 className="font-bold mb-2 uppercase text-[11pt]">BAB I - RINGKASAN KERJASAMA</h3>
          <div className="text-justify whitespace-pre-wrap text-[11pt]">
            {data.summary}
          </div>
        </div>

        {/* BAB II - DATA CLOSING MAHASISWA */}
        <div className="mb-6">
          <h3 className="font-bold mb-2 uppercase text-[11pt]">BAB II - DATA CLOSING MAHASISWA</h3>
          
          {/* Table 1: Pintu Kuliah */}
          <table className="w-full border-collapse border border-black mb-4 text-[10pt]">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-black px-2 py-1.5 text-left w-2/3">Program Pintu Kuliah</th>
                <th className="border border-black px-2 py-1.5 text-right">Jumlah Mahasiswa</th>
              </tr>
            </thead>
            <tbody>
              {(data.pintuKuliah || []).map((item, idx) => (
                <tr key={idx}>
                  <td className="border border-black px-2 py-1">{item.label}</td>
                  <td className="border border-black px-2 py-1 text-right">{item.count}</td>
                </tr>
              ))}
              <tr className="font-bold bg-gray-50">
                <td className="border border-black px-2 py-1.5">TOTAL</td>
                <td className="border border-black px-2 py-1.5 text-right">{totalPintuKuliah}</td>
              </tr>
            </tbody>
          </table>

          {/* Table 2: Kunci Sarjana */}
          <table className="w-full border-collapse border border-black text-[10pt]">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-black px-2 py-1.5 text-left w-2/3">Program Kunci Sarjana</th>
                <th className="border border-black px-2 py-1.5 text-right">Jumlah Mahasiswa</th>
              </tr>
            </thead>
            <tbody>
              {(data.kunciSarjana || []).map((item, idx) => (
                <tr key={idx}>
                  <td className="border border-black px-2 py-1">{item.label}</td>
                  <td className="border border-black px-2 py-1 text-right">{item.count}</td>
                </tr>
              ))}
              <tr className="font-bold bg-gray-50">
                <td className="border border-black px-2 py-1.5">TOTAL</td>
                <td className="border border-black px-2 py-1.5 text-right">{totalKunciSarjana}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* BAB III - TOTAL CLOSING MAHASISWA */}
        <div className="mb-6">
          <h3 className="font-bold mb-2 uppercase text-[11pt]">BAB III - TOTAL CLOSING MAHASISWA</h3>
          <table className="w-full border-collapse border border-black text-[10pt]">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-black px-2 py-1.5 text-left w-2/3">Unit Program</th>
                <th className="border border-black px-2 py-1.5 text-right">Jumlah Mahasiswa</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-black px-2 py-1">Pintu Kuliah</td>
                <td className="border border-black px-2 py-1 text-right">{totalPintuKuliah}</td>
              </tr>
              <tr>
                <td className="border border-black px-2 py-1">Kunci Sarjana</td>
                <td className="border border-black px-2 py-1 text-right">{totalKunciSarjana}</td>
              </tr>
              <tr className="font-bold bg-gray-50">
                <td className="border border-black px-2 py-1.5">TOTAL MAHASISWA</td>
                <td className="border border-black px-2 py-1.5 text-right">{totalMahasiswa}</td>
              </tr>
            </tbody>
          </table>
        </div>
        
        {/* Footer Page 1 */}
        <div className="mt-auto pt-4 border-t border-gray-300 text-[9pt] text-gray-500 flex justify-between items-center">
          <span>Dicetak pada: {currentDate}</span>
          <span>Halaman 1 dari 2</span>
        </div>
      </div>

      {/* Page 2 */}
      <div className="report-page bg-white text-black p-[25mm] w-[210mm] h-[330mm] mx-auto shadow-2xl mb-8 overflow-hidden relative flex flex-col box-border font-serif leading-relaxed text-[11pt]">
        {/* BAB IV - RINCIAN DANA MASUK PROGRAM */}
        <div className="mb-6">
          <h3 className="font-bold mb-2 uppercase text-[11pt]">BAB IV - RINCIAN DANA MASUK PROGRAM</h3>
          <table className="w-full border-collapse border border-black text-[10pt]">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-black px-2 py-1.5 text-left">Sumber</th>
                <th className="border border-black px-2 py-1.5 text-left">Keterangan</th>
                <th className="border border-black px-2 py-1.5 text-right">Nilai</th>
              </tr>
            </thead>
            <tbody>
              {(data.detailedIncome || []).map((item, idx) => (
                <tr key={idx}>
                  <td className="border border-black px-2 py-1">{item.source}</td>
                  <td className="border border-black px-2 py-1">{item.detail}</td>
                  <td className="border border-black px-2 py-1 text-right">{formatCurrency(item.amount)}</td>
                </tr>
              ))}
              <tr className="font-bold bg-gray-50">
                <td colSpan={2} className="border border-black px-2 py-1.5">TOTAL DANA MASUK</td>
                <td className="border border-black px-2 py-1.5 text-right">{formatCurrency(totalIncome)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* BAB V - RINCIAN DANA KELUAR PROGRAM */}
        <div className="mb-6">
          <h3 className="font-bold mb-2 uppercase text-[11pt]">BAB V - RINCIAN DANA KELUAR PROGRAM</h3>
          <table className="w-full border-collapse border border-black text-[10pt]">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-black px-2 py-1.5 text-left w-24">Tanggal</th>
                <th className="border border-black px-2 py-1.5 text-left">Sumber</th>
                <th className="border border-black px-2 py-1.5 text-left">Keterangan</th>
                <th className="border border-black px-2 py-1.5 text-right">Nilai</th>
              </tr>
            </thead>
            <tbody>
              {(data.detailedExpense || []).map((item, idx) => (
                <tr key={idx}>
                  <td className="border border-black px-2 py-1">{item.date}</td>
                  <td className="border border-black px-2 py-1">{item.source}</td>
                  <td className="border border-black px-2 py-1">{item.detail}</td>
                  <td className="border border-black px-2 py-1 text-right">{formatCurrency(item.amount)}</td>
                </tr>
              ))}
              <tr className="font-bold bg-gray-50">
                <td colSpan={3} className="border border-black px-2 py-1.5">TOTAL DANA KELUAR</td>
                <td className="border border-black px-2 py-1.5 text-right">{formatCurrency(totalExpense)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* BAB VI - REKAP KEUANGAN PROGRAM */}
        <div className="mb-8">
          <h3 className="font-bold mb-2 uppercase text-[11pt]">BAB VI - REKAP KEUANGAN PROGRAM</h3>
          <table className="w-full border-collapse border border-black text-[10pt]">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-black px-2 py-1.5 text-left w-1/2">Keterangan</th>
                <th className="border border-black px-2 py-1.5 text-right">Nilai</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-black px-2 py-1">Total Dana Masuk</td>
                <td className="border border-black px-2 py-1 text-right">{formatCurrency(totalIncome)}</td>
              </tr>
              <tr>
                <td className="border border-black px-2 py-1">Total Dana Keluar</td>
                <td className="border border-black px-2 py-1 text-right">{formatCurrency(totalExpense)}</td>
              </tr>
              <tr className="font-bold bg-gray-200 text-[11pt]">
                <td className="border border-black px-2 py-1.5">SALDO AKHIR</td>
                <td className="border border-black px-2 py-1.5 text-right">{formatCurrency(saldo)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Signature */}
        <div className="flex justify-end mt-8 break-inside-avoid px-8">
          <div className="w-64 text-center">
            <p className="mb-1 text-[11pt]">
              {data.signature.city ? `${data.signature.city}, ` : ''}{data.signature.date || '.......................'}
            </p>
            <p className="mb-8 font-bold text-[11pt]">{data.signature.role || '.......................'}</p>
            
            {/* Signature & Stamp Area */}
            <div className="relative h-28 w-full mx-auto mb-2">
              {data.signature.stampImage && (
                <img 
                  src={data.signature.stampImage} 
                  alt="Cap" 
                  className="absolute left-[-20px] top-1/2 -translate-y-1/2 h-28 object-contain opacity-90 z-0 mix-blend-multiply" 
                />
              )}
              {data.signature.signatureImage && (
                <img 
                  src={data.signature.signatureImage} 
                  alt="Tanda Tangan" 
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-28 object-contain z-10" 
                />
              )}
            </div>

            {/* Name with fixed width underline */}
            <div className="border-b border-black w-full mx-auto mb-1"></div>
            <p className="font-bold text-[11pt]">{data.signature.name || '.......................'}</p>
          </div>
        </div>

        {/* Footer Page 2 */}
        <div className="mt-auto pt-4 border-t border-gray-300 text-[9pt] text-gray-500 flex justify-between items-center">
          <span>Dicetak pada: {currentDate}</span>
          <span>Halaman 2 dari 2</span>
        </div>
      </div>
    </div>
  );
});

ReportPreview.displayName = 'ReportPreview';
