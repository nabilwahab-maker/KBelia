import * as XLSX from 'xlsx';
import { KioskDailySale, ProductItem } from '../types';

const formatSheetDate = (iso?: string): string => {
  if (!iso) return '-';
  const parsed = new Date(iso);
  if (isNaN(parsed.getTime())) return iso.slice(0, 10);
  return parsed.toLocaleDateString('ms-MY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

const todaySlug = () => new Date().toISOString().slice(0, 10);

export const exportProductsToExcel = (
  products: ProductItem[],
  businessName?: string
): void => {
  const rows = products.map((p, index) => ({
    Bil: index + 1,
    'Nama Produk': p.name || '-',
    Kategori: p.category || 'Umum',
    'Harga (RM)': Number((Number(p.price) || 0).toFixed(2)),
    'Status Stok': p.inStock !== false ? 'Stok Tersedia' : 'Habis Stok',
    Penerangan: p.description?.trim() || '-',
    'Tarikh Kemaskini': formatSheetDate(p.updatedAt || p.createdAt)
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 32 },
    { wch: 22 },
    { wch: 14 },
    { wch: 16 },
    { wch: 42 },
    { wch: 18 }
  ];

  const workbook = XLSX.utils.book_new();
  const sheetTitle = businessName
    ? `Produk ${businessName}`.slice(0, 28)
    : 'Katalog Produk';
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetTitle);
  XLSX.writeFile(workbook, `katalog-produk-kbelia-${todaySlug()}.xlsx`);
};

export const exportSalesToExcel = (
  records: KioskDailySale[],
  kioskName?: string,
  options?: { language?: 'ms' | 'en'; periodLabel?: string }
): void => {
  const isEn = options?.language === 'en';
  const businessLabel = kioskName || 'Kiosk K-Belia';
  const periodLabel = options?.periodLabel || (isEn ? 'All Recorded Dates' : 'Semua Tarikh Rekod');

  let totalCash = 0;
  let totalQr = 0;
  let totalGross = 0;
  let totalExpenses = 0;
  let totalNet = 0;

  const rows: Record<string, string | number>[] = records.map((r, index): Record<string, string | number> => {
    const cash = Number(r.cashSales) || 0;
    const qr = Number(r.qrSales) || 0;
    const expenses = Number(r.expenses) || 0;
    const gross = cash + qr;
    const net = gross - expenses;

    totalCash += cash;
    totalQr += qr;
    totalGross += gross;
    totalExpenses += expenses;
    totalNet += net;

    if (isEn) {
      return {
        No: index + 1,
        Date: r.date || '-',
        'Kiosk / Business': r.businessName || businessLabel,
        'Cash Sales (RM)': Number(cash.toFixed(2)),
        'DuitNow QR Sales (RM)': Number(qr.toFixed(2)),
        'Total Gross Sales (RM)': Number(gross.toFixed(2)),
        'Expenses (RM)': Number(expenses.toFixed(2)),
        'Net Profit (RM)': Number(net.toFixed(2)),
        Notes: r.notes?.trim() || '-'
      };
    }

    return {
      Bil: index + 1,
      Tarikh: r.date || '-',
      'Kiosk & Perniagaan': r.businessName || businessLabel,
      'Jualan Tunai (RM)': Number(cash.toFixed(2)),
      'Jualan DuitNow QR (RM)': Number(qr.toFixed(2)),
      'Jumlah Jualan Kasar (RM)': Number(gross.toFixed(2)),
      'Kos & Belanja (RM)': Number(expenses.toFixed(2)),
      'Untung Bersih (RM)': Number(net.toFixed(2)),
      Catatan: r.notes?.trim() || '-'
    };
  });

  if (records.length > 0) {
    rows.push(
      isEn
        ? {
            No: '',
            Date: 'TOTAL',
            'Kiosk / Business': `${records.length} record(s)`,
            'Cash Sales (RM)': Number(totalCash.toFixed(2)),
            'DuitNow QR Sales (RM)': Number(totalQr.toFixed(2)),
            'Total Gross Sales (RM)': Number(totalGross.toFixed(2)),
            'Expenses (RM)': Number(totalExpenses.toFixed(2)),
            'Net Profit (RM)': Number(totalNet.toFixed(2)),
            Notes: '-'
          }
        : {
            Bil: '',
            Tarikh: 'JUMLAH',
            'Kiosk & Perniagaan': `${records.length} rekod`,
            'Jualan Tunai (RM)': Number(totalCash.toFixed(2)),
            'Jualan DuitNow QR (RM)': Number(totalQr.toFixed(2)),
            'Jumlah Jualan Kasar (RM)': Number(totalGross.toFixed(2)),
            'Kos & Belanja (RM)': Number(totalExpenses.toFixed(2)),
            'Untung Bersih (RM)': Number(totalNet.toFixed(2)),
            Catatan: '-'
          }
    );
  }

  const summaryRows = isEn
    ? [
        { Item: 'Report Title', Value: 'K-Belia Sales & Cashflow Statement' },
        { Item: 'Kiosk / Business', Value: businessLabel },
        { Item: 'Period', Value: periodLabel },
        { Item: 'Generated Date', Value: formatSheetDate(new Date().toISOString()) },
        { Item: 'Total Records', Value: records.length },
        { Item: 'Total Cash Sales (RM)', Value: Number(totalCash.toFixed(2)) },
        { Item: 'Total DuitNow QR Sales (RM)', Value: Number(totalQr.toFixed(2)) },
        { Item: 'Total Gross Sales (RM)', Value: Number(totalGross.toFixed(2)) },
        { Item: 'Total Expenses (RM)', Value: Number(totalExpenses.toFixed(2)) },
        { Item: 'Net Profit / Balance (RM)', Value: Number(totalNet.toFixed(2)) }
      ]
    : [
        { Perkara: 'Tajuk Laporan', Nilai: 'Penyata Jualan & Aliran Tunai K-Belia' },
        { Perkara: 'Kiosk & Perniagaan', Nilai: businessLabel },
        { Perkara: 'Tempoh Rekod', Nilai: periodLabel },
        { Perkara: 'Tarikh Jana', Nilai: formatSheetDate(new Date().toISOString()) },
        { Perkara: 'Jumlah Rekod', Nilai: records.length },
        { Perkara: 'Jumlah Jualan Tunai (RM)', Nilai: Number(totalCash.toFixed(2)) },
        { Perkara: 'Jumlah Jualan DuitNow QR (RM)', Nilai: Number(totalQr.toFixed(2)) },
        { Perkara: 'Jumlah Jualan Kasar (RM)', Nilai: Number(totalGross.toFixed(2)) },
        { Perkara: 'Jumlah Kos & Belanja (RM)', Nilai: Number(totalExpenses.toFixed(2)) },
        { Perkara: 'Baki / Untung Bersih (RM)', Nilai: Number(totalNet.toFixed(2)) }
      ];

  const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
  summarySheet['!cols'] = [{ wch: 30 }, { wch: 40 }];

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 14 },
    { wch: 28 },
    { wch: 18 },
    { wch: 22 },
    { wch: 24 },
    { wch: 18 },
    { wch: 18 },
    { wch: 34 }
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, summarySheet, isEn ? 'Summary' : 'Ringkasan');
  XLSX.utils.book_append_sheet(workbook, worksheet, isEn ? 'Sales Records' : 'Rekod Jualan');
  XLSX.writeFile(
    workbook,
    `${isEn ? 'kbelia-cashflow-report' : 'penyata-aliran-tunai-kbelia'}-${todaySlug()}.xlsx`
  );
};

export const exportMentorReportToExcel = (params: {
  mentorName: string;
  mentorAgency: string;
  totalMentees: number;
  completedSessions: number;
  totalLogs: number;
  totalEndorsements: number;
  districtRows: { district: string; mentees: number; sessions: number; endorsements: number }[];
  sectorRows: { sector: string; count: number }[];
}): void => {
  const workbook = XLSX.utils.book_new();

  const summarySheet = XLSX.utils.json_to_sheet([
    { Perkara: 'Nama Mentor', Nilai: params.mentorName },
    { Perkara: 'Agensi atau Institusi', Nilai: params.mentorAgency },
    { Perkara: 'Tarikh Laporan', Nilai: formatSheetDate(new Date().toISOString()) },
    { Perkara: 'Jumlah Belia Diselia', Nilai: params.totalMentees },
    { Perkara: 'Sesi Bimbingan Selesai', Nilai: params.completedSessions },
    { Perkara: 'Rekod Nota Sesi', Nilai: params.totalLogs },
    { Perkara: 'Surat Sokongan Geran Aktif', Nilai: params.totalEndorsements }
  ]);
  summarySheet['!cols'] = [{ wch: 30 }, { wch: 38 }];
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Ringkasan');

  const districtSheet = XLSX.utils.json_to_sheet(
    params.districtRows.map((row, idx) => ({
      Bil: idx + 1,
      Daerah: row.district,
      'Bilangan Belia': row.mentees,
      'Sesi Selesai': row.sessions,
      'Surat Sokongan': row.endorsements
    }))
  );
  districtSheet['!cols'] = [{ wch: 6 }, { wch: 22 }, { wch: 18 }, { wch: 16 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(workbook, districtSheet, 'Pecahan Daerah');

  const sectorSheet = XLSX.utils.json_to_sheet(
    params.sectorRows.map((row, idx) => ({
      Bil: idx + 1,
      'Sektor Perniagaan': row.sector,
      'Bilangan Belia': row.count
    }))
  );
  sectorSheet['!cols'] = [{ wch: 6 }, { wch: 36 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(workbook, sectorSheet, 'Pecahan Sektor');

  const safeSlug = params.mentorName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24) || 'mentor';
  XLSX.writeFile(workbook, `laporan-mentor-${safeSlug}-${todaySlug()}.xlsx`);
};

