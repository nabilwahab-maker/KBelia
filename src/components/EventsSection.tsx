import React, { useState, useEffect } from 'react';
import { 
  Bookmark,
  Calendar, 
  Clock, 
  Store, 
  Check, 
  MessageCircle, 
  X,
  XCircle, 
  AlertTriangle,
  MapPin
} from 'lucide-react';
import { YouthEvent } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import {
  INITIAL_YOUTH_EVENTS,
  loadLocalEventBookings,
  saveEventBookingRecord,
  subscribeEventBookings,
  subscribeYouthEvents
} from '../services/dataService';
import { showToast } from './ToastNotification';
import { PortalImage } from './PortalImage';
import { resolveEventImage } from '../utils/visualAssets';
import { ReferenceTableToolbar } from './ReferenceTableKit';
import { PaginationBar, usePagination } from './PaginationBar';
import { DEFAULT_SORT_VALUE, buildStandardSortOptions, sortRecords } from '../utils/sortUtils';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { AcronymText } from './TypographyPrimitives';
import { Tooltip } from './MotionPrimitives';
import { localizeEventDisplay, localizeEventCategory, localizeDistrict } from '../utils/i18nHelpers';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { useBookmarks } from '../hooks/useBookmarks';
import { CardHeaderSvgEmblem } from './PortalSvgArtwork';
import { LivingNumber } from './LivingNumber';
import { PortalLinearProgress } from './PortalProgressBar';

const MONTH_MAP: Record<string, number> = {
  januari: 0, january: 0, jan: 0,
  februari: 1, february: 1, feb: 1,
  mac: 2, march: 2, mar: 2,
  april: 3, apr: 3,
  mei: 4, may: 4,
  jun: 5, june: 5,
  julai: 6, july: 6, jul: 6,
  ogos: 7, august: 7, aug: 7,
  september: 8, sept: 8, sep: 8,
  oktober: 9, october: 9, okt: 9, oct: 9,
  november: 10, nov: 10,
  disember: 11, december: 11, dis: 11, dec: 11
};

const parseEventEndDate = (dateStr?: string): Date | null => {
  if (!dateStr) return null;
  const trimmed = dateStr.trim();
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]), 23, 59, 59, 999);
  }
  const slashMatch = trimmed.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (slashMatch) {
    return new Date(Number(slashMatch[3]), Number(slashMatch[2]) - 1, Number(slashMatch[1]), 23, 59, 59, 999);
  }
  const lower = trimmed.toLowerCase();
  const textMatch = lower.match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})(?!.*\d{4})/);
  if (textMatch) {
    const day = Number(textMatch[1]);
    const month = MONTH_MAP[textMatch[2]];
    const year = Number(textMatch[3]);
    if (month !== undefined && !Number.isNaN(day) && !Number.isNaN(year)) {
      return new Date(year, month, day, 23, 59, 59, 999);
    }
  }
  return null;
};

const isEventEnded = (dateStr?: string): boolean => {
  const endDate = parseEventEndDate(dateStr);
  if (!endDate) return false;
  return endDate.getTime() < Date.now();
};

const getEventCategoryLabel = (category: string, isEn: boolean): string => {
  switch (category) {
    case 'karnival':
      return isEn ? 'Carnival & Expo' : 'Karnival Jualan';
    case 'bengkel':
      return isEn ? 'Workshop & Training' : 'Bengkel Pensijilan';
    case 'pitching':
      return isEn ? 'Pitching & Demo Day' : 'Bidaan Pelabur';
    case 'expo':
      return isEn ? 'Expo & Craft Fair' : 'Ekspo & Kraf';
    default:
      return localizeEventCategory(category, isEn ? 'en' : 'ms');
  }
};

export const EventsSection: React.FC = () => {
  const { language } = useLanguage();
  const { user, userProfile, firebaseAuthUid, isAdmin, isMentor, openLoginModal } = useAuth();
  const isEn = language === 'en';
  const roleTheme = getRoleTheme(getDashboardRole(isAdmin, isMentor));

  const [events, setEvents] = useState<YouthEvent[]>(INITIAL_YOUTH_EVENTS);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'full' | 'ended'>('all');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>(DEFAULT_SORT_VALUE);
  const { bookmarks, isBookmarked, toggleBookmark } = useBookmarks(user?.uid);
  const [bookedEvents, setBookedEvents] = useState<string[]>(() => {
    if (!user?.uid) return [];
    return loadLocalEventBookings(user.uid)
      .filter(b => b.status === 'booked')
      .map(b => b.eventId);
  });
  const [eventToCancel, setEventToCancel] = useState<YouthEvent | null>(null);
  const cancelModalDismiss = useModalDismiss(Boolean(eventToCancel), () => setEventToCancel(null));

  useEffect(() => {
    const unsubEvents = subscribeYouthEvents(setEvents);
    return () => unsubEvents();
  }, [firebaseAuthUid]);

  useEffect(() => {
    if (!user?.uid) {
      setBookedEvents([]);
      return;
    }
    const unsub = subscribeEventBookings(user.uid, isAdmin, (records) => {
      const ids = records
        .filter(b => b.userId === user.uid && b.status === 'booked')
        .map(b => b.eventId);
      setBookedEvents(ids);
    });
    return () => unsub();
  }, [user?.uid, isAdmin, firebaseAuthUid]);

  const handleBookBooth = async (evt: YouthEvent) => {
    const ended = isEventEnded(evt.date);
    const alreadyBooked = bookedEvents.includes(evt.id);
    const remaining = Math.max(0, evt.boothsAvailable - (alreadyBooked ? 1 : 0));

    if (ended) {
      showToast(
        isEn ? 'This event has already ended and bookings are closed.' : 'Acara ini telah selesai dan tempahan slot telah ditutup.',
        'warning'
      );
      return;
    }
    if (remaining <= 0 && !alreadyBooked) {
      showToast(
        isEn ? 'All stall slots for this event are currently full.' : 'Semua slot gerai bagi acara ini telah penuh.',
        'warning'
      );
      return;
    }
    if (!user?.uid) {
      openLoginModal();
      return;
    }
    if (alreadyBooked) {
      showToast(isEn ? 'You have already registered for this event!' : 'Anda telah pun berdaftar untuk acara ini!');
      return;
    }
    setBookedEvents(prev => [...prev, evt.id]);
    try {
      await saveEventBookingRecord(
        evt.id,
        evt.title,
        user.uid,
        userProfile?.fullName || user.displayName || 'Usahawan Belia',
        'booked'
      );
      showToast(isEn ? `Successfully registered for: ${evt.title}` : `Pendaftaran slot gerai bagi: ${evt.title} berjaya!`);
    } catch {
      setBookedEvents(prev => prev.filter(id => id !== evt.id));
      showToast(isEn ? 'Failed to register booth. Please try again.' : 'Gagal mendaftar slot gerai. Sila cuba lagi.');
    }
  };

  const handleCancelBooking = async (eventId: string, eventTitle: string) => {
    if (!user?.uid) return;
    setBookedEvents(prev => prev.filter(id => id !== eventId));
    try {
      await saveEventBookingRecord(
        eventId,
        eventTitle,
        user.uid,
        userProfile?.fullName || user.displayName || 'Usahawan Belia',
        'cancelled'
      );
      showToast(isEn ? `Registration cancelled for: ${eventTitle}` : `Pendaftaran untuk ${eventTitle} telah dibatalkan.`);
    } catch {
      showToast(isEn ? 'Failed to cancel registration.' : 'Gagal membatalkan pendaftaran acara.');
    } finally {
      setEventToCancel(null);
    }
  };

  const sortOptions = buildStandardSortOptions(
    [
      { value: 'event_date_asc', label: isEn ? 'Event Date (Nearest)' : 'Tarikh Acara (Terdekat)' },
      { value: 'booths_desc', label: isEn ? 'Open Booths (Most)' : 'Tapak Kosong (Terbanyak)' }
    ],
    isEn,
    {
      asc: isEn ? 'Event Title (A - Z)' : 'Tajuk Acara (A - Z)',
      desc: isEn ? 'Event Title (Z - A)' : 'Tajuk Acara (Z - A)'
    }
  );

  const localizedEvents = React.useMemo(
    () => events.map((evt) => localizeEventDisplay(evt, language)),
    [events, language]
  );

  const savedEventCount = localizedEvents.filter((evt) => bookmarks.events.includes(evt.id)).length;

  const handleToggleEventBookmark = (evt: YouthEvent) => {
    const added = toggleBookmark('events', evt.id);
    showToast(
      added
        ? isEn ? 'Saved to your bookmarks' : 'Disimpan ke senarai'
        : isEn ? 'Removed from bookmarks' : 'Dibuang daripada simpanan',
      'success'
    );
  };

  const filteredEvents = sortRecords(
    localizedEvents.filter((evt, idx) => {
      const rawEvt = events[idx] || evt;
      const isBooked = bookedEvents.includes(evt.id);
      const remaining = Math.max(0, evt.boothsAvailable - (isBooked ? 1 : 0));
      const ended = isEventEnded(rawEvt.date || evt.date);
      const full = !ended && remaining <= 0;

      if (showSavedOnly && !bookmarks.events.includes(evt.id)) return false;
      const matchCat = selectedCategory === 'all' || evt.category === selectedCategory;
      const matchDist = selectedDistrict === 'all' || evt.district === selectedDistrict;
      const matchAvailability =
        availabilityFilter === 'all'
          ? true
          : availabilityFilter === 'ended'
          ? ended
          : availabilityFilter === 'full'
          ? full
          : !ended && remaining > 0;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        evt.title.toLowerCase().includes(q) ||
        rawEvt.title.toLowerCase().includes(q) ||
        evt.location.toLowerCase().includes(q) ||
        evt.organizer.toLowerCase().includes(q) ||
        evt.district.toLowerCase().includes(q);
      return matchCat && matchDist && matchAvailability && matchSearch;
    }),
    {
      sortBy,
      getName: (evt) => evt.title || '',
      customCompare: (a, b, mode) => {
        if (mode === 'event_date_asc') {
          const da = parseEventEndDate(a.date)?.getTime() || Number.MAX_SAFE_INTEGER;
          const db = parseEventEndDate(b.date)?.getTime() || Number.MAX_SAFE_INTEGER;
          return da - db;
        }
        if (mode === 'booths_desc') {
          const remA = isEventEnded(a.date) ? -1 : Math.max(0, a.boothsAvailable - (bookedEvents.includes(a.id) ? 1 : 0));
          const remB = isEventEnded(b.date) ? -1 : Math.max(0, b.boothsAvailable - (bookedEvents.includes(b.id) ? 1 : 0));
          return remB - remA;
        }
        return null;
      }
    }
  );

  const pagination = usePagination(filteredEvents, 7, [
    searchQuery,
    selectedCategory,
    selectedDistrict,
    availabilityFilter,
    showSavedOnly,
    sortBy,
    filteredEvents.length
  ]);

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedDistrict !== 'all' ? 1 : 0) +
    (availabilityFilter !== 'all' ? 1 : 0) +
    (showSavedOnly ? 1 : 0) +
    (sortBy !== DEFAULT_SORT_VALUE ? 1 : 0);

  // Compute Main Featured Event (nearest open event still accepting stall bookings) & 3 nearest upcoming highlights
  const eventsByNearestDate = [...localizedEvents].sort((a, b) => {
    const da = parseEventEndDate(a.date)?.getTime() ?? Number.MAX_SAFE_INTEGER;
    const db = parseEventEndDate(b.date)?.getTime() ?? Number.MAX_SAFE_INTEGER;
    return da - db;
  });

  const featuredEvent: YouthEvent | null =
    eventsByNearestDate.find((evt) => {
      const isBooked = bookedEvents.includes(evt.id);
      const remaining = Math.max(0, evt.boothsAvailable - (isBooked ? 1 : 0));
      return !isEventEnded(evt.date) && remaining > 0;
    }) ||
    eventsByNearestDate.find((evt) => !isEventEnded(evt.date)) ||
    eventsByNearestDate[0] ||
    null;

  const nonFeaturedEvents = featuredEvent
    ? eventsByNearestDate.filter((evt) => evt.id !== featuredEvent.id)
    : [];

  const upcomingHighlightEvents: YouthEvent[] = [
    ...nonFeaturedEvents.filter((evt) => !isEventEnded(evt.date)),
    ...nonFeaturedEvents.filter((evt) => isEventEnded(evt.date))
  ].slice(0, 3);

  const dashboardRole = getDashboardRole(isAdmin, isMentor);

  return (
    <div className="w-full space-y-4 animate-dashboard-tab">
      {/* Slim Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <CardHeaderSvgEmblem kind="eventsCalendar" role={dashboardRole} className="w-10 h-10" />
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-black dark:text-white kbelia-trim">
              {isEn ? 'Events & Carnivals' : 'Acara & Karnival'}
            </h1>
            <p className="text-xs sm:text-sm text-black/65 dark:text-white/70 mt-0.5 truncate">
              {isEn
                ? 'Reserve sales booths, entrepreneur workshops, and trade expos across Kelantan.'
                : 'Daftar tapak jualan karnival, bengkel keusahawanan dan ekspo perniagaan belia di seluruh Kelantan.'}
            </p>
          </div>
        </div>
      </div>

      {/* Sorotan Utama Kompak & 3 Acara Terdekat Akan Datang */}
      {featuredEvent && (() => {
        const isFeaturedBooked = bookedEvents.includes(featuredEvent.id);
        const featuredRemaining = Math.max(0, featuredEvent.boothsAvailable - (isFeaturedBooked ? 1 : 0));
        const featuredEnded = isEventEnded(featuredEvent.date);
        const featuredFull = !featuredEnded && !isFeaturedBooked && featuredRemaining <= 0;
        const featuredBlocked = isFeaturedBooked || featuredEnded || featuredFull;
        const occupancyPercent = featuredEvent.totalBooths > 0
          ? Math.min(100, Math.max(0, Math.round(((featuredEvent.totalBooths - featuredRemaining) / featuredEvent.totalBooths) * 100)))
          : 0;

        return (
          <div className="space-y-3">
            {/* 1. Compact Horizontal Featured Event */}
            <div
              style={{ '--stagger': 0, '--kbelia-sheen-duration': '11.5s' } as React.CSSProperties}
              className="animate-dashboard-card kbelia-motion-sheen-card kbelia-motion-sheen-emerald group relative rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 hover:border-blue-400/80 dark:hover:border-blue-500/70 shadow-2xs overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                {/* Medium Thumbnail Left */}
                <div className="lg:col-span-4 relative h-40 sm:h-44 lg:h-auto lg:min-h-[172px] lg:max-h-[196px] overflow-hidden bg-slate-100 dark:bg-zinc-800">
                  <PortalImage
                    src={resolveEventImage(featuredEvent.category, featuredEvent.imageUrl)}
                    alt={featuredEvent.title}
                    fallbackType="event"
                    fallbackLabel={featuredEvent.category}
                    className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02] ${featuredEnded ? 'grayscale opacity-75' : ''}`}
                  />
                </div>

                {/* Compact Event Details & Actions Right */}
                <div className="lg:col-span-8 p-3.5 sm:p-4 flex flex-col justify-between gap-2.5">
                  <div className="space-y-1.5">
                    <div className={`flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold ${roleTheme.accentTextClass}`}>
                      <span className="kbelia-small-caps">{isEn ? 'Featured Event' : 'Acara Pilihan'}</span>
                      <span className="text-black/30 dark:text-white/30" aria-hidden="true">·</span>
                      <span>{getEventCategoryLabel(featuredEvent.category, isEn)}</span>
                      <span className="text-black/30 dark:text-white/30" aria-hidden="true">·</span>
                      <span className="tabular-nums text-black/70 dark:text-white/75">{featuredEvent.date}</span>
                      <span className="text-black/30 dark:text-white/30" aria-hidden="true">·</span>
                      <span className={`inline-flex items-center gap-1.5 ${
                        isFeaturedBooked
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : featuredEnded
                          ? 'text-slate-600 dark:text-zinc-400'
                          : featuredFull
                          ? 'text-rose-700 dark:text-rose-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}>
                        {!isFeaturedBooked && !featuredEnded && !featuredFull && (
                          <span
                            className="kbelia-motion-live-ring w-1.5 h-1.5 rounded-full bg-current shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        {isFeaturedBooked
                          ? (isEn ? 'Booked' : 'Ditempah')
                          : featuredEnded
                          ? (isEn ? 'Ended' : 'Selesai')
                          : featuredFull
                          ? (isEn ? 'Full' : 'Penuh')
                          : (isEn ? 'Open' : 'Dibuka')}
                      </span>
                    </div>

                    <h2
                      title={featuredEvent.title}
                      className="font-display text-base sm:text-lg font-extrabold tracking-tight leading-snug text-black dark:text-white kbelia-clamp-2 kbelia-trim"
                    >
                      <AcronymText text={featuredEvent.title} />
                    </h2>

                    <p className="text-xs sm:text-sm text-black/70 dark:text-white/75 leading-relaxed kbelia-clamp-2 kbelia-prose">
                      <AcronymText text={featuredEvent.description} />
                    </p>

                    <div className="pt-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-black/70 dark:text-white/75 tabular-nums">
                      <span className="inline-flex items-center gap-1 truncate max-w-full">
                        <MapPin className={`w-3.5 h-3.5 shrink-0 ${roleTheme.accentTextClass}`} />
                        <span className="truncate">{featuredEvent.location} ({featuredEvent.district})</span>
                      </span>
                      <span className="font-semibold whitespace-nowrap">
                        {isEn ? (
                          <>
                            <LivingNumber value={featuredRemaining} role={dashboardRole} /> stalls left
                          </>
                        ) : (
                          <>
                            Baki <LivingNumber value={featuredRemaining} role={dashboardRole} /> tapak
                          </>
                        )}{' '}
                        · {featuredEvent.fee}
                      </span>
                    </div>
                    <PortalLinearProgress
                      value={occupancyPercent}
                      role={dashboardRole}
                      tone={featuredFull ? 'danger' : 'role'}
                      variant="compact"
                      ariaLabel={isEn ? 'Event booth occupancy' : 'Kadar tempahan tapak acara'}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800">
                    <button
                      type="button"
                      onClick={() => !featuredBlocked && handleBookBooth(featuredEvent)}
                      disabled={featuredBlocked}
                      className={`py-1.5 px-3.5 text-xs sm:text-sm font-bold rounded-xl transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                        isFeaturedBooked
                          ? 'bg-emerald-50 text-black border border-emerald-300 dark:bg-emerald-950/40 dark:text-white dark:border-emerald-800 cursor-default'
                          : featuredEnded
                          ? 'bg-slate-100 text-black/60 border border-slate-200 dark:bg-zinc-800 dark:text-white/60 dark:border-zinc-700 cursor-not-allowed'
                          : featuredFull
                          ? 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800 cursor-not-allowed'
                          : `${roleTheme.primaryButtonClass} shadow-xs`
                      }`}
                    >
                      {isFeaturedBooked ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Booked' : 'Ditempah'}</span>
                        </>
                      ) : featuredEnded ? (
                        <>
                          <Clock className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Ended' : 'Selesai'}</span>
                        </>
                      ) : featuredFull ? (
                        <>
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Full' : 'Penuh'}</span>
                        </>
                      ) : (
                        <>
                          <Store className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Book' : 'Tempah'}</span>
                        </>
                      )}
                    </button>

                    {isFeaturedBooked && !featuredEnded && (
                      <button
                        type="button"
                        onClick={() => setEventToCancel(featuredEvent)}
                        className={`py-1.5 px-3 text-xs sm:text-sm ${roleTheme.dangerOutlineButtonClass}`}
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Cancel' : 'Batal'}</span>
                      </button>
                    )}

                    <a
                      href={`https://wa.me/${featuredEvent.whatsappContact}?text=${encodeURIComponent(
                        isEn
                          ? `Hello Organizer, I am interested in ${featuredEvent.title}`
                          : `Salam Penganjur, saya berminat dengan ${featuredEvent.title}`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className={`py-1.5 px-3 text-xs sm:text-sm inline-flex items-center gap-1.5 ${roleTheme.secondaryButtonClass}`}
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Contact' : 'Hubungi'}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Sorotan 3 Acara Akan Datang (Kompak) */}
            {upcomingHighlightEvents.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <h2 className="text-base sm:text-lg font-extrabold text-black dark:text-white tracking-tight">
                    {isEn ? 'Upcoming Event Highlights' : 'Sorotan Acara Akan Datang'}
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
                  {upcomingHighlightEvents.map((evt, idx) => {
                    const isBooked = bookedEvents.includes(evt.id);
                    const remainingBooths = Math.max(0, evt.boothsAvailable - (isBooked ? 1 : 0));
                    const ended = isEventEnded(evt.date);
                    const full = !ended && !isBooked && remainingBooths <= 0;
                    const bookingBlocked = isBooked || ended || full;

                    return (
                      <div
                        key={evt.id}
                        style={{ '--stagger': idx + 1 } as React.CSSProperties}
                        className="animate-dashboard-card group relative flex flex-col justify-between rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 hover:border-blue-400/80 dark:hover:border-blue-500/70 shadow-2xs overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <div className="relative h-32 sm:h-36 overflow-hidden bg-slate-100 dark:bg-zinc-800 border-b border-slate-100 dark:border-zinc-800">
                          <PortalImage
                            src={resolveEventImage(evt.category, evt.imageUrl)}
                            alt={evt.title}
                            fallbackType="event"
                            fallbackLabel={evt.category}
                            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${ended ? 'grayscale opacity-75' : ''}`}
                          />
                        </div>

                        <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold text-black/65 dark:text-white/70 tabular-nums">
                              <span className={roleTheme.accentTextClass}>
                                {getEventCategoryLabel(evt.category, isEn)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{evt.date}</span>
                            </div>

                            <h3
                              title={evt.title}
                              className="text-[0.9375rem] font-bold text-black dark:text-white leading-snug kbelia-clamp-2 kbelia-trim"
                            >
                              <AcronymText text={evt.title} />
                            </h3>

                            <div className="space-y-1 text-xs text-black/70 dark:text-white/75 tabular-nums">
                              <div className="flex items-center gap-1 min-w-0">
                                <MapPin className="w-3.5 h-3.5 text-black/50 dark:text-white/55 shrink-0" />
                                <span className="truncate" title={`${evt.location} (${evt.district})`}>
                                  {evt.location} ({evt.district})
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span className={`inline-flex items-center gap-1 font-semibold ${
                                  ended
                                    ? 'text-black/60 dark:text-white/60'
                                    : full
                                    ? 'text-rose-700 dark:text-rose-400'
                                    : 'text-emerald-700 dark:text-emerald-400'
                                }`}>
                                  <Store className="w-3.5 h-3.5 shrink-0" />
                                  <span>
                                    {isEn ? (
                                      <>
                                        <LivingNumber value={remainingBooths} role={dashboardRole} revealOnScroll /> stalls left
                                      </>
                                    ) : (
                                      <>
                                        Baki <LivingNumber value={remainingBooths} role={dashboardRole} revealOnScroll /> tapak
                                      </>
                                    )}
                                  </span>
                                </span>
                                <span className="text-black/65 dark:text-white/70 truncate max-w-[115px]" title={evt.fee}>
                                  {evt.fee}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-2.5 border-t border-slate-100 dark:border-zinc-800">
                            <button
                              type="button"
                              onClick={() => !bookingBlocked && handleBookBooth(evt)}
                              disabled={bookingBlocked}
                              className={`flex-1 py-1.5 px-3 text-xs sm:text-sm font-bold rounded-xl transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                                isBooked
                                  ? 'bg-emerald-50 text-black border border-emerald-300 dark:bg-emerald-950/40 dark:text-white dark:border-emerald-800 cursor-default'
                                  : ended
                                  ? 'bg-slate-100 text-black/60 border border-slate-200 dark:bg-zinc-800 dark:text-white/60 dark:border-zinc-700 cursor-not-allowed'
                                  : full
                                  ? 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800 cursor-not-allowed'
                                  : `${roleTheme.primaryButtonClass} shadow-xs`
                              }`}
                            >
                              {isBooked ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  <span>{isEn ? 'Booked' : 'Ditempah'}</span>
                                </>
                              ) : ended ? (
                                <>
                                  <Clock className="w-3.5 h-3.5" />
                                  <span>{isEn ? 'Ended' : 'Selesai'}</span>
                                </>
                              ) : full ? (
                                <>
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>{isEn ? 'Full' : 'Penuh'}</span>
                                </>
                              ) : (
                                <>
                                  <Store className="w-3.5 h-3.5" />
                                  <span>{isEn ? 'Book' : 'Tempah'}</span>
                                </>
                              )}
                            </button>

                            {isBooked && !ended && (
                              <button
                                type="button"
                                onClick={() => setEventToCancel(evt)}
                                className={`py-1.5 px-2.5 text-xs ${roleTheme.dangerOutlineButtonClass}`}
                                title={isEn ? 'Cancel registration' : 'Batal pendaftaran'}
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>{isEn ? 'Cancel' : 'Batal'}</span>
                              </button>
                            )}

                            <a
                              href={`https://wa.me/${evt.whatsappContact}?text=${encodeURIComponent(
                                isEn
                                  ? `Hello Organizer, I am interested in ${evt.title}`
                                  : `Salam Penganjur, saya berminat dengan ${evt.title}`
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className={roleTheme.iconButtonClass}
                              title={isEn ? 'WhatsApp Organizer' : 'WhatsApp Penganjur'}
                              aria-label={isEn ? 'WhatsApp Organizer' : 'WhatsApp Penganjur'}
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* Acara & Karnival: Carian, Penapis Bersepadu, Senarai Baris & Halaman Bernombor */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-slate-200 dark:border-zinc-700 shadow-2xs overflow-visible">
        <ReferenceTableToolbar
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder={isEn ? 'Search event title or location...' : 'Cari tajuk acara atau lokasi...'}
          filterCount={activeFilterCount}
          onResetFilters={() => {
            setSelectedCategory('all');
            setSelectedDistrict('all');
            setAvailabilityFilter('all');
            setShowSavedOnly(false);
            setSortBy(DEFAULT_SORT_VALUE);
          }}
          sortOptions={sortOptions}
          sortValue={sortBy}
          onSortChange={setSortBy}
          sortLabel={isEn ? 'Sort By' : 'Susun Mengikut'}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowSavedOnly((prev) => !prev)}
              aria-pressed={showSavedOnly}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                showSavedOnly
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                  : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 shrink-0 ${showSavedOnly ? 'fill-current' : ''}`} />
              <span>{isEn ? 'Saved' : 'Disimpan'}</span>
              <span className="tabular-nums">({savedEventCount})</span>
            </button>
          }
          filterContent={
            <>
              <div>
                <label className="block text-[0.8125rem] font-bold text-black/70 dark:text-white/75 mb-1.5">
                  {isEn ? 'Category' : 'Kategori Acara'}
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 text-black dark:text-white cursor-pointer"
                >
                  <option value="all">{isEn ? 'All Event Types' : 'Semua Kategori'}</option>
                  <option value="karnival">{isEn ? 'Carnivals & Expos' : 'Karnival Jualan'}</option>
                  <option value="bengkel">{isEn ? 'Workshops & Training' : 'Bengkel Pensijilan'}</option>
                  <option value="pitching">{isEn ? 'Pitching & Demo Day' : 'Bidaan Pelabur'}</option>
                  <option value="expo">{isEn ? 'Pop-up Flea Market' : 'Pasar Lambak & Kraf'}</option>
                </select>
              </div>

              <div>
                <label className="block text-[0.8125rem] font-bold text-black/70 dark:text-white/75 mb-1.5">
                  {isEn ? 'District' : 'Daerah'}
                </label>
                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 text-black dark:text-white cursor-pointer"
                >
                  <option value="all">{isEn ? 'Across Kelantan' : 'Seluruh Kelantan'}</option>
                  <option value="Kota Bharu">Kota Bharu</option>
                  <option value="Bachok">Bachok</option>
                  <option value="Pasir Mas">Pasir Mas</option>
                  <option value="Tumpat">Tumpat</option>
                  <option value="Tanah Merah">Tanah Merah</option>
                  <option value="Machang">Machang</option>
                  <option value="Pasir Puteh">Pasir Puteh</option>
                  <option value="Kuala Krai">Kuala Krai</option>
                  <option value="Gua Musang">Gua Musang</option>
                  <option value="Jeli">Jeli</option>
                </select>
              </div>

              <div>
                <label className="block text-[0.8125rem] font-bold text-black/70 dark:text-white/75 mb-1.5">
                  {isEn ? 'Availability Status' : 'Status Ketersediaan'}
                </label>
                <select
                  value={availabilityFilter}
                  onChange={(e) => setAvailabilityFilter(e.target.value as 'all' | 'available' | 'full' | 'ended')}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 text-black dark:text-white cursor-pointer"
                >
                  <option value="all">{isEn ? 'All Statuses' : 'Semua Status'}</option>
                  <option value="available">{isEn ? 'Available to Book' : 'Tersedia Ditempah'}</option>
                  <option value="full">{isEn ? 'Slots Full' : 'Slot Penuh'}</option>
                  <option value="ended">{isEn ? 'Ended' : 'Telah Selesai'}</option>
                </select>
              </div>
            </>
          }
        />

        {filteredEvents.length === 0 ? (
          <div className="text-center py-12 px-4">
            <Calendar className="w-10 h-10 text-black/35 dark:text-white/35 mx-auto mb-3" />
            <p className="text-sm font-bold text-black dark:text-white">
              {showSavedOnly
                ? isEn
                  ? 'No saved events yet'
                  : 'Tiada acara yang disimpan lagi'
                : isEn
                ? 'No events match your filter'
                : 'Tiada acara sepadan ditemui'}
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-col divide-y divide-slate-200 dark:divide-zinc-700">
              {pagination.paginatedItems.map((evt) => {
                const isBooked = bookedEvents.includes(evt.id);
                const remainingBooths = Math.max(0, evt.boothsAvailable - (isBooked ? 1 : 0));
                const ended = isEventEnded(evt.date);
                const full = !ended && !isBooked && remainingBooths <= 0;
                const bookingBlocked = isBooked || ended || full;

                return (
                  <div
                    key={evt.id}
                    className="kbelia-table-row p-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <div className="w-24 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 shrink-0">
                        <PortalImage
                          src={resolveEventImage(evt.category, evt.imageUrl)}
                          alt={evt.title}
                          fallbackType="event"
                          fallbackLabel={evt.category}
                          className={`w-full h-full object-cover ${ended ? 'grayscale opacity-75' : ''}`}
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <h3
                            title={evt.title}
                            className="text-sm sm:text-base font-bold text-black dark:text-white kbelia-clamp-2 kbelia-trim"
                          >
                            <AcronymText text={evt.title} />
                          </h3>
                          {ended ? (
                            <span className="px-2 py-0.5 rounded-md text-[0.8125rem] font-bold border shrink-0 bg-slate-100 text-black/75 border-slate-300 dark:bg-zinc-800 dark:text-white/80 dark:border-zinc-600">
                              {isEn ? 'Ended' : 'Telah Selesai'}
                            </span>
                          ) : full ? (
                            <span className="px-2 py-0.5 rounded-md text-[0.8125rem] font-bold border shrink-0 bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800">
                              {isEn ? 'Slots Full' : 'Slot Penuh'}
                            </span>
                          ) : (
                            <span
                              className={`px-2 py-0.5 rounded-md text-[0.8125rem] font-bold border shrink-0 ${
                                isBooked
                                  ? 'bg-emerald-50 text-black border-emerald-300 dark:bg-emerald-950/60 dark:text-white dark:border-emerald-700'
                                  : 'bg-amber-50 text-black border-amber-200 dark:bg-amber-950/60 dark:text-white dark:border-amber-800/70'
                              }`}
                            >
                              {isBooked ? (isEn ? 'Booked' : 'Berdaftar') : getEventCategoryLabel(evt.category, isEn)}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-black/70 dark:text-white/75 truncate tabular-nums">
                          {evt.date} · {evt.location} ({localizeDistrict(evt.district, language)}) ·{' '}
                          {isEn ? `${remainingBooths} stalls left` : `Baki ${remainingBooths} tapak`} · {evt.fee}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => handleToggleEventBookmark(evt)}
                        aria-label={
                          isBookmarked('events', evt.id)
                            ? isEn ? 'Remove bookmark' : 'Buang simpanan'
                            : isEn ? 'Save event' : 'Simpan acara'
                        }
                        aria-pressed={isBookmarked('events', evt.id)}
                        className={`w-9 h-9 rounded-xl border inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                          isBookmarked('events', evt.id)
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-400'
                            : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-500 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${isBookmarked('events', evt.id) ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => !bookingBlocked && handleBookBooth(evt)}
                        disabled={bookingBlocked}
                        className={`py-2 px-3.5 text-sm font-bold rounded-xl transition-colors inline-flex items-center gap-1.5 shrink-0 ${
                          isBooked
                            ? 'bg-emerald-50 text-black border border-emerald-300 dark:bg-emerald-950/40 dark:text-white dark:border-emerald-800 cursor-default'
                            : ended
                            ? 'bg-slate-100 text-black/60 border border-slate-200 dark:bg-zinc-800 dark:text-white/60 dark:border-zinc-700 cursor-not-allowed'
                            : full
                            ? 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800 cursor-not-allowed'
                            : `${roleTheme.primaryButtonClass} shadow-xs`
                        }`}
                      >
                        {isBooked ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Booked' : 'Ditempah'}</span>
                          </>
                        ) : ended ? (
                          <>
                            <Clock className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Ended' : 'Selesai'}</span>
                          </>
                        ) : full ? (
                          <>
                            <XCircle className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Full' : 'Penuh'}</span>
                          </>
                        ) : (
                          <>
                            <Store className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Book' : 'Tempah'}</span>
                          </>
                        )}
                      </button>

                      {isBooked && !ended && (
                        <Tooltip side="top" content={isEn ? 'Cancel event registration' : 'Batal pendaftaran acara ini'}>
                          <button
                            type="button"
                            onClick={() => setEventToCancel(evt)}
                            className={`py-2 px-3 text-sm ${roleTheme.dangerOutlineButtonClass}`}
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Cancel' : 'Batal'}</span>
                          </button>
                        </Tooltip>
                      )}

                      <Tooltip side="top" content={isEn ? 'WhatsApp Organizer' : 'WhatsApp Penganjur'}>
                        <a
                          href={`https://wa.me/${evt.whatsappContact}?text=${encodeURIComponent(
                            isEn
                              ? `Hello Organizer, I am interested in ${evt.title}`
                              : `Salam Penganjur, saya berminat dengan ${evt.title}`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className={roleTheme.iconButtonClass}
                          aria-label={isEn ? 'WhatsApp Organizer' : 'WhatsApp Penganjur'}
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                      </Tooltip>
                    </div>
                  </div>
                );
              })}
            </div>

            <PaginationBar
              currentPage={pagination.currentPage}
              totalItems={pagination.totalItems}
              itemsPerPage={7}
              onPageChange={pagination.setCurrentPage}
              itemLabel={isEn ? 'events' : 'acara'}
            />
          </>
        )}
      </div>

      {/* Confirmation Modal for Cancelling Event Registration */}
      {eventToCancel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in"
          onClick={cancelModalDismiss.handleBackdropClick}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-2xl border border-slate-300 dark:border-slate-600 space-y-4 animate-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-black dark:text-white/75 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-bold text-black dark:text-white">
                    {isEn ? 'Cancel Registration Confirmation' : 'Pengesahan Batal Pendaftaran'}
                  </h3>
                  <p className="text-[0.9375rem] text-black dark:text-white mt-1 leading-relaxed">
                    {isEn
                      ? `Are you sure you want to cancel your registration for “${eventToCancel.title}”? Your booth reservation will be released to other youth entrepreneurs.`
                      : `Adakah anda pasti mahu membatalkan pendaftaran acara bagi “${eventToCancel.title}”? Slot ini akan dilepaskan semula untuk usahawan belia lain.`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEventToCancel(null)}
                aria-label={isEn ? 'Close' : 'Tutup'}
                className={roleTheme.iconButtonClass}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-sm space-y-1.5">
              <div className="flex justify-between">
                <span className="text-black/70 dark:text-white/75">{isEn ? 'Event:' : 'Acara:'}</span>
                <span className="font-bold text-black dark:text-white truncate max-w-[200px]">{eventToCancel.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-black/70 dark:text-white/75">{isEn ? 'Date:' : 'Tarikh:'}</span>
                <span className="font-semibold text-black dark:text-white">{eventToCancel.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-black/70 dark:text-white/75">{isEn ? 'Location:' : 'Lokasi:'}</span>
                <span className="text-black dark:text-white truncate max-w-[200px]">{eventToCancel.location}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEventToCancel(null)}
                className={`px-4 py-2 text-sm ${roleTheme.secondaryButtonClass}`}
              >
                {isEn ? 'Keep' : 'Tutup'}
              </button>
              <button
                type="button"
                onClick={() => handleCancelBooking(eventToCancel.id, eventToCancel.title)}
                className={`px-4 py-2 text-sm shadow-xs ${roleTheme.dangerButtonClass}`}
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>{isEn ? 'Yes, Cancel' : 'Ya, Batal'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
