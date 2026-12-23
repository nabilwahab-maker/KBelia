import React, { useState } from 'react';
import { 
  Users, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  X, 
  MapPin, 
  Video, 
  GraduationCap, 
  Send, 
  Sparkles, 
  Award,
  ChevronRight,
  Phone,
  Building2
} from 'lucide-react';
import { MentorProfile, MentorshipRegistration, KelantanDistrict } from '../types';
import { INITIAL_MENTOR_PROFILES } from '../data/mentorData';
import { useAuth } from '../context/AuthContext';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { ModernDatePicker, ModernTimePicker, toLocalIsoDate } from './ModernDateTimePicker';
import { useLanguage } from '../context/LanguageContext';
import { useFormValidation, bilingualRules } from '../hooks/useFormValidation';
import { ErrorRetryPanel } from './ErrorRetryPanel';
import { validateMalaysianPhone } from '../utils/securityUtils';
import { localizeMentorDisplay, localizeMentorshipMode } from '../utils/i18nHelpers';
import { useModalDismiss } from '../hooks/useModalDismiss';

interface MentorshipClinicModalProps {
  isOpen: boolean;
  onClose: () => void;
  mentors?: MentorProfile[];
  onBookMentorship?: (registration: MentorshipRegistration) => void | Promise<void>;
  defaultEntrepreneurName?: string;
  defaultBusinessName?: string;
  defaultPhone?: string;
  defaultDistrict?: KelantanDistrict;
}

export const MentorshipClinicModal: React.FC<MentorshipClinicModalProps> = ({
  isOpen,
  onClose,
  mentors = INITIAL_MENTOR_PROFILES,
  onBookMentorship,
  defaultEntrepreneurName = 'Ahmad Nabil Bin Yusoff',
  defaultBusinessName = 'Kopi Tok Bali & Pastri Pantai',
  defaultPhone = '',
  defaultDistrict = 'Pasir Puteh'
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const { isAdmin, isMentor } = useAuth();
  const roleTheme = getRoleTheme(getDashboardRole(isAdmin, isMentor));
  const [selectedMentor, setSelectedMentor] = useState<MentorProfile | null>(null);
  
  // Booking Form States
  const [entrepreneurName, setEntrepreneurName] = useState(defaultEntrepreneurName);
  const [businessName, setBusinessName] = useState(defaultBusinessName);
  const [entrepreneurPhone, setEntrepreneurPhone] = useState(defaultPhone);
  const [district, setDistrict] = useState<KelantanDistrict>(defaultDistrict);
  const [topic, setTopic] = useState('Strategi Pemasaran Digital & Jualan Langsung');
  const [challenges, setChallenges] = useState('');
  const [preferredDate, setPreferredDate] = useState('28 Mac 2026 (Sabtu)');
  const [preferredTime, setPreferredTime] = useState('10:00 AM - 11:00 AM');
  const [mode, setMode] = useState<'Bersemuka di Kampus' | 'Google Meet'>('Bersemuka di Kampus');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitFailed, setSubmitFailed] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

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

  const { handleBackdropClick } = useModalDismiss(isOpen, onClose, isSubmitting);

  if (!isOpen) return null;

  const handleStartBooking = (mentor: MentorProfile) => {
    setSelectedMentor(mentor);
    setIsSubmitted(false);
    setValidationError(null);
    setSubmitFailed(false);
    resetValidation();
  };

  const executeBooking = async () => {
    setValidationError(null);
    setSubmitFailed(false);

    const nextErrors = validateAll({ entrepreneurName, entrepreneurPhone, businessName });
    if (Object.keys(nextErrors).length > 0) {
      setValidationError(
        isEn
          ? 'Please complete the highlighted fields below.'
          : 'Sila lengkapkan maklumat yang bertanda merah di bawah.'
      );
      return;
    }

    if (!selectedMentor) return;

    const newRegistration: MentorshipRegistration = {
      id: `mentee-reg-${Date.now()}`,
      mentorId: selectedMentor.id,
      mentorName: selectedMentor.name,
      entrepreneurName: entrepreneurName.trim(),
      entrepreneurPhone: entrepreneurPhone.trim(),
      entrepreneurEmail: 'usahawan@kbelia.my',
      businessName: businessName.trim(),
      district: district,
      businessCategory: 'Makanan & Minuman (F&B)',
      topic: topic,
      challenges:
        challenges.trim() ||
        (isEn
          ? 'Seeking practical guidance to grow sales and kiosk management.'
          : 'Mahu bimbingan praktikal untuk meningkatkan jualan dan pengurusan kiosk.'),
      preferredDate: preferredDate,
      preferredTime: preferredTime,
      mode: mode,
      status: 'pending',
      notes: isEn
        ? 'New request submitted via Quick Entrepreneur Clinic.'
        : 'Permohonan baharu melalui Klinik Usahawan Kaunter Pantas.',
      createdAt: new Date().toISOString()
    };

    try {
      setIsSubmitting(true);
      if (onBookMentorship) {
        await Promise.resolve(onBookMentorship(newRegistration));
      }
      setIsSubmitted(true);
    } catch (err: any) {
      setSubmitFailed(true);
      setValidationError(
        err?.message ||
          (isEn
            ? 'Failed to submit clinic booking. Please check your connection and retry.'
            : 'Gagal menghantar permohonan klinik. Sila semak sambungan dan cuba semula.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeBooking();
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-300 dark:border-slate-600 scale-100 transition-all max-h-[92vh] flex flex-col overflow-hidden my-6"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className={`border-b ${roleTheme.dividerClass} py-4.5 px-6 sm:px-7 flex items-center justify-between ${roleTheme.surfaceMutedClass} shrink-0`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${roleTheme.activeMiniBtnClass} border flex items-center justify-center shrink-0`}>
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-black dark:text-white tracking-tight">
                {isEn ? 'Entrepreneur Clinic & Mentor Hub' : 'Hab Temujanji Klinik Usahawan & Mentor'}
              </h3>
              <p className="text-[0.9375rem] text-black dark:text-white">
                {isEn
                  ? 'Free business advisory sessions with certified K-Belia mentors.'
                  : 'Khidmat bimbingan perniagaan percuma bersama mentor K-Belia.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'Tutup'}
            className={roleTheme.iconButtonClass}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto">
          {/* View 1: Success Screen */}
          {isSubmitted ? (
            <div className="py-6 text-center space-y-4 animate-in">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-black dark:text-white/75 flex items-center justify-center mx-auto border border-emerald-300">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              
              <div className="space-y-1">
                <h4 className="text-base sm:text-lg font-bold text-black dark:text-white">
                  {isEn ? 'Mentorship Request Submitted!' : 'Permohonan Bimbingan Berjaya Dihantar!'}
                </h4>
                <p className="text-[0.9375rem] text-black dark:text-white max-w-md mx-auto">
                  {isEn ? (
                    <>
                      Your request has been sent straight to{' '}
                      <span className="font-bold text-black dark:text-white/75">
                        {selectedMentor ? localizeMentorDisplay(selectedMentor, language).name : ''}
                      </span>{isEn ? '\'s dashboard. The mentor will review your details and confirm your session.' : '. Mentor akan menyemak butiran dan mengesahkan temujanji anda.'}
                    </>
                  ) : (
                    <>
                      Permohonan anda telah dihantar terus ke Dashboard{' '}
                      <span className="font-bold text-black dark:text-white/75">
                        {selectedMentor ? localizeMentorDisplay(selectedMentor, language).name : ''}
                      </span>. Mentor akan menyemak butiran dan mengesahkan temujanji anda.
                    </>
                  )}
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900 p-4.5 rounded-xl border border-slate-300 dark:border-slate-600 max-w-md mx-auto text-left text-sm sm:text-[0.9375rem] space-y-2">
                <div className="flex justify-between">
                  <span className="text-black/70 dark:text-white/75 font-medium">{isEn ? 'Mentor:' : 'Mentor:'}</span>
                  <span className="font-bold text-black dark:text-white">
                    {selectedMentor ? localizeMentorDisplay(selectedMentor, language).name : ''}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-black/70 dark:text-white/75 font-medium">
                    {isEn ? 'Entrepreneur / Business:' : 'Usahawan / Perniagaan:'}
                  </span>
                  <span className="font-semibold text-black dark:text-white">{entrepreneurName} ({businessName})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-black/70 dark:text-white/75 font-medium">{isEn ? 'Date & Time:' : 'Tarikh & Waktu:'}</span>
                  <span className="font-semibold text-black dark:text-white">{preferredDate} &middot; {preferredTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-black/70 dark:text-white/75 font-medium">{isEn ? 'Coaching Mode:' : 'Mod Bimbingan:'}</span>
                  <span className="font-bold text-black dark:text-white/75">{localizeMentorshipMode(mode, language)}</span>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMentor(null);
                    setIsSubmitted(false);
                  }}
                  className={`py-2.5 px-5 text-sm sm:text-[0.9375rem] ${roleTheme.secondaryButtonClass}`}
                >
                  {isEn ? 'Change Mentor' : 'Tukar Mentor'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className={`py-2.5 px-6 text-sm sm:text-[0.9375rem] shadow-sm ${roleTheme.primaryButtonClass}`}
                >
                  {isEn ? 'Close' : 'Tutup'}
                </button>
              </div>
            </div>
          ) : selectedMentor ? (
            /* View 2: Booking Form for Selected Mentor */
            <div className="space-y-5 animate-in fade-in duration-200">
              {(() => {
                const localizedSelected = localizeMentorDisplay(selectedMentor, language);
                return (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl ${roleTheme.activeMiniBtnClass} border flex items-center justify-center shrink-0`}>
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm sm:text-[0.9375rem] font-bold text-black dark:text-white">{localizedSelected.name}</div>
                        <div className="text-sm text-black dark:text-white/75">{localizedSelected.title} &middot; {localizedSelected.agency}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedMentor(null)}
                      className={roleTheme.compactSecondaryButtonClass}
                    >
                      {isEn ? 'Change Mentor' : 'Tukar Mentor'}
                    </button>
                  </div>
                );
              })()}

              {validationError && (
                <ErrorRetryPanel
                  compact
                  message={validationError}
                  onRetry={submitFailed ? () => void executeBooking() : undefined}
                  isRetrying={isSubmitting}
                />
              )}

              <form noValidate onSubmit={handleSubmitBooking} className="space-y-5">
                {/* 2-Column Row 1: Nama Usahawan + Telefon */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-2">
                      {isEn ? 'Full Name' : 'Nama Penuh'} <span className="text-black dark:text-white">*</span>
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
                      className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-medium focus:outline-none ${roleTheme.inputClass} ${
                        fieldErrors.entrepreneurName ? 'border-rose-500 focus:ring-rose-500' : ''
                      }`}
                    />
                    {fieldErrors.entrepreneurName && (
                      <p className="mt-1 text-xs font-medium text-rose-700 dark:text-rose-300">
                        {fieldErrors.entrepreneurName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-2">
                      {isEn ? 'Phone Number' : 'Nombor Telefon'} <span className="text-black dark:text-white">*</span>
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
                      className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-mono focus:outline-none ${roleTheme.inputClass} ${
                        fieldErrors.entrepreneurPhone ? 'border-rose-500 focus:ring-rose-500' : ''
                      }`}
                    />
                    {fieldErrors.entrepreneurPhone && (
                      <p className="mt-1 text-xs font-medium text-rose-700 dark:text-rose-300">
                        {fieldErrors.entrepreneurPhone}
                      </p>
                    )}
                  </div>
                </div>

                {/* 2-Column Row 2: Nama Perniagaan + Jajahan */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-2">
                      {isEn ? 'Business Name' : 'Nama Perniagaan'} <span className="text-black dark:text-white">*</span>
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
                      className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-medium focus:outline-none ${roleTheme.inputClass} ${
                        fieldErrors.businessName ? 'border-rose-500 focus:ring-rose-500' : ''
                      }`}
                    />
                    {fieldErrors.businessName && (
                      <p className="mt-1 text-xs font-medium text-rose-700 dark:text-rose-300">
                        {fieldErrors.businessName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-2">
                      {isEn ? 'District' : 'Daerah'} <span className="text-black dark:text-white">*</span>
                    </label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value as KelantanDistrict)}
                      className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-medium focus:outline-none cursor-pointer ${roleTheme.inputClass}`}
                    >
                      <option value="Kota Bharu" className="dark:bg-slate-900">Kota Bharu</option>
                      <option value="Bachok" className="dark:bg-slate-900">Bachok</option>
                      <option value="Pasir Mas" className="dark:bg-slate-900">Pasir Mas</option>
                      <option value="Tumpat" className="dark:bg-slate-900">Tumpat</option>
                      <option value="Tanah Merah" className="dark:bg-slate-900">Tanah Merah</option>
                      <option value="Machang" className="dark:bg-slate-900">Machang</option>
                      <option value="Pasir Puteh" className="dark:bg-slate-900">Pasir Puteh</option>
                      <option value="Kuala Krai" className="dark:bg-slate-900">Kuala Krai</option>
                      <option value="Gua Musang" className="dark:bg-slate-900">Gua Musang</option>
                      <option value="Jeli" className="dark:bg-slate-900">Jeli</option>
                    </select>
                  </div>
                </div>

                {/* Topik Bimbingan */}
                <div>
                  <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-2">
                    {isEn ? 'Coaching Topic' : 'Topik Bimbingan'} <span className="text-black dark:text-white">*</span>
                  </label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-medium focus:outline-none cursor-pointer ${roleTheme.inputClass}`}
                  >
                    <option value="Strategi Pemasaran Digital & Jualan Langsung" className="dark:bg-slate-900">
                      {isEn ? 'Digital Marketing & Direct Sales Strategy' : 'Strategi Pemasaran Digital & Jualan Langsung'}
                    </option>
                    <option value="Pengurusan Aliran Tunai & Penyata Kewangan Kiosk" className="dark:bg-slate-900">
                      {isEn ? 'Cashflow Management & Kiosk Financial Statements' : 'Pengurusan Aliran Tunai & Penyata Kewangan Kiosk'}
                    </option>
                    <option value="Permohonan Pembiayaan Mikro & Geran Digital" className="dark:bg-slate-900">
                      {isEn ? 'Micro-Financing & Digital Grant Applications' : 'Permohonan Pembiayaan Mikro & Geran Digital'}
                    </option>
                    <option value="Penembusan Pasaran Eksport & Fesyen Batik Warisan" className="dark:bg-slate-900">
                      {isEn ? 'Export Market Entry & Heritage Batik Fashion' : 'Penembusan Pasaran Eksport & Fesyen Batik Warisan'}
                    </option>
                    <option value="Piawaian Pensijilan Halal & Keselamatan Makanan" className="dark:bg-slate-900">
                      {isEn ? 'Halal Certification & Food Safety Standards' : 'Piawaian Pensijilan Halal & Keselamatan Makanan'}
                    </option>
                    <option value="Rundingan Pembekal & Pengurusan Inventori" className="dark:bg-slate-900">
                      {isEn ? 'Supplier Negotiation & Inventory Management' : 'Rundingan Pembekal & Pengurusan Inventori'}
                    </option>
                  </select>
                </div>

                {/* Cabaran Khusus */}
                <div>
                  <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-2">
                    {isEn ? 'Session Notes or Challenges' : 'Keterangan Permohonan'}
                  </label>
                  <textarea
                    rows={2}
                    value={challenges}
                    onChange={(e) => setChallenges(e.target.value)}
                    placeholder={isEn ? 'Describe what you would like to discuss...' : 'Masukkan keterangan permohonan'}
                    className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${roleTheme.inputClass}`}
                  />
                </div>

                {/* 3-Field Row: Tarikh Sesi, Masa Sesi, Mod Sesi */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-2">
                      {isEn ? 'Session Date' : 'Tarikh Sesi'} <span className="text-black dark:text-white">*</span>
                    </label>
                    <ModernDatePicker
                      value={preferredDate}
                      onChange={setPreferredDate}
                      valueFormat="malay-day"
                      minDate={toLocalIsoDate(new Date())}
                      placeholder={isEn ? 'Select session date' : 'Pilih tarikh sesi'}
                    />
                  </div>

                  <div>
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-2">
                      {isEn ? 'Session Time' : 'Masa Sesi'} <span className="text-black dark:text-white">*</span>
                    </label>
                    <ModernTimePicker
                      value={preferredTime}
                      onChange={setPreferredTime}
                      mode="range"
                      allowRangeToggle
                      formatStyle="12h-am"
                      defaultDurationMinutes={60}
                      placeholder={isEn ? 'Select session time' : 'Pilih masa sesi'}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-sm sm:text-[0.9375rem] font-medium text-black dark:text-white mb-2">
                      {isEn ? 'Session Mode' : 'Mod Sesi'} <span className="text-black dark:text-white">*</span>
                    </label>
                    <select
                      value={mode}
                      onChange={(e) => setMode(e.target.value as any)}
                      className={`w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-medium focus:outline-none cursor-pointer ${roleTheme.inputClass}`}
                    >
                      <option value="Bersemuka di Kampus" className="dark:bg-slate-900">
                        {isEn ? 'In-Person at Entrepreneur Hub' : 'Bersemuka di Hab Usahawan'}
                      </option>
                      <option value="Google Meet" className="dark:bg-slate-900">Google Meet</option>
                    </select>
                  </div>
                </div>

                {/* Action Buttons Footer */}
                <div className="flex justify-end items-center gap-3 pt-5 border-t border-slate-300 dark:border-slate-600">
                  <button
                    type="button"
                    onClick={() => setSelectedMentor(null)}
                    className={`py-2.5 px-5 text-sm sm:text-[0.9375rem] ${roleTheme.secondaryButtonClass}`}
                  >
                    {isEn ? 'Back' : 'Kembali'}
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`py-2.5 px-6 text-sm sm:text-[0.9375rem] shadow-sm inline-flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${roleTheme.primaryButtonClass}`}
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {isSubmitting
                        ? isEn
                          ? 'Booking session...'
                          : 'Menghantar permohonan...'
                        : isEn
                        ? 'Submit Booking'
                        : 'Hantar'}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          ) : (
            /* View 3: Mentor List */
            <div className="space-y-4">
              <p className="text-[0.9375rem] text-black dark:text-white leading-relaxed">
                {isEn
                  ? 'Select a mentor from K-Belia Entrepreneur Hub (Internal Mentors) or Industry Experts for free feedback on business strategy, pricing, or certification.'
                  : 'Pilih mentor daripada Hab Usahawan K-Belia (Mentor Dalaman) dan Pakar Industri untuk mendapatkan maklum balas perniagaan, penetapan harga, atau pelan pensijilan secara percuma.'}
              </p>

              <div className="flex flex-col gap-3.5">
                {mentors.map((mentor) => {
                  const localizedMentor = localizeMentorDisplay(mentor, language);
                  return (
                  <div
                    key={mentor.id}
                    className={`p-4 sm:p-5 rounded-xl border ${roleTheme.surfaceClass} transition-all shadow-xs`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-[0.8125rem] font-bold px-2.5 py-0.5 rounded-lg border ${roleTheme.activeMiniBtnClass}`}>
                            {localizedMentor.agency}
                          </span>
                        </div>
                        
                        <h4 className="text-sm sm:text-base font-bold text-black dark:text-white">
                          {localizedMentor.name}
                        </h4>
                        <p className="text-[0.9375rem] text-black dark:text-white/75">
                          {localizedMentor.title}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleStartBooking(mentor)}
                        className={`${roleTheme.compactPrimaryButtonClass} self-start sm:self-auto`}
                      >
                        <span>{isEn ? 'Select' : 'Pilih'}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Expertise Tags */}
                    <div className="flex flex-wrap gap-1.5 pt-2.5 border-t border-slate-300 dark:border-slate-600">
                      {localizedMentor.expertise.map((exp, idx) => (
                        <span key={idx} className="text-[0.8125rem] font-medium bg-slate-50 dark:bg-slate-900 text-black dark:text-white px-2 py-0.5 rounded-md border border-slate-300 dark:border-slate-600">
                          {exp}
                        </span>
                      ))}
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
