import React, { useRef, useState, useEffect } from 'react';
import { 
  FileText, 
  X, 
  CheckCircle2, 
  PenTool, 
  Download, 
  Printer, 
  ShieldCheck,
  RotateCcw
} from 'lucide-react';
import { CapsuleBooking, CapsuleSlot } from '../types';
import { signBookingTenancyAgreement, loadLocalPortalSettings } from '../services/dataService';
import { showToast } from './ToastNotification';
import {
  openAndPrintDocument,
  generateTenancyAgreementOfficialHtml,
  formatDisplayDate,
  calculateOperationEndDate
} from '../utils/printUtils';
import { downloadHtmlAsPdf } from '../utils/pdfGenerator';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { useConfirmDelete } from '../context/ConfirmDeleteContext';
import { FileNameDisplay, MiddleTruncate } from './TypographyPrimitives';
import { useModalDismiss } from '../hooks/useModalDismiss';

interface DigitalTenancyAgreementModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: CapsuleBooking;
  slots?: CapsuleSlot[];
  onAgreementSigned?: (bookingId: string) => void;
}

export const DigitalTenancyAgreementModal: React.FC<DigitalTenancyAgreementModalProps> = ({
  isOpen,
  onClose,
  booking,
  slots = [],
  onAgreementSigned
}) => {
  const { isAdmin, isMentor } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const roleTheme = getRoleTheme(getDashboardRole(isAdmin, isMentor));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const agreementRef = useRef<HTMLDivElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [isSigned, setIsSigned] = useState(Boolean(booking?.tenancySigned));
  const [isSaving, setIsSaving] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isDownloaded, setIsDownloaded] = useState(false);
  const { confirmDelete } = useConfirmDelete();

  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsSigned(Boolean(booking?.tenancySigned));
      setHasSignature(false);
    }
  }, [isOpen, booking?.id, booking?.tenancySigned]);

  const { handleBackdropClick } = useModalDismiss(isOpen, onClose, isSaving || isDownloadingPdf);

  if (!isOpen) return null;

  const matchedSlot = slots.find(s => s.id === booking.slotId || s.code === booking.slotCode);
  const subsidyRate = Number(loadLocalPortalSettings().portalSubsidyRate ?? 50);
  const monthlyRate = booking.monthlyRate || matchedSlot?.monthlyRate || 150;
  const bookingYear = new Date(booking.createdAt || Date.now()).getFullYear();
  const agreementRefCode = `AGR-${booking.slotCode}-${bookingYear}`;
  const signedDateDisp = new Date(booking.tenancySignedAt || Date.now()).toLocaleDateString(isEn ? 'en-MY' : 'ms-MY', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  const docFileName = isEn
    ? `Kiosk_Tenancy_Agreement_${booking.slotCode}_${agreementRefCode}.pdf`
    : `Perjanjian_Sewa_Kiosk_${booking.slotCode}_${agreementRefCode}.pdf`;

  // Drawing Canvas Handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    setHasSignature(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  const handleConfirmSignature = async () => {
    try {
      setIsSaving(true);
      await signBookingTenancyAgreement(
        booking.id,
        booking.applicantName || (isEn ? 'K-Belia Tenant' : 'Penyewa K-Belia'),
        booking
      );
      setIsSigned(true);
      showToast({
        type: 'success',
        title: isEn ? 'Agreement Sealed' : 'Perjanjian Dimeterai',
        message: isEn
          ? `Tenancy agreement for kiosk ${booking.slotCode} has been verified and saved.`
          : `Perjanjian sewaan kapsul ${booking.slotCode} telah disahkan dan disimpan.`
      });
      if (onAgreementSigned) {
        onAgreementSigned(booking.id);
      }
    } catch (err: any) {
      showToast({
        type: 'error',
        title: isEn ? 'Verification Error' : 'Ralat Pengesahan',
        message:
          err?.message ||
          (isEn
            ? 'Failed to save digital signature verification.'
            : 'Gagal menyimpan pengesahan tandatangan digital.')
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-300 dark:border-slate-600 scale-100 transition-all max-h-[92vh] overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        <div className="bg-[#FAF8F3] dark:bg-[#101815] px-6 sm:px-8 pt-6 pb-4 flex items-start justify-between gap-4 border-b border-[#E2DCCB] dark:border-[#24342D] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#0B6E52]/10 dark:bg-[#10B981]/15 text-[#0B6E52] dark:text-[#34D399] flex items-center justify-center border border-[#0B6E52]/25 dark:border-[#34D399]/35 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-black dark:text-white">
                {isEn ? 'Official Digital Kiosk Tenancy Agreement' : 'Perjanjian Sewa Kiosk Digital Rasmi'}
              </h3>
              <span className="text-[0.8125rem] font-semibold text-black dark:text-white/75">
                {isEn
                  ? 'Kelantan Youth Entrepreneur Development Hub (K-Belia)'
                  : 'Hab Pembangunan Usahawan Belia Kelantan (K-Belia)'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'Tutup'}
            className={roleTheme.iconButtonClass}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 pt-5 overflow-y-auto flex-1">

        {/* Agreement Document Content */}
        <div ref={agreementRef} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-sm text-black dark:text-white space-y-4 max-h-64 overflow-y-auto font-serif leading-relaxed kbelia-prose">
          <div className="text-center pb-2 border-b border-slate-300 dark:border-slate-600">
            <h4 className="font-bold text-sm text-black dark:text-white kbelia-small-caps font-sans kbelia-trim">
              {isEn
                ? 'YOUTH ENTREPRENEUR MODULAR KIOSK TENANCY AGREEMENT'
                : 'PERJANJIAN PENYEWAAN KIOSK KAPSUL USAHAWAN BELIA'}
            </h4>
            <span className="text-[0.8125rem] text-black/70 dark:text-white/75 font-sans">
              {isEn ? 'Agreement Reference Number:' : 'Nombor Rujukan Perjanjian:'}{' '}
              <MiddleTruncate text={agreementRefCode} startChars={9} endChars={4} className="font-mono font-semibold" />
            </span>
          </div>

          <p>
            {isEn ? (
              <>
                This agreement is entered between <strong>KELANTAN YOUTH ENTREPRENEUR DEVELOPMENT HUB (<span className="kbelia-acro">K-BELIA</span>)</strong> (Landlord) and <strong>{booking.applicantName}</strong> on behalf of <strong>{booking.businessName}</strong> (Kiosk Tenant).
              </>
            ) : (
              <>
                Perjanjian ini dimeterai antara <strong>HAB PEMBANGUNAN USAHAWAN BELIA KELANTAN (<span className="kbelia-acro">K-BELIA</span>)</strong> (Pemberi Sewa) dan <strong>{booking.applicantName}</strong> bagi pihak <strong>{booking.businessName}</strong> (Penyewa Kiosk).
              </>
            )}
          </p>

          <ol className="list-decimal pl-4 space-y-2 text-[0.8125rem]">
            {isEn ? (
              <>
                <li><strong>Premises:</strong> Modular Kiosk unit coded <strong>{booking.slotCode}</strong> located at <strong>{booking.hubLocation}</strong>.</li>
                <li><strong>Subsidized Rental Rate:</strong> Monthly rental fee of <strong>RM {monthlyRate.toFixed(2)} per month</strong> (after applying state youth entrepreneurship subsidy).</li>
                <li><strong>Tenancy &amp; Operations Term:</strong> Tenancy term is <strong>{booking.durationMonths} months</strong> starting from <strong>{formatDisplayDate(booking.startDate, language)}</strong> until <strong>{calculateOperationEndDate(booking.startDate, booking.durationMonths, language)}</strong>.</li>
                <li><strong>Cleanliness &amp; Conduct:</strong> Tenant must maintain kiosk hygiene, adhere to Halal standards, and comply with local council (<span className="kbelia-acro">PBT</span>) guidelines.</li>
                <li><strong>Exclusive Rights:</strong> This kiosk unit may not be sub-leased to any third party.</li>
              </>
            ) : (
              <>
                <li><strong>Premis:</strong> Kiosk Kapsul bertanda kod <strong>{booking.slotCode}</strong> bertempat di <strong>{booking.hubLocation}</strong>.</li>
                <li><strong>Kadar Sewa Bersubsidi:</strong> Kadar sewa bulanan adalah sebanyak <strong>RM {monthlyRate.toFixed(2)} sebulan</strong> (selepas penolakan subsidi tajaan dana usahawan belia negeri).</li>
                <li><strong>Tempoh Penyewaan &amp; Operasi:</strong> Tempoh penyewaan adalah selama <strong>{booking.durationMonths} bulan</strong> bermula dari tarikh mula operasi <strong>{formatDisplayDate(booking.startDate, language)}</strong> sehingga tarikh akhir beroperasi pada <strong>{calculateOperationEndDate(booking.startDate, booking.durationMonths, language)}</strong>.</li>
                <li><strong>Kebersihan &amp; Tatatertib:</strong> Penyewa wajib menjaga kebersihan ruang kiosk, mematuhi standard pensijilan Halal dan arahan pihak berkuasa tempatan (<span className="kbelia-acro">PBT</span>).</li>
                <li><strong>Hak Eksklusif:</strong> Kiosk ini tidak boleh disewakan kepada pihak ketiga (dilarang sewa atas sewa).</li>
              </>
            )}
          </ol>
        </div>

        {/* Signature Area */}
        <div className="mt-5 pt-4 border-t border-slate-300 dark:border-slate-600">
          {!isSigned ? (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-bold text-black dark:text-white flex items-center gap-1.5">
                  <PenTool className="w-3.5 h-3.5 text-black dark:text-white/75" />
                  {isEn ? 'Digital Signature' : 'Tandatangan Digital'}
                </label>
                <button
                  type="button"
                  onClick={() =>
                    confirmDelete({
                      itemName: isEn ? 'Current Digital Signature' : 'Tandatangan Digital Semasa',
                      itemType: isEn ? 'Digital Signature' : 'Tandatangan Digital',
                      onConfirm: clearSignature
                    })
                  }
                  disabled={!hasSignature}
                  className="text-[0.8125rem] text-black dark:text-white hover:text-black disabled:opacity-40 font-medium flex items-center gap-1 cursor-pointer dark:hover:text-white"
                >
                  <RotateCcw className="w-3 h-3" /> {isEn ? 'Clear Signature' : 'Padam Semula'}
                </button>
              </div>

              <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-2xl bg-white dark:bg-slate-900 p-1 flex justify-center">
                <canvas
                  ref={canvasRef}
                  width={480}
                  height={120}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="cursor-crosshair w-full max-w-[480px] h-[120px] touch-none"
                />
              </div>

              <div className="flex items-center justify-between mt-4 gap-3">
                <span className="text-[0.8125rem] text-black/70 dark:text-white/75">
                  {isEn
                    ? 'Signing above confirms your acceptance of all tenancy terms.'
                    : 'Tandatangan di atas mengesahkan persetujuan anda terhadap semua terma.'}
                </span>
                <button
                  type="button"
                  disabled={!hasSignature || isSaving}
                  onClick={handleConfirmSignature}
                  className={`py-2 px-5 text-sm shadow-sm shrink-0 ${roleTheme.primaryButtonClass}`}
                >
                  {isSaving
                    ? isEn ? 'Saving...' : 'Menyimpan...'
                    : isEn ? 'Sign & Seal' : 'Meterai'}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-center">
              <CheckCircle2 className="w-8 h-8 text-black dark:text-white/75 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-black dark:text-white">
                {isEn
                  ? 'Agreement Digitally Signed & Officially Sealed!'
                  : 'Perjanjian Telah Ditandatangani & Dimeterai Secara Rasmi!'}
              </h4>
              <p className="text-[0.9375rem] text-black dark:text-white mt-0.5">
                {isEn
                  ? 'A verified digital copy has been saved to your Digital Document Vault.'
                  : 'Salinan digital telah disahkan dan disimpan di dalam Vault Dokumen Digital anda.'}
              </p>
              <div className="mt-2.5 px-3 py-1.5 rounded-lg bg-white/80 dark:bg-slate-900/70 border border-emerald-200 dark:border-emerald-800/60 max-w-full mx-auto">
                <FileNameDisplay
                  fileName={docFileName}
                  className="text-xs font-semibold text-black dark:text-white justify-center"
                />
              </div>
              <div className="flex flex-wrap justify-center gap-2.5 mt-4">
                <button
                  type="button"
                  disabled={isDownloadingPdf}
                  onClick={async () => {
                    setIsDownloadingPdf(true);
                    try {
                      const html = generateTenancyAgreementOfficialHtml(booking, agreementRefCode, signedDateDisp, subsidyRate);
                      const ok = await downloadHtmlAsPdf(html, docFileName);
                      if (ok) {
                        setIsDownloaded(true);
                        showToast({
                          type: 'success',
                          title: isEn ? 'Agreement PDF Saved' : 'PDF Perjanjian Disimpan',
                          message: isEn
                            ? `Official tenancy agreement ${booking.slotCode} downloaded successfully.`
                            : `Perjanjian sewa rasmi ${booking.slotCode} berjaya dimuat turun.`
                        });
                        setTimeout(() => setIsDownloaded(false), 2500);
                      } else {
                        showToast({
                          type: 'error',
                          title: isEn ? 'Failed to Generate PDF' : 'Gagal Menjana PDF',
                          message: isEn
                            ? 'Please try the Print button as an alternative.'
                            : 'Sila cuba butang Cetak sebagai alternatif.'
                        });
                      }
                    } finally {
                      setIsDownloadingPdf(false);
                    }
                  }}
                  className={roleTheme.compactSecondaryButtonClass}
                  title={isEn ? 'Download official letterhead PDF copy' : 'Muat turun salinan PDF rasmi ber-letterhead'}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>
                    {isDownloadingPdf
                      ? isEn ? 'Generating...' : 'Menjana...'
                      : isDownloaded
                      ? isEn ? 'Saved' : 'Tersimpan'
                      : isEn ? 'Download PDF' : 'Muat Turun PDF'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    setIsPrinting(true);
                    try {
                      const html = generateTenancyAgreementOfficialHtml(booking, agreementRefCode, signedDateDisp, subsidyRate);
                      await openAndPrintDocument(
                        html,
                        isEn
                          ? `Kiosk_Tenancy_Agreement_${booking.slotCode}`
                          : `Perjanjian_Sewa_Kiosk_${booking.slotCode}`
                      );
                    } catch {
                      showToast({
                        type: 'error',
                        title: isEn ? 'Print Error' : 'Ralat Cetakan',
                        message: isEn
                          ? 'Failed to open official print window. Please use Download PDF.'
                          : 'Gagal membuka tetingkap cetakan rasmi. Sila guna butang Muat Turun PDF.'
                      });
                    } finally {
                      setTimeout(() => setIsPrinting(false), 700);
                    }
                  }}
                  disabled={isPrinting}
                  className={roleTheme.compactPrimaryButtonClass}
                  title={isEn ? 'Print Official Copy' : 'Cetak Salinan Rasmi'}
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{isPrinting ? (isEn ? 'Printing...' : 'Mencetak...') : (isEn ? 'Print' : 'Cetak')}</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className={roleTheme.compactSecondaryButtonClass}
                >
                  {isEn ? 'Close' : 'Tutup'}
                </button>
              </div>
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );
};
