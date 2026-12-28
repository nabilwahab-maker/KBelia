import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  GraduationCap,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  MapPin,
  Video,
  Send,
  ExternalLink,
  AlertCircle,
  History,
  UserCheck,
  ChevronRight,
  Users,
  X,
  FileText,
  Building2
} from 'lucide-react';
import { KelantanDistrict, MentorProfile, MentorshipRegistration, PublishedMentorSlot, normalizeMentorshipMode } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { usePrefersReducedMotion } from '../hooks/useMotion';
import { ModernDatePicker, ModernTimePicker, toLocalIsoDate } from './ModernDateTimePicker';
import { PaginationBar, usePagination } from './PaginationBar';
import { ReferenceTableToolbar } from './ReferenceTableKit';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { AcronymText, TabLabel } from './TypographyPrimitives';
import { useFormValidation, bilingualRules } from '../hooks/useFormValidation';
import { ErrorRetryPanel } from './ErrorRetryPanel';
import { validateMalaysianPhone } from '../utils/securityUtils';
import { localizeMentorDisplay } from '../utils/i18nHelpers';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { CardHeaderSvgEmblem } from './PortalSvgArtwork';
import { LivingNumber } from './LivingNumber';
import { getUniqueDemoAvatarUrl, isLegacyAvatarUrl, resolveMediaUrl } from '../utils/visualAssets';

const resolveMentorPhoto = (mentor: MentorProfile): string => {
  const raw = (mentor.avatarUrl || '').trim();
  if (raw && !isLegacyAvatarUrl(raw)) {
    return resolveMediaUrl(raw);
  }
  return getUniqueDemoAvatarUrl({
    id: mentor.id,
    fullName: mentor.name,
    role: 'mentor'
  });
};

interface MentorshipPageProps {
  mentors: MentorProfile[];
  registrations: MentorshipRegistration[];
  onBookMentorship: (registration: MentorshipRegistration) => boolean | void | Promise<boolean | void>;
  onCancelMentorship: (registration: MentorshipRegistration) => void;
  defaultEntrepreneurName: string;
  defaultEntrepreneurEmail: string;
  defaultBusinessName: string;
  defaultPhone?: string;
  defaultDistrict?: KelantanDistrict;
}

const KELANTAN_DISTRICTS: KelantanDistrict[] = [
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

const TOPIC_OPTIONS_MS = [
  'Strategi Pemasaran Digital & E-Dagang',
  'Pengurusan Aliran Tunai & Penyata Kewangan Kiosk',
  'Permohonan Pembiayaan Mikro & Geran Digital',
  'Penembusan Pasaran Eksport & Fesyen Batik Warisan',
  'Pensijilan Halal & Piawaian Keselamatan Makanan',
  'Rundingan Pembekal & Pengurusan Inventori'
];

const TOPIC_OPTIONS_EN = [
  'Digital Marketing & E-Commerce Strategy',
  'Kiosk Cashflow & Financial Statement Management',
  'Micro-Financing & Digital Grant Applications',
  'Export Market Entry & Heritage Batik Branding',
  'Halal & Food Safety Certification Standards',
  'Supplier Negotiation & Inventory Control'
];

const DEFAULT_SLOT_TIMES = [
  '10:00 AM - 11:00 AM',
  '11:30 AM - 12:30 PM',
  '2:30 PM - 3:30 PM',
  '10:00 AM - 11:00 AM'
];

const generateUpcomingDateSlots = (isEn: boolean): { date: string; time: string }[] => {
  const daysMs = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  const daysEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthsMs = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
  const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const results: { date: string; time: string }[] = [];
  const cursor = new Date();
  let safety = 0;

  while (results.length < 4 && safety < 21) {
    cursor.setDate(cursor.getDate() + 1);
    safety += 1;
    // Skip Friday (Kelantan weekend) when auto-generating standard slots
    if (cursor.getDay() === 5) continue;
    const dayName = isEn ? daysEn[cursor.getDay()] : daysMs[cursor.getDay()];
    const monthName = isEn ? monthsEn[cursor.getMonth()] : monthsMs[cursor.getMonth()];
    const dateLabel = `${cursor.getDate()} ${monthName} ${cursor.getFullYear()} (${dayName})`;
    results.push({
      date: dateLabel,
      time: DEFAULT_SLOT_TIMES[results.length] || '10:00 AM - 11:00 AM'
    });
  }
  return results;
};

export const MentorshipPage: React.FC<MentorshipPageProps> = ({
  mentors,
  registrations,
  onBookMentorship,
  onCancelMentorship,
  defaultEntrepreneurName,
  defaultEntrepreneurEmail,
  defaultBusinessName,
  defaultPhone = '',
  defaultDistrict = 'Kota Bharu'
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const { isAdmin, isMentor } = useAuth();
  const dashboardRole = getDashboardRole(isAdmin, isMentor);
  const roleTheme = getRoleTheme(dashboardRole);
  const pickerAccent = dashboardRole === 'admin' ? 'amber' : dashboardRole === 'mentor' ? 'blue' : 'emerald';
  const prefersReducedMotion = usePrefersReducedMotion();

  const bookingSectionRef = useRef<HTMLDivElement | null>(null);

  // Mentor filtering, spotlight rotation & selection
  const [searchQuery, setSearchQuery] = useState('');
  const [agencyFilter, setAgencyFilter] = useState<'all' | 'internal' | 'industry'>('all');
  const [expertiseFilter, setExpertiseFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [isSpotlightHovered, setIsSpotlightHovered] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<MentorProfile | null>(null);
  const [detailMentor, setDetailMentor] = useState<MentorProfile | null>(null);
  const mentorModalDismiss = useModalDismiss(Boolean(detailMentor), () => setDetailMentor(null));
  const [appointmentTab, setAppointmentTab] = useState<'active' | 'history'>('active');
  const [brokenAvatarIds, setBrokenAvatarIds] = useState<Record<string, boolean>>({});

  // Inline 2-step cancel confirmation (no pop-up modal)
  const [isConfirmingCancel, setIsConfirmingCancel] = useState(false);

  // Booking form state
  const [entrepreneurName, setEntrepreneurName] = useState(defaultEntrepreneurName);
  const [businessName, setBusinessName] = useState(defaultBusinessName);
  const [entrepreneurPhone, setEntrepreneurPhone] = useState(defaultPhone);
  const [district, setDistrict] = useState<KelantanDistrict>(defaultDistrict);
  const [topic, setTopic] = useState(isEn ? TOPIC_OPTIONS_EN[0] : TOPIC_OPTIONS_MS[0]);
  const [challenges, setChallenges] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('10:00 AM - 11:00 AM');
  const [mode, setMode] = useState<'Bersemuka di Kampus' | 'Google Meet'>('Bersemuka di Kampus');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  const [bookingFailed, setBookingFailed] = useState(false);

  const {
    errors: fieldErrors,
    handleFieldBlur,
    handleFieldChange,
    validateAll,
    resetValidation,
  } = useFormValidation<{ entrepreneurName: string; entrepreneurPhone: string; businessName: string }>(
    {
      entrepreneurName: bilingualRules.required('nama penuh anda', 'your full name'),
      entrepreneurPhone: (value, _vals, lang) => {
        if (!value.trim()) {
          return lang === 'en' ? 'Please enter your phone number.' : 'Sila masukkan nombor telefon anda.';
        }
        if (!validateMalaysianPhone(value)) {
          return lang === 'en'
            ? 'Please enter a valid Malaysian phone number.'
            : 'Sila masukkan nombor telefon Malaysia yang sah.';
        }
        return undefined;
      },
      businessName: bilingualRules.required('nama perniagaan anda', 'your business name'),
    },
    language
  );

  useEffect(() => {
    const idxMs = TOPIC_OPTIONS_MS.indexOf(topic);
    const idxEn = TOPIC_OPTIONS_EN.indexOf(topic);
    if (isEn && idxMs >= 0) {
      setTopic(TOPIC_OPTIONS_EN[idxMs]);
    } else if (!isEn && idxEn >= 0) {
      setTopic(TOPIC_OPTIONS_MS[idxEn]);
    }
    setExpertiseFilter('all');
  }, [isEn]);

  useEffect(() => {
    if (defaultEntrepreneurName && (entrepreneurName === 'Usahawan Belia' || entrepreneurName === 'Youth Entrepreneur')) {
      setEntrepreneurName(defaultEntrepreneurName);
    }
    if (defaultBusinessName && (businessName === 'Perniagaan Anda' || businessName === 'Your Business')) {
      setBusinessName(defaultBusinessName);
    }
    if (defaultPhone && !entrepreneurPhone) {
      setEntrepreneurPhone(defaultPhone);
    }
    if (defaultDistrict) {
      setDistrict(defaultDistrict);
    }
  }, [defaultEntrepreneurName, defaultBusinessName, defaultPhone, defaultDistrict]);

  const availableDateSlots = useMemo(() => {
    const generated = generateUpcomingDateSlots(isEn);
    if (!selectedMentor) return generated;

    let localPublished: PublishedMentorSlot[] = [];
    try {
      const raw = localStorage.getItem(`kbelia_mentor_published_slots_${selectedMentor.id}`);
      if (raw) localPublished = JSON.parse(raw);
    } catch {
      // ignore
    }

    const customSlots = [
      ...(selectedMentor.publishedSlots || []),
      ...localPublished
    ].map(s => ({ date: s.date, time: s.time }));

    const combined = [...customSlots, ...generated];
    return combined.filter((slot, idx, arr) =>
      arr.findIndex(s => s.date === slot.date && s.time === slot.time) === idx
    );
  }, [selectedMentor, isEn]);

  useEffect(() => {
    const firstSlot = availableDateSlots[0];
    if (firstSlot) {
      setPreferredDate(firstSlot.date);
      setPreferredTime(firstSlot.time);
    }
  }, [selectedMentor?.id, availableDateSlots]);

  const todayIso = useMemo(() => toLocalIsoDate(new Date()), []);

  const quickMentorDates = useMemo(() => {
    const seen = new Set<string>();
    return availableDateSlots
      .filter((s) => {
        if (seen.has(s.date)) return false;
        seen.add(s.date);
        return true;
      })
      .slice(0, 4)
      .map((s) => ({ label: s.date, value: s.date }));
  }, [availableDateSlots]);

  const quickMentorTimes = useMemo(() => {
    const seen = new Set<string>();
    const list: { label: string; value: string }[] = [];
    availableDateSlots.forEach((s) => {
      if (!seen.has(s.time)) {
        seen.add(s.time);
        list.push({ label: s.time, value: s.time });
      }
    });
    if (list.length === 0) {
      return DEFAULT_SLOT_TIMES.slice(0, 3).map((t) => ({ label: t, value: t }));
    }
    return list;
  }, [availableDateSlots]);

  // Derive sorted registrations, single active appointment, and history
  const sortedRegistrations = useMemo(() => {
    return [...registrations].sort((a, b) => {
      const ta = new Date(a.createdAt || 0).getTime();
      const tb = new Date(b.createdAt || 0).getTime();
      return tb - ta;
    });
  }, [registrations]);

  const activeSession = useMemo(() => {
    return sortedRegistrations.find((r) => r.status === 'pending' || r.status === 'confirmed') || null;
  }, [sortedRegistrations]);

  const hasActiveSession = Boolean(activeSession);

  const sessionHistory = useMemo(() => {
    return sortedRegistrations.filter((r) => r.status === 'completed' || r.status === 'cancelled');
  }, [sortedRegistrations]);

  const localizedMentors = useMemo(
    () => (mentors || []).map((m) => localizeMentorDisplay(m, language)),
    [mentors, language]
  );

  const availableExpertiseOptions = useMemo(() => {
    const unique = new Set<string>();
    localizedMentors.forEach((m) => {
      (m.expertise || []).forEach((exp) => {
        const trimmed = exp.trim();
        if (trimmed) unique.add(trimmed);
      });
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [localizedMentors]);

  const filteredMentors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return localizedMentors.filter((m) => {
      const agencyText = m.agency.toLowerCase();
      const isInternalMentor =
        agencyText.includes('dalaman') ||
        agencyText.includes('internal') ||
        agencyText.includes('hab usahawan') ||
        agencyText.includes('entrepreneur hub') ||
        agencyText.includes('umk');
      const matchesAgency =
        agencyFilter === 'all' ||
        (agencyFilter === 'internal' && isInternalMentor) ||
        (agencyFilter === 'industry' && !isInternalMentor);

      if (!matchesAgency) return false;

      const matchesExpertise =
        expertiseFilter === 'all' || (m.expertise || []).some((exp) => exp.trim() === expertiseFilter);

      if (!matchesExpertise) return false;
      if (!q) return true;

      return (
        m.name.toLowerCase().includes(q) ||
        m.title.toLowerCase().includes(q) ||
        m.agency.toLowerCase().includes(q) ||
        m.bio.toLowerCase().includes(q) ||
        m.expertise.some((exp) => exp.toLowerCase().includes(q))
      );
    });
  }, [localizedMentors, searchQuery, agencyFilter, expertiseFilter]);

  const activeFilterCount =
    (agencyFilter !== 'all' ? 1 : 0) + (expertiseFilter !== 'all' ? 1 : 0);

  const mentorPagination = usePagination(filteredMentors, 6, [
    searchQuery,
    agencyFilter,
    expertiseFilter,
    filteredMentors.length
  ]);

  const historyPagination = usePagination(sessionHistory, 3, [sessionHistory.length]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setAgencyFilter('all');
    setExpertiseFilter('all');
  };

  useEffect(() => {
    setSpotlightIndex(0);
  }, [searchQuery, agencyFilter, expertiseFilter, filteredMentors.length]);

  useEffect(() => {
    if (!detailMentor) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDetailMentor(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [detailMentor]);

  useEffect(() => {
    if (
      prefersReducedMotion ||
      isSpotlightHovered ||
      detailMentor ||
      filteredMentors.length <= 1
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setSpotlightIndex((prev) => (prev + 1) % filteredMentors.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isSpotlightHovered, detailMentor, filteredMentors.length]);

  const safeSpotlightIndex =
    filteredMentors.length > 0 ? spotlightIndex % filteredMentors.length : 0;
  const spotlightMentor = filteredMentors[safeSpotlightIndex] || null;

  const handleSelectMentor = (mentor: MentorProfile) => {
    if (hasActiveSession) return;
    setSelectedMentor(mentor);
    setValidationError(null);
    setBookingFailed(false);
    resetValidation();
    setTimeout(() => {
      bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const executeBooking = async () => {
    setValidationError(null);
    setBookingFailed(false);

    if (hasActiveSession) {
      setValidationError(
        isEn
          ? 'You already have an active appointment. Please cancel it first before booking another mentor.'
          : 'Anda sudah mempunyai satu temu janji aktif. Sila batalkan sesi aktif terlebih dahulu.'
      );
      return;
    }

    if (!selectedMentor) return;

    const nextErrors = validateAll({ entrepreneurName, entrepreneurPhone, businessName });
    if (Object.keys(nextErrors).length > 0) {
      setValidationError(
        isEn
          ? 'Please complete the highlighted fields below.'
          : 'Sila lengkapkan maklumat yang bertanda merah di bawah.'
      );
      return;
    }

    const fallbackSlot = availableDateSlots[0];
    const finalDate = preferredDate.trim() || fallbackSlot?.date || '';
    const finalTime = preferredTime.trim() || fallbackSlot?.time || '10:00 AM - 11:00 AM';

    if (!finalDate || !finalTime) {
      setValidationError(
        isEn
          ? 'Please select both session date and time.'
          : 'Sila pilih tarikh dan masa sesi bimbingan anda.'
      );
      return;
    }

    const newRegistration: MentorshipRegistration = {
      id: `mentee-reg-${Date.now()}`,
      mentorId: selectedMentor.id,
      mentorName: selectedMentor.name,
      entrepreneurName: entrepreneurName.trim(),
      entrepreneurPhone: entrepreneurPhone.trim(),
      entrepreneurEmail: defaultEntrepreneurEmail || 'usahawan@kbelia.my',
      businessName: businessName.trim(),
      district,
      businessCategory: isEn ? 'Kelantan Youth Entrepreneur' : 'Usahawan Belia Kelantan',
      topic,
      challenges:
        challenges.trim() ||
        (isEn
          ? 'Seeking practical guidance on operations, pricing, and customer growth.'
          : 'Memerlukan bimbingan praktikal operasi, penetapan harga, dan pemasaran.'),
      preferredDate: finalDate,
      preferredTime: finalTime,
      mode,
      status: 'pending',
      notes: isEn ? 'New application via Mentor Coaching Page.' : 'Permohonan baharu melalui Halaman Bimbingan Mentor.',
      createdAt: new Date().toISOString()
    };

    try {
      setIsSubmittingBooking(true);
      const accepted = await Promise.resolve(onBookMentorship(newRegistration));
      if (accepted !== false) {
        setSelectedMentor(null);
        setChallenges('');
        setIsConfirmingCancel(false);
        setAppointmentTab('active');
        resetValidation();
      }
    } catch (err: any) {
      setBookingFailed(true);
      setValidationError(
        err?.message ||
          (isEn
            ? 'Failed to submit mentorship booking. Please check your connection and retry.'
            : 'Gagal menghantar tempahan bimbingan. Sila semak sambungan dan cuba semula.')
      );
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeBooking();
  };

  const handleConfirmCancel = () => {
    if (!activeSession) return;
    onCancelMentorship({ ...activeSession, status: 'cancelled' });
    setIsConfirmingCancel(false);
  };

  const getStatusMeta = (status: MentorshipRegistration['status']) => {
    switch (status) {
      case 'confirmed':
        return {
          label: isEn ? 'Confirmed' : 'Disahkan',
          className:
            'bg-emerald-50 dark:bg-emerald-950/60 text-black dark:text-white border-emerald-300 dark:border-emerald-700',
          icon: CheckCircle2
        };
      case 'pending':
        return {
          label: isEn ? 'Pending Mentor Confirmation' : 'Menunggu Pengesahan Mentor',
          className:
            'bg-amber-50 dark:bg-amber-950/60 text-black dark:text-white border-amber-300 dark:border-amber-700',
          icon: Clock
        };
      case 'completed':
        return {
          label: isEn ? 'Completed' : 'Selesai',
          className:
            'bg-blue-50 dark:bg-blue-950/60 text-black dark:text-white border-blue-300 dark:border-blue-700',
          icon: UserCheck
        };
      default:
        return {
          label: isEn ? 'Cancelled' : 'Dibatalkan',
          className:
            'bg-rose-50 dark:bg-rose-950/60 text-black dark:text-white border-rose-300 dark:border-rose-700',
          icon: XCircle
        };
    }
  };

  const getInitials = (name: string) =>
    name
      .split(' ')
      .filter((part) => /^[A-Za-z]/.test(part))
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');

  return (
    <div className="w-full space-y-4 animate-dashboard-tab">
      {/* Slim Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <CardHeaderSvgEmblem kind="mentorDirectory" role="mentor" className="w-10 h-10" />
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-black dark:text-white tracking-tight kbelia-trim">
              {isEn ? 'Mentor Advisory' : 'Bimbingan Mentor'}
            </h1>
            <p className="text-xs sm:text-sm text-black/65 dark:text-white/70 mt-0.5 truncate">
              {isEn
                ? 'Schedule complimentary business advisory sessions with certified K-Belia Kelantan mentors.'
                : 'Jadualkan sesi bimbingan perniagaan percuma bersama panel mentor bertauliah K-Belia Kelantan.'}
            </p>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* SECTION 1 (TOP): TABBED ACTIVE APPOINTMENT & SESSION HISTORY      */}
      {/* ================================================================= */}
      <section aria-label={isEn ? 'Mentorship Appointments' : 'Temu Janji Bimbingan'}>
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden">
          <div className="px-4 sm:px-5 pt-2 border-b border-slate-200 dark:border-zinc-700 flex items-center justify-between gap-3 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-2" role="tablist" aria-label={isEn ? 'Appointment views' : 'Paparan temu janji'}>
              <button
                type="button"
                role="tab"
                aria-selected={appointmentTab === 'active'}
                onClick={() => setAppointmentTab('active')}
                className={`px-3 py-2.5 text-sm border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  appointmentTab === 'active'
                    ? `${roleTheme.tabActiveUnderlineClass} font-bold`
                    : `${roleTheme.tabIdleUnderlineClass} font-semibold`
                }`}
              >
                <TabLabel text={isEn ? 'Active Appointment' : 'Temu Janji Aktif'} />
                <span className="text-xs tabular-nums opacity-85">
                  <LivingNumber value={activeSession ? 1 : 0} role="mentor" />
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={appointmentTab === 'history'}
                onClick={() => setAppointmentTab('history')}
                className={`px-3 py-2.5 text-sm border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  appointmentTab === 'history'
                    ? `${roleTheme.tabActiveUnderlineClass} font-bold`
                    : `${roleTheme.tabIdleUnderlineClass} font-semibold`
                }`}
              >
                <History className="w-3.5 h-3.5 shrink-0" />
                <TabLabel text={isEn ? 'Session History' : 'Sejarah Sesi'} />
                <span className="text-xs tabular-nums opacity-85">
                  <LivingNumber value={sessionHistory.length} role="mentor" highlight="secondary" />
                </span>
              </button>
            </div>

            {appointmentTab === 'active' && activeSession && (() => {
              const meta = getStatusMeta(activeSession.status);
              const StatusIcon = meta.icon;
              return (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-black/75 dark:text-white/80 whitespace-nowrap shrink-0 pb-1">
                  <StatusIcon className={`w-3.5 h-3.5 shrink-0 ${roleTheme.accentTextClass}`} />
                  <span>{meta.label}</span>
                </span>
              );
            })()}
          </div>

          {appointmentTab === 'active' ? (
            activeSession ? (
              <div className="p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
                  <div className="lg:col-span-5 min-w-0">
                    <span className={`text-xs kbelia-small-caps block ${roleTheme.accentTextClass}`}>
                      {isEn ? 'Assigned Mentor' : 'Mentor Pilihan'}
                    </span>
                    <h2 className="text-base sm:text-lg font-extrabold text-black dark:text-white truncate mt-0.5">
                      {activeSession.mentorName}
                    </h2>
                    <p className="text-sm text-black/70 dark:text-white/75 truncate">
                      <AcronymText text={activeSession.topic} />
                    </p>
                  </div>

                  <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-zinc-800">
                    <div>
                      <span className="text-xs font-medium text-black/55 dark:text-white/60 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Schedule' : 'Tarikh & Masa'}</span>
                      </span>
                      <div className="font-bold text-black dark:text-white tabular-nums mt-0.5">
                        {activeSession.preferredDate}
                      </div>
                      <div className="text-xs text-black/65 dark:text-white/70 tabular-nums">
                        {activeSession.preferredTime}
                      </div>
                    </div>

                    <div>
                      <span className="text-xs font-medium text-black/55 dark:text-white/60 flex items-center gap-1">
                        {normalizeMentorshipMode(activeSession.mode) === 'Google Meet' ? (
                          <Video className="w-3.5 h-3.5" />
                        ) : (
                          <MapPin className="w-3.5 h-3.5" />
                        )}
                        <span>{isEn ? 'Mode' : 'Mod Sesi'}</span>
                      </span>
                      <div className="font-bold text-black dark:text-white mt-0.5">
                        {normalizeMentorshipMode(activeSession.mode) === 'Google Meet'
                          ? 'Google Meet'
                          : isEn
                          ? 'In-Person Hub'
                          : 'Bersemuka di Hab'}
                      </div>
                      <div className="text-xs text-black/65 dark:text-white/70">
                        {activeSession.district}
                      </div>
                    </div>

                    <div>
                      <span className="text-xs font-medium text-black/55 dark:text-white/60 flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Business' : 'Perniagaan'}</span>
                      </span>
                      <div className="font-bold text-black dark:text-white truncate mt-0.5">
                        {activeSession.businessName}
                      </div>
                      <div className="text-xs text-black/65 dark:text-white/70 tabular-nums">
                        {activeSession.entrepreneurPhone}
                      </div>
                    </div>
                  </div>
                </div>

                {(activeSession.meetingLink || activeSession.mentorActionPlan || activeSession.notes) && (
                  <div className="pt-3.5 border-t border-slate-100 dark:border-zinc-800 space-y-2 text-sm">
                    {activeSession.meetingLink && (
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <span className="font-bold text-black dark:text-white">
                            {isEn ? 'Meeting Link:' : 'Pautan Sesi:'}{' '}
                          </span>
                          <span className="text-black/70 dark:text-white/75 break-all">
                            {activeSession.meetingLink}
                          </span>
                        </div>
                        <a
                          href={activeSession.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={roleTheme.compactPrimaryButtonClass}
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Join Meet' : 'Sertai Meet'}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}

                    {activeSession.mentorActionPlan && (
                      <div className="text-black/80 dark:text-white/85 whitespace-pre-line leading-relaxed">
                        <span className="font-bold text-black dark:text-white">
                          {isEn ? 'Mentor Action Plan:' : 'Pelan Tindakan Mentor:'}{' '}
                        </span>
                        {activeSession.mentorActionPlan}
                      </div>
                    )}

                    {activeSession.notes && !activeSession.mentorActionPlan && (
                      <div className="text-black/70 dark:text-white/75 leading-relaxed">
                        <span className="font-bold text-black dark:text-white">
                          {isEn ? 'Note:' : 'Catatan:'}{' '}
                        </span>
                        {activeSession.notes}
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-3.5 border-t border-slate-100 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-black/65 dark:text-white/70">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 opacity-75" />
                    <span>
                      {isEn
                        ? 'Cancel this active session first to book another mentor.'
                        : 'Batalkan sesi aktif ini dahulu untuk memilih mentor lain.'}
                    </span>
                  </div>

                  {!isConfirmingCancel ? (
                    <button
                      type="button"
                      onClick={() => setIsConfirmingCancel(true)}
                      className={`${roleTheme.dangerOutlineButtonClass} px-3.5 py-2 text-xs sm:text-sm self-end sm:self-auto`}
                    >
                      <XCircle className="w-4 h-4" />
                      <span>{isEn ? 'Cancel' : 'Batal'}</span>
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
                      <span className="text-xs sm:text-sm font-bold text-black dark:text-white">
                        {isEn ? 'Confirm cancellation?' : 'Sahkan pembatalan?'}
                      </span>
                      <button
                        type="button"
                        onClick={handleConfirmCancel}
                        className={`${roleTheme.dangerButtonClass} px-3.5 py-1.5 text-xs sm:text-sm`}
                      >
                        {isEn ? 'Yes, Cancel' : 'Ya, Batal'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsConfirmingCancel(false)}
                        className={`${roleTheme.compactSecondaryButtonClass} px-3.5 py-1.5 text-xs sm:text-sm`}
                      >
                        {isEn ? 'Keep' : 'Kekal'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-5 text-sm text-black/65 dark:text-white/70 flex flex-wrap items-center justify-between gap-3">
                <span>
                  {isEn
                    ? 'No active appointment yet.'
                    : 'Tiada temu janji bimbingan aktif buat masa ini.'}
                </span>
              </div>
            )
          ) : sessionHistory.length === 0 ? (
            <div className="p-6 text-center text-sm text-black/65 dark:text-white/70">
              {isEn
                ? 'Completed or cancelled mentorship sessions will appear here.'
                : 'Rekod sesi bimbingan yang telah selesai atau dibatalkan akan dipaparkan di sini.'}
            </div>
          ) : (
            <>
              <div className="divide-y divide-slate-200 dark:divide-zinc-700">
                {historyPagination.paginatedItems.map((item) => {
                  const meta = getStatusMeta(item.status);
                  const StatusIcon = meta.icon;
                  return (
                    <div
                      key={item.id}
                      className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className="font-bold text-black dark:text-white">
                            {item.mentorName}
                          </span>
                          <span aria-hidden="true" className="text-black/35 dark:text-white/35">
                            ·
                          </span>
                          <span className="text-black/70 dark:text-white/75 tabular-nums">
                            {item.preferredDate} ({item.preferredTime})
                          </span>
                          <span aria-hidden="true" className="text-black/35 dark:text-white/35">
                            ·
                          </span>
                          <span className="text-black/65 dark:text-white/70">
                            {normalizeMentorshipMode(item.mode) === 'Google Meet'
                              ? 'Google Meet'
                              : isEn
                              ? 'In-Person Hub'
                              : 'Bersemuka di Hab'}
                          </span>
                        </div>
                        <p className="text-sm text-black/75 dark:text-white/80 truncate">
                          {item.topic}
                        </p>
                        {item.mentorActionPlan && (
                          <p className="text-xs sm:text-sm text-black/65 dark:text-white/70 whitespace-pre-line pt-0.5">
                            {item.mentorActionPlan}
                          </p>
                        )}
                      </div>

                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-black/75 dark:text-white/80 self-start sm:self-center whitespace-nowrap shrink-0">
                        <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>{meta.label}</span>
                      </span>
                    </div>
                  );
                })}
              </div>
              <PaginationBar
                currentPage={historyPagination.currentPage}
                totalItems={historyPagination.totalItems}
                itemsPerPage={3}
                onPageChange={historyPagination.setCurrentPage}
                itemLabel={isEn ? 'sessions' : 'sesi'}
                variant="compact"
              />
            </>
          )}
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 2: AUTO-ROTATING MENTOR SPOTLIGHT HERO CARD               */}
      {/* ================================================================= */}
      <section
        aria-labelledby="mentor-spotlight-heading"
        onMouseEnter={() => setIsSpotlightHovered(true)}
        onMouseLeave={() => setIsSpotlightHovered(false)}
        onFocusCapture={() => setIsSpotlightHovered(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setIsSpotlightHovered(false);
          }
        }}
      >
        <div
          style={{ '--kbelia-sheen-duration': '11.5s' } as React.CSSProperties}
          className="kbelia-motion-sheen-card rounded-2xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-2xs overflow-hidden"
        >
          {spotlightMentor ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div
                onClick={() => setDetailMentor(spotlightMentor)}
                className="lg:col-span-3 p-4 sm:p-5 bg-gradient-to-b from-slate-50 to-slate-100/70 dark:from-zinc-800/70 dark:to-zinc-900/60 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-zinc-700 flex items-center justify-center cursor-pointer group"
              >
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 shadow-xs shrink-0">
                  {!brokenAvatarIds[spotlightMentor.id] ? (
                    <img
                      key={spotlightMentor.id}
                      src={resolveMentorPhoto(spotlightMentor)}
                      alt={spotlightMentor.name}
                      width={256}
                      height={256}
                      loading="eager" decoding="sync"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenAvatarIds((prev) => ({ ...prev, [spotlightMentor.id]: true }))
                      }
                      className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-200"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-zinc-800 dark:to-zinc-900 text-black dark:text-white p-3">
                      <span className="text-2xl font-black tracking-tight">
                        {getInitials(spotlightMentor.name)}
                      </span>
                      <span className="text-[11px] font-semibold text-black/60 dark:text-white/65 mt-1 text-center line-clamp-1">
                        {spotlightMentor.agency}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-9 p-3.5 sm:p-4 flex flex-col justify-between gap-2.5">
                <div className="space-y-1.5" aria-live="polite">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs kbelia-small-caps">
                    <span id="mentor-spotlight-heading" className={`inline-flex items-center gap-1.5 ${roleTheme.accentTextClass}`}>
                      <span className="kbelia-motion-live-ring w-1.5 h-1.5 rounded-full bg-current shrink-0" aria-hidden="true" />
                      <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                      <span>{isEn ? 'Mentor Spotlight' : 'Tumpuan Mentor'}</span>
                    </span>
                    <span className="text-black/30 dark:text-white/30">·</span>
                    <span className="text-black/65 dark:text-white/70">
                      {spotlightMentor.agency}
                    </span>
                  </div>

                  <div>
                    <h2
                      onClick={() => setDetailMentor(spotlightMentor)}
                      className="text-base sm:text-lg font-extrabold text-black dark:text-white tracking-tight leading-snug kbelia-clamp-2 kbelia-trim cursor-pointer hover:opacity-80 transition-opacity"
                    >
                      {spotlightMentor.name}
                    </h2>
                    <p className={`text-xs sm:text-sm font-semibold mt-0.5 truncate ${roleTheme.accentTextClass}`}>
                      {spotlightMentor.title}
                    </p>
                  </div>

                  <p className="text-xs sm:text-sm text-black/70 dark:text-white/75 leading-relaxed line-clamp-2">
                    {spotlightMentor.bio}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-black/65 dark:text-white/70 tabular-nums">
                    <span>{spotlightMentor.expertise.slice(0, 3).join(' · ')}</span>
                    <span className="text-black/30 dark:text-white/30">·</span>
                    <span>
                      {(spotlightMentor.activeMenteesCount ?? 0) > 0 ? (
                        <>
                          <LivingNumber value={spotlightMentor.activeMenteesCount ?? 0} role="mentor" />{' '}
                          {isEn ? 'youth' : 'belia'}
                        </>
                      ) : (
                        isEn ? 'No youth yet' : 'Belum Ada Belia'
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100 dark:border-zinc-800">
                  <div className="flex flex-wrap items-center gap-2">
                    {(activeSession?.mentorId === spotlightMentor.id || !hasActiveSession) && (
                      activeSession?.mentorId === spotlightMentor.id ? (
                        <button
                          type="button"
                          disabled
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-black dark:text-white text-xs sm:text-sm font-bold cursor-not-allowed whitespace-nowrap shrink-0"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>{isEn ? 'Active' : 'Mentor Aktif'}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSelectMentor(spotlightMentor)}
                          className={`inline-flex items-center gap-1 px-3.5 py-1.5 text-xs sm:text-sm ${
                            selectedMentor?.id === spotlightMentor.id
                              ? `${roleTheme.activeMiniBtnClass} rounded-xl border font-semibold cursor-pointer whitespace-nowrap shrink-0`
                              : roleTheme.primaryButtonClass
                          }`}
                        >
                          <span>
                            {selectedMentor?.id === spotlightMentor.id
                              ? (isEn ? 'Selected' : 'Dipilih')
                              : (isEn ? 'Select Mentor' : 'Pilih Mentor')}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      onClick={() => setDetailMentor(spotlightMentor)}
                      className={`${roleTheme.secondaryButtonClass} py-1.5 px-3 text-xs sm:text-sm inline-flex items-center gap-1.5`}
                    >
                      <span>{isEn ? 'Profile' : 'Profil'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {filteredMentors.length > 1 && (
                    <div
                      className="flex items-center gap-1.5"
                      role="tablist"
                      aria-label={isEn ? 'Featured mentors' : 'Pilihan mentor tumpuan'}
                    >
                      {filteredMentors.map((m, idx) => {
                        const isActiveSlide = idx === safeSpotlightIndex;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            role="tab"
                            aria-selected={isActiveSlide}
                            aria-label={m.name}
                            onClick={() => setSpotlightIndex(idx)}
                            className={`kbelia-hit-target h-1.5 rounded-full transition-all cursor-pointer ${
                              isActiveSlide
                                ? `w-6 ${roleTheme.progressFillClass}`
                                : 'w-2.5 bg-slate-200 dark:bg-zinc-700 hover:bg-slate-300 dark:hover:bg-zinc-600'
                            }`}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center space-y-2">
              <p className="text-sm font-bold text-black dark:text-white">
                {isEn ? 'No Matching Mentors Found' : 'Tiada Mentor Sepadan Ditemui'}
              </p>
              <p className="text-sm text-black/70 dark:text-white/75">
                {isEn
                  ? 'Clear your filters to browse all available mentors.'
                  : 'Set semula penapis untuk melihat semua mentor yang tersedia.'}
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className={`${roleTheme.secondaryButtonClass} mt-1 px-4 py-2 text-sm`}
              >
                {isEn ? 'Reset' : 'Reset'}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECTION 3: INLINE BOOKING WORKSPACE (WHEN MENTOR SELECTED)        */}
      {/* ================================================================= */}
      {selectedMentor && !hasActiveSession && (
        <section
          ref={bookingSectionRef}
          aria-labelledby="inline-booking-heading"
          className={`rounded-2xl border overflow-hidden ${roleTheme.surfaceClass}`}
        >
          <div className={`px-5 sm:px-6 py-4 border-b ${roleTheme.dividerClass} ${roleTheme.surfaceMutedClass} flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${roleTheme.activeMiniBtnClass}`}>
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <h2
                  id="inline-booking-heading"
                  className="text-sm sm:text-base font-extrabold text-black dark:text-white"
                >
                  {isEn ? `Book Session with ${selectedMentor.name}` : `Borang Temu Janji: ${selectedMentor.name}`}
                </h2>
                <p className="text-[0.9375rem] text-black/75 dark:text-white/75">
                  {localizeMentorDisplay(selectedMentor, language).agency}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedMentor(null);
                setValidationError(null);
              }}
              className={`${roleTheme.compactSecondaryButtonClass} self-start sm:self-auto`}
            >
              <X className="w-3.5 h-3.5" />
              <span>{isEn ? 'Change Mentor' : 'Tukar Mentor'}</span>
            </button>
          </div>

          <form noValidate onSubmit={handleSubmitBooking} className="p-5 sm:p-6 space-y-5">
            {validationError && (
              <ErrorRetryPanel
                compact
                message={validationError}
                onRetry={bookingFailed ? () => void executeBooking() : undefined}
                isRetrying={isSubmittingBooking}
              />
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                  {isEn ? 'Full Name' : 'Nama Penuh'} *
                </label>
                <input
                  type="text"
                  required
                  aria-invalid={Boolean(fieldErrors.entrepreneurName)}
                  value={entrepreneurName}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setEntrepreneurName(nextVal);
                    handleFieldChange('entrepreneurName', nextVal, { entrepreneurName: nextVal, entrepreneurPhone, businessName });
                  }}
                  onBlur={(e) => handleFieldBlur('entrepreneurName', e.target.value, { entrepreneurName: e.target.value, entrepreneurPhone, businessName })}
                  placeholder={isEn ? 'Enter full name' : 'Masukkan nama penuh'}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${roleTheme.inputClass} ${
                    fieldErrors.entrepreneurName ? 'border-rose-500 focus:ring-rose-500' : ''
                  }`}
                />
                {fieldErrors.entrepreneurName && (
                  <p className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {fieldErrors.entrepreneurName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                  {isEn ? 'Phone Number' : 'Nombor Telefon'} *
                </label>
                <input
                  type="tel"
                  required
                  aria-invalid={Boolean(fieldErrors.entrepreneurPhone)}
                  value={entrepreneurPhone}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setEntrepreneurPhone(nextVal);
                    handleFieldChange('entrepreneurPhone', nextVal, { entrepreneurName, entrepreneurPhone: nextVal, businessName });
                  }}
                  onBlur={(e) => handleFieldBlur('entrepreneurPhone', e.target.value, { entrepreneurName, entrepreneurPhone: e.target.value, businessName })}
                  placeholder={isEn ? 'Enter phone number' : 'Masukkan nombor telefon'}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${roleTheme.inputClass} ${
                    fieldErrors.entrepreneurPhone ? 'border-rose-500 focus:ring-rose-500' : ''
                  }`}
                />
                {fieldErrors.entrepreneurPhone && (
                  <p className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {fieldErrors.entrepreneurPhone}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                  {isEn ? 'Business Name' : 'Nama Perniagaan'} *
                </label>
                <input
                  type="text"
                  required
                  aria-invalid={Boolean(fieldErrors.businessName)}
                  value={businessName}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setBusinessName(nextVal);
                    handleFieldChange('businessName', nextVal, { entrepreneurName, entrepreneurPhone, businessName: nextVal });
                  }}
                  onBlur={(e) => handleFieldBlur('businessName', e.target.value, { entrepreneurName, entrepreneurPhone, businessName: e.target.value })}
                  placeholder={isEn ? 'Enter business name' : 'Masukkan nama perniagaan'}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${roleTheme.inputClass} ${
                    fieldErrors.businessName ? 'border-rose-500 focus:ring-rose-500' : ''
                  }`}
                />
                {fieldErrors.businessName && (
                  <p className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {fieldErrors.businessName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                  {isEn ? 'District' : 'Daerah'} *
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value as KelantanDistrict)}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none cursor-pointer ${roleTheme.inputClass}`}
                >
                  {KELANTAN_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                  {isEn ? 'Advisory Topic' : 'Topik Bimbingan'} *
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none cursor-pointer ${roleTheme.inputClass}`}
                >
                  {(isEn ? TOPIC_OPTIONS_EN : TOPIC_OPTIONS_MS).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                  {isEn ? 'Session Mode' : 'Mod Sesi'} *
                </label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as 'Bersemuka di Kampus' | 'Google Meet')}
                  className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none cursor-pointer ${roleTheme.inputClass}`}
                >
                  <option value="Bersemuka di Kampus">
                    {isEn ? 'In-Person (Entrepreneur Hub)' : 'Bersemuka di Hab Usahawan'}
                  </option>
                  <option value="Google Meet">
                    Google Meet
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                  {isEn ? 'Session Date' : 'Tarikh Sesi'} *
                </label>
                <ModernDatePicker
                  value={preferredDate}
                  onChange={setPreferredDate}
                  valueFormat="malay-day"
                  minDate={todayIso}
                  quickDates={quickMentorDates}
                  isEn={isEn}
                  accentColor={pickerAccent}
                  placeholder={isEn ? 'Choose session date' : 'Pilih tarikh sesi'}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                  {isEn ? 'Session Time' : 'Masa Sesi'} *
                </label>
                <ModernTimePicker
                  value={preferredTime}
                  onChange={setPreferredTime}
                  mode="range"
                  allowRangeToggle
                  formatStyle="12h-am"
                  quickSlots={quickMentorTimes}
                  defaultDurationMinutes={60}
                  isEn={isEn}
                  accentColor={pickerAccent}
                  placeholder={isEn ? 'Choose session time' : 'Pilih masa sesi'}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                {isEn ? 'Application Details' : 'Keterangan Permohonan'}
              </label>
              <textarea
                rows={2}
                value={challenges}
                onChange={(e) => setChallenges(e.target.value)}
                placeholder={
                  isEn
                    ? 'Enter application details'
                    : 'Masukkan keterangan permohonan'
                }
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${roleTheme.inputClass}`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-zinc-700">
              <button
                type="button"
                onClick={() => {
                  setSelectedMentor(null);
                  setValidationError(null);
                }}
                className={`${roleTheme.secondaryButtonClass} px-4 py-2.5 text-sm`}
              >
                {isEn ? 'Cancel' : 'Batal'}
              </button>
              <button
                type="submit"
                disabled={isSubmittingBooking}
                className={`${roleTheme.primaryButtonClass} inline-flex items-center gap-2 px-5 py-2.5 text-sm shadow-xs disabled:opacity-60 disabled:cursor-not-allowed`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {isSubmittingBooking
                    ? isEn
                      ? 'Booking session...'
                      : 'Menghantar temu janji...'
                    : isEn
                    ? 'Confirm Booking'
                    : 'Sahkan'}
                </span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* ================================================================= */}
      {/* SECTION 4: INTEGRATED TOOLBAR + 3-COLUMN MENTOR PROFILE GRID      */}
      {/* ================================================================= */}
      <div className="rounded-2xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-2xs overflow-visible">
        <ReferenceTableToolbar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder={
            isEn
              ? 'Search mentor or topic...'
              : 'Cari mentor atau topik...'
          }
          filterCount={activeFilterCount}
          onResetFilters={() => {
            setAgencyFilter('all');
            setExpertiseFilter('all');
          }}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          filterContent={
            <>
              <div>
                <label className="block text-[0.8125rem] font-bold text-black/75 dark:text-white/80 mb-1.5">
                  {isEn ? 'Mentor Type' : 'Kategori Mentor'}
                </label>
                <select
                  value={agencyFilter}
                  onChange={(e) => setAgencyFilter(e.target.value as 'all' | 'internal' | 'industry')}
                  aria-label={isEn ? 'Mentor Type' : 'Kategori Mentor'}
                  className={`w-full px-3 py-2 rounded-xl text-sm cursor-pointer focus:outline-none ${roleTheme.inputClass}`}
                >
                  <option value="all">{isEn ? 'All Mentors' : 'Semua Mentor'}</option>
                  <option value="internal">{isEn ? 'Internal Mentors' : 'Mentor Dalaman'}</option>
                  <option value="industry">{isEn ? 'Industry Experts' : 'Pakar Industri'}</option>
                </select>
              </div>

              <div>
                <label className="block text-[0.8125rem] font-bold text-black/75 dark:text-white/80 mb-1.5">
                  {isEn ? 'Expertise Area' : 'Bidang Kepakaran'}
                </label>
                <select
                  value={expertiseFilter}
                  onChange={(e) => setExpertiseFilter(e.target.value)}
                  aria-label={isEn ? 'Filter by expertise' : 'Tapis mengikut bidang kepakaran'}
                  className={`w-full px-3 py-2 rounded-xl text-sm cursor-pointer focus:outline-none ${roleTheme.inputClass}`}
                >
                  <option value="all">
                    {isEn ? 'All Expertise Areas' : 'Semua Bidang Kepakaran'}
                  </option>
                  {availableExpertiseOptions.map((exp) => (
                    <option key={exp} value={exp}>
                      {exp}
                    </option>
                  ))}
                </select>
              </div>
            </>
          }
        />

        {filteredMentors.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-bold text-black dark:text-white">
              {isEn ? 'No Matching Mentors Found' : 'Tiada Mentor Ditemui'}
            </p>
            <p className="text-sm text-black/70 dark:text-white/75">
              {isEn
                ? 'Try clearing your search keyword or changing the agency and expertise filters.'
                : 'Cuba tukar kata carian atau pilih penapis agensi dan kepakaran lain.'}
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className={`${roleTheme.secondaryButtonClass} mt-2 px-4 py-2 text-sm`}
            >
              {isEn ? 'Reset' : 'Reset'}
            </button>
          </div>
        ) : (
          <>
            {viewMode === 'grid' ? (
              <div className="p-3.5 sm:p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                {mentorPagination.paginatedItems.map((mentor, idx) => {
                  const localizedMentor = localizeMentorDisplay(mentor, language);
                  const isCurrentBookedMentor = activeSession?.mentorId === mentor.id;
                  const isSelectedForForm = selectedMentor?.id === mentor.id && !hasActiveSession;
                  const mentorPhotoUrl = resolveMentorPhoto(mentor);
                  const showFallbackAvatar = !mentorPhotoUrl || brokenAvatarIds[mentor.id];

                  return (
                    <article
                      key={mentor.id}
                      style={{ '--stagger': idx } as React.CSSProperties}
                      onClick={() => setDetailMentor(mentor)}
                      className={`animate-dashboard-card rounded-2xl bg-white dark:bg-zinc-900 border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between overflow-hidden cursor-pointer group ${
                        isCurrentBookedMentor || isSelectedForForm
                          ? 'border-slate-400 dark:border-zinc-500'
                          : 'border-slate-200 dark:border-zinc-700 hover:border-slate-300 dark:hover:border-zinc-500'
                      }`}
                    >
                      <div>
                        <div className="px-4 pt-4 pb-3 w-full bg-gradient-to-b from-slate-50 to-slate-100/75 dark:from-zinc-800/75 dark:to-zinc-900/60 border-b border-slate-100 dark:border-zinc-800 flex items-center justify-center">
                          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 shadow-xs shrink-0">
                            {!showFallbackAvatar ? (
                              <img
                                src={mentorPhotoUrl}
                                alt={localizedMentor.name}
                                width={256}
                                height={256}
                                loading="eager" decoding="sync"
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setBrokenAvatarIds((prev) => ({ ...prev, [mentor.id]: true }))
                                }
                                className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-200"
                              />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-zinc-800 dark:to-zinc-900 text-black dark:text-white p-3">
                                <span className="text-2xl font-black tracking-tight">
                                  {getInitials(localizedMentor.name)}
                                </span>
                                <span className="text-[11px] font-semibold text-black/60 dark:text-white/65 mt-1 text-center truncate max-w-full">
                                  {localizedMentor.agency}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="p-3.5 pb-2.5">
                          <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                            <span className={`kbelia-small-caps truncate ${roleTheme.accentTextClass}`}>
                              {localizedMentor.agency}
                            </span>
                            <span className="text-black/30 dark:text-white/30">·</span>
                            <span
                              className={`tabular-nums ${
                                isCurrentBookedMentor
                                  ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                                  : 'text-black/60 dark:text-white/65'
                              }`}
                            >
                              {isCurrentBookedMentor
                                ? (isEn ? 'Active' : 'Aktif')
                                : (mentor.activeMenteesCount ?? 0) > 0 ? (
                                    <>
                                      <LivingNumber value={mentor.activeMenteesCount ?? 0} role="mentor" revealOnScroll />{' '}
                                      {isEn ? 'youth' : 'belia'}
                                    </>
                                  )
                                : (isEn ? 'No youth yet' : 'Belum Ada Belia')}
                            </span>
                          </div>

                          <h3 className="text-[0.9375rem] font-bold text-black dark:text-white leading-snug kbelia-clamp-2 kbelia-trim mt-1 group-hover:opacity-80 transition-opacity">
                            {localizedMentor.name}
                          </h3>

                          <p className="text-xs font-medium text-black/75 dark:text-white/80 truncate mt-0.5">
                            {localizedMentor.title}
                          </p>

                          <p className="text-xs sm:text-[0.8125rem] text-black/65 dark:text-white/70 leading-relaxed line-clamp-2 mt-1">
                            {localizedMentor.bio}
                          </p>

                          <div className="mt-2 text-xs text-black/60 dark:text-white/65 truncate tabular-nums">
                            {localizedMentor.expertise.slice(0, 2).join(' · ')}
                          </div>
                        </div>
                      </div>

                      {/* Card Footer: Profile Link + Direct Select Button */}
                      <div className="px-3.5 py-2.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                        <span className={`text-xs font-semibold inline-flex items-center gap-1 group-hover:underline whitespace-nowrap ${roleTheme.accentTextClass}`}>
                          <span>{isEn ? 'Profile' : 'Profil'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>

                        {(isCurrentBookedMentor || !hasActiveSession) && (
                          <div
                            className="shrink-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {isCurrentBookedMentor ? (
                              <button
                                type="button"
                                disabled
                                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-black dark:text-white text-xs font-bold cursor-not-allowed whitespace-nowrap"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span>{isEn ? 'Active' : 'Aktif'}</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSelectMentor(mentor)}
                                className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs ${
                                  isSelectedForForm
                                    ? `${roleTheme.activeMiniBtnClass} rounded-xl border font-semibold cursor-pointer whitespace-nowrap`
                                    : `${roleTheme.compactPrimaryButtonClass} px-2.5 py-1.5 text-xs`
                                }`}
                              >
                                <span>
                                  {isSelectedForForm
                                    ? (isEn ? 'Selected' : 'Dipilih')
                                    : (isEn ? 'Select' : 'Pilih')}
                                </span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className={`flex flex-col divide-y ${roleTheme.dividerClass}`}>
                {mentorPagination.paginatedItems.map((mentor) => {
                  const localizedMentor = localizeMentorDisplay(mentor, language);
                  const isCurrentBookedMentor = activeSession?.mentorId === mentor.id;
                  const isSelectedForForm = selectedMentor?.id === mentor.id && !hasActiveSession;
                  const mentorPhotoUrl = resolveMentorPhoto(mentor);
                  const showFallbackAvatar = !mentorPhotoUrl || brokenAvatarIds[mentor.id];

                  return (
                    <article
                      key={mentor.id}
                      onClick={() => setDetailMentor(mentor)}
                      className={`p-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 transition-colors cursor-pointer group ${roleTheme.rowHoverClass}`}
                    >
                      <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                        <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-xl overflow-hidden border border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 shrink-0">
                          {!showFallbackAvatar ? (
                            <img
                              src={mentorPhotoUrl}
                              alt={localizedMentor.name}
                              width={72}
                              height={72}
                              loading="eager" decoding="sync"
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setBrokenAvatarIds((prev) => ({ ...prev, [mentor.id]: true }))
                              }
                              className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-200"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-zinc-800 dark:to-zinc-900 text-black dark:text-white">
                              <span className="text-base font-black tracking-tight">
                                {getInitials(localizedMentor.name)}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                            <span className={`kbelia-small-caps truncate ${roleTheme.accentTextClass}`}>
                              {localizedMentor.agency}
                            </span>
                            <span className="text-black/30 dark:text-white/30">·</span>
                            <span
                              className={`tabular-nums ${
                                isCurrentBookedMentor
                                  ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                                  : 'text-black/60 dark:text-white/65'
                              }`}
                            >
                              {isCurrentBookedMentor
                                ? (isEn ? 'Active' : 'Aktif')
                                : (mentor.activeMenteesCount ?? 0) > 0
                                ? `${mentor.activeMenteesCount} ${isEn ? 'youth' : 'belia'}`
                                : (isEn ? 'No youth yet' : 'Belum Ada Belia')}
                            </span>
                          </div>

                          <h3 className="text-sm sm:text-base font-bold text-black dark:text-white leading-snug truncate group-hover:opacity-80 transition-opacity">
                            {localizedMentor.name}
                          </h3>

                          <p className="text-xs sm:text-sm text-black/75 dark:text-white/80 truncate">
                            {localizedMentor.title}
                          </p>

                          <div className="text-xs text-black/60 dark:text-white/65 truncate tabular-nums">
                            {localizedMentor.expertise.slice(0, 2).join(' · ')}
                          </div>
                        </div>
                      </div>

                      <div
                        className="flex items-center justify-end gap-2.5 shrink-0 sm:pl-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => setDetailMentor(mentor)}
                          className={`text-xs font-semibold inline-flex items-center gap-1 hover:underline whitespace-nowrap cursor-pointer ${roleTheme.accentTextClass}`}
                        >
                          <span>{isEn ? 'Profile' : 'Profil'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>

                        {(isCurrentBookedMentor || !hasActiveSession) && (
                          <div className="shrink-0">
                            {isCurrentBookedMentor ? (
                              <button
                                type="button"
                                disabled
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-black dark:text-white text-xs font-bold cursor-not-allowed whitespace-nowrap"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                <span>{isEn ? 'Active' : 'Aktif'}</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSelectMentor(mentor)}
                                className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs ${
                                  isSelectedForForm
                                    ? `${roleTheme.activeMiniBtnClass} rounded-xl border font-semibold cursor-pointer whitespace-nowrap`
                                    : `${roleTheme.compactPrimaryButtonClass} px-3 py-1.5 text-xs`
                                }`}
                              >
                                <span>
                                  {isSelectedForForm
                                    ? (isEn ? 'Selected' : 'Dipilih')
                                    : (isEn ? 'Select' : 'Pilih')}
                                </span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <PaginationBar
              currentPage={mentorPagination.currentPage}
              totalItems={mentorPagination.totalItems}
              itemsPerPage={6}
              onPageChange={mentorPagination.setCurrentPage}
              itemLabel={isEn ? 'mentors' : 'mentor'}
            />
          </>
        )}
      </div>

      {/* Mentor Full Profile Modal */}
      {detailMentor && (() => {
        const localizedDetailMentor = localizeMentorDisplay(detailMentor, language);
        return (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px]"
          onClick={mentorModalDismiss.handleBackdropClick}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mentor-profile-modal-title"
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative px-6 pt-6 pb-5 w-full bg-gradient-to-b from-slate-50 to-slate-100/75 dark:from-zinc-800/80 dark:to-zinc-900 border-b border-slate-200 dark:border-zinc-700 shrink-0 flex items-center justify-center">
              <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 shadow-sm">
                {!brokenAvatarIds[detailMentor.id] ? (
                  <img
                    src={resolveMentorPhoto(detailMentor)}
                    alt={localizedDetailMentor.name}
                    width={352}
                    height={352}
                    loading="eager" decoding="sync"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenAvatarIds((prev) => ({ ...prev, [detailMentor.id]: true }))
                    }
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-zinc-800 dark:to-zinc-900 text-black dark:text-white p-4">
                    <span className="text-4xl font-black tracking-tight">
                      {getInitials(localizedDetailMentor.name)}
                    </span>
                    <span className="text-xs font-semibold text-black/65 dark:text-white/70 mt-1 text-center">
                      {localizedDetailMentor.agency}
                    </span>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setDetailMentor(null)}
                aria-label={isEn ? 'Close profile' : 'Tutup profil'}
                className={`${roleTheme.iconButtonClass} absolute top-3 right-3 shadow-xs`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs kbelia-small-caps">
                  <span className={roleTheme.accentTextClass}>
                    {localizedDetailMentor.agency}
                  </span>
                  <span className="text-black/30 dark:text-white/30">·</span>
                  <span className="text-black/60 dark:text-white/65 tabular-nums">
                    {(detailMentor.activeMenteesCount ?? 0) > 0
                      ? `${detailMentor.activeMenteesCount} ${isEn ? 'youth guided' : 'belia dibimbing'}`
                      : (isEn ? 'No youth guided yet' : 'Belum Ada Belia')}
                  </span>
                </div>
                <h2
                  id="mentor-profile-modal-title"
                  className="text-xl sm:text-2xl font-extrabold text-black dark:text-white tracking-tight mt-1.5 text-balance"
                >
                  {localizedDetailMentor.name}
                </h2>
                <p className={`text-sm sm:text-base font-semibold mt-0.5 ${roleTheme.accentTextClass}`}>
                  {localizedDetailMentor.title}
                </p>
              </div>

              {/* Structured Facts Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-y border-slate-200 dark:border-zinc-700 py-4 text-sm">
                <div className="flex items-start gap-2.5">
                  <Building2 className="w-4 h-4 text-black/55 dark:text-white/60 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs kbelia-small-caps text-black/55 dark:text-white/60 block">
                      {isEn ? 'Agency' : 'Agensi'}
                    </span>
                    <span className="font-semibold text-black dark:text-white">
                      {localizedDetailMentor.agency}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-black/55 dark:text-white/60 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs kbelia-small-caps text-black/55 dark:text-white/60 block">
                      {isEn ? 'Active Youth' : 'Belia Dibimbing'}
                    </span>
                    <span className="font-semibold text-black dark:text-white tabular-nums">
                      {(detailMentor.activeMenteesCount ?? 0) > 0
                        ? `${detailMentor.activeMenteesCount} ${isEn ? 'youth entrepreneurs' : 'usahawan belia'}`
                        : (isEn ? 'No youth yet' : 'Belum Ada Belia')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs kbelia-small-caps text-black/55 dark:text-white/60">
                  {isEn ? 'Advisor Background & Bio' : 'Latar Belakang & Pengalaman'}
                </h3>
                <p className="text-sm sm:text-base text-black/75 dark:text-white/80 leading-relaxed whitespace-pre-line kbelia-prose">
                  {localizedDetailMentor.bio}
                </p>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xs kbelia-small-caps text-black/55 dark:text-white/60">
                  {isEn ? 'Areas of Expertise' : 'Bidang Kepakaran'}
                </h3>
                <p className="text-sm font-medium text-black dark:text-white leading-relaxed">
                  {localizedDetailMentor.expertise.join(' · ')}
                </p>
              </div>
            </div>

            <div className="px-5 sm:px-6 py-4 bg-slate-50 dark:bg-zinc-950/60 border-t border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setDetailMentor(null)}
                className={`${roleTheme.secondaryButtonClass} py-2 px-4 text-sm`}
              >
                {isEn ? 'Close' : 'Tutup'}
              </button>

              {activeSession?.mentorId === detailMentor.id ? (
                <span className="inline-flex items-center gap-1.5 py-2 px-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-black dark:text-white text-sm font-bold whitespace-nowrap">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{isEn ? 'Active Mentor' : 'Mentor Aktif'}</span>
                </span>
              ) : hasActiveSession ? (
                <span className="text-xs sm:text-sm font-medium text-black/65 dark:text-white/70">
                  {isEn
                    ? 'Cancel active appointment to switch mentor.'
                    : 'Batalkan temu janji aktif untuk menukar mentor.'}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const target = detailMentor;
                    setDetailMentor(null);
                    handleSelectMentor(target);
                  }}
                  className={`${roleTheme.primaryButtonClass} py-2.5 px-4 text-sm inline-flex items-center gap-2`}
                >
                  <span>{isEn ? 'Book Session' : 'Tempah Sesi'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
};
