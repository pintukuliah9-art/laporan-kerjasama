import React from 'react';
import { InternalReportData } from '../types';
import { formatCurrency } from '../lib/utils';

interface Props {
  data: InternalReportData;
}

export function InternalReportPreview({ data }: Props) {
  return (
    <div className="report-page bg-white w-[210mm] min-h-[330mm] p-[20mm] shadow-lg mx-auto text-black relative">
      {/* Header */}
      <div className="text-center mb-8 border-b-2 border-black pb-4">
        <h1 className="text-2xl font-bold uppercase tracking-wider">LAPORAN INTERNAL BULANAN</h1>
        <h2 className="text-xl font-semibold mt-1">PERIODE {data.month} {data.year}</h2>
      </div>

      {/* Summary */}
      <div className="mb-8">
        <h3 className="text-lg font-bold mb-2 uppercase border-b border-gray-300 pb-1">1. Ringkasan Eksekutif</h3>
        <p className="text-justify leading-relaxed whitespace-pre-wrap">{data.summary}</p>
      </div>

      {/* Marketing */}
      <div className="mb-8">
        <h3 className="text-lg font-bold mb-2 uppercase border-b border-gray-300 pb-1">2. Performa Marketing</h3>
        <table className="w-full border-collapse border border-black text-sm">
          <tbody>
            <tr>
              <td className="border border-black p-2 font-semibold w-1/2">Total Pengeluaran Iklan</td>
              <td className="border border-black p-2 text-right">{formatCurrency(data.marketing.spend)}</td>
            </tr>
            <tr>
              <td className="border border-black p-2 font-semibold">Total Leads</td>
              <td className="border border-black p-2 text-right">{data.marketing.leads} Leads</td>
            </tr>
            <tr>
              <td className="border border-black p-2 font-semibold">Total Clicks</td>
              <td className="border border-black p-2 text-right">{data.marketing.clicks} Clicks</td>
            </tr>
            <tr>
              <td className="border border-black p-2 font-semibold">Total Closing</td>
              <td className="border border-black p-2 text-right">{data.marketing.closing} Mahasiswa</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Finance */}
      <div className="mb-8">
        <h3 className="text-lg font-bold mb-2 uppercase border-b border-gray-300 pb-1">3. Laporan Keuangan</h3>
        <table className="w-full border-collapse border border-black text-sm mb-4">
          <tbody>
            <tr>
              <td className="border border-black p-2 font-semibold w-1/2">Total Pemasukan</td>
              <td className="border border-black p-2 text-right">{formatCurrency(data.finance.income)}</td>
            </tr>
            <tr>
              <td className="border border-black p-2 font-semibold">Total Pengeluaran</td>
              <td className="border border-black p-2 text-right">{formatCurrency(data.finance.expense)}</td>
            </tr>
            <tr className="bg-gray-100">
              <td className="border border-black p-2 font-bold">Saldo Akhir</td>
              <td className="border border-black p-2 text-right font-bold">{formatCurrency(data.finance.saldo)}</td>
            </tr>
          </tbody>
        </table>

        {data.finance.studentPayments && data.finance.studentPayments.length > 0 && (
          <div className="mt-4">
            <h4 className="text-md font-bold mb-2">Rincian Dana Masuk Mahasiswa</h4>
            <table className="w-full border-collapse border border-black text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border border-black p-2 text-left w-24">Tanggal</th>
                  <th className="border border-black p-2 text-left">Nama Mahasiswa</th>
                  <th className="border border-black p-2 text-left">Program</th>
                  <th className="border border-black p-2 text-left">Sumber</th>
                  <th className="border border-black p-2 text-left">Keterangan</th>
                  <th className="border border-black p-2 text-right w-32">Nominal</th>
                </tr>
              </thead>
              <tbody>
                {data.finance.studentPayments.map((payment, index) => (
                  <tr key={index}>
                    <td className="border border-black p-2">{payment.date}</td>
                    <td className="border border-black p-2">{payment.studentName}</td>
                    <td className="border border-black p-2">{payment.program}</td>
                    <td className="border border-black p-2">{payment.source}</td>
                    <td className="border border-black p-2">{payment.notes}</td>
                    <td className="border border-black p-2 text-right">{formatCurrency(payment.amount)}</td>
                  </tr>
                ))}
                <tr className="bg-gray-50 font-bold">
                  <td colSpan={5} className="border border-black p-2 text-right">Total Dana Masuk Mahasiswa</td>
                  <td className="border border-black p-2 text-right">
                    {formatCurrency(data.finance.studentPayments.reduce((sum, p) => sum + (p.amount || 0), 0))}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Admin */}
      <div className="mb-8">
        <h3 className="text-lg font-bold mb-2 uppercase border-b border-gray-300 pb-1">4. Administrasi Akademik</h3>
        <table className="w-full border-collapse border border-black text-sm">
          <tbody>
            <tr>
              <td className="border border-black p-2 font-semibold w-1/2">Mahasiswa Aktif</td>
              <td className="border border-black p-2 text-right">{data.admin.activeStudents} Mahasiswa</td>
            </tr>
            <tr>
              <td className="border border-black p-2 font-semibold">Drop Out (DO)</td>
              <td className="border border-black p-2 text-right">{data.admin.dropout} Mahasiswa</td>
            </tr>
            <tr>
              <td className="border border-black p-2 font-semibold">Lulus</td>
              <td className="border border-black p-2 text-right">{data.admin.graduated} Mahasiswa</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* HR */}
      <div className="mb-8">
        <h3 className="text-lg font-bold mb-2 uppercase border-b border-gray-300 pb-1">5. Sumber Daya Manusia (HR)</h3>
        <table className="w-full border-collapse border border-black text-sm">
          <tbody>
            <tr>
              <td className="border border-black p-2 font-semibold w-1/2">Karyawan Aktif</td>
              <td className="border border-black p-2 text-right">{data.hr.activeEmployees} Karyawan</td>
            </tr>
            <tr>
              <td className="border border-black p-2 font-semibold">Resign</td>
              <td className="border border-black p-2 text-right">{data.hr.resigned} Karyawan</td>
            </tr>
            <tr>
              <td className="border border-black p-2 font-semibold">Rekrutmen Baru</td>
              <td className="border border-black p-2 text-right">{data.hr.recruited} Karyawan</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Signature */}
      <div className="mt-16 flex justify-end">
        <div className="text-center w-64">
          <p className="mb-1">{data.signature.city}, {data.signature.date}</p>
          <p className="mb-20">{data.signature.role}</p>
          <p className="font-bold underline">{data.signature.name}</p>
        </div>
      </div>
    </div>
  );
}
