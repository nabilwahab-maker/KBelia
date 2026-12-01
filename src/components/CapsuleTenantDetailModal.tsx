import React, { useState, useEffect } from 'react';
import { 
  X, 
  Store, 
  MapPin, 
  Building2, 
  Phone, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  Wifi, 
  Zap, 
  Share2, 
  MessageCircle, 
  ExternalLink,
  BellRing,
  Award,
  Info
} from 'lucide-react';
import { CapsuleSlot, BusinessListing, ProductItem } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  localizeBusinessCategory,
  localizeBusinessDisplay,
  localizeDistrict,
  localizeSlotDisplay
} from '../utils/i18nHelpers';
import { loadLocalPortalSettings } from '../services/dataService';
import { showToast } from './ToastNotification';
import { PortalImage } from './PortalImage';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { resolveSlotImage } from '../utils/visualAssets';
import { AcronymText, MiddleTruncate } from './TypographyPrimitives';
import { Tooltip } from './MotionPrimitives';
import { useModalDismiss } from '../hooks/useModalDismiss';

interface CapsuleTenantDetailModalProps {
  slot: CapsuleSlot | null;
  isOpen: boolean;
  onClose: () => void;
  businesses?: BusinessListing[];
  products?: ProductItem[];
  onSelectBusiness?: (biz: BusinessListing) => void;
  onApplySlot?: (slot: CapsuleSlot) => void;
}

export const CapsuleTenantDetailModal: React.FC<CapsuleTenantDetailModalProps> = ({
  slot,
  isOpen,
  onClose,
  businesses = [],
  products = [],
  onSelectBusiness,
  onApplySlot
}) => {
  const { user, isAdmin, isMentor } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const roleTheme = getRoleTheme(getDashboardRole(isAdmin, isMentor));
  const alertStorageKey = `kbelia_slot_interest_alerts_${user?.uid || 'guest'}`;
  const [interestSaved, setInterestSaved] = useState(false);
  const subsidyRate = loadLocalPortalSettings().portalSubsidyRate ?? 50;

  useEffect(() => {
    if (!isOpen || !slot) return;
    try {
      const saved: string[] = JSON.parse(localStorage.getItem(alertStorageKey) || '[]');
      setInterestSaved(saved.includes(slot.id) || saved.includes(slot.code));
    } catch {
      setInterestSaved(false);
    }
  }, [isOpen, slot?.id, slot?.code, alertStorageKey]);

  const { handleBackdropClick } = useModalDismiss(Boolean(isOpen && slot), onClose);

  if (!isOpen || !slot) return null;

  const displaySlot = localizeSlotDisplay(slot, language);

  // Find matching business profile for the current tenant
  const tenantBusiness = businesses.find(b => 
    (slot.currentTenantBusinessName && b.businessName?.toLowerCase().trim() === slot.currentTenantBusinessName.toLowerCase().trim()) ||
    (slot.currentTenantId && (b.id === slot.currentTenantId || b.ownerId === slot.currentTenantId))
  ) || null;
  const displayTenantBusiness = tenantBusiness ? localizeBusinessDisplay(tenantBusiness, language) : null;

  const tenantName = tenantBusiness?.ownerName || (isEn ? 'Registered Tenant' : 'Penyewa Berdaftar');
  const businessName = slot.currentTenantBusinessName || tenantBusiness?.businessName || (isEn ? 'Registered Youth Business' : 'Perniagaan Belia Berdaftar');
  const tenantPhone = tenantBusiness?.whatsapp || tenantBusiness?.ownerPhone || '';
  const cleanPhone = tenantPhone.replace(/[^0-9]/g, '');

  const status = slot.status;
  const isAvailable = status === 'available';
  const isReserved = status === 'reserved';
  const isMaintenance = status === 'maintenance';
  const isOccupied = status === 'occupied';
  const showTenantDossier = isOccupied || isReserved;

  const statusLabel = isAvailable
    ? (isEn ? 'Available for Application' : 'Tersedia untuk Permohonan')
    : isReserved
    ? (isEn ? 'Reserved' : 'Ditempah')
    : isMaintenance
    ? (isEn ? 'Under Maintenance' : 'Dalam Selenggaraan')
    : (isEn ? 'Occupied & Active' : 'Berpenyewa & Aktif');

  const statusShortLabel = isAvailable
    ? (isEn ? 'Available' : 'Kosong')
    : isReserved
    ? (isEn ? 'Reserved' : 'Ditempah')
    : isMaintenance
    ? (isEn ? 'Maintenance' : 'Selenggara')
    : (isEn ? 'Operating' : 'Beroperasi');

  const statusBadgeClass = isAvailable
    ? 'bg-emerald-100/80 dark:bg-emerald-900/40 border-emerald-200 dark:border-emerald-700'
    : isReserved
    ? 'bg-amber-100/80 dark:bg-amber-900/40 border-amber-200 dark:border-amber-700'
    : isMaintenance
    ? 'bg-rose-100/80 dark:bg-rose-900/40 border-rose-200 dark:border-rose-700'
    : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600';

  const whatsappHref = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
        isEn
          ? `Hello ${businessName}, I saw your kiosk unit at ${displaySlot.name} (${slot.code}) on the KBelia Kelantan Portal and would like to inquire about your products or services.`
          : `Assalamualaikum ${businessName}, saya melihat premis kiosk anda di ${displaySlot.name} (${slot.code}) melalui Portal KBelia Kelantan dan berminat untuk membuat pertanyaan mengenai produk atau perkhidmatan anda.`
      )}`
    : '#';

  const handleSaveInterest = () => {
    try {
      const saved: string[] = JSON.parse(localStorage.getItem(alertStorageKey) || '[]');
      const next = Array.from(new Set([...saved, slot.id, slot.code]));
      localStorage.setItem(alertStorageKey, JSON.stringify(next));
    } catch {
      // ignore
    }
    setInterestSaved(true);
    showToast({
      title: isEn ? 'Interest Recorded' : 'Minat Berjaya Direkodkan',
      message: isEn
        ? `We will notify you if Kiosk ${slot.code} (${displaySlot.name}) becomes available in the future.`
        : `Pemberitahuan kekosongan bagi Kiosk ${slot.code} (${displaySlot.name}) akan dihantar kepada anda jika terdapat pembukaan slot kelak.`,
      type: 'success'
    });
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${displaySlot.name} - ${businessName}`,
        text: isEn
          ? `View active kiosk unit ${businessName} at ${displaySlot.hubLocation} on KBelia Kelantan`
          : `Lihat premis kiosk beroperasi ${businessName} di ${displaySlot.hubLocation} melalui Portal KBelia Kelantan`,
        url: window.location.href,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast({
        title: isEn ? 'Link Copied' : 'Pautan Disalin',
        message: isEn
          ? 'Kiosk unit link has been copied to clipboard.'
          : 'Pautan premis kiosk telah disalin ke papan keratan.',
        type: 'info'
      });
    }
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-2xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-300 dark:border-slate-600 overflow-hidden my-6 max-h-[92vh] flex flex-col"
      >
        
        {/* Top Header Bar */}
        <div className={`px-6 py-4 border-b ${roleTheme.dividerClass} ${roleTheme.surfaceMutedClass} flex items-center justify-between shrink-0`}>
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-xl ${roleTheme.activeMiniBtnClass} border flex items-center justify-center font-bold`}>
              <Store className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`font-mono text-[0.8125rem] font-bold px-2 py-0.5 rounded-lg border ${roleTheme.activeMiniBtnClass}`}>
                  {slot.code}
                </span>
                <span className={`inline-flex items-center gap-1 text-[0.8125rem] font-bold text-black dark:text-white px-2.5 py-0.5 rounded-lg border ${statusBadgeClass}`}>
                  {statusLabel}
                </span>
              </div>
              <h2 className="text-base font-bold text-black dark:text-white mt-0.5">
                {showTenantDossier
                  ? (isEn ? 'Kiosk Details & Tenant Profile' : 'Butiran Kiosk & Profil Penyewa')
                  : (isEn ? 'Kiosk Details & Facilities' : 'Butiran Kiosk & Kemudahan')}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Tooltip side="bottom" content={isEn ? 'Share Unit Info' : 'Kongsi Maklumat Premis'}>
              <button
                type="button"
                onClick={handleShare}
                className={roleTheme.iconButtonClass}
                aria-label={isEn ? 'Share' : 'Kongsi'}
              >
                <Share2 className="w-4 h-4" />
              </button>
            </Tooltip>
            <Tooltip side="bottom" content={isEn ? 'Close' : 'Tutup'}>
              <button
                type="button"
                onClick={onClose}
                className={roleTheme.iconButtonClass}
                aria-label={isEn ? 'Close' : 'Tutup'}
              >
                <X className="w-5 h-5" />
              </button>
            </Tooltip>
          </div>
        </div>

        {/* Scrollable Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-black dark:text-white">
          
          {/* 1. Kiosk Premis Banner & Overview */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900">
            <div className="h-48 sm:h-56 w-full relative">
              <PortalImage
                src={resolveSlotImage(slot)}
                alt={displaySlot.name}
                fallbackType="kiosk"
                fallbackLabel={slot.code}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="px-2 py-0.5 rounded text-[0.8125rem] kbelia-small-caps bg-amber-300 text-black inline-block mb-1">
                  {isEn ? 'Kelantan State Modular Youth Kiosk' : 'Kiosk Belia Modular Negeri Kelantan'}
                </span>
                <h3 className="text-lg sm:text-xl font-black text-white leading-tight drop-shadow-xs">
                  {displaySlot.name}
                </h3>
                <div className="flex items-center gap-2 text-sm text-white mt-1">
                  <MapPin className="w-3.5 h-3.5 text-white/90 shrink-0" />
                  <span>{displaySlot.hubLocation} ({localizeDistrict(slot.district, language)})</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-white dark:bg-slate-800 text-sm border-t border-slate-300 dark:border-slate-600">
              <div>
                <span className="text-[0.8125rem] text-black/70 dark:text-white/75 block kbelia-small-caps">
                  {isEn ? 'Pod Size:' : 'Saiz Pod:'}
                </span>
                <strong className="text-black dark:text-white font-bold">{displaySlot.size}</strong>
              </div>
              <div>
                <span className="text-[0.8125rem] text-black/70 dark:text-white/75 block kbelia-small-caps">
                  {isEn ? 'Rental Rate:' : 'Kadar Sewa:'}
                </span>
                <strong className="text-black dark:text-white/75 font-bold tabular-nums">
                  RM{slot.monthlyRate} {isEn ? 'per month' : 'sebulan'}
                </strong>
              </div>
              <div>
                <span className="text-[0.8125rem] text-black/70 dark:text-white/75 block kbelia-small-caps">
                  {isEn ? 'District:' : 'Jajahan:'}
                </span>
                <strong className="text-black dark:text-white font-bold">{localizeDistrict(slot.district, language)}</strong>
              </div>
              <div>
                <span className="text-[0.8125rem] text-black/70 dark:text-white/75 block kbelia-small-caps">
                  {isEn ? 'Unit Status:' : 'Status Premis:'}
                </span>
                <strong className="text-black dark:text-white/75 font-bold">{statusShortLabel}</strong>
              </div>
            </div>
          </div>

          {/* 2. PROFIL PENYEWA SEMASA (CURRENT TENANT DOSSIER - HANYA JIKA DISEWA / DITEMPAH) */}
          {showTenantDossier && (
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-300 dark:border-slate-600">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg shadow-sm ${roleTheme.badgeClass}`}>
                  {businessName.charAt(0)}
                </div>
                <div>
                  <div className="text-[0.8125rem] kbelia-small-caps text-black dark:text-white/75">
                    {isEn ? 'Registered Active Tenant' : 'Penyewa Aktif Berdaftar'}
                  </div>
                  <h4 className="text-base sm:text-lg font-black text-black dark:text-white leading-tight">
                    {businessName}
                  </h4>
                  {displayTenantBusiness?.tagline && (
                    <p className="text-[0.9375rem] text-black dark:text-white italic">
                      &ldquo;{displayTenantBusiness.tagline}&rdquo;
                    </p>
                  )}
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[0.8125rem] font-bold bg-white dark:bg-slate-800 text-black dark:text-white border border-emerald-200 dark:border-emerald-800 shadow-2xs">
                <ShieldCheck className="w-3.5 h-3.5 text-black dark:text-white" />
                {isEn ? 'Verified KBelia Tenant' : 'Penyewa Sah KBelia'}
              </span>
            </div>

            {/* Tenant Specific Details (Unboxed hairline grid inside single card) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-sm pt-1">
              <div className="space-y-1">
                <span className="text-[0.8125rem] text-black/70 dark:text-white/75 kbelia-small-caps">
                  {isEn ? 'Youth Owner & Operator:' : 'Pengusaha & Pemilik Belia:'}
                </span>
                <div className="font-bold text-black dark:text-white">{tenantName}</div>
                <div className="text-[0.8125rem] text-black/70 dark:text-white/75">
                  {isEn
                    ? `Youth Entrepreneur in ${localizeDistrict(slot.district, language)} District`
                    : `Usahawan Anak Muda Jajahan ${localizeDistrict(slot.district, language)}`}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[0.8125rem] text-black/70 dark:text-white/75 kbelia-small-caps">
                  {isEn ? 'Business Category:' : 'Kategori Perniagaan:'}
                </span>
                <div className="font-bold text-black dark:text-white">
                  <AcronymText
                    text={
                      tenantBusiness?.category
                        ? localizeBusinessCategory(tenantBusiness.category, language)
                        : isEn
                        ? 'Food, Beverages & Agrotech'
                        : 'Makanan, Minuman & Agrotek'
                    }
                  />
                </div>
                <div className="text-[0.8125rem] text-black/70 dark:text-white/75 font-mono">
                  <span className="kbelia-acro font-sans">SSM</span>:{' '}
                  {tenantBusiness?.ssmNumber ? (
                    <MiddleTruncate text={tenantBusiness.ssmNumber} startChars={9} endChars={5} />
                  ) : (
                    isEn ? 'Registered · Under Verification' : 'Berdaftar · Dalam Pengesahan'
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[0.8125rem] text-black/70 dark:text-white/75 kbelia-small-caps">
                  {isEn ? 'Tenancy Agreement:' : 'Perjanjian Sewaan:'}
                </span>
                <div className="font-bold text-black dark:text-white">
                  {isEn ? '12-Month Contract Term' : 'Tempoh Kontrak 12 Bulan'}
                </div>
                <div className="text-[0.8125rem] text-black dark:text-white/75 font-semibold">
                  {isEn ? 'Receiving State Youth Rent Subsidy' : 'Menerima Subsidi Sewa Belia Negeri'}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[0.8125rem] text-black/70 dark:text-white/75 kbelia-small-caps">
                  {isEn ? 'Kiosk Operating Hours:' : 'Waktu Operasi Kiosk:'}
                </span>
                <div className="font-bold text-black dark:text-white">
                  {isEn ? '9:00 AM – 10:00 PM' : '9:00 Pagi - 10:00 Malam'}
                </div>
                <div className="text-[0.8125rem] text-black/70 dark:text-white/75">
                  {isEn ? 'Open Daily Including Public Holidays' : 'Dibuka Setiap Hari Termasuk Cuti Umum'}
                </div>
              </div>
            </div>

            {/* Tenant Business Description */}
            <div className="pt-3 border-t border-slate-300 dark:border-slate-600 text-sm">
              <span className="text-[0.8125rem] text-black/70 dark:text-white/75 kbelia-small-caps block mb-1">
                {isEn ? 'Products & Services at This Kiosk:' : 'Skop Produk dan Servis di Kiosk Ini:'}
              </span>
              <p className="text-black dark:text-white leading-relaxed kbelia-prose">
                <AcronymText
                  text={
                    displayTenantBusiness?.description ||
                    (isEn
                      ? 'Local youth enterprise offering quality products at this smart pod premises, including ready-to-buy food, beverages, and local crafts with DuitNow QR cashless payments.'
                      : 'Perusahaan belia tempatan yang mengusahakan produk berkualiti di premis pod pintar ini. Menawarkan produk makanan, minuman dan hasil kraf tempatan sedia beli dengan pembayaran tanpa tunai DuitNow QR.')
                  }
                />
              </p>
            </div>

            {/* Action to Contact Tenant */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={whatsappHref}
                target={cleanPhone ? '_blank' : undefined}
                rel={cleanPhone ? 'noopener noreferrer' : undefined}
                onClick={(e) => {
                  if (!cleanPhone) {
                    e.preventDefault();
                    showToast({
                      title: isEn ? 'WhatsApp Number Unavailable' : 'Nombor WhatsApp Tiada',
                      message: isEn
                        ? 'This tenant has not added a WhatsApp number to their directory profile yet.'
                        : 'Penyewa ini belum melengkapkan nombor telefon WhatsApp pada profil direktori.',
                      type: 'warning'
                    });
                  }
                }}
                className={`px-4 py-2.5 text-sm inline-flex items-center gap-2 shadow-xs ${roleTheme.primaryButtonClass}`}
              >
                <MessageCircle className="w-4 h-4" />
                <span>{isEn ? 'Contact via WhatsApp' : 'Hubungi WhatsApp'}</span>
              </a>

              {tenantBusiness && onSelectBusiness && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectBusiness(tenantBusiness);
                  }}
                  className={`px-4 py-2.5 text-sm inline-flex items-center gap-1.5 ${roleTheme.secondaryButtonClass}`}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Directory' : 'Direktori'}</span>
                </button>
              )}
            </div>
          </div>
          )}

          {/* 3. Fasiliti & Kemudahan Kiosk Pod */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 space-y-2">
            <span className="text-sm font-bold text-black dark:text-white block">
              {isEn ? 'Facilities & Utilities Included in This Kiosk Pod:' : 'Kemudahan & Utiliti Termasuk Dalam Pod Kiosk Ini:'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(displaySlot.amenities || []).map((amenity, idx) => (
                <span
                  key={idx}
                  className="text-[0.8125rem] font-medium bg-white dark:bg-slate-800 text-black dark:text-white border border-slate-300 dark:border-slate-600 px-2.5 py-1 rounded-lg flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-black dark:text-white/75" />
                  <span>{amenity}</span>
                </span>
              ))}
            </div>
          </div>

          {/* 4. Notis Ketersediaan & Status Permohonan */}
          <div className={`p-4 rounded-2xl border flex items-start gap-3 ${
            isAvailable
              ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/50'
              : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/50'
          }`}>
            <div className={`p-2 rounded-xl shrink-0 ${
              isAvailable
                ? 'bg-emerald-100 dark:bg-emerald-900/50 text-black dark:text-white'
                : 'bg-amber-100 dark:bg-amber-900/50 text-black dark:text-white'
            }`}>
              <Info className="w-4 h-4" />
            </div>
            <div className="text-sm space-y-1">
              <strong className="font-bold text-black dark:text-white block">
                {isEn ? 'Rental Application Status for This Pod' : 'Status Permohonan Sewaan Pod Ini'}
              </strong>
              <p className="text-black dark:text-white leading-relaxed">
                {isAvailable ? (
                  isEn ? (
                    <>
                      Unit <strong>{slot.code}</strong> is open for youth kiosk applications with up to <strong>{subsidyRate}%</strong> state rent subsidy. Click <strong>Apply for This Kiosk</strong> below to submit your application.
                    </>
                  ) : (
                    <>
                      Unit <strong>{slot.code}</strong> sedia untuk dipohon dengan subsidi sewa belia negeri sehingga <strong>{subsidyRate}%</strong>. Tekan <strong>Mohon Kiosk Ini</strong> untuk menghantar permohonan anda.
                    </>
                  )
                ) : isMaintenance ? (
                  isEn ? (
                    <>
                      Unit <strong>{slot.code}</strong> is currently undergoing routine maintenance and upgrade works before reopening for applications.
                    </>
                  ) : (
                    <>
                      Unit <strong>{slot.code}</strong> sedang dalam kerja penyelenggaraan berkala sebelum dibuka semula untuk permohonan sewaan.
                    </>
                  )
                ) : isReserved ? (
                  isEn ? (
                    <>
                      Unit <strong>{slot.code}</strong> is currently reserved for a confirmed applicant. You may save a notification alert if it becomes open again.
                    </>
                  ) : (
                    <>
                      Unit <strong>{slot.code}</strong> telah ditempah buat masa ini. Anda boleh tekan Beritahu Saya untuk menerima makluman jika kekosongan dibuka semula.
                    </>
                  )
                ) : isEn ? (
                  <>
                    Unit <strong>{slot.code}</strong> is currently leased and operated by a registered entrepreneur. New applications for this pod are currently closed. To rent a kiosk, select any unit marked <strong>Available</strong> in the kiosk directory.
                  </>
                ) : (
                  <>
                    Unit <strong>{slot.code}</strong> sedang disewa dan beroperasi oleh usahawan berdaftar. Permohonan sewaan baharu bagi pod ini tidak dibuka buat masa ini. Untuk menyewa kiosk, anda boleh memilih unit yang berstatus <strong>Kosong</strong> dalam direktori kiosk.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 border-t border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 flex items-center justify-between gap-3 shrink-0">
          {!isAvailable ? (
            <button
              type="button"
              onClick={handleSaveInterest}
              disabled={interestSaved}
              className={`px-4 py-2.5 text-sm inline-flex items-center gap-2 ${
                interestSaved
                  ? `${roleTheme.compactSecondaryButtonClass} opacity-80`
                  : roleTheme.secondaryButtonClass
              }`}
            >
              <BellRing className="w-3.5 h-3.5" />
              <span>{interestSaved ? (isEn ? 'Saved' : 'Direkodkan') : (isEn ? 'Notify Me' : 'Beritahu Saya')}</span>
            </button>
          ) : (
            <span className="text-xs font-semibold text-black/70 dark:text-white/75">
              {isEn ? `Subsidized rate: RM${slot.monthlyRate} monthly` : `Kadar bersubsidi: RM${slot.monthlyRate} sebulan`}
            </span>
          )}

          <div className="flex items-center gap-2">
            {isAvailable && onApplySlot && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onApplySlot(slot);
                }}
                className={`px-5 py-2.5 text-sm shadow-xs ${roleTheme.primaryButtonClass}`}
              >
                {isEn ? 'Apply for This Kiosk' : 'Mohon Kiosk Ini'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className={`px-5 py-2.5 text-sm ${
                isAvailable && onApplySlot ? roleTheme.secondaryButtonClass : `shadow-xs ${roleTheme.primaryButtonClass}`
              }`}
            >
              {isEn ? 'Close' : 'Tutup'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
