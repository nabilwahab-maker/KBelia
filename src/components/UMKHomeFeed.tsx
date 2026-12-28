import React, { useState } from 'react';
import { 
  Building2, 
  Store, 
  Award, 
  ArrowRight, 
  MapPin, 
  CheckCircle2, 
  Calendar, 
  Layers, 
  ChevronRight, 
  Clock, 
  AlertCircle, 
  Filter, 
  FileText, 
  Check, 
  TrendingUp, 
  ArrowUpRight, 
  ShieldCheck, 
  Eye,
  MessageCircle,
  Percent,
  Coins,
  Send,
  ExternalLink,
  GraduationCap,
  PenTool,
  Wrench,
  Network,
  QrCode,
  Compass,
  Users
} from 'lucide-react';
import { UMKTab } from './UMKHeader';
import { CapsuleSlot, BusinessListing, YouthProgram, CapsuleBooking, GrantApplication, KelantanDistrict, PortalSettings, formatBusinessCategory } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { KelantanDistrictsMap } from './KelantanDistrictsMap';
import { CommunityAnalyticsWidget } from './CommunityAnalyticsWidget';
import { PortalImage } from './PortalImage';
import { getUniqueDemoAvatarUrl, isLegacyAvatarUrl, resolveMediaUrl, resolveSlotImage } from '../utils/visualAssets';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { CardHeaderSvgEmblem, SectionMotifSvgArtwork } from './PortalSvgArtwork';
import { DashboardLiveClock, KelantanWeatherOpsWidget } from './DashboardLiveHeaderBar';
import { LivingNumber } from './LivingNumber';
import { PortalMilestoneStepper } from './PortalProgressBar';
import {
  localizeBusinessCategory,
  localizeDistrict,
  localizeProgramDisplay,
  localizeSlotDisplay
} from '../utils/i18nHelpers';

interface UMKHomeFeedProps {
  setActiveTab: (tab: UMKTab) => void;
  onOpenBooking: () => void;
  onOpenGrantModal?: (title?: string, amount?: string) => void;
  onViewOfferLetter?: (booking: CapsuleBooking) => void;
  onOpenTenancyAgreement?: (booking: CapsuleBooking) => void;
  onOpenVerification?: (refCode?: string) => void;
  onOpenStatusDocuments?: () => void;
  onOpenAcademy?: () => void;
  onOpenMentorship?: () => void;
  onOpenMaintenance?: () => void;
  onOpenB2B?: () => void;
  onOpenEvents?: () => void;
  onOpenCashflow?: () => void;
  slots: CapsuleSlot[];
  businesses: BusinessListing[];
  programs: YouthProgram[];
  bookings?: CapsuleBooking[];
  grantApplications?: GrantApplication[];
  portalSettings?: PortalSettings;
  onSelectSlot: (slot: CapsuleSlot) => void;
  onSelectBusiness: (biz: BusinessListing) => void;
}

const DISTRICT_TABS: KelantanDistrict[] = [
  'Semua Jajahan',
  'Kota Bharu',
  'Bachok',
  'Pasir Mas',
  'Tumpat',
  'Tanah Merah',
  'Machang',
  'Pasir Puteh',
  'Kuala Krai',
  'Gua Musang',
  'Jeli'
];

export const UMKHomeFeed: React.FC<UMKHomeFeedProps> = ({
  setActiveTab,
  onOpenBooking,
  onOpenGrantModal,
  onViewOfferLetter,
  onOpenTenancyAgreement,
  onOpenVerification,
  onOpenStatusDocuments,
  onOpenAcademy,
  onOpenMentorship,
  onOpenMaintenance,
  onOpenB2B,
  onOpenEvents,
  onOpenCashflow,
  slots = [],
  businesses = [],
  programs = [],
  bookings = [],
  grantApplications = [],
  portalSettings,
  onSelectSlot,
  onSelectBusiness
}) => {
  const { user, userProfile, isAdmin, isMentor } = useAuth();
  const { t, language } = useLanguage();
  const dashboardRole = getDashboardRole(isAdmin, isMentor);
  const roleTheme = getRoleTheme(dashboardRole);
  const [selectedDistrict, setSelectedDistrict] = useState<KelantanDistrict>('Semua Jajahan');

  const safeSlots = slots || [];
  const safeBusinesses = businesses || [];
  const safePrograms = programs || [];

  // Filter slots & businesses by selected district
  const filteredSlots = selectedDistrict === 'Semua Jajahan'
    ? safeSlots
    : safeSlots.filter(s => 
        (s.district && s.district.toLowerCase().includes(selectedDistrict.toLowerCase())) ||
        (s.hubLocation && s.hubLocation.toLowerCase().includes(selectedDistrict.toLowerCase())) ||
        (s.name && s.name.toLowerCase().includes(selectedDistrict.toLowerCase()))
      );

  const filteredBusinesses = selectedDistrict === 'Semua Jajahan'
    ? safeBusinesses
    : safeBusinesses.filter(b => 
        (b.district && b.district.toLowerCase().includes(selectedDistrict.toLowerCase())) ||
        (b.businessAddress && b.businessAddress.toLowerCase().includes(selectedDistrict.toLowerCase()))
      );

  // Identify active application strictly for the current logged-in user
  const userBooking = bookings.find(b => {
    if (!user) return false;
    const isOwnerUid = b.applicantId && b.applicantId === user.uid;
    const isOwnerEmail = b.applicantEmail && user.email && b.applicantEmail.toLowerCase() === user.email.toLowerCase();
    const isOwnerName = userProfile?.fullName && b.applicantName && b.applicantName.toLowerCase() === userProfile.fullName.toLowerCase();
    return isOwnerUid || isOwnerEmail || isOwnerName;
  }) || null;

  // Identify user's active grant application strictly for the current logged-in user
  const activeGrants = grantApplications.filter(g => g.status !== 'cancelled');
  const userGrant = activeGrants.find(g => {
    if (!user) return false;
    return g.applicantId === user.uid || (user.email && g.applicantEmail.toLowerCase() === user.email.toLowerCase());
  }) || null;

  const displayName = userProfile?.fullName || user?.displayName || (language === 'en' ? 'Kelantan Youth Entrepreneur' : 'Usahawan Belia Kelantan');

  return (
    <div className="space-y-6 w-full min-w-0 animate-dashboard-tab">
      
      {/* 1. WELCOME HEADER */}
      <div
        style={{ '--stagger': 0 } as React.CSSProperties}
        className="animate-dashboard-card bg-white/90 dark:bg-[#141D1A]/85 rounded-3xl p-6 sm:p-7 border border-[#E2DCCB] dark:border-[#24342D] relative overflow-hidden transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="kbelia-motion-aurora-drift" aria-hidden="true" />
        <div className="relative z-10 min-w-0">
          <h1 className="font-display text-fluid-portal font-black tracking-tight text-black dark:text-white leading-snug kbelia-trim">
            {t('welcome_greeting')} <span className={roleTheme.accentTextClass}>{displayName}</span>
          </h1>
          <p className="text-[0.9375rem] text-black/80 dark:text-white/85 mt-1 max-w-2xl leading-relaxed kbelia-prose">
            {t('home_subtitle')}
          </p>
        </div>
        <div className="relative z-10 flex flex-col items-start md:items-end justify-between gap-2 shrink-0">
          <DashboardLiveClock role={dashboardRole} />
          <SectionMotifSvgArtwork variant="layarKolek" className="w-24 h-16 shrink-0 hidden sm:block self-end" />
        </div>
      </div>

      {/* 1A. RINGKASAN TINDAKAN PANTAS (USAHAWAN BELIA) */}
      {user && !isAdmin && !isMentor && (() => {
        const isEn = language === 'en';
        const isBookingPaid = userBooking?.paymentStatus === 'paid';
        const needsSignature = Boolean(userBooking && userBooking.status === 'approved' && !userBooking.tenancySigned);
        const needsPayment = Boolean(userBooking && userBooking.status === 'approved' && userBooking.tenancySigned && !isBookingPaid);
        const isActiveTenant = Boolean(userBooking && userBooking.status === 'approved' && userBooking.tenancySigned && isBookingPaid);
        const isGrantRevision = userGrant?.status === 'revision_required';
        const isPendingBooking = userBooking?.status === 'pending';
        const isPendingGrant = userGrant?.status === 'pending';

        let toneClass = 'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/70';
        let iconBgClass = 'bg-emerald-600 text-white';
        let IconEl = CheckCircle2;
        let label = isEn ? 'Quick Next Step' : 'Langkah Seterusnya';
        let title = '';
        let desc = '';
        let primaryText = '';
        let primaryAction = () => {};
        let secondaryText = '';
        let secondaryAction: (() => void) | null = null;

        if (needsSignature && userBooking) {
          toneClass = 'bg-amber-50/95 dark:bg-amber-950/35 border-amber-300 dark:border-amber-700/70';
          iconBgClass = 'bg-amber-600 text-white';
          IconEl = PenTool;
          label = isEn ? 'Action Required' : 'Tindakan Diperlukan';
          title = isEn
            ? `Sign tenancy agreement for ${userBooking.slotCode}`
            : `Tandatangan perjanjian sewa kiosk ${userBooking.slotCode}`;
          desc = isEn
            ? 'Your kiosk application is approved. Sign digitally to unlock payment and activation.'
            : 'Permohonan kiosk anda telah lulus. Tandatangan secara digital untuk teruskan ke bayaran & pengaktifan.';
          primaryText = isEn ? 'Sign Agreement' : 'Tandatangan Sekarang';
          primaryAction = () => (onOpenTenancyAgreement ? onOpenTenancyAgreement(userBooking) : setActiveTab('academic'));
          secondaryText = isEn ? 'Offer Letter' : 'Surat Tawaran';
          secondaryAction = onViewOfferLetter ? () => onViewOfferLetter(userBooking) : null;
        } else if (needsPayment && userBooking) {
          toneClass = 'bg-blue-50/95 dark:bg-blue-950/35 border-blue-200 dark:border-blue-800/70';
          iconBgClass = 'bg-blue-600 text-white';
          IconEl = Coins;
          label = isEn ? 'Final Step to Activate' : 'Langkah Akhir Pengaktifan';
          title = isEn
            ? `Complete rental payment for ${userBooking.slotCode}`
            : `Selesaikan bayaran sewa kiosk ${userBooking.slotCode}`;
          desc = isEn
            ? 'Your agreement is signed. Settle payment to activate your kiosk & maintenance access.'
            : 'Perjanjian telah ditandatangani. Jelaskan bayaran untuk mengaktifkan kiosk dan akses operasi.';
          primaryText = isEn ? 'Pay Rental' : 'Bayar Sewa';
          primaryAction = () => setActiveTab('academic');
          secondaryText = isEn ? 'View Documents' : 'Lihat Dokumen';
          secondaryAction = onOpenStatusDocuments ? () => onOpenStatusDocuments() : null;
        } else if (isGrantRevision) {
          toneClass = 'bg-amber-50/95 dark:bg-amber-950/35 border-amber-300 dark:border-amber-700/70';
          iconBgClass = 'bg-amber-600 text-white';
          IconEl = AlertCircle;
          label = isEn ? 'Grant Revision Needed' : 'Semakan Geran Perlu Baiki';
          title = isEn
            ? 'Update & resubmit your grant application'
            : 'Kemas kini & hantar semula permohonan geran';
          desc = userGrant?.mentorFeedback
            ? userGrant.mentorFeedback
            : isEn
            ? 'Your mentor requested updated details before endorsement.'
            : 'Mentor meminta maklumat tambahan sebelum surat sokongan dikeluarkan.';
          primaryText = isEn ? 'Update Grant' : 'Kemas Kini Geran';
          primaryAction = () => setActiveTab('ceed');
        } else if (isPendingBooking || isPendingGrant) {
          toneClass = 'bg-slate-50/95 dark:bg-slate-800/85 border-slate-300 dark:border-slate-600';
          iconBgClass = 'bg-slate-700 dark:bg-slate-600 text-white';
          IconEl = Clock;
          label = isEn ? 'In Progress' : 'Dalam Proses Semakan';
          title =
            isPendingBooking && isPendingGrant
              ? isEn
                ? 'Kiosk & grant applications are under review'
                : 'Permohonan kiosk & geran sedang disemak'
              : isPendingBooking
              ? isEn
                ? `Kiosk ${userBooking?.slotCode} is awaiting secretariat approval`
                : `Permohonan kiosk ${userBooking?.slotCode} menunggu kelulusan`
              : isEn
              ? 'Grant application is awaiting mentor review'
              : 'Permohonan geran menunggu semakan mentor';
          desc = isEn
            ? 'Meanwhile, keep your business profile complete and record daily sales.'
            : 'Sementara menunggu, lengkapkan profil perniagaan atau rekod jualan harian anda.';
          primaryText = isEn ? 'Check Status' : 'Semak Status';
          primaryAction = () => (onOpenStatusDocuments ? onOpenStatusDocuments() : setActiveTab(isPendingBooking ? 'academic' : 'ceed'));
          secondaryText = isEn ? 'Record Sales' : 'Rekod Jualan';
          secondaryAction = onOpenCashflow ? () => onOpenCashflow() : null;
        } else if (isActiveTenant && userBooking) {
          toneClass = 'bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/70';
          iconBgClass = 'bg-emerald-700 text-white';
          IconEl = TrendingUp;
          label = isEn ? 'Active Kiosk Tenant' : 'Penyewa Kiosk Aktif';
          title = isEn
            ? `Kiosk ${userBooking.slotCode} is active — record today's sales`
            : `Kiosk ${userBooking.slotCode} aktif — rekod jualan hari ini`;
          desc = isEn
            ? 'Keep your cashflow log updated to export clean PDF/Excel statements for grants.'
            : 'Pastikan rekod jualan harian dikemas kini untuk eksport penyata PDF/Excel yang lengkap.';
          primaryText = isEn ? 'Record Sales' : 'Rekod Jualan';
          primaryAction = () => (onOpenCashflow ? onOpenCashflow() : setActiveTab('merchant'));
          secondaryText = isEn ? 'Manage Kiosk' : 'Urus Kiosk';
          secondaryAction = () => setActiveTab('academic');
        } else {
          toneClass = 'bg-white/95 dark:bg-[#141D1A]/85 border-[#E2DCCB] dark:border-[#24342D]';
          iconBgClass = 'bg-[#0B6E52] text-white';
          IconEl = Compass;
          label = isEn ? 'Get Started' : 'Mula Pantas';
          title = isEn
            ? 'Ready to grow your Kelantan youth business?'
            : 'Bersedia mulakan atau kembangkan perniagaan anda?';
          desc = isEn
            ? 'Apply for an available kiosk hub or explore active youth grants in one tap.'
            : 'Mohon kiosk hab yang tersedia atau semak peluang geran belia aktif dengan pantas.';
          primaryText = isEn ? 'Browse Kiosks' : 'Mohon Kiosk';
          primaryAction = onOpenBooking;
          secondaryText = isEn ? 'Explore Grants' : 'Semak Geran';
          secondaryAction = () => setActiveTab('ceed');
        }

        return (
          <div
            role="region"
            aria-label={isEn ? 'Next action summary' : 'Ringkasan tindakan pantas'}
            className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 shadow-2xs transition-colors ${toneClass}`}
          >
            <div className="flex items-start gap-3 min-w-0">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${iconBgClass}`}>
                <IconEl className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-bold kbelia-small-caps text-black/65 dark:text-white/70 block">
                  {label}
                </span>
                <h2 className="text-sm sm:text-base font-extrabold text-black dark:text-white leading-snug mt-0.5">
                  {title}
                </h2>
                <p className="text-xs sm:text-sm text-black/70 dark:text-white/75 mt-0.5 leading-relaxed line-clamp-2">
                  {desc}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0 w-full sm:w-auto">
              {secondaryText && secondaryAction && (
                <button
                  type="button"
                  onClick={secondaryAction}
                  className={`${roleTheme.secondaryButtonClass} min-h-[44px] sm:min-h-[40px] flex-1 sm:flex-initial px-3.5 py-2 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer`}
                >
                  <span>{secondaryText}</span>
                </button>
              )}
              <button
                type="button"
                onClick={primaryAction}
                className={`${roleTheme.primaryButtonClass} min-h-[44px] sm:min-h-[40px] flex-1 sm:flex-initial px-4 py-2 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer`}
              >
                <span>{primaryText}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        );
      })()}

      {/* 1B. WIDGET CUACA DAERAH KELANTAN & STATUS OPERASI */}
      <KelantanWeatherOpsWidget
        role={dashboardRole}
        defaultDistrict={selectedDistrict !== 'Semua Jajahan' ? selectedDistrict : userProfile?.district}
        customOperatingHours={isAdmin ? portalSettings?.portalOperatingHours : userProfile?.businessHours}
        isTemporarilyClosed={userProfile?.businessStatus === 'temporary_closed'}
        onOpenSettings={() => setActiveTab('settings')}
      />

      {/* 2. KAUNTER PERKHIDMATAN PANTAS 1-KLIK */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="text-base sm:text-lg font-extrabold tracking-tight text-black dark:text-white flex items-center gap-2.5">
            <CardHeaderSvgEmblem kind="kioskStatus" role={dashboardRole} className="w-7 h-7" />
            <span>{t('quick_desk_title')}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 w-full min-w-0">
          
          {/* Card 1: Mohon Kiosk */}
          <div
            onClick={onOpenBooking}
            className="group bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-300 dark:border-slate-600 shadow-xs hover:-translate-y-0.5 hover:border-blue-400/70 hover:shadow-md active:scale-[0.99] transition-all duration-300 ease-out cursor-pointer flex flex-col justify-between relative overflow-hidden"
          >
            <div className="mb-2.5">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-200 dark:border-blue-800/70 group-hover:scale-105 transition-transform">
                <Building2 className="w-5 h-5" />
              </div>
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-black dark:text-white tracking-tight">
                {t('card_kiosk_title')}
              </h3>
            </div>
          </div>

          {/* Card 2: Mohon Geran */}
          <div
            onClick={() => {
              if (onOpenGrantModal) onOpenGrantModal();
              else setActiveTab('ceed');
            }}
            className="group bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-300 dark:border-slate-600 shadow-xs hover:-translate-y-0.5 hover:border-blue-400/70 hover:shadow-md active:scale-[0.99] transition-all duration-300 ease-out cursor-pointer flex flex-col justify-between relative overflow-hidden"
          >
            <div className="mb-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-black dark:text-white flex items-center justify-center border border-amber-200 group-hover:scale-105 transition-transform">
                <Award className="w-5 h-5" />
              </div>
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-black dark:text-white tracking-tight">
                {t('card_grant_title')}
              </h3>
            </div>
          </div>

          {/* Card 3: Akademi Mikro & Sijil */}
          <div
            onClick={() => onOpenAcademy && onOpenAcademy()}
            className="group bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-300 dark:border-slate-600 shadow-xs hover:-translate-y-0.5 hover:border-blue-400/70 hover:shadow-md active:scale-[0.99] transition-all duration-300 ease-out cursor-pointer flex flex-col justify-between relative overflow-hidden"
          >
            <div className="mb-2.5">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-200 group-hover:scale-105 transition-transform">
                <GraduationCap className="w-5 h-5" />
              </div>
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-black dark:text-white tracking-tight">
                {t('card_academy_title')}
              </h3>
            </div>
          </div>

          {/* Card 4: Hab Temujanji Mentor */}
          <div
            onClick={() => onOpenMentorship && onOpenMentorship()}
            className="group bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-300 dark:border-slate-600 shadow-xs hover:-translate-y-0.5 hover:border-blue-400/70 hover:shadow-md active:scale-[0.99] transition-all duration-300 ease-out cursor-pointer flex flex-col justify-between relative overflow-hidden"
          >
            <div className="mb-2.5">
              <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center border border-teal-200 group-hover:scale-105 transition-transform">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-black dark:text-white tracking-tight">
                {t('card_mentor_title')}
              </h3>
            </div>
          </div>

          {/* Card 5: Semakan Status Permohonan & Dokumen Tawaran */}
          <div
            onClick={() => onOpenStatusDocuments && onOpenStatusDocuments()}
            className="group bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-300 dark:border-slate-600 shadow-xs hover:-translate-y-0.5 hover:border-blue-400/70 hover:shadow-md active:scale-[0.99] transition-all duration-300 ease-out cursor-pointer flex flex-col justify-between relative overflow-hidden"
          >
            <div className="mb-2.5">
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center border border-rose-200 group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-black dark:text-white tracking-tight">
                {t('card_status_title')}
              </h3>
            </div>
          </div>

          {/* Card 6: Buku Tunai & Jualan */}
          <div
            onClick={() => onOpenCashflow && onOpenCashflow()}
            className="group bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-300 dark:border-slate-600 shadow-xs hover:-translate-y-0.5 hover:border-blue-400/70 hover:shadow-md active:scale-[0.99] transition-all duration-300 ease-out cursor-pointer flex flex-col justify-between relative overflow-hidden"
          >
            <div className="mb-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-200 group-hover:scale-105 transition-transform">
                <Coins className="w-5 h-5" />
              </div>
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-black dark:text-white tracking-tight">
                {t('card_pos_title')}
              </h3>
            </div>
          </div>

          {/* Card 7: Papan Padanan Ruang Niaga */}
          <div
            onClick={() => onOpenB2B && onOpenB2B()}
            className="group bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-300 dark:border-slate-600 shadow-xs hover:-translate-y-0.5 hover:border-blue-400/70 hover:shadow-md active:scale-[0.99] transition-all duration-300 ease-out cursor-pointer flex flex-col justify-between relative overflow-hidden"
          >
            <div className="mb-2.5">
              <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center border border-teal-200 group-hover:scale-105 transition-transform">
                <Network className="w-5 h-5" />
              </div>
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-black dark:text-white tracking-tight">
                {language === 'en' ? 'B2B & Supplier Network' : 'Rangkaian Pembekal & B2B'}
              </h3>
            </div>
          </div>

          {/* Card 8: Aduan Kerosakan Kiosk */}
          <div
            onClick={() => onOpenMaintenance && onOpenMaintenance()}
            className="group bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-300 dark:border-slate-600 shadow-xs hover:-translate-y-0.5 hover:border-blue-400/70 hover:shadow-md active:scale-[0.99] transition-all duration-300 ease-out cursor-pointer flex flex-col justify-between relative overflow-hidden"
          >
            <div className="mb-2.5">
              <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 text-black dark:text-white flex items-center justify-center border border-slate-300 dark:border-slate-600 group-hover:scale-105 transition-transform">
                <Wrench className="w-5 h-5" />
              </div>
            </div>
            <div>
              <h3 className="font-extrabold text-base sm:text-lg text-black dark:text-white tracking-tight">
                {t('card_maintenance_title')}
              </h3>
            </div>
          </div>

        </div>
      </div>

      {/* 3. KAD PENJEJAK STATUS PERMOHONAN KIOSK */}
      {userBooking ? (
        <div
          style={{ '--stagger': 1 } as React.CSSProperties}
          className="animate-dashboard-card bg-white dark:bg-slate-800 rounded-2xl border border-slate-300 dark:border-slate-600 p-4 sm:p-5 shadow-xs transition-all"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3.5 border-b border-slate-300 dark:border-slate-600">
            {/* Left: Compact Identity */}
            <div className="flex items-center gap-3">
              <CardHeaderSvgEmblem kind="kioskStatus" role={dashboardRole} className="w-10 h-10" />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono font-bold text-[0.8125rem] text-black dark:text-white bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-md border border-blue-200 dark:border-blue-800/70">
                    {userBooking.slotCode}
                  </span>
                  <span className="text-sm font-bold text-black dark:text-white truncate max-w-[200px] sm:max-w-[280px]">
                    {(() => {
                      const matchedSlot = safeSlots.find(
                        (s) => s.id === userBooking.slotId || s.code === userBooking.slotCode
                      );
                      return matchedSlot
                        ? localizeSlotDisplay(matchedSlot, language).name
                        : userBooking.slotName;
                    })()}
                  </span>
                  <span className={`text-[0.8125rem] font-bold ${
                    userBooking.status === 'approved' && userBooking.tenancySigned && userBooking.paymentStatus === 'paid'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : userBooking.status === 'approved'
                      ? 'text-blue-700 dark:text-blue-400'
                      : userBooking.status === 'rejected'
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-amber-700 dark:text-amber-300'
                  }`}>
                    {userBooking.status === 'approved' && userBooking.tenancySigned && userBooking.paymentStatus === 'paid'
                      ? (language === 'en' ? '✓ Active' : '✓ Aktif')
                      : userBooking.status === 'approved'
                      ? (language === 'en' ? '⏳ Reserved' : '⏳ Ditempah')
                      : userBooking.status === 'rejected'
                      ? (language === 'en' ? 'Rejected' : 'Ditolak')
                      : (language === 'en' ? '⏳ Under Review' : '⏳ Dalam Semakan')}
                  </span>
                </div>
                <div className="text-[0.8125rem] text-black dark:text-white/75 mt-0.5 flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-black dark:text-white shrink-0" />
                  <span>
                    {(() => {
                      const matchedSlot = safeSlots.find(
                        (s) => s.id === userBooking.slotId || s.code === userBooking.slotCode
                      );
                      return matchedSlot
                        ? localizeSlotDisplay(matchedSlot, language).hubLocation
                        : userBooking.hubLocation;
                    })()}
                  </span>
                  <span>•</span>
                  <span>
                    <LivingNumber value={userBooking.durationMonths} role={dashboardRole} className="font-bold" />{' '}
                    {language === 'en' ? 'Months' : 'Bulan'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Clean, Compact Buttons */}
            <div className="flex items-center gap-1.5 self-start md:self-auto shrink-0 flex-wrap">
              {userBooking.status === 'approved' && (
                <>
                  <button
                    type="button"
                    onClick={() => onViewOfferLetter && onViewOfferLetter(userBooking)}
                    className={`${roleTheme.compactPrimaryButtonClass} text-xs sm:text-sm`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>{language === 'en' ? 'Offer Letter' : 'Surat Tawaran'}</span>
                  </button>

                  {onOpenTenancyAgreement && (
                    <button
                      type="button"
                      onClick={() => onOpenTenancyAgreement(userBooking)}
                      className={`${roleTheme.compactSecondaryButtonClass} text-xs sm:text-sm`}
                    >
                      <PenTool className="w-3.5 h-3.5" />
                      <span>{language === 'en' ? 'Agreement' : 'Perjanjian'}</span>
                    </button>
                  )}

                  {onOpenVerification && (
                    <button
                      type="button"
                      onClick={() => onOpenVerification(`KBN-${userBooking.slotCode}`)}
                      className={roleTheme.iconButtonClass}
                      title={language === 'en' ? 'Verify QR License' : 'Sahkan Lesen QR'}
                    >
                      <QrCode className="w-4 h-4" />
                    </button>
                  )}
                </>
              )}

              <a
                href={`https://wa.me/601120508890?text=${encodeURIComponent(language === 'en' ? `Hello K-Belia Admin, I would like to inquire about kiosk status ${userBooking.slotCode}.` : `Salam Admin K-Belia Kelantan, saya ingin bertanya tentang status kiosk ${userBooking.slotCode}.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`${roleTheme.compactSecondaryButtonClass} text-xs sm:text-sm`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => onOpenMaintenance && onOpenMaintenance()}
                className={roleTheme.iconButtonClass}
                title={language === 'en' ? 'Facility Maintenance Report' : 'Aduan Kerosakan Fasiliti'}
              >
                <Wrench className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Minimalist Stepper Timeline (Zero Clutter) */}
          <div className="pt-3">
            <div className="flex items-center justify-between text-[0.8125rem] sm:text-sm font-bold text-black/70 dark:text-white/75">
              <div className="flex items-center gap-1.5 text-black dark:text-white/75">
                <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[0.8125rem]">1</span>
                <span>{language === 'en' ? 'Submitted' : 'Dihantar'}</span>
              </div>
              <div className="flex-1 h-0.5 mx-2 bg-emerald-500 rounded" />
              
              <div className={`flex items-center gap-1.5 ${
                userBooking.status === 'approved' ? 'text-black dark:text-white/75' : 'text-black dark:text-white/75'
              }`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[0.8125rem] text-white ${
                  userBooking.status === 'approved' ? 'bg-emerald-600' : 'bg-amber-500'
                }`}>2</span>
                <span>{language === 'en' ? 'Under Review' : 'Semakan'}</span>
              </div>
              <div className={`flex-1 h-0.5 mx-2 rounded ${
                userBooking.status === 'approved' ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'
              }`} />

              <div className={`flex items-center gap-1.5 ${
                userBooking.status === 'approved' ? 'text-black dark:text-white/75' : 'text-black/70'
              }`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[0.8125rem] text-white ${
                  userBooking.status === 'approved' ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}>3</span>
                <span>{language === 'en' ? 'Approval' : 'Kelulusan'}</span>
              </div>
              <div className={`flex-1 h-0.5 mx-2 rounded ${
                userBooking.status === 'approved' ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'
              }`} />

              <div className={`flex items-center gap-1.5 ${
                userBooking.status === 'approved' ? 'text-black dark:text-white/75' : 'text-black/70'
              }`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[0.8125rem] text-white ${
                  userBooking.status === 'approved' ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}>4</span>
                <span>{language === 'en' ? 'Key Handover' : 'Serah Kunci'}</span>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* 3B. KAD PENJEJAK STATUS GERAN BELIA (JIKA ADA PERMOHONAN) */}
      {userGrant ? (
        <div
          style={{ '--stagger': 2 } as React.CSSProperties}
          className="animate-dashboard-card bg-white dark:bg-slate-800 rounded-3xl border border-slate-300 dark:border-slate-600 p-6 shadow-xs transition-all duration-300"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-300 dark:border-slate-600">
            <div className="flex items-center gap-3">
              <CardHeaderSvgEmblem kind="grantSupport" role={dashboardRole} className="w-11 h-11" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-extrabold text-black dark:text-white">
                    {t('tracker_grant_title')}{' '}
                    <span className="text-black dark:text-white/75">
                      {(() => {
                        const matchedProg = safePrograms.find(
                          (p) => p.id === userGrant.programId || p.title === userGrant.programTitle
                        );
                        return matchedProg
                          ? localizeProgramDisplay(matchedProg, language).title
                          : userGrant.programTitle;
                      })()}
                    </span>
                  </span>
                  <span className={`text-[0.8125rem] font-bold px-2.5 py-0.5 rounded-lg border ${
                    userGrant.disbursementStatus === 'disbursed' || userGrant.status === 'approved'
                      ? 'bg-emerald-100 dark:bg-emerald-950/80 text-black dark:text-white border-emerald-300'
                      : userGrant.status === 'rejected' || userGrant.status === 'cancelled'
                      ? 'bg-rose-100 dark:bg-rose-950/80 text-black dark:text-white border-rose-300'
                      : 'bg-amber-100 dark:bg-amber-950/80 text-black dark:text-white border-amber-300'
                  }`}>
                    {userGrant.disbursementStatus === 'disbursed'
                      ? (language === 'en' ? '✓ Disbursed' : '✓ Dana Disalur')
                      : userGrant.status === 'approved'
                      ? (language === 'en' ? '✓ Grant Approved' : '✓ Geran Diluluskan')
                      : userGrant.status === 'revision_required'
                      ? (language === 'en' ? 'Needs Revision' : 'Perlu Baiki')
                      : userGrant.status === 'rejected'
                      ? (language === 'en' ? 'Application Rejected' : 'Permohonan Ditolak')
                      : userGrant.status === 'cancelled'
                      ? (language === 'en' ? 'Cancelled' : 'Dibatalkan')
                      : (language === 'en' ? '⏳ Panel Reviewing' : '⏳ Sedang Disemak Panel')}
                  </span>
                </div>
                <p className="text-[0.9375rem] text-black dark:text-white mt-1">
                  {t('grant_value_label')}{' '}
                  <strong className="font-bold">
                    <LivingNumber value={userGrant.grantAmount || ''} role={dashboardRole} highlight="secondary" />
                  </strong>{' '}
                  · {t('bank_label')} {userGrant.bankName} ({userGrant.bankAccountNumber})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
              <span className="text-sm font-bold px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-black dark:text-white border border-slate-300 dark:border-slate-600">
                {t('purpose_label')} {userGrant.fundPurpose?.slice(0, 30) || (language === 'en' ? 'Entrepreneur Operations' : 'Operasi Usahawan')}...
              </span>
            </div>
          </div>

          {/* 4-Stage Workflow Progress Indicator for Grant */}
          <div className="pt-4">
            <PortalMilestoneStepper
              role={dashboardRole}
              steps={[
                {
                  id: 'received',
                  label: t('step_received'),
                  status: 'completed'
                },
                {
                  id: 'audit',
                  label: t('step_audit'),
                  status:
                    userGrant.mentorEndorsed || userGrant.status === 'approved'
                      ? 'completed'
                      : 'current'
                },
                {
                  id: 'committee',
                  label: t('step_committee'),
                  status:
                    userGrant.status === 'approved'
                      ? 'completed'
                      : userGrant.mentorEndorsed
                        ? 'current'
                        : 'upcoming'
                },
                {
                  id: 'disburse',
                  label: t('step_disburse'),
                  status:
                    userGrant.disbursementStatus === 'disbursed'
                      ? 'completed'
                      : userGrant.status === 'approved'
                        ? 'current'
                        : 'upcoming'
                }
              ]}
            />
          </div>
        </div>
      ) : null}

      {/* Empty State when no active booking or grant */}
      {!userBooking && !userGrant && (
        <div
          style={{ '--stagger': 1 } as React.CSSProperties}
          className="animate-dashboard-card bg-white dark:bg-slate-800 rounded-3xl border border-slate-300 dark:border-slate-600 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
        >
          <div className="flex items-center gap-3.5">
            <CardHeaderSvgEmblem kind="kioskStatus" role={dashboardRole} className="w-10 h-10" />
            <div>
              <div className="text-sm font-bold text-black dark:text-white">
                {language === 'en' ? 'No active applications at the moment' : 'Tiada permohonan aktif buat masa ini'}
              </div>
              <p className="text-[0.9375rem] text-black dark:text-white mt-0.5">
                {language === 'en' ? 'Apply for a youth kiosk or startup grant to get started.' : 'Mohon tapak kiosk atau geran permulaan belia untuk mula berniaga.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenBooking}
              className={`px-4 py-2 text-sm shadow-xs ${roleTheme.primaryButtonClass}`}
            >
              <span>{language === 'en' ? 'Book' : 'Tempah'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (onOpenGrantModal) onOpenGrantModal();
                else setActiveTab('ceed');
              }}
              className={`px-4 py-2 text-sm shadow-xs ${roleTheme.secondaryButtonClass}`}
            >
              <span>{language === 'en' ? 'Grants' : 'Geran'}</span>
            </button>
          </div>
        </div>
      )}

      {/* 4. PETA RANGKAIAN SELURUH NEGERI KELANTAN */}
      <KelantanDistrictsMap
        slots={safeSlots}
        selectedDistrict={selectedDistrict}
        onSelectDistrict={(dist) => setSelectedDistrict(dist)}
        onSelectSlot={(slot) => onSelectSlot(slot)}
        onOpenBookingForDistrict={(_dist, slot) => {
          if (slot) onSelectSlot(slot);
          else onOpenBooking();
        }}
      />

      {/* 5. WIDGET STATISTIK LANGSUNG & ANALITIK KOMUNITI */}
      <CommunityAnalyticsWidget
        slots={safeSlots}
        businesses={safeBusinesses}
        programs={safePrograms}
        grantApplications={grantApplications}
      />

      {/* 6. JADUAL KAPSUL NIAGA TERSEDIA */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-300 dark:border-slate-600 shadow-xs overflow-hidden transition-colors">
        <div className="bg-white dark:bg-slate-800 p-5 sm:p-6 border-b border-slate-300 dark:border-slate-600 flex items-center gap-2.5">
          <CardHeaderSvgEmblem kind="kioskStatus" role={dashboardRole} className="w-8 h-8" />
          <h2 className="text-lg sm:text-xl font-extrabold text-black dark:text-white tracking-tight">
            {t('slots_list_heading')}
          </h2>
        </div>

        <div className="overflow-x-auto w-full min-w-0 scrollbar-thin">
          <table className="w-full text-left border-collapse min-w-[540px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900 text-[0.8125rem] text-black dark:text-white kbelia-small-caps border-b border-slate-300 dark:border-slate-600">
                <th className="py-3 px-4">{language === 'en' ? 'Kiosk Code' : 'Kod Kiosk'}</th>
                <th className="py-3 px-4">{language === 'en' ? 'Location & District' : 'Lokasi & Jajahan'}</th>
                <th className="py-3 px-4">{language === 'en' ? 'Monthly Rate' : 'Kadar Bulanan'}</th>
                <th className="py-3 px-4">{language === 'en' ? 'Status' : 'Status'}</th>
                <th className="py-3 px-4 text-right">{language === 'en' ? 'Action' : 'Tindakan'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300 dark:divide-slate-600 text-sm">
              {filteredSlots.slice(0, 5).map((rawSlot) => {
                const slot = localizeSlotDisplay(rawSlot, language);
                const isAvail = slot.status === 'available';
                return (
                  <tr key={slot.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-24 h-20 rounded-xl overflow-hidden border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-900 shrink-0">
                          <PortalImage
                            src={resolveSlotImage(slot)}
                            alt={slot.name}
                            fallbackType="kiosk"
                            fallbackLabel={slot.code}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="font-mono font-bold text-black dark:text-white">{slot.code}</div>
                          <span className="block text-[0.8125rem] font-sans font-normal text-black/70 dark:text-white/75 truncate max-w-[180px]">
                            {slot.name}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-black dark:text-white">{slot.hubLocation}</span>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${rawSlot.hubLocation}, ${rawSlot.district}, Kelantan`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-[0.8125rem] font-bold text-black dark:text-white/75 hover:underline"
                          title={language === 'en' ? 'Open in Google Maps' : 'Buka lokasi di Google Maps'}
                        >
                          <ExternalLink className="w-2.5 h-2.5" />
                          <span>GPS</span>
                        </a>
                      </div>
                      <div className="text-[0.8125rem] text-black/70 dark:text-white/75">
                        {localizeDistrict(slot.district, language)} · {slot.size}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-black dark:text-white/75">
                      <LivingNumber value={`RM${slot.monthlyRate}`} role={dashboardRole} revealOnScroll />
                      <span className="text-[0.8125rem] text-black/70 dark:text-white/75 font-normal">{t('per_month')}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[0.8125rem] font-bold ${
                        isAvail 
                          ? 'bg-emerald-50 dark:bg-emerald-950/80 text-black dark:text-white border border-emerald-200' 
                          : 'bg-slate-100 dark:bg-slate-800 text-black dark:text-white/75 border border-slate-300'
                      }`}>
                        {isAvail ? t('available') : t('occupied')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectSlot(rawSlot)}
                        className={
                          isAvail
                            ? roleTheme.compactPrimaryButtonClass
                            : roleTheme.compactSecondaryButtonClass
                        }
                      >
                        {isAvail ? (language === 'en' ? 'Apply' : 'Mohon') : (language === 'en' ? 'Details' : 'Butiran')}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 7. DIREKTORI USAHAWAN BELIA PILIHAN */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-300 dark:border-slate-600 p-5 sm:p-6 shadow-xs transition-colors w-full min-w-0">
        <div className="mb-4 flex items-center gap-2.5">
          <CardHeaderSvgEmblem kind="youthAchievement" role={dashboardRole} className="w-8 h-8" />
          <h2 className="text-lg sm:text-xl font-extrabold text-black dark:text-white tracking-tight">
            {language === 'en' ? 'Local Youth Entrepreneurs' : 'Usahawan Belia Tempatan'}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5 w-full min-w-0">
          {filteredBusinesses.slice(0, 6).map((biz) => {
            const cleanPhone = (biz.whatsapp || biz.ownerPhone || '601155552026').replace(/[^0-9]/g, '');
            const waMsg = language === 'en'
              ? `Hello entrepreneur ${encodeURIComponent(biz.businessName)}, I am a fellow Belia member on the K-Belia Kelantan Portal and would like to connect regarding your products.`
              : `Salam usahawan ${encodeURIComponent(biz.businessName)}, saya rakan Belia di Portal K-Belia Kelantan dan ingin bertanya serta berhubung mengenai produk anda.`;
            const waUrl = `https://wa.me/${cleanPhone}?text=${waMsg}`;

            return (
              <div
                key={biz.id}
                className="p-4 rounded-2xl border border-slate-300 dark:border-slate-600 hover:border-blue-400/70 dark:hover:border-blue-400/70 transition-all bg-white dark:bg-slate-800 flex flex-col justify-between group shadow-2xs hover:-translate-y-0.5"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={
                      biz.logoUrl && !isLegacyAvatarUrl(biz.logoUrl)
                        ? resolveMediaUrl(biz.logoUrl)
                        : getUniqueDemoAvatarUrl({
                            id: biz.ownerId || biz.id,
                            fullName: biz.ownerName || biz.businessName,
                            role: 'user'
                          })
                    }
                    alt={biz.businessName}
                    width={96}
                    height={96}
                    loading="eager" decoding="sync"
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover object-top border border-slate-300 dark:border-slate-600 shrink-0 group-hover:scale-105 transition-transform"
                  />
                  <div className="overflow-hidden flex-1">
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-bold text-black dark:text-white group-hover:text-black dark:group-hover:text-white transition-colors truncate">
                        {biz.businessName}
                      </span>
                      <span
                        className="shrink-0 flex items-center"
                        title={language === 'en' ? 'SSM Verified Entrepreneur' : 'Usahawan Disahkan SSM'}
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-black dark:text-white" />
                      </span>
                    </div>
                    <div className="text-[0.8125rem] text-black dark:text-white font-semibold truncate mt-0.5">
                      {localizeBusinessCategory(biz.category, language)}
                    </div>
                    <div className="text-[0.8125rem] text-black/70 dark:text-white/75 truncate flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3 text-black dark:text-white/75 shrink-0" />
                      <span>{localizeDistrict(biz.district || 'Kelantan', language)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-300 dark:border-slate-600 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectBusiness(biz)}
                    className={`text-sm font-bold hover:underline cursor-pointer ${roleTheme.accentTextClass}`}
                  >
                    {language === 'en' ? 'Profile' : 'Profil'}
                  </button>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={roleTheme.compactPrimaryButtonClass}
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
