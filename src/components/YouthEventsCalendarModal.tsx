import React, { useEffect, useState } from 'react';
import { 
  Calendar, 
  X, 
  MapPin, 
  Check
} from 'lucide-react';
import { showToast } from './ToastNotification';
import { useAuth } from '../context/AuthContext';
import {
  INITIAL_YOUTH_EVENTS,
  loadLocalEventBookings,
  saveEventBookingRecord,
  subscribeEventBookings,
  subscribeYouthEvents
} from '../services/dataService';
import { YouthEvent } from '../types';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { useLanguage } from '../context/LanguageContext';
import { localizeDistrict, localizeEventDisplay } from '../utils/i18nHelpers';
import { useModalDismiss } from '../hooks/useModalDismiss';

interface YouthEventsCalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const YouthEventsCalendarModal: React.FC<YouthEventsCalendarModalProps> = ({
  isOpen,
  onClose
}) => {
  const { user, userProfile, isAdmin, isMentor, openLoginModal } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const roleTheme = getRoleTheme(getDashboardRole(isAdmin, isMentor));
  const [events, setEvents] = useState<YouthEvent[]>(INITIAL_YOUTH_EVENTS);
  const [bookedEvents, setBookedEvents] = useState<string[]>(() => {
    if (!user?.uid) return [];
    return loadLocalEventBookings(user.uid)
      .filter(b => b.status === 'booked')
      .map(b => b.eventId);
  });

  useEffect(() => {
    if (!isOpen) return;
    const unsubEvents = subscribeYouthEvents(setEvents);
    return () => unsubEvents();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !user?.uid) {
      if (!user?.uid) setBookedEvents([]);
      return;
    }
    const unsub = subscribeEventBookings(user.uid, isAdmin, (records) => {
      const ids = records
        .filter(b => b.userId === user.uid && b.status === 'booked')
        .map(b => b.eventId);
      setBookedEvents(ids);
    });
    return () => unsub();
  }, [isOpen, user?.uid, isAdmin]);

  const { handleBackdropClick } = useModalDismiss(isOpen, onClose);

  if (!isOpen) return null;

  const toggleEventBooking = async (eventId: string, eventTitle: string) => {
    if (!user?.uid) {
      openLoginModal();
      return;
    }
    const isBooked = bookedEvents.includes(eventId);
    const nextStatus = isBooked ? 'cancelled' : 'booked';
    setBookedEvents(prev =>
      isBooked ? prev.filter(id => id !== eventId) : [...prev, eventId]
    );
    try {
      await saveEventBookingRecord(
        eventId,
        eventTitle,
        user.uid,
        userProfile?.fullName || user.displayName || (isEn ? 'Youth Entrepreneur' : 'Usahawan Belia'),
        nextStatus
      );
      showToast({
        type: isBooked ? 'info' : 'success',
        title: isBooked
          ? isEn ? 'Booth Application Cancelled' : 'Permohonan Tapak Dibatalkan'
          : isEn ? 'Booth Application Recorded' : 'Permohonan Tapak Direkodkan',
        message: isBooked
          ? isEn
            ? `Your booth participation for ${eventTitle} has been cancelled.`
            : `Penyertaan tapak bagi ${eventTitle} telah dibatalkan.`
          : isEn
          ? `Booth registration for ${eventTitle} was recorded successfully.`
          : `Pendaftaran tapak bagi ${eventTitle} berjaya direkodkan.`
      });
    } catch {
      showToast({
        type: 'error',
        title: isEn ? 'Event Booking Error' : 'Ralat Tempahan Acara',
        message: isEn
          ? 'Failed to update event booth participation. Please try again.'
          : 'Gagal mengemaskini penyertaan tapak acara. Sila cuba lagi.'
      });
    }
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-300 dark:border-slate-600 scale-100 transition-all max-h-[92vh] overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        <div className="bg-[#FAF8F3] dark:bg-[#101815] px-6 sm:px-8 pt-6 pb-4 flex items-start justify-between gap-4 border-b border-[#E2DCCB] dark:border-[#24342D] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-200 dark:border-amber-800/70 shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-black dark:text-white">
                {isEn ? 'Youth Entrepreneur Expo & Carnival Calendar' : 'Kalendar Ekspo & Karnival Usahawan Belia'}
              </h3>
              <span className="text-[0.8125rem] font-semibold text-black dark:text-white/75">
                {isEn ? 'Statewide Kelantan Network Sales Opportunities' : 'Peluang Jualan Rangkaian Seluruh Negeri Kelantan'}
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

        <div className="p-6 sm:p-8 pt-5 overflow-y-auto flex-1 flex flex-col gap-4">
          {events.map((rawEvent) => {
            const event = localizeEventDisplay(rawEvent, language);
            const isBooked = bookedEvents.includes(event.id);
            return (
              <div
                key={event.id}
                className="p-4 rounded-2xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-blue-400/70 dark:hover:border-slate-500 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`px-2.5 py-0.5 rounded-lg text-[0.8125rem] font-bold border ${roleTheme.activeMiniBtnClass}`}>
                      {event.date}
                    </span>
                    <span className="text-[0.8125rem] font-semibold text-black dark:text-white/75">
                      {isBooked
                        ? isEn ? 'Registered' : 'Berdaftar'
                        : isEn
                        ? `${event.boothsAvailable} Booths Available`
                        : `${event.boothsAvailable} Tapak Kosong`}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-black dark:text-white mb-1">
                    {event.title}
                  </h4>
                  <p className="text-[0.875rem] text-black/70 dark:text-white/75 flex items-center gap-1 mb-2">
                    <MapPin className="w-3.5 h-3.5 text-black dark:text-white/75 shrink-0" />
                    {event.location} ({localizeDistrict(event.district, language)})
                  </p>

                  <p className="text-[0.9375rem] text-black dark:text-white leading-relaxed mb-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600">
                    <span className="font-semibold block text-black dark:text-white mb-0.5">
                      {isEn ? 'Key Highlights:' : 'Pengisian Utama:'}
                    </span>
                    {event.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-300 dark:border-slate-600 flex items-center justify-between text-sm gap-3">
                  <span className="text-[0.8125rem] text-black/70 dark:text-white/75">
                    {isEn ? 'Organized by:' : 'Anjuran:'} {event.organizer}
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleEventBooking(event.id, event.title)}
                    className={isBooked ? roleTheme.compactSecondaryButtonClass : roleTheme.compactPrimaryButtonClass}
                  >
                    {isBooked && <Check className="w-3.5 h-3.5" />}
                    <span>{isBooked ? (isEn ? 'Cancel' : 'Batal') : (isEn ? 'Apply' : 'Mohon')}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
