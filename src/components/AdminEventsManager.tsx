import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Plus,
  X,
  Save,
  Loader2,
  Users,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  MapPin,
  Clock
} from 'lucide-react';
import { EventBooking, KelantanDistrict, YouthEvent } from '../types';
import {
  subscribeYouthEvents,
  saveYouthEventRecord,
  deleteYouthEventRecord,
  subscribeEventBookings,
  saveEventBookingRecord,
  deleteEventBookingRecord
} from '../services/dataService';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useConfirmDelete } from '../context/ConfirmDeleteContext';
import { showToast } from './ToastNotification';
import { PortalImage } from './PortalImage';
import { resolveEventImage } from '../utils/visualAssets';
import { ImageDropzone } from './ImageDropzone';
import { PaginationBar, usePagination } from './PaginationBar';
import { DEFAULT_SORT_VALUE, buildStandardSortOptions, compareText, sortRecords } from '../utils/sortUtils';
import { ModernDatePicker, ModernTimePicker } from './ModernDateTimePicker';
import { getRoleTheme } from '../utils/roleTheme';
import { localizeEventCategory, localizeEventDisplay } from '../utils/i18nHelpers';
import {
  GoogleWorkspaceSplitPane,
  SidePreviewEmptyState,
  SidePreviewHeader,
  SidePreviewMetricsStrip,
  WorkspaceHeaderCard,
  getWorkspaceActiveRowClass
} from './GoogleWorkspaceSplitPane';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { ActionButtonGroup } from './ReferenceTableKit';
import {
  BulkActionBar,
  CompactColumn,
  CompactDataTable,
  ListViewModeToggle,
  SideDetailDrawer,
  exportRowsToCsv,
  runBulkChunked,
  useBulkSelection,
  useListViewMode
} from './ScalableListKit';

const adminTheme = getRoleTheme('admin');

const DISTRICTS: KelantanDistrict[] = [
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

interface AdminEventsManagerProps {
  onRefresh?: () => void;
}

export const AdminEventsManager: React.FC<AdminEventsManagerProps> = ({ onRefresh }) => {
  const { user, isAdmin } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const { confirmDelete } = useConfirmDelete();

  const [subView, setSubView] = useState<'catalog' | 'bookings'>('catalog');
  const [events, setEvents] = useState<YouthEvent[]>([]);
  const [eventBookings, setEventBookings] = useState<EventBooking[]>([]);

  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<YouthEvent | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<YouthEvent['category']>('karnival');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('9.00 PG - 5.00 PTG');
  const [district, setDistrict] = useState<KelantanDistrict>('Kota Bharu');
  const [location, setLocation] = useState('');
  const [organizer, setOrganizer] = useState('Unit Keusahawanan Belia Kelantan');
  const [fee, setFee] = useState('Percuma');
  const [boothsAvailable, setBoothsAvailable] = useState('20');
  const [totalBooths, setTotalBooths] = useState('40');
  const [whatsappContact, setWhatsappContact] = useState('601120508890');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useModalDismiss(showEventModal, () => setShowEventModal(false), isSaving);

  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState<'all' | YouthEvent['category']>('all');
  const [catalogDistrictFilter, setCatalogDistrictFilter] = useState<'all' | KelantanDistrict>('all');
  const [catalogSortPreset, setCatalogSortPreset] = useState<string>(DEFAULT_SORT_VALUE);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [mobileCatalogOpen, setMobileCatalogOpen] = useState(false);

  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<'all' | 'booked' | 'cancelled'>('all');
  const [bookingSortPreset, setBookingSortPreset] = useState<string>(DEFAULT_SORT_VALUE);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [mobileBookingOpen, setMobileBookingOpen] = useState(false);
  const [eventDrawerOpen, setEventDrawerOpen] = useState(false);
  const [bookingDrawerOpen, setBookingDrawerOpen] = useState(false);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [viewMode, setViewMode] = useListViewMode('admin_events', 'split');

  const catalogSortOptions = useMemo(
    () =>
      buildStandardSortOptions(
        [
          { value: 'booths_desc', label: isEn ? 'Available Booths (Most)' : 'Kuota Kosong (Terbanyak)' },
          { value: 'district_asc', label: isEn ? 'District (A - Z)' : 'Daerah (A - Z)' },
          { value: 'category_asc', label: isEn ? 'Event Category (A - Z)' : 'Kategori Acara (A - Z)' }
        ],
        isEn,
        {
          asc: isEn ? 'Event Title (A - Z)' : 'Tajuk Acara (A - Z)',
          desc: isEn ? 'Event Title (Z - A)' : 'Tajuk Acara (Z - A)'
        }
      ),
    [isEn]
  );

  const bookingSortOptions = useMemo(
    () =>
      buildStandardSortOptions(
        [
          { value: 'event_asc', label: isEn ? 'Event Title (A - Z)' : 'Tajuk Acara (A - Z)' },
          { value: 'status_booked', label: isEn ? 'Status (Booked First)' : 'Status (Ditempah Dahulu)' }
        ],
        isEn,
        {
          asc: isEn ? 'Participant Name (A - Z)' : 'Nama Peserta (A - Z)',
          desc: isEn ? 'Participant Name (Z - A)' : 'Nama Peserta (Z - A)'
        }
      ),
    [isEn]
  );

  useEffect(() => {
    const unsubEvents = subscribeYouthEvents(setEvents);
    const unsubBookings = subscribeEventBookings(user?.uid, isAdmin, setEventBookings);
    return () => {
      unsubEvents();
      unsubBookings();
    };
  }, [user?.uid, isAdmin]);

  const filteredSortedEvents = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    const filtered = events.filter((evt) => {
      const display = localizeEventDisplay(evt, language);
      if (catalogCategoryFilter !== 'all' && evt.category !== catalogCategoryFilter) return false;
      if (catalogDistrictFilter !== 'all' && evt.district !== catalogDistrictFilter) return false;
      if (!q) return true;
      return (
        display.title.toLowerCase().includes(q) ||
        evt.title.toLowerCase().includes(q) ||
        display.location.toLowerCase().includes(q) ||
        evt.location.toLowerCase().includes(q) ||
        evt.district.toLowerCase().includes(q) ||
        evt.category.toLowerCase().includes(q)
      );
    });

    return sortRecords(filtered, {
      sortBy: catalogSortPreset,
      getName: (evt) => localizeEventDisplay(evt, language).title || '',
      customCompare: (a, b, mode) => {
        if (mode === 'booths_desc') return Number(b.boothsAvailable || 0) - Number(a.boothsAvailable || 0);
        if (mode === 'district_asc') return compareText(a.district, b.district);
        if (mode === 'category_asc') return compareText(localizeEventCategory(a.category, language), localizeEventCategory(b.category, language));
        return null;
      }
    });
  }, [events, catalogSearch, catalogCategoryFilter, catalogDistrictFilter, catalogSortPreset, language]);

  const filteredSortedBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    const filtered = eventBookings.filter((b) => {
      if (bookingStatusFilter !== 'all' && b.status !== bookingStatusFilter) return false;
      if (!q) return true;
      return (
        (b.userName || '').toLowerCase().includes(q) ||
        b.eventTitle.toLowerCase().includes(q) ||
        b.userId.toLowerCase().includes(q)
      );
    });

    return sortRecords(filtered, {
      sortBy: bookingSortPreset,
      getName: (b) => b.userName || b.eventTitle || '',
      customCompare: (a, b, mode) => {
        if (mode === 'event_asc') return compareText(a.eventTitle, b.eventTitle);
        if (mode === 'status_booked') return (a.status === 'booked' ? 0 : 1) - (b.status === 'booked' ? 0 : 1);
        return null;
      }
    });
  }, [eventBookings, bookingSearch, bookingStatusFilter, bookingSortPreset]);

  const catalogPagination = usePagination(
    filteredSortedEvents,
    7,
    [catalogSearch, catalogCategoryFilter, catalogDistrictFilter, catalogSortPreset, filteredSortedEvents.length],
    'admin_events_catalog'
  );

  const bookingsPagination = usePagination(
    filteredSortedBookings,
    7,
    [bookingSearch, bookingStatusFilter, bookingSortPreset, filteredSortedBookings.length],
    'admin_events_bookings'
  );

  const eventBulk = useBulkSelection(
    filteredSortedEvents,
    catalogPagination.paginatedItems,
    (evt) => evt.id,
    [catalogSearch, catalogCategoryFilter, catalogDistrictFilter, catalogSortPreset, subView]
  );

  const bookingBulk = useBulkSelection(
    filteredSortedBookings,
    bookingsPagination.paginatedItems,
    (b) => b.id,
    [bookingSearch, bookingStatusFilter, bookingSortPreset, subView]
  );

  const selectedEvent = useMemo(
    () =>
      filteredSortedEvents.find((e) => e.id === selectedEventId) ||
      catalogPagination.paginatedItems[0] ||
      filteredSortedEvents[0] ||
      null,
    [filteredSortedEvents, selectedEventId, catalogPagination.paginatedItems]
  );

  const selectedEventIndex = useMemo(
    () => (selectedEvent ? filteredSortedEvents.findIndex((e) => e.id === selectedEvent.id) : -1),
    [filteredSortedEvents, selectedEvent]
  );

  const navigateDrawerEvent = (delta: number) => {
    const nextIdx = selectedEventIndex + delta;
    if (nextIdx < 0 || nextIdx >= filteredSortedEvents.length) return;
    const nextEvt = filteredSortedEvents[nextIdx];
    setSelectedEventId(nextEvt.id);
    const targetPage = Math.floor(nextIdx / catalogPagination.pageSize) + 1;
    if (targetPage !== catalogPagination.currentPage) catalogPagination.setCurrentPage(targetPage);
  };

  const displaySelectedEvent = useMemo(
    () => (selectedEvent ? localizeEventDisplay(selectedEvent, language) : null),
    [selectedEvent, language]
  );

  const selectedBooking = useMemo(
    () =>
      filteredSortedBookings.find((b) => b.id === selectedBookingId) ||
      bookingsPagination.paginatedItems[0] ||
      filteredSortedBookings[0] ||
      null,
    [filteredSortedBookings, selectedBookingId, bookingsPagination.paginatedItems]
  );

  const selectedBookingIndex = useMemo(
    () => (selectedBooking ? filteredSortedBookings.findIndex((b) => b.id === selectedBooking.id) : -1),
    [filteredSortedBookings, selectedBooking]
  );

  const navigateDrawerBooking = (delta: number) => {
    const nextIdx = selectedBookingIndex + delta;
    if (nextIdx < 0 || nextIdx >= filteredSortedBookings.length) return;
    const nextBooking = filteredSortedBookings[nextIdx];
    setSelectedBookingId(nextBooking.id);
    const targetPage = Math.floor(nextIdx / bookingsPagination.pageSize) + 1;
    if (targetPage !== bookingsPagination.currentPage) bookingsPagination.setCurrentPage(targetPage);
  };

  const openCreateEvent = () => {
    setEditingEvent(null);
    setTitle('');
    setCategory('karnival');
    setDate(isEn ? '25 December 2026' : '25 Disember 2026');
    setTime(isEn ? '9:00 AM - 6:00 PM' : '9.00 PG - 6.00 PTG');
    setDistrict('Kota Bharu');
    setLocation('Dataran Muhammadi, Kota Bharu');
    setOrganizer(isEn ? 'Kelantan Youth Entrepreneurship Unit' : 'Unit Belia & Keusahawanan Kelantan');
    setFee(isEn ? 'Free' : 'Percuma');
    setBoothsAvailable('25');
    setTotalBooths('40');
    setWhatsappContact('601120508890');
    setDescription('');
    setImageUrl('');
    setShowEventModal(true);
  };

  const openEditEvent = (evt: YouthEvent) => {
    setEditingEvent(evt);
    setTitle(evt.title);
    setCategory(evt.category);
    setDate(evt.date);
    setTime(evt.time);
    setDistrict(evt.district);
    setLocation(evt.location);
    setOrganizer(evt.organizer);
    setFee(evt.fee);
    setBoothsAvailable(String(evt.boothsAvailable));
    setTotalBooths(String(evt.totalBooths));
    setWhatsappContact(evt.whatsappContact || '601120508890');
    setDescription(evt.description);
    setImageUrl(evt.imageUrl || '');
    setShowEventModal(true);
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setIsSaving(true);
    try {
      await saveYouthEventRecord({
        ...(editingEvent || {}),
        id: editingEvent?.id,
        title: title.trim(),
        category,
        date: date.trim(),
        time: time.trim(),
        district,
        location: location.trim(),
        organizer: organizer.trim(),
        fee: fee.trim(),
        boothsAvailable: Math.max(0, Number(boothsAvailable) || 0),
        totalBooths: Math.max(1, Number(totalBooths) || 20),
        whatsappContact: whatsappContact.trim(),
        description: description.trim(),
        imageUrl: imageUrl.trim() || undefined
      });
      showToast(
        editingEvent
          ? (isEn ? 'Event updated successfully!' : 'Acara berjaya dikemas kini!')
          : (isEn ? 'New youth event published!' : 'Acara belia baharu diterbitkan!'),
        'success'
      );
      setShowEventModal(false);
      setEditingEvent(null);
      onRefresh?.();
    } catch {
      showToast(isEn ? 'Failed to save event record.' : 'Gagal menyimpan rekod acara.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteEvent = async (evt: YouthEvent) => {
    const display = localizeEventDisplay(evt, language);
    try {
      await deleteYouthEventRecord(evt.id);
      showToast(
        isEn ? `Event "${display.title}" deleted.` : `Acara “${display.title}” berjaya dipadam.`,
        'info'
      );
      onRefresh?.();
    } catch {
      showToast(isEn ? 'Failed to delete event.' : 'Gagal memadam acara.', 'error');
    }
  };

  const handleBookingStatusChange = async (booking: EventBooking, nextStatus: 'booked' | 'cancelled') => {
    try {
      await saveEventBookingRecord(
        booking.eventId,
        booking.eventTitle,
        booking.userId,
        booking.userName || (isEn ? 'Youth Entrepreneur' : 'Usahawan Belia'),
        nextStatus
      );
      showToast(
        isEn
          ? `Booking status for ${booking.eventTitle} updated.`
          : `Status tempahan ${booking.eventTitle} dikemas kini.`,
        'success'
      );
      onRefresh?.();
    } catch {
      showToast(
        isEn ? 'Failed to update event booking status.' : 'Gagal mengemaskini status tempahan acara.',
        'error'
      );
    }
  };

  const handleDeleteBooking = async (booking: EventBooking) => {
    try {
      await deleteEventBookingRecord(booking.id);
      showToast(
        isEn ? 'Event booking record deleted.' : 'Rekod tempahan acara telah dipadam.',
        'info'
      );
      onRefresh?.();
    } catch {
      showToast(isEn ? 'Failed to delete booking record.' : 'Gagal memadam rekod tempahan.', 'error');
    }
  };

  const hasCatalogFilters = Boolean(
    catalogSearch.trim() ||
      catalogCategoryFilter !== 'all' ||
      catalogDistrictFilter !== 'all' ||
      catalogSortPreset !== DEFAULT_SORT_VALUE
  );

  const hasBookingFilters = Boolean(
    bookingSearch.trim() || bookingStatusFilter !== 'all' || bookingSortPreset !== DEFAULT_SORT_VALUE
  );

  const catalogFilterCount =
    (catalogCategoryFilter !== 'all' ? 1 : 0) +
    (catalogDistrictFilter !== 'all' ? 1 : 0) +
    (catalogSortPreset !== DEFAULT_SORT_VALUE ? 1 : 0);

  const bookingFilterCount =
    (bookingStatusFilter !== 'all' ? 1 : 0) +
    (bookingSortPreset !== DEFAULT_SORT_VALUE ? 1 : 0);

  const handleBulkExportEvents = () => {
    const rows = eventBulk.selectedItems.length > 0 ? eventBulk.selectedItems : filteredSortedEvents;
    exportRowsToCsv(
      'kbelia_acara',
      ['ID', isEn ? 'Title' : 'Tajuk', isEn ? 'Category' : 'Kategori', isEn ? 'District' : 'Daerah', isEn ? 'Date' : 'Tarikh', isEn ? 'Booths Left' : 'Baki Tapak', isEn ? 'Total Booths' : 'Jumlah Tapak', isEn ? 'Fee' : 'Yuran'],
      rows.map((evt) => {
        const disp = localizeEventDisplay(evt, language);
        return [evt.id, disp.title, localizeEventCategory(evt.category, language), disp.district, disp.date, evt.boothsAvailable, evt.totalBooths, disp.fee || 'Percuma'];
      })
    );
    showToast(isEn ? `Exported ${rows.length} event(s) to CSV.` : `${rows.length} acara dieksport ke CSV.`, 'success');
  };

  const handleBulkDeleteEvents = () => {
    if (eventBulk.selectedItems.length === 0) return;
    const targets = [...eventBulk.selectedItems];
    confirmDelete({
      itemName: isEn ? `${targets.length} selected events` : `${targets.length} acara dipilih`,
      itemType: isEn ? 'Bulk Event Delete' : 'Padam Acara Pukal',
      onConfirm: async () => {
        setIsBulkProcessing(true);
        try {
          const { succeeded, failed } = await runBulkChunked(targets, async (evt) => {
            await deleteYouthEventRecord(evt.id);
          });
          eventBulk.clearSelection();
          onRefresh?.();
          showToast(
            isEn ? `Deleted ${succeeded} event(s)${failed > 0 ? ` (${failed} failed)` : ''}.` : `${succeeded} acara dipadam${failed > 0 ? ` (${failed} gagal)` : ''}.`,
            failed > 0 ? 'warning' : 'success'
          );
        } finally {
          setIsBulkProcessing(false);
        }
      }
    });
  };

  const handleBulkBookingStatus = async (status: 'booked' | 'cancelled') => {
    const targets = bookingBulk.selectedItems.filter((b) => b.status !== status);
    if (targets.length === 0) return;
    setIsBulkProcessing(true);
    try {
      const { succeeded, failed } = await runBulkChunked(targets, async (b) => {
        await saveEventBookingRecord(
          b.eventId,
          b.eventTitle,
          b.userId,
          b.userName || (isEn ? 'Youth Entrepreneur' : 'Usahawan Belia'),
          status
        );
      });
      bookingBulk.clearSelection();
      onRefresh?.();
      showToast(
        isEn ? `Updated ${succeeded} booking(s)${failed > 0 ? ` (${failed} failed)` : ''}.` : `${succeeded} tempahan dikemas kini${failed > 0 ? ` (${failed} gagal)` : ''}.`,
        failed > 0 ? 'warning' : 'success'
      );
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkExportBookings = () => {
    const rows = bookingBulk.selectedItems.length > 0 ? bookingBulk.selectedItems : filteredSortedBookings;
    exportRowsToCsv(
      'kbelia_tempahan_acara',
      ['ID', isEn ? 'Participant' : 'Peserta', isEn ? 'Account ID' : 'ID Akaun', isEn ? 'Event' : 'Acara', isEn ? 'Status' : 'Status'],
      rows.map((b) => [b.id, b.userName || '', b.userId, b.eventTitle, b.status === 'booked' ? (isEn ? 'Booked' : 'Ditempah') : (isEn ? 'Cancelled' : 'Dibatalkan')])
    );
    showToast(isEn ? `Exported ${rows.length} booking(s) to CSV.` : `${rows.length} tempahan dieksport ke CSV.`, 'success');
  };

  const handleBulkDeleteBookings = () => {
    if (bookingBulk.selectedItems.length === 0) return;
    const targets = [...bookingBulk.selectedItems];
    confirmDelete({
      itemName: isEn ? `${targets.length} selected event bookings` : `${targets.length} tempahan acara dipilih`,
      itemType: isEn ? 'Bulk Booking Delete' : 'Padam Tempahan Pukal',
      onConfirm: async () => {
        setIsBulkProcessing(true);
        try {
          const { succeeded, failed } = await runBulkChunked(targets, async (b) => {
            await deleteEventBookingRecord(b.id);
          });
          bookingBulk.clearSelection();
          onRefresh?.();
          showToast(
            isEn ? `Deleted ${succeeded} booking(s)${failed > 0 ? ` (${failed} failed)` : ''}.` : `${succeeded} tempahan dipadam${failed > 0 ? ` (${failed} gagal)` : ''}.`,
            failed > 0 ? 'warning' : 'success'
          );
        } finally {
          setIsBulkProcessing(false);
        }
      }
    });
  };

  const eventColumns: CompactColumn<YouthEvent>[] = [
    {
      id: 'title',
      header: isEn ? 'Event' : 'Acara',
      render: (evt) => {
        const disp = localizeEventDisplay(evt, language);
        return (
          <div className="min-w-0">
            <p className="font-semibold text-black dark:text-white truncate max-w-[260px]">{disp.title}</p>
            <p className="text-[11px] text-black/55 dark:text-white/55 truncate max-w-[240px]">{disp.location}</p>
          </div>
        );
      }
    },
    {
      id: 'category',
      header: isEn ? 'Category' : 'Kategori',
      hideOnMobile: true,
      render: (evt) => <span className={`text-xs font-semibold ${adminTheme.accentTextClass}`}>{localizeEventCategory(evt.category, language)}</span>
    },
    {
      id: 'district',
      header: isEn ? 'District' : 'Daerah',
      hideBelowMd: true,
      render: (evt) => <span className="text-black/70 dark:text-white/75 whitespace-nowrap">{evt.district}</span>
    },
    {
      id: 'date',
      header: isEn ? 'Date' : 'Tarikh',
      hideOnMobile: true,
      render: (evt) => <span className="tabular-nums text-xs text-black/65 dark:text-white/65 whitespace-nowrap">{localizeEventDisplay(evt, language).date}</span>
    },
    {
      id: 'booths',
      header: isEn ? 'Booths Left' : 'Baki Tapak',
      align: 'right',
      render: (evt) => (
        <span className="font-mono text-xs font-semibold tabular-nums whitespace-nowrap">
          {evt.boothsAvailable} / {evt.totalBooths}
        </span>
      )
    }
  ];

  const bookingColumns: CompactColumn<EventBooking>[] = [
    {
      id: 'participant',
      header: isEn ? 'Participant' : 'Peserta',
      render: (b) => (
        <div className="min-w-0">
          <p className="font-semibold text-black dark:text-white truncate max-w-[200px]">{b.userName || (isEn ? 'Youth Entrepreneur' : 'Usahawan Belia')}</p>
          <p className="text-[11px] font-mono text-black/55 dark:text-white/55 truncate max-w-[180px]">{b.userId}</p>
        </div>
      )
    },
    {
      id: 'event',
      header: isEn ? 'Event' : 'Acara',
      render: (b) => <span className="text-black/80 dark:text-white/80 truncate block max-w-[260px]">{b.eventTitle}</span>
    },
    {
      id: 'status',
      header: isEn ? 'Status' : 'Status',
      align: 'right',
      render: (b) => (
        <span className={`text-xs font-semibold whitespace-nowrap ${b.status === 'booked' ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
          {b.status === 'booked' ? (isEn ? 'Booked' : 'Ditempah') : (isEn ? 'Cancelled' : 'Dibatalkan')}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-4 animate-dashboard-tab">
      {subView === 'catalog' ? (
        <WorkspaceHeaderCard
          role="admin"
          icon={<Calendar className="w-5 h-5" />}
          title={isEn ? 'Manage Events & Carnivals' : 'Urus Acara & Karnival'}
          subtitle={
            isEn
              ? 'Manage youth events, carnivals, workshops, and booth quotas.'
              : 'Urus senarai acara, karnival, bengkel serta kuota tapak jualan.'
          }
          rightActions={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSubView('catalog');
                  setMobileCatalogOpen(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer ${adminTheme.segmentedActiveClass}`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>{isEn ? 'Event List' : 'Senarai Acara'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubView('bookings');
                  setMobileBookingOpen(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer ${adminTheme.secondaryButtonClass}`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>{isEn ? 'Booth Bookings' : 'Tempahan Peserta'}</span>
              </button>
              <button
                type="button"
                onClick={openCreateEvent}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer ${adminTheme.primaryButtonClass}`}
              >
                <Plus className="w-4 h-4" />
                <span>{isEn ? 'Add' : 'Tambah'}</span>
              </button>
            </div>
          }
          searchValue={catalogSearch}
          onSearchChange={setCatalogSearch}
          searchPlaceholder={isEn ? 'Search event title or district...' : 'Cari tajuk acara atau daerah...'}
          filterCount={catalogFilterCount}
          onResetFilters={() => {
            setCatalogCategoryFilter('all');
            setCatalogDistrictFilter('all');
            setCatalogSortPreset(DEFAULT_SORT_VALUE);
          }}
          sortOptions={catalogSortOptions}
          sortValue={catalogSortPreset}
          onSortChange={setCatalogSortPreset}
          extraControls={
            <ListViewModeToggle role="admin" mode={viewMode} onChange={setViewMode} />
          }
          filterContent={
            <>
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                  {isEn ? 'Event Category' : 'Kategori Acara'}
                </label>
                <select
                  value={catalogCategoryFilter}
                  onChange={(e) => {
                    setCatalogCategoryFilter(e.target.value as 'all' | YouthEvent['category']);
                    setMobileCatalogOpen(false);
                  }}
                  className={`w-full px-3 py-2 rounded-xl text-sm font-medium cursor-pointer focus:outline-none ${adminTheme.inputClass}`}
                >
                  <option value="all">{isEn ? 'All Categories' : 'Semua Kategori'}</option>
                  <option value="karnival">{isEn ? 'Carnival' : 'Karnival'}</option>
                  <option value="bengkel">{isEn ? 'Workshop' : 'Bengkel'}</option>
                  <option value="pitching">Pitching</option>
                  <option value="expo">{isEn ? 'Expo' : 'Ekspo'}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                  {isEn ? 'District' : 'Daerah'}
                </label>
                <select
                  value={catalogDistrictFilter}
                  onChange={(e) => setCatalogDistrictFilter(e.target.value as 'all' | KelantanDistrict)}
                  className={`w-full px-3 py-2 rounded-xl text-sm font-medium cursor-pointer focus:outline-none ${adminTheme.inputClass}`}
                >
                  <option value="all">{isEn ? 'All Districts' : 'Semua Daerah'}</option>
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </>
          }
        />
      ) : (
        <WorkspaceHeaderCard
          role="admin"
          icon={<Users className="w-5 h-5" />}
          title={isEn ? 'Event & Carnival Booth Bookings' : 'Tempahan Tapak Acara & Karnival'}
          subtitle={
            isEn
              ? 'Review participant registrations and youth event booth reservation status.'
              : 'Semak penyertaan peserta serta status tempahan tapak acara belia.'
          }
          rightActions={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSubView('catalog');
                  setMobileCatalogOpen(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer ${adminTheme.secondaryButtonClass}`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>{isEn ? 'Event List' : 'Senarai Acara'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubView('bookings');
                  setMobileBookingOpen(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer ${adminTheme.segmentedActiveClass}`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>{isEn ? 'Booth Bookings' : 'Tempahan Peserta'}</span>
              </button>
              <button
                type="button"
                onClick={openCreateEvent}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer ${adminTheme.primaryButtonClass}`}
              >
                <Plus className="w-4 h-4" />
                <span>{isEn ? 'Add' : 'Tambah'}</span>
              </button>
            </div>
          }
          searchValue={bookingSearch}
          onSearchChange={setBookingSearch}
          searchPlaceholder={isEn ? 'Search participant, event, or ID...' : 'Cari peserta, acara atau ID...'}
          filterCount={bookingFilterCount}
          onResetFilters={() => {
            setBookingStatusFilter('all');
            setBookingSortPreset(DEFAULT_SORT_VALUE);
          }}
          sortOptions={bookingSortOptions}
          sortValue={bookingSortPreset}
          onSortChange={setBookingSortPreset}
          extraControls={
            <ListViewModeToggle role="admin" mode={viewMode} onChange={setViewMode} />
          }
          filterContent={
            <div>
              <span className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                {isEn ? 'Booking Status' : 'Status Tempahan'}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'all', label: isEn ? 'All' : 'Semua' },
                    { id: 'booked', label: isEn ? 'Booked' : 'Ditempah' },
                    { id: 'cancelled', label: isEn ? 'Cancelled' : 'Batal' }
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setBookingStatusFilter(opt.id);
                      setMobileBookingOpen(false);
                    }}
                    className={`px-2 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
                      bookingStatusFilter === opt.id
                        ? adminTheme.activeMiniBtnClass
                        : adminTheme.secondaryButtonClass
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          }
        />
      )}

      {subView === 'catalog' ? (
        <div className="space-y-4">
          <BulkActionBar
            role="admin"
            selectedCount={eventBulk.selectedCount}
            totalFilteredCount={filteredSortedEvents.length}
            allPageSelected={eventBulk.allPageSelected}
            allFilteredSelected={eventBulk.allFilteredSelected}
            onSelectAllFiltered={eventBulk.selectAllFiltered}
            onClearSelection={eventBulk.clearSelection}
            isProcessing={isBulkProcessing}
            onExportCsv={handleBulkExportEvents}
            actions={[
              {
                label: isEn ? 'Delete' : 'Padam',
                tone: 'danger',
                icon: <Trash2 className="w-3.5 h-3.5" />,
                onClick: handleBulkDeleteEvents
              }
            ]}
          />
          {filteredSortedEvents.length === 0 ? (
            <div className={`rounded-2xl border backdrop-blur-xs p-10 text-center space-y-2 ${adminTheme.surfaceClass}`}>
              <Calendar className="w-8 h-8 text-black/35 dark:text-white/35 mx-auto" />
              <p className="text-sm font-bold text-black dark:text-white kbelia-trim">
                {isEn
                  ? 'No youth entrepreneur events match this search or filter.'
                  : 'Tiada acara usahawan belia direkodkan bagi carian atau tapisan ini.'}
              </p>
              {hasCatalogFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setCatalogSearch('');
                    setCatalogCategoryFilter('all');
                    setCatalogDistrictFilter('all');
                    setCatalogSortPreset(DEFAULT_SORT_VALUE);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer ${adminTheme.secondaryButtonClass}`}
                >
                  {isEn ? 'Reset Filters' : 'Reset Filter'}
                </button>
              )}
            </div>
          ) : viewMode === 'compact' ? (
            <CompactDataTable
              role="admin"
              items={catalogPagination.paginatedItems}
              getId={(evt) => evt.id}
              columns={eventColumns}
              selectedRowId={eventDrawerOpen ? selectedEvent?.id : null}
              onRowClick={(evt) => {
                setSelectedEventId(evt.id);
                setEventDrawerOpen(true);
              }}
              selectable
              isChecked={eventBulk.isSelected}
              onToggleOne={eventBulk.toggleOne}
              allPageSelected={eventBulk.allPageSelected}
              somePageSelected={eventBulk.somePageSelected}
              onTogglePage={eventBulk.togglePage}
              footer={
                <PaginationBar
                  currentPage={catalogPagination.currentPage}
                  totalItems={catalogPagination.totalItems}
                  itemsPerPage={catalogPagination.pageSize}
                  onPageChange={catalogPagination.setCurrentPage}
                  onPageSizeChange={catalogPagination.setPageSize}
                  itemLabel={isEn ? 'events' : 'acara belia'}
                  accent="amber"
                />
              }
            />
          ) : (
            <GoogleWorkspaceSplitPane
              role="admin"
              mobileOpen={mobileCatalogOpen && Boolean(displaySelectedEvent)}
              onMobileClose={() => setMobileCatalogOpen(false)}
            mobileTitle={displaySelectedEvent?.title}
            leftHeader={
              <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-black/65 dark:text-white/70 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                <span>
                  {isEn
                    ? `${filteredSortedEvents.length} events displayed`
                    : `${filteredSortedEvents.length} acara dipaparkan`}
                </span>
                {hasCatalogFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setCatalogSearch('');
                      setCatalogCategoryFilter('all');
                      setCatalogDistrictFilter('all');
                      setCatalogSortPreset(DEFAULT_SORT_VALUE);
                    }}
                    className={`font-bold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                  >
                    {isEn ? 'Reset' : 'Reset'}
                  </button>
                )}
              </div>
            }
            leftContent={catalogPagination.paginatedItems.map((evt) => {
              const displayEvt = localizeEventDisplay(evt, language);
              const isSelected = selectedEvent?.id === evt.id;
              return (
                <div
                  key={evt.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setSelectedEventId(evt.id);
                    setMobileCatalogOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedEventId(evt.id);
                      setMobileCatalogOpen(true);
                    }
                  }}
                  className={`px-4 py-3.5 cursor-pointer transition-colors flex items-start gap-3 ${
                    isSelected ? getWorkspaceActiveRowClass('admin') : adminTheme.rowHoverClass
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl border overflow-hidden shrink-0 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                    <PortalImage
                      src={resolveEventImage(evt.category, evt.imageUrl)}
                      alt={displayEvt.title}
                      fallbackType="event"
                      fallbackLabel={localizeEventCategory(evt.category, language)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-black dark:text-white leading-snug kbelia-clamp-2 kbelia-trim">
                        {displayEvt.title}
                      </p>
                      <span className={`text-[11px] kbelia-small-caps shrink-0 ${adminTheme.accentTextClass}`}>
                        {localizeEventCategory(evt.category, language)}
                      </span>
                    </div>
                    <div className="text-xs text-black/65 dark:text-white/65 truncate tabular-nums">
                      {displayEvt.district} · {displayEvt.date} · {isEn ? `${evt.boothsAvailable} booths left` : `Baki ${evt.boothsAvailable} tapak`}
                    </div>
                  </div>
                </div>
              );
            })}
            leftFooter={
              <PaginationBar
                currentPage={catalogPagination.currentPage}
                totalItems={catalogPagination.totalItems}
                itemsPerPage={catalogPagination.pageSize}
                onPageChange={catalogPagination.setCurrentPage}
                onPageSizeChange={catalogPagination.setPageSize}
                itemLabel={isEn ? 'events' : 'acara belia'}
                accent="amber"
              />
            }
            rightContent={
              selectedEvent && displaySelectedEvent ? (
                <div>
                  <SidePreviewHeader
                    role="admin"
                    title={displaySelectedEvent.title}
                    status={
                      <span className={`px-2.5 py-0.5 rounded-lg text-[11px] kbelia-small-caps ${adminTheme.activeNavClass}`}>
                        {localizeEventCategory(selectedEvent.category, language)}
                      </span>
                    }
                    subtitle={displaySelectedEvent.organizer}
                    meta={
                      <>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {displaySelectedEvent.location} ({displaySelectedEvent.district})
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3.5 h-3.5" />
                          {displaySelectedEvent.date}
                        </span>
                      </>
                    }
                    actions={
                      <ActionButtonGroup
                        roleOverride="admin"
                        onEdit={() => openEditEvent(selectedEvent)}
                        editLabel={isEn ? 'Edit Event' : 'Sunting Acara'}
                        onDelete={() =>
                          confirmDelete({
                            itemName: displaySelectedEvent.title,
                            itemType: isEn ? 'Youth Event' : 'Acara Belia',
                            onConfirm: () => handleDeleteEvent(selectedEvent)
                          })
                        }
                        deleteLabel={isEn ? 'Delete Event' : 'Padam Acara'}
                      />
                    }
                  />

                  <div className="p-4 sm:p-5 space-y-4">
                    <div className={`w-full h-48 sm:h-56 rounded-xl overflow-hidden border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                      <PortalImage
                        src={resolveEventImage(selectedEvent.category, selectedEvent.imageUrl)}
                        alt={displaySelectedEvent.title}
                        fallbackType="event"
                        fallbackLabel={localizeEventCategory(selectedEvent.category, language)}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <SidePreviewMetricsStrip
                      role="admin"
                      columns={3}
                      items={[
                        { label: isEn ? 'Event Hours' : 'Waktu Program', value: displaySelectedEvent.time || '-' },
                        {
                          label: isEn ? 'Booth Quota' : 'Kuota Tapak',
                          value:
                            selectedEvent.boothsAvailable === 0
                              ? (isEn ? 'All booths booked' : 'Semua tapak penuh ditempah')
                              : isEn
                                ? `${selectedEvent.boothsAvailable} available (of ${selectedEvent.totalBooths})`
                                : `Baki ${selectedEvent.boothsAvailable} tapak kosong (kapasiti ${selectedEvent.totalBooths})`,
                          accent: true
                        },
                        { label: isEn ? 'Fee or Sponsorship' : 'Yuran atau Tajaan', value: displaySelectedEvent.fee || (isEn ? 'Free' : 'Percuma') }
                      ]}
                    />

                    <div className={`p-4 rounded-xl border space-y-2 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                      <span className="text-[11px] kbelia-small-caps text-slate-500 dark:text-stone-400 block">
                        {isEn ? 'Event Description' : 'Keterangan Acara'}
                      </span>
                      <p className="text-sm text-black/85 dark:text-white/90 leading-relaxed whitespace-pre-line kbelia-prose">
                        {displaySelectedEvent.description || (isEn ? 'No event description recorded.' : 'Tiada keterangan acara direkodkan.')}
                      </p>
                      {selectedEvent.whatsappContact && (
                        <p className="text-xs font-mono text-black/70 dark:text-white/75 pt-1">
                          {isEn ? 'Secretariat WhatsApp' : 'WhatsApp Urusetia'}: +{selectedEvent.whatsappContact}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <SidePreviewEmptyState
                  icon={<Calendar className="w-10 h-10" />}
                  title={isEn ? 'No Event Selected' : 'Tiada Acara Dipilih'}
                  description={isEn ? 'Event details, booth quota, and editing options will appear here.' : 'Maklumat acara, kuota tapak dan pilihan suntingan akan dipaparkan di sini.'}
                />
              )
            }
          />
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <BulkActionBar
            role="admin"
            selectedCount={bookingBulk.selectedCount}
            totalFilteredCount={filteredSortedBookings.length}
            allPageSelected={bookingBulk.allPageSelected}
            allFilteredSelected={bookingBulk.allFilteredSelected}
            onSelectAllFiltered={bookingBulk.selectAllFiltered}
            onClearSelection={bookingBulk.clearSelection}
            isProcessing={isBulkProcessing}
            onExportCsv={handleBulkExportBookings}
            actions={[
              {
                label: isEn ? 'Activate' : 'Aktifkan',
                tone: 'primary',
                icon: <CheckCircle2 className="w-3.5 h-3.5" />,
                onClick: () => handleBulkBookingStatus('booked')
              },
              {
                label: isEn ? 'Cancel' : 'Batal',
                tone: 'secondary',
                icon: <XCircle className="w-3.5 h-3.5" />,
                onClick: () => handleBulkBookingStatus('cancelled')
              },
              {
                label: isEn ? 'Delete' : 'Padam',
                tone: 'danger',
                icon: <Trash2 className="w-3.5 h-3.5" />,
                onClick: handleBulkDeleteBookings
              }
            ]}
          />
          {filteredSortedBookings.length === 0 ? (
            <div className={`rounded-2xl border backdrop-blur-xs p-10 text-center space-y-2 ${adminTheme.surfaceClass}`}>
              <Users className="w-8 h-8 text-black/35 dark:text-white/35 mx-auto" />
              <p className="text-sm font-bold text-black dark:text-white kbelia-trim">
                {isEn
                  ? 'No event booth booking records match this search or filter.'
                  : 'Belum ada rekod tempahan tapak acara bagi carian atau tapisan ini.'}
              </p>
              {hasBookingFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setBookingSearch('');
                    setBookingStatusFilter('all');
                    setBookingSortPreset(DEFAULT_SORT_VALUE);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer ${adminTheme.secondaryButtonClass}`}
                >
                  {isEn ? 'Reset Filters' : 'Reset Filter'}
                </button>
              )}
            </div>
          ) : viewMode === 'compact' ? (
            <CompactDataTable
              role="admin"
              items={bookingsPagination.paginatedItems}
              getId={(b) => b.id}
              columns={bookingColumns}
              selectedRowId={bookingDrawerOpen ? selectedBooking?.id : null}
              onRowClick={(b) => {
                setSelectedBookingId(b.id);
                setBookingDrawerOpen(true);
              }}
              selectable
              isChecked={bookingBulk.isSelected}
              onToggleOne={bookingBulk.toggleOne}
              allPageSelected={bookingBulk.allPageSelected}
              somePageSelected={bookingBulk.somePageSelected}
              onTogglePage={bookingBulk.togglePage}
              footer={
                <PaginationBar
                  currentPage={bookingsPagination.currentPage}
                  totalItems={bookingsPagination.totalItems}
                  itemsPerPage={bookingsPagination.pageSize}
                  onPageChange={bookingsPagination.setCurrentPage}
                  onPageSizeChange={bookingsPagination.setPageSize}
                  itemLabel={isEn ? 'participant bookings' : 'tempahan peserta'}
                  accent="amber"
                />
              }
            />
          ) : (
            <GoogleWorkspaceSplitPane
              role="admin"
              mobileOpen={mobileBookingOpen && Boolean(selectedBooking)}
              onMobileClose={() => setMobileBookingOpen(false)}
          mobileTitle={selectedBooking?.userName || selectedBooking?.eventTitle}
          leftHeader={
            <div className={`px-4 py-2.5 border-b flex items-center justify-between text-xs font-semibold text-black/65 dark:text-white/70 ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
              <span>
                {isEn
                  ? `${filteredSortedBookings.length} bookings displayed`
                  : `${filteredSortedBookings.length} tempahan dipaparkan`}
              </span>
              {hasBookingFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setBookingSearch('');
                    setBookingStatusFilter('all');
                    setBookingSortPreset(DEFAULT_SORT_VALUE);
                  }}
                  className={`font-bold hover:underline cursor-pointer ${adminTheme.accentTextClass}`}
                >
                  {isEn ? 'Reset' : 'Reset'}
                </button>
              )}
            </div>
          }
          leftContent={bookingsPagination.paginatedItems.map((b) => {
            const isSelected = selectedBooking?.id === b.id;
            return (
              <div
                key={b.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setSelectedBookingId(b.id);
                  setMobileBookingOpen(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedBookingId(b.id);
                    setMobileBookingOpen(true);
                  }
                }}
                className={`px-4 py-3.5 cursor-pointer transition-colors flex items-start gap-3 ${
                  isSelected ? getWorkspaceActiveRowClass('admin') : adminTheme.rowHoverClass
                }`}
              >
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${adminTheme.activeMiniBtnClass}`}>
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-black dark:text-white leading-snug truncate kbelia-trim">
                      {b.userName || (isEn ? 'Youth Entrepreneur' : 'Usahawan Belia')}
                    </p>
                    <span
                      className={`text-[11px] font-bold shrink-0 px-2 py-0.5 rounded-lg ${
                        b.status === 'booked'
                          ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {b.status === 'booked'
                        ? (isEn ? 'Booked' : 'Ditempah')
                        : (isEn ? 'Cancelled' : 'Dibatalkan')}
                    </span>
                  </div>
                  <p className="text-xs text-black/65 dark:text-white/65 truncate">
                    {b.eventTitle} · <span className="font-mono">{b.userId}</span>
                  </p>
                </div>
              </div>
            );
          })}
          leftFooter={
            <PaginationBar
              currentPage={bookingsPagination.currentPage}
              totalItems={bookingsPagination.totalItems}
              itemsPerPage={bookingsPagination.pageSize}
              onPageChange={bookingsPagination.setCurrentPage}
              onPageSizeChange={bookingsPagination.setPageSize}
              itemLabel={isEn ? 'participant bookings' : 'tempahan peserta'}
              accent="amber"
            />
          }
          rightContent={
            selectedBooking ? (
              <div>
                <SidePreviewHeader
                  role="admin"
                  media={
                    <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${adminTheme.activeMiniBtnClass}`}>
                      <Users className="w-5 h-5" />
                    </div>
                  }
                  title={selectedBooking.userName || (isEn ? 'Youth Entrepreneur' : 'Usahawan Belia')}
                  status={
                    <span
                      className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${
                        selectedBooking.status === 'booked'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {selectedBooking.status === 'booked'
                        ? (isEn ? 'Booked' : 'Ditempah')
                        : (isEn ? 'Cancelled' : 'Dibatalkan')}
                    </span>
                  }
                  subtitle={selectedBooking.eventTitle}
                  meta={<span className="font-mono">{isEn ? 'Participant ID' : 'ID Peserta'}: {selectedBooking.userId}</span>}
                  actions={
                    <ActionButtonGroup
                      roleOverride="admin"
                      primaryActions={[
                        {
                          label: selectedBooking.status === 'booked'
                            ? (isEn ? 'Cancel Booking' : 'Batal Tempahan')
                            : (isEn ? 'Activate Booking' : 'Aktifkan Tempahan'),
                          icon:
                            selectedBooking.status === 'booked' ? (
                              <XCircle className="w-3.5 h-3.5" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ),
                          tone: selectedBooking.status === 'booked' ? 'danger' : 'primary',
                          onClick: () =>
                            handleBookingStatusChange(
                              selectedBooking,
                              selectedBooking.status === 'booked' ? 'cancelled' : 'booked'
                            )
                        }
                      ]}
                      onDelete={() =>
                        confirmDelete({
                          itemName: `${selectedBooking.userName || (isEn ? 'Participant' : 'Peserta')} - ${selectedBooking.eventTitle}`,
                          itemType: isEn ? 'Event Booth Booking' : 'Tempahan Tapak Acara',
                          onConfirm: () => handleDeleteBooking(selectedBooking)
                        })
                      }
                      deleteLabel={isEn ? 'Delete Booking' : 'Padam Tempahan'}
                    />
                  }
                />

                <div className="p-4 sm:p-5 space-y-4">
                  <SidePreviewMetricsStrip
                    role="admin"
                    columns={3}
                    items={[
                      { label: isEn ? 'Participant Name' : 'Nama Peserta', value: selectedBooking.userName || (isEn ? 'Youth Entrepreneur' : 'Usahawan Belia') },
                      { label: isEn ? 'Account ID' : 'ID Akaun', value: selectedBooking.userId, mono: true },
                      {
                        label: isEn ? 'Booking Status' : 'Status Tempahan',
                        value: selectedBooking.status === 'booked'
                          ? (isEn ? 'Booked (Active)' : 'Ditempah (Aktif)')
                          : (isEn ? 'Cancelled' : 'Dibatalkan'),
                        accent: selectedBooking.status === 'booked'
                      }
                    ]}
                  />

                  <div className={`p-4 rounded-xl border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                    <span className="text-[11px] kbelia-small-caps text-slate-500 dark:text-stone-400 block mb-1">
                      {isEn ? 'Booked Event' : 'Acara Ditempah'}
                    </span>
                    <p className="text-sm font-semibold text-black dark:text-white kbelia-trim">
                      {selectedBooking.eventTitle}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <SidePreviewEmptyState
                icon={<Users className="w-10 h-10" />}
                title={isEn ? 'No Booking Selected' : 'Tiada Tempahan Dipilih'}
                description={isEn ? 'Participant booking details will appear here.' : 'Butiran tempahan peserta akan dipaparkan di sini.'}
              />
            )
          }
        />
          )}
        </div>
      )}

      <SideDetailDrawer
        role="admin"
        open={subView === 'catalog' && viewMode === 'compact' && eventDrawerOpen && Boolean(selectedEvent && displaySelectedEvent)}
        onClose={() => setEventDrawerOpen(false)}
        title={displaySelectedEvent?.title}
        positionIndex={selectedEventIndex >= 0 ? selectedEventIndex : undefined}
        totalCount={filteredSortedEvents.length}
        canPrev={selectedEventIndex > 0}
        canNext={selectedEventIndex >= 0 && selectedEventIndex < filteredSortedEvents.length - 1}
        onPrev={() => navigateDrawerEvent(-1)}
        onNext={() => navigateDrawerEvent(1)}
      >
        {selectedEvent && displaySelectedEvent && (
          <div>
            <SidePreviewHeader
              role="admin"
              title={displaySelectedEvent.title}
              subtitle={displaySelectedEvent.organizer}
              meta={<span>{displaySelectedEvent.location} ({displaySelectedEvent.district}) · {displaySelectedEvent.date}</span>}
              actions={
                <ActionButtonGroup
                  roleOverride="admin"
                  onEdit={() => {
                    setEventDrawerOpen(false);
                    openEditEvent(selectedEvent);
                  }}
                  editLabel={isEn ? 'Edit Event' : 'Sunting Acara'}
                  onDelete={() =>
                    confirmDelete({
                      itemName: displaySelectedEvent.title,
                      itemType: isEn ? 'Youth Event' : 'Acara Belia',
                      onConfirm: () => handleDeleteEvent(selectedEvent)
                    })
                  }
                  deleteLabel={isEn ? 'Delete Event' : 'Padam Acara'}
                />
              }
            />
            <div className="p-4 sm:p-5 space-y-4">
              <div className={`w-full h-44 rounded-xl overflow-hidden border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                <PortalImage
                  src={resolveEventImage(selectedEvent.category, selectedEvent.imageUrl)}
                  alt={displaySelectedEvent.title}
                  fallbackType="event"
                  fallbackLabel={localizeEventCategory(selectedEvent.category, language)}
                  className="w-full h-full object-cover"
                />
              </div>
              <SidePreviewMetricsStrip
                role="admin"
                columns={3}
                items={[
                  { label: isEn ? 'Hours' : 'Waktu', value: displaySelectedEvent.time || '-' },
                  { label: isEn ? 'Booths Left' : 'Baki Tapak', value: `${selectedEvent.boothsAvailable} / ${selectedEvent.totalBooths}`, accent: true },
                  { label: isEn ? 'Fee' : 'Yuran', value: displaySelectedEvent.fee || (isEn ? 'Free' : 'Percuma') }
                ]}
              />
              <div className={`p-4 rounded-xl border ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
                <p className="text-sm text-black/85 dark:text-white/90 leading-relaxed whitespace-pre-line">
                  {displaySelectedEvent.description || (isEn ? 'No event description recorded.' : 'Tiada keterangan acara direkodkan.')}
                </p>
              </div>
            </div>
          </div>
        )}
      </SideDetailDrawer>

      <SideDetailDrawer
        role="admin"
        open={subView === 'bookings' && viewMode === 'compact' && bookingDrawerOpen && Boolean(selectedBooking)}
        onClose={() => setBookingDrawerOpen(false)}
        title={selectedBooking?.userName || selectedBooking?.eventTitle}
        positionIndex={selectedBookingIndex >= 0 ? selectedBookingIndex : undefined}
        totalCount={filteredSortedBookings.length}
        canPrev={selectedBookingIndex > 0}
        canNext={selectedBookingIndex >= 0 && selectedBookingIndex < filteredSortedBookings.length - 1}
        onPrev={() => navigateDrawerBooking(-1)}
        onNext={() => navigateDrawerBooking(1)}
      >
        {selectedBooking && (
          <div>
            <SidePreviewHeader
              role="admin"
              title={selectedBooking.userName || (isEn ? 'Youth Entrepreneur' : 'Usahawan Belia')}
              subtitle={selectedBooking.eventTitle}
              meta={<span className="font-mono">{selectedBooking.userId}</span>}
              actions={
                <ActionButtonGroup
                  roleOverride="admin"
                  primaryActions={[
                    {
                      label: selectedBooking.status === 'booked' ? (isEn ? 'Cancel' : 'Batal') : (isEn ? 'Activate' : 'Aktifkan'),
                      tone: selectedBooking.status === 'booked' ? 'danger' : 'primary',
                      onClick: () =>
                        handleBookingStatusChange(selectedBooking, selectedBooking.status === 'booked' ? 'cancelled' : 'booked')
                    }
                  ]}
                  onDelete={() =>
                    confirmDelete({
                      itemName: `${selectedBooking.userName || 'Peserta'} - ${selectedBooking.eventTitle}`,
                      itemType: isEn ? 'Event Booth Booking' : 'Tempahan Tapak Acara',
                      onConfirm: () => handleDeleteBooking(selectedBooking)
                    })
                  }
                  deleteLabel={isEn ? 'Delete Booking' : 'Padam Tempahan'}
                />
              }
            />
            <div className="p-4 sm:p-5 space-y-4">
              <SidePreviewMetricsStrip
                role="admin"
                columns={3}
                items={[
                  { label: isEn ? 'Participant' : 'Peserta', value: selectedBooking.userName || '-' },
                  { label: isEn ? 'Account ID' : 'ID Akaun', value: selectedBooking.userId, mono: true },
                  {
                    label: isEn ? 'Status' : 'Status',
                    value: selectedBooking.status === 'booked' ? (isEn ? 'Booked' : 'Ditempah') : (isEn ? 'Cancelled' : 'Dibatalkan'),
                    accent: selectedBooking.status === 'booked'
                  }
                ]}
              />
            </div>
          </div>
        )}
      </SideDetailDrawer>

      {/* Add / Edit Youth Event Modal */}
      {showEventModal && (
        <div
          className="fixed inset-0 z-[9990] flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => !isSaving && setShowEventModal(false)}
        >
          <div
            className={`animate-popover-enter relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border shadow-2xl ${adminTheme.surfaceClass}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`sticky top-0 z-10 border-b px-5 py-3.5 flex items-center justify-between ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${adminTheme.activeMiniBtnClass}`}>
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-black dark:text-white">
                    {editingEvent
                      ? (isEn ? 'Edit Youth Event Details' : 'Edit Maklumat Acara Belia')
                      : (isEn ? 'Add New Youth Event' : 'Tambah Acara Belia Baharu')}
                  </h3>
                  <p className="text-[0.875rem] text-black/70 dark:text-white/75">
                    {isEn
                      ? 'Changes sync live to all youth entrepreneurs.'
                      : 'Perubahan disegerakkan secara langsung kepada semua usahawan belia.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !isSaving && setShowEventModal(false)}
                aria-label={isEn ? 'Close' : 'Tutup'}
                className={adminTheme.iconButtonClass}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="p-4 sm:p-5 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Event Title *' : 'Tajuk Acara *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={isEn ? 'Example: Kelantan Youth Entrepreneur Carnival' : 'Contoh: Karnival Usahawan Belia Kelantan'}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Category' : 'Kategori'}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as YouthEvent['category'])}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm cursor-pointer focus:outline-none ${adminTheme.inputClass}`}
                  >
                    <option value="karnival">{isEn ? 'Sales Carnival' : 'Karnival Jualan'}</option>
                    <option value="bengkel">{isEn ? 'Certification Workshop' : 'Bengkel Pensijilan'}</option>
                    <option value="pitching">{isEn ? 'Pitching & Demo Day' : 'Pitching & Demo Day'}</option>
                    <option value="expo">{isEn ? 'Expo & Crafts' : 'Ekspo & Kraf'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'District' : 'Daerah'}
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value as KelantanDistrict)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm cursor-pointer focus:outline-none ${adminTheme.inputClass}`}
                  >
                    {DISTRICTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Date' : 'Tarikh'}
                  </label>
                  <ModernDatePicker
                    value={date}
                    onChange={setDate}
                    valueFormat="malay-date"
                    allowRange
                    placeholder={isEn ? 'Select date or range' : 'Pilih tarikh atau julat'}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Time' : 'Masa'}
                  </label>
                  <ModernTimePicker
                    value={time}
                    onChange={setTime}
                    mode="range"
                    allowRangeToggle
                    formatStyle="12h-pg"
                    defaultDurationMinutes={480}
                    placeholder={isEn ? 'Select event hours' : 'Pilih waktu acara'}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Location' : 'Lokasi'}
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Organizer' : 'Penganjur'}
                  </label>
                  <input
                    type="text"
                    value={organizer}
                    onChange={(e) => setOrganizer(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Fee or Sponsorship' : 'Yuran atau Tajaan'}
                  </label>
                  <input
                    type="text"
                    value={fee}
                    onChange={(e) => setFee(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Available Booths' : 'Tapak Kosong'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={boothsAvailable}
                    onChange={(e) => setBoothsAvailable(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-mono focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Total Booths' : 'Jumlah Tapak'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={totalBooths}
                    onChange={(e) => setTotalBooths(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-mono focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Organizer WhatsApp Number' : 'Nombor WhatsApp Penganjur'}
                  </label>
                  <input
                    type="text"
                    value={whatsappContact}
                    onChange={(e) => setWhatsappContact(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-mono focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                    {isEn ? 'Event Description' : 'Keterangan Acara'}
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none ${adminTheme.inputClass}`}
                  />
                </div>

                <div className="sm:col-span-2">
                  <ImageDropzone
                    label={isEn ? 'Event Poster' : 'Poster Acara'}
                    value={imageUrl}
                    onChange={(val) => setImageUrl(val)}
                    aspectRatio="16:9"
                  />
                </div>
              </div>

              <div className={`flex flex-col-reverse sm:flex-row justify-end items-center gap-3 pt-4 border-t ${adminTheme.dividerClass}`}>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setShowEventModal(false)}
                  className={`w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer ${adminTheme.secondaryButtonClass}`}
                >
                  {isEn ? 'Cancel' : 'Batal'}
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className={`w-full sm:w-auto px-6 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 ${adminTheme.primaryButtonClass}`}
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>
                    {isSaving
                      ? (isEn ? 'Saving...' : 'Menyimpan...')
                      : editingEvent
                        ? (isEn ? 'Save' : 'Simpan')
                        : (isEn ? 'Publish' : 'Terbit')}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
