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
import { loadLocalPortalSettings } from '../services/dataService';
import { showToast } from './ToastNotification';
import { PortalImage } from './PortalImage';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { resolveSlotImage } from '../utils/visualAssets';
import { AcronymText, MiddleTruncate } from './TypographyPrimitives';
import { Tooltip } from './MotionPrimitives';

interface CapsuleTenantDetailModalProps {
  slot: CapsuleSlot | null;
  isOpen: boolean;
  onClose: () => void;
  businesses?: BusinessListing[];
  products?: ProductItem[];
  onSelectBusiness?: (biz: BusinessListing) => void;
}

export const CapsuleTenantDetailModal: React.FC<CapsuleTenantDetailModalProps> = ({
  slot,
  isOpen,
  onClose,
  businesses = [],
  products = [],
  onSelectBusiness
}) => {
  const { user, isAdmin, isMentor } = useAuth();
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

  if (!isOpen || !slot) return null;

  // Find matching business profile for the current tenant
  const tenantBusiness = businesses.find(b => 
    (slot.currentTenantBusinessName && b.businessName?.toLowerCase().trim() === slot.currentTenantBusinessName.toLowerCase().trim()) ||
    (slot.currentTenantId && (b.id === slot.currentTenantId || b.ownerId === slot.currentTenantId))
  ) || null;

  const tenantName = tenantBusiness?.ownerName || 'Penyewa Berdaftar';
  const businessName = slot.currentTenantBusinessName || tenantBusiness?.businessName || 'Perniagaan Belia Berdaftar';
  const tenantPhone = tenantBusiness?.whatsapp || tenantBusiness?.ownerPhone || '';
  const cleanPhone = tenantPhone.replace(/[^0-9]/g, '');

  const whatsappHref = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
        `Assalamualaikum/Hai ${businessName}, saya melihat premis kiosk anda di ${slot.name} (${slot.code}) melalui Portal KBelia Kelantan dan berminat untuk membuat pertanyaan mengenai produk / perkhidmatan anda.`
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
      title: 'Minat Berjaya Direkodkan',
      message: `Pemberitahuan kekosongan bagi Kiosk ${slot.code} (${slot.name}) akan dihantar kepada anda jika terdapat pembukaan slot kelak.`,
      type: 'success'
    });
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${slot.name} - ${businessName}`,
        text: `Lihat premis kiosk beroperasi ${businessName} di ${slot.hubLocation} melalui Portal KBelia Kelantan`,
        url: window.location.href,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast({
        title: 'Pautan Disalin',
        message: 'Pautan premis kiosk telah disalin ke papan keratan.',
        type: 'info'
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-300 dark:border-slate-600 overflow-hidden my-6 max-h-[92vh] flex flex-col">
        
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
                <span className="inline-flex items-center gap-1 text-[0.8125rem] font-bold text-black dark:text-white bg-emerald-100/80 dark:bg-emerald-900/40 px-2.5 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-700">
                  Berpenyewa &amp; Aktif
                </span>
              </div>
              <h2 className="text-base font-bold text-black dark:text-white mt-0.5">
                Butiran Kiosk & Profil Penyewa
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Tooltip side="bottom" content="Kongsi Maklumat Premis">
              <button
                type="button"
                onClick={handleShare}
                className={roleTheme.iconButtonClass}
                aria-label="Kongsi"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </Tooltip>
            <Tooltip side="bottom" content="Tutup">
              <button
                type="button"
                onClick={onClose}
                className={roleTheme.iconButtonClass}
                aria-label="Tutup"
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
                alt={slot.name}
                fallbackType="kiosk"
                fallbackLabel={slot.code}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="px-2 py-0.5 rounded text-[0.8125rem] kbelia-small-caps bg-amber-300 text-black inline-block mb-1">
                  Kiosk Belia Modular Negeri Kelantan
                </span>
                <h3 className="text-lg sm:text-xl font-black text-white leading-tight drop-shadow-xs">
                  {slot.name}
                </h3>
                <div className="flex items-center gap-2 text-sm text-white mt-1">
                  <MapPin className="w-3.5 h-3.5 text-white/90 shrink-0" />
                  <span>{slot.hubLocation} ({slot.district})</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-white dark:bg-slate-800 text-sm border-t border-slate-300 dark:border-slate-600">
              <div>
                <span className="text-[0.8125rem] text-black/70 dark:text-white/75 block kbelia-small-caps">Saiz Pod:</span>
                <strong className="text-black dark:text-white font-bold">{slot.size || '10ft x 10ft Pod'}</strong>
              </div>
              <div>
                <span className="text-[0.8125rem] text-black/70 dark:text-white/75 block kbelia-small-caps">Kadar Sewa:</span>
                <strong className="text-black dark:text-white/75 font-bold tabular-nums">RM{slot.monthlyRate}/bulan</strong>
              </div>
              <div>
                <span className="text-[0.8125rem] text-black/70 dark:text-white/75 block kbelia-small-caps">Jajahan:</span>
                <strong className="text-black dark:text-white font-bold">{slot.district}</strong>
              </div>
              <div>
                <span className="text-[0.8125rem] text-black/70 dark:text-white/75 block kbelia-small-caps">Status Premis:</span>
                <strong className="text-black dark:text-white/75 font-bold">Beroperasi</strong>
              </div>
            </div>
          </div>

          {/* 2. PROFIL PENYEWA SEMASA (CURRENT TENANT DOSSIER) */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 space-y-4">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-300 dark:border-slate-600">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg shadow-sm ${roleTheme.badgeClass}`}>
                  {businessName.charAt(0)}
                </div>
                <div>
                  <div className="text-[0.8125rem] kbelia-small-caps text-black dark:text-white/75">
                    Penyewa Aktif Berdaftar
                  </div>
                  <h4 className="text-base sm:text-lg font-black text-black dark:text-white leading-tight">
                    {businessName}
                  </h4>
                  {tenantBusiness?.tagline && (
                    <p className="text-[0.9375rem] text-black dark:text-white italic">
                      &ldquo;{tenantBusiness.tagline}&rdquo;
                    </p>
                  )}
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[0.8125rem] font-bold bg-white dark:bg-slate-800 text-black dark:text-white border border-emerald-200 dark:border-emerald-800 shadow-2xs">
                <ShieldCheck className="w-3.5 h-3.5 text-black dark:text-white" />
                Penyewa Sah KBelia
              </span>
            </div>

            {/* Tenant Specific Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 space-y-1">
                <span className="text-[0.8125rem] text-black/70 dark:text-white/75 kbelia-small-caps">Pengusaha / Pemilik Belia:</span>
                <div className="font-bold text-black dark:text-white">{tenantName}</div>
                <div className="text-[0.8125rem] text-black/70 dark:text-white/75">Usahawan Anak Muda Jajahan {slot.district}</div>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 space-y-1">
                <span className="text-[0.8125rem] text-black/70 dark:text-white/75 kbelia-small-caps">Kategori Perniagaan:</span>
                <div className="font-bold text-black dark:text-white">
                  <AcronymText text={tenantBusiness?.category || 'Makanan & Minuman / Agrotek'} />
                </div>
                <div className="text-[0.8125rem] text-black/70 dark:text-white/75 font-mono">
                  <span className="kbelia-acro font-sans">SSM</span>:{' '}
                  {tenantBusiness?.ssmNumber ? (
                    <MiddleTruncate text={tenantBusiness.ssmNumber} startChars={9} endChars={5} />
                  ) : (
                    'Berdaftar / Dalam Pengesahan'
                  )}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 space-y-1">
                <span className="text-[0.8125rem] text-black/70 dark:text-white/75 kbelia-small-caps">Perjanjian Sewaan:</span>
                <div className="font-bold text-black dark:text-white">Tempoh Kontrak 12 Bulan</div>
                <div className="text-[0.8125rem] text-black dark:text-white/75 font-semibold">Menerima Subsidi Sewa {subsidyRate}% Negeri</div>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 space-y-1">
                <span className="text-[0.8125rem] text-black/70 dark:text-white/75 kbelia-small-caps">Waktu Operasi Kiosk:</span>
                <div className="font-bold text-black dark:text-white">9:00 Pagi - 10:00 Malam</div>
                <div className="text-[0.8125rem] text-black/70 dark:text-white/75">Dibuka Setiap Hari Termasuk Cuti Umum</div>
              </div>
            </div>

            {/* Tenant Business Description */}
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-sm">
              <span className="text-[0.8125rem] text-black/70 dark:text-white/75 kbelia-small-caps block mb-1">
                Skop Produk &amp; Servis di Kiosk Ini:
              </span>
              <p className="text-black dark:text-white leading-relaxed kbelia-prose">
                <AcronymText
                  text={
                    tenantBusiness?.description ||
                    'Perusahaan belia tempatan yang mengusahakan produk berkualiti di premis pod pintar ini. Menawarkan produk makanan, minuman dan hasil kraf tempatan sedia beli dengan pembayaran tanpa tunai DuitNow QR.'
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
                      title: 'Nombor WhatsApp Tiada',
                      message: 'Penyewa ini belum melengkapkan nombor telefon WhatsApp pada profil direktori.',
                      type: 'warning'
                    });
                  }
                }}
                className={`px-4 py-2.5 text-sm inline-flex items-center gap-2 shadow-xs ${roleTheme.primaryButtonClass}`}
              >
                <MessageCircle className="w-4 h-4" />
                <span>Hubungi WhatsApp</span>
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
                  <span>Direktori</span>
                </button>
              )}
            </div>
          </div>

          {/* 3. Fasiliti & Kemudahan Kiosk Pod */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 space-y-2">
            <span className="text-sm font-bold text-black dark:text-white block">
              Kemudahan & Utiliti Termasuk Dalam Pod Kiosk Ini:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(slot.amenities || []).map((amenity, idx) => (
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

          {/* 4. Notis Ketersediaan / Status Permohonan */}
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-900/50 text-black dark:text-white shrink-0">
              <Info className="w-4 h-4" />
            </div>
            <div className="text-sm space-y-1">
              <strong className="font-bold text-black dark:text-white block">
                Status Permohonan Sewaan Pod Ini
              </strong>
              <p className="text-black dark:text-white leading-relaxed">
                Unit <strong>{slot.code}</strong> sedang disewa dan beroperasi oleh usahawan berdaftar. Permohonan sewaan baharu bagi pod ini tidak dibuka buat masa ini. Untuk menyewa kiosk, anda boleh memilih unit yang berstatus <strong>Tersedia</strong> dalam direktori kiosk.
              </p>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 border-t border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 flex items-center justify-between shrink-0">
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
            <span>{interestSaved ? 'Direkodkan' : 'Beritahu Saya'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className={`px-5 py-2.5 text-sm shadow-xs ${roleTheme.primaryButtonClass}`}
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
