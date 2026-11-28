import React, { useRef, useState } from 'react';
import { 
  Building2, 
  CheckCircle2, 
  Download, 
  MapPin, 
  Calendar, 
  ShieldCheck, 
  Key, 
  Printer, 
  X,
  Sparkles,
  QrCode,
  Lock,
  Copy,
  Check,
  FileCheck2,
  ExternalLink,
  Loader2
} from 'lucide-react';
import { CapsuleBooking, CapsuleSlot } from '../types';
import { 
  openAndPrintDocument,
  printHtmlViaIframe, 
  downloadHtmlDocument, 
  copyToClipboard,
  generateOfferLetterOfficialHtml,
  formatDisplayDate,
  calculateOperationEndDate
} from '../utils/printUtils';
import { downloadOfferLetterPdf } from '../utils/pdfGenerator';
import { loadLocalPortalSettings } from '../services/dataService';
import { useAuth } from '../context/AuthContext';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { showToast } from './ToastNotification';
import { FileNameDisplay, MiddleTruncate } from './TypographyPrimitives';
import { QrCodeGraphic } from './QrCodeGraphic';
import { buildVerificationQrPayload } from '../utils/qrUtils';

interface OfferLetterModalProps {
  booking: CapsuleBooking | null;
  slots?: CapsuleSlot[];
  isOpen: boolean;
  onClose: () => void;
  onOpenVerification?: (refCode?: string) => void;
}

export const OfferLetterModal: React.FC<OfferLetterModalProps> = ({
  booking,
  slots = [],
  isOpen,
  onClose,
  onOpenVerification
}) => {
  const { isAdmin, isMentor } = useAuth();
  const roleTheme = getRoleTheme(getDashboardRole(isAdmin, isMentor));
  const [isCopied, setIsCopied] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [isDownloaded, setIsDownloaded] = useState(false);
  const letterRef = useRef<HTMLDivElement | null>(null);

  if (!isOpen || !booking) return null;

  const matchedSlot = slots.find(s => s.id === booking.slotId || s.code === booking.slotCode);
  const subsidyRate = Number(loadLocalPortalSettings().portalSubsidyRate ?? 50);
  const monthlyRate = booking.monthlyRate || matchedSlot?.monthlyRate || 150;
  const marketRate =
    subsidyRate > 0 && subsidyRate < 100
      ? Math.round(monthlyRate / (1 - subsidyRate / 100))
      : monthlyRate * 2;

  const refNumber = `KBN-${booking.slotCode || 'KB01'}-${new Date(booking.createdAt || Date.now()).getFullYear()}-8819`;
  const formattedDate = new Date(booking.createdAt || Date.now()).toLocaleDateString('ms-MY', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  });

  const handlePrint = async () => {
    setIsPrinting(true);
    try {
      const styledDocument = generateOfferLetterOfficialHtml(booking, refNumber, formattedDate, subsidyRate);
      await openAndPrintDocument(
        styledDocument,
        `Surat_Tawaran_Kiosk_${booking.slotCode || 'KB'}_${refNumber}`
      );
    } catch {
      showToast({
        type: 'error',
        title: 'Ralat Cetakan',
        message: 'Gagal membuka halaman cetakan rasmi. Sila gunakan butang Muat Turun Fail (PDF).'
      });
    } finally {
      setTimeout(() => setIsPrinting(false), 700);
    }
  };

  const handleDownload = async () => {
    setIsDownloadingPdf(true);
    try {
      const fileName = `Surat_Tawaran_Kiosk_${booking.slotCode || 'KB'}_${refNumber}.pdf`;
      const ok = await downloadOfferLetterPdf(booking, refNumber, formattedDate, fileName, subsidyRate);
      if (ok) {
        setIsDownloaded(true);
        setTimeout(() => setIsDownloaded(false), 3500);
      }
    } catch (err) {
      console.error('PDF download error:', err);
      showToast({
        type: 'error',
        title: 'Ralat PDF',
        message: 'Gagal menjana fail PDF rasmi. Sila cuba sebentar lagi.'
      });
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleCopyRef = async () => {
    const ok = await copyToClipboard(refNumber);
    if (ok) {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-300 dark:border-slate-600 overflow-hidden transition-all duration-300 flex flex-col max-h-[94vh]">
        
        {/* Top Header */}
        <div className="bg-[#FAF8F3] dark:bg-[#101815] text-black dark:text-white px-5 sm:px-6 py-4 flex items-center justify-between border-b border-[#E2DCCB] dark:border-[#24342D] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 flex items-center justify-center border border-rose-200 dark:border-rose-800/70 shrink-0">
              <ShieldCheck className="w-6 h-6 text-black dark:text-white/75" />
            </div>
            <div>
              <div className="text-[0.8125rem] kbelia-small-caps text-black dark:text-white/75 font-bold">Dokumen Sah Rasmi</div>
              <h3 className="font-extrabold text-sm sm:text-base text-black dark:text-white leading-tight">Surat Tawaran Penempatan Kiosk Belia</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={roleTheme.iconButtonClass}
            title="Tutup tetingkap"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Status Toast Notification */}
        {(isCopied || isDownloaded || isDownloadingPdf || isPrinting) && (
          <div className="bg-emerald-600 text-white px-4 py-2 text-sm font-semibold flex items-center justify-center gap-2 animate-in slide-in-from-top-1">
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>
              {isCopied && `Nombor rujukan rasmi ${refNumber} berjaya disalin ke papan keratan!`}
              {isDownloadingPdf && `Menjana fail PDF rasmi bersaiz 1 muka surat A4 tanpa terpotong...`}
              {isDownloaded && `Surat tawaran berjaya dimuat turun terus dalam format PDF (.pdf) bersaiz A4!`}
              {isPrinting && `Membuka halaman cetakan rasmi A4 untuk cetakan serta-merta...`}
            </span>
          </div>
        )}

        {/* Letter Body - Scrollable content area and printable container */}
        <div className="p-5 sm:p-8 space-y-6 text-black dark:text-white overflow-y-auto flex-1">
          <div ref={letterRef} className="space-y-6 bg-white dark:bg-slate-900 p-2 rounded-xl">
            {/* Official Letterhead */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between pb-4 border-b-2 border-emerald-700/30 dark:border-slate-600 gap-3">
              <div>
                <div className="font-black text-base sm:text-lg tracking-tight text-black dark:text-white">
                  PORTAL PEMBANGUNAN USAHAWAN BELIA KELANTAN (KBelia)
                </div>
                <div className="text-sm text-black/70 dark:text-white/75 mt-0.5">
                  Inisiatif Pembangunan Usahawan Belia Negeri Kelantan (KBelia)
                </div>
              </div>
              <div className="text-left sm:text-right text-[0.8125rem] text-black/70 dark:text-white/75 space-y-1 font-mono">
                <div className="flex items-center sm:justify-end gap-1.5">
                  <span>Nombor Rujukan:</span>
                  <MiddleTruncate text={refNumber} startChars={10} endChars={5} className="font-bold text-black dark:text-white" />
                  <button
                    type="button"
                    onClick={handleCopyRef}
                    className="p-1 text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                    title="Salin Nombor Rujukan"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5 text-black dark:text-white" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <div>Tarikh: {formattedDate}</div>
              </div>
            </div>

            {/* Applicant Intro */}
            <div className="space-y-1 text-sm sm:text-[0.9375rem]">
              <div className="text-black/70 text-[0.8125rem] kbelia-small-caps font-semibold">Kepada Usahawan:</div>
              <div className="font-bold text-black dark:text-white text-base">{booking.applicantName}</div>
              <div className="text-black dark:text-white font-medium">
                {booking.businessName} <span className="text-black/70 dark:text-white/75">({booking.businessCategory === 'Makanan & Minuman (F&B)' ? 'Makanan & Minuman' : booking.businessCategory})</span>
              </div>
              <div className="text-black/70 dark:text-white/75 text-sm">
                {booking.applicantEmail} · {booking.applicantPhone}
              </div>
            </div>

            {/* Decision Statement */}
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800/60 rounded-2xl flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-black dark:text-white/75 shrink-0 mt-0.5" />
              <div className="text-sm sm:text-[0.9375rem] text-black dark:text-white leading-relaxed kbelia-prose">
                Sukacita dimaklumkan bahawa permohonan anda untuk menyewa ruang kiosk niaga bagi premis <strong>{booking.slotName} ({booking.slotCode})</strong> telah <strong>DILULUSKAN</strong> di bawah Skim Kapsul Niaga Usahawan Belia Kelantan.
              </div>
            </div>

            {/* Placement Terms Box */}
            <div className="bg-slate-50 dark:bg-slate-800 p-5 rounded-2xl border border-slate-300 dark:border-slate-600 space-y-3">
              <div className="text-[0.8125rem] kbelia-small-caps text-black dark:text-white/75 flex items-center gap-1.5">
                <Building2 className="w-4 h-4" />
                <span>Butiran Penempatan Kiosk Bersubsidi</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-300 dark:border-slate-600">
                  <span className="text-black/70 dark:text-white/75 block text-[0.8125rem]">Kod & Nama Premis:</span>
                  <span className="font-bold text-black dark:text-white text-sm font-mono">{booking.slotCode}</span>
                  <div className="text-black dark:text-white font-medium">{booking.slotName}</div>
                </div>

                <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-300 dark:border-slate-600">
                  <span className="text-black/70 dark:text-white/75 block text-[0.8125rem]">Lokasi Hab:</span>
                  <span className="font-bold text-black dark:text-white text-sm">{booking.hubLocation}</span>
                  <div className="text-black dark:text-white font-medium">Negeri Kelantan Darul Naim</div>
                </div>

                <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-300 dark:border-slate-600">
                  <span className="text-black/70 dark:text-white/75 block text-[0.8125rem]">Kadar Sewa Bersubsidi:</span>
                  <span className="font-extrabold text-black dark:text-white/75 text-sm tabular-nums">RM {monthlyRate.toFixed(2)} / bulan</span>
                  <div className="text-black dark:text-white/75 font-medium">Subsidi {subsidyRate}% Ditaja Negeri (Kadar Asal RM{marketRate})</div>
                </div>

                <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-300 dark:border-slate-600">
                  <span className="text-black/70 dark:text-white/75 block text-[0.8125rem]">Tarikh Mula Operasi:</span>
                  <span className="font-bold text-black dark:text-white text-sm">{formatDisplayDate(booking.startDate)}</span>
                  <div className="text-black/70 dark:text-white/75 font-medium text-[0.8125rem]">Penyerahan Kunci Kiosk</div>
                </div>

                <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-rose-200/80 dark:border-rose-900/50">
                  <span className="text-black dark:text-white/75 block text-[0.8125rem] font-semibold">Tarikh Akhir Beroperasi:</span>
                  <span className="font-bold text-black dark:text-white text-sm">{calculateOperationEndDate(booking.startDate, booking.durationMonths)}</span>
                  <div className="text-black/70 dark:text-white/75 font-medium text-[0.8125rem]">Tamat Tempoh {booking.durationMonths} Bulan</div>
                </div>
              </div>
            </div>

            {/* Key Pickup & Official QR Verification Card */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-2xl flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Key className="w-5 h-5 text-black dark:text-white/75 shrink-0 mt-0.5" />
                <div className="text-sm space-y-1">
                  <div className="font-bold text-black dark:text-white">Arahan Penyerahan Kunci:</div>
                  <p className="text-black dark:text-white leading-relaxed">
                    {booking.adminNotes || 'Sila hadir ke Pejabat Pengurusan Hab Kapsul Niaga berkenaan dalam masa 7 hari bekerja bersama dokumen pengenalan diri untuk penerimaan kunci digital kiosk.'}
                  </p>
                </div>
              </div>

              {/* Verifiable Real Scannable QR Block */}
              <div
                className="flex flex-col items-center shrink-0 p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-300 dark:border-slate-600 shadow-xs cursor-pointer hover:border-amber-500 transition-colors"
                onClick={() => onOpenVerification && onOpenVerification(refNumber)}
                title="Klik untuk buka pengesahan & muat turun PNG QR"
              >
                <QrCodeGraphic
                  value={buildVerificationQrPayload(refNumber)}
                  size={74}
                  caption="SAH & BERAUDIT"
                />
              </div>
            </div>

            {/* Official Certification Footer Note */}
            <div className="pt-2 border-t border-slate-300 dark:border-slate-600 flex items-center justify-between text-[0.8125rem] text-black/70 dark:text-white/75">
              <div className="flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-black" />
                <span>Dokumen rasmi dikeluarkan di bawah Akta Pembangunan Keusahawanan Belia Kelantan.</span>
              </div>
              <span className="font-mono text-[0.8125rem] text-black/70">ID: {booking.id || 'BK-KBelia-2026'}</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 bg-slate-50 dark:bg-slate-900 border-t border-slate-300 dark:border-slate-600 space-y-2.5 shrink-0">
          <div className="flex items-center justify-between gap-2 text-xs text-black/65 dark:text-white/70">
            <span className="shrink-0 font-semibold">Fail:</span>
            <FileNameDisplay
              fileName={`Surat_Tawaran_Kiosk_${booking.slotCode || 'KB'}_${refNumber}.pdf`}
              className="text-xs font-semibold text-black dark:text-white"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyRef}
              className={roleTheme.compactSecondaryButtonClass}
              title="Salin Nombor Rujukan Rasmi"
            >
              {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{isCopied ? 'Disalin' : 'Salin Rujukan'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloadingPdf}
              className={roleTheme.compactSecondaryButtonClass}
              title="Muat turun dokumen PDF rasmi (.pdf) 1 muka surat A4"
            >
              {isDownloadingPdf ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Menjana...</span>
                </>
              ) : isDownloaded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Tersimpan</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Muat Turun PDF</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onOpenVerification && (
              <button
                type="button"
                onClick={() => onOpenVerification(refNumber)}
                className={roleTheme.compactSecondaryButtonClass}
                title="Buka tetingkap semakan ketulenan dokumen secara terus"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Sahkan QR</span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePrint}
              disabled={isPrinting}
              className={roleTheme.compactPrimaryButtonClass}
              title="Buka halaman cetakan dan cetak salinan rasmi"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isPrinting ? 'Membuka...' : 'Cetak'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className={roleTheme.compactSecondaryButtonClass}
            >
              Tutup
            </button>
          </div>
          </div>
        </div>

      </div>
    </div>
  );
};
