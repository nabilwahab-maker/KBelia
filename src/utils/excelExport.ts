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

export interface KioskExportRecord {
  refCode: string;
  title: string;
  subtext: string;
  location: string;
  typeLabel: string;
  dateLabel: string;
  statusLabel: string;
  paymentStatusLabel?: string;
  paymentReference?: string;
  amountRM?: number;
  durationMonths?: number;
  nextStepHint?: string;
}

export const exportKioskRecordsToExcel = (
  records: KioskExportRecord[],
  options?: { language?: 'ms' | 'en'; filterSummary?: string; userName?: string }
): void => {
  const isEn = options?.language === 'en';
  const generatedAt = formatSheetDate(new Date().toISOString());
  const filterSummary =
    options?.filterSummary?.trim() || (isEn ? 'All active records' : 'Semua rekod aktif');

  let totalAmount = 0;
  let totalBookings = 0;
  let totalReports = 0;
  let totalPaid = 0;

  const detailRows = records.map((rec, index) => {
    const amount = Number(rec.amountRM || 0);
    if (amount > 0) totalAmount += amount;
    if (rec.durationMonths) totalBookings += 1;
    else totalReports += 1;
    if (
      rec.paymentStatusLabel &&
      (rec.paymentStatusLabel.toLowerCase().includes('lunas') ||
        rec.paymentStatusLabel.toLowerCase().includes('paid'))
    ) {
      totalPaid += 1;
    }

    if (isEn) {
      return {
        No: index + 1,
        Reference: rec.refCode || '-',
        Subject: rec.title || '-',
        Details: rec.subtext || '-',
        Location: rec.location || '-',
        Type: rec.typeLabel || '-',
        Date: rec.dateLabel || '-',
        'Duration (Months)': rec.durationMonths ? rec.durationMonths : '-',
        'Monthly Rent (RM)': amount > 0 ? Number(amount.toFixed(2)) : '-',
        'Payment Status': rec.paymentStatusLabel || '-',
        'Payment Ref': rec.paymentReference || '-',
        Status: rec.statusLabel || '-',
        'Next Step': rec.nextStepHint || '-'
      };
    }

    return {
      Bil: index + 1,
      'No. Rujukan': rec.refCode || '-',
      Perkara: rec.title || '-',
      Butiran: rec.subtext || '-',
      Lokasi: rec.location || '-',
      Jenis: rec.typeLabel || '-',
      Tarikh: rec.dateLabel || '-',
      'Tempoh (Bulan)': rec.durationMonths ? rec.durationMonths : '-',
      'Sewa Bulanan (RM)': amount > 0 ? Number(amount.toFixed(2)) : '-',
      'Status Bayaran': rec.paymentStatusLabel || '-',
      'Rujukan Bayaran': rec.paymentReference || '-',
      Status: rec.statusLabel || '-',
      'Langkah Seterusnya': rec.nextStepHint || '-'
    };
  });

  const summaryRows = isEn
    ? [
        { Item: 'Report Title', Value: 'K-Belia Kiosk Bookings, Payments & Reports Summary' },
        { Item: 'Generated For', Value: options?.userName || 'K-Belia User' },
        { Item: 'Generated Date', Value: generatedAt },
        { Item: 'Active Filter', Value: filterSummary },
        { Item: 'Total Exported Records', Value: records.length },
        { Item: 'Kiosk Applications', Value: totalBookings },
        { Item: 'Facility Reports', Value: totalReports },
        { Item: 'Paid Applications', Value: totalPaid },
        { Item: 'Total Monthly Rent Listed (RM)', Value: Number(totalAmount.toFixed(2)) }
      ]
    : [
        { Perkara: 'Tajuk Laporan', Nilai: 'Ringkasan Tempahan, Bayaran & Aduan Kiosk K-Belia' },
        { Perkara: 'Dijana Untuk', Nilai: options?.userName || 'Pengguna K-Belia' },
        { Perkara: 'Tarikh Jana', Nilai: generatedAt },
        { Perkara: 'Penapis Aktif', Nilai: filterSummary },
        { Perkara: 'Jumlah Rekod Dieksport', Nilai: records.length },
        { Perkara: 'Permohonan Kiosk', Nilai: totalBookings },
        { Perkara: 'Aduan Fasiliti', Nilai: totalReports },
        { Perkara: 'Permohonan Sudah Dibayar', Nilai: totalPaid },
        { Perkara: 'Jumlah Sewa Bulanan Disenaraikan (RM)', Nilai: Number(totalAmount.toFixed(2)) }
      ];

  const workbook = XLSX.utils.book_new();
  const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
  summarySheet['!cols'] = [{ wch: 36 }, { wch: 44 }];
  XLSX.utils.book_append_sheet(workbook, summarySheet, isEn ? 'Summary' : 'Ringkasan');

  const detailSheet = XLSX.utils.json_to_sheet(detailRows);
  detailSheet['!cols'] = [
    { wch: 6 },
    { wch: 15 },
    { wch: 24 },
    { wch: 32 },
    { wch: 24 },
    { wch: 14 },
    { wch: 14 },
    { wch: 16 },
    { wch: 18 },
    { wch: 18 },
    { wch: 22 },
    { wch: 16 },
    { wch: 28 }
  ];
  XLSX.utils.book_append_sheet(workbook, detailSheet, isEn ? 'Kiosk Records' : 'Rekod Kiosk');

  XLSX.writeFile(
    workbook,
    `${isEn ? 'kbelia-kiosk-records' : 'rekod-tempahan-kiosk-kbelia'}-${todaySlug()}.xlsx`
  );
};


