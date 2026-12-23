import React, { useEffect, useState } from 'react';
import { X, Save, Loader2, Edit3, Star } from 'lucide-react';
import { YouthProgram } from '../types';
import { saveProgram } from '../services/dataService';
import { ImageDropzone } from './ImageDropzone';
import { ModernDatePicker } from './ModernDateTimePicker';
import { getRoleTheme } from '../utils/roleTheme';
import { useLanguage } from '../context/LanguageContext';
import { useFormValidation } from '../hooks/useFormValidation';
import { ErrorRetryPanel } from './ErrorRetryPanel';
import { localizeProgramCategory } from '../utils/i18nHelpers';

const adminTheme = getRoleTheme('admin');

interface EditProgramModalProps {
  isOpen: boolean;
  program: YouthProgram | null;
  onClose: () => void;
  onSaved: (updated: YouthProgram) => void;
}

export const EditProgramModal: React.FC<EditProgramModalProps> = ({
  isOpen,
  program,
  onClose,
  onSaved
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<YouthProgram['category']>('Geran & Dana');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [grantAmount, setGrantAmount] = useState('');
  const [registrationLink, setRegistrationLink] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const programValidation = useFormValidation(
    {
      title: (val, _values, lang) =>
        !val.trim()
          ? lang === 'en'
            ? 'Please enter the program or grant title.'
            : 'Sila masukkan tajuk program atau geran.'
          : undefined
    },
    language
  );

  useEffect(() => {
    if (isOpen && program) {
      setTitle(program.title || '');
      setCategory(program.category || 'Geran & Dana');
      setDate(program.date || '');
      setLocation(program.location || '');
      setOrganizer(program.organizer || '');
      setGrantAmount(program.grantAmount || '');
      setRegistrationLink(program.registrationLink || '');
      setDescription(program.description || '');
      setImageUrl(program.imageUrl || '');
      setIsFeatured(Boolean(program.isFeatured));
      setError(null);
      setIsSaving(false);
      programValidation.resetValidation();
    }
  }, [isOpen, program]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen || !program) return null;

  const executeSave = async () => {
    setError(null);

    if (Object.keys(programValidation.validateAll({ title })).length > 0) {
      setError(
        isEn
          ? 'Please enter the program or grant title before saving.'
          : 'Sila masukkan tajuk program atau geran sebelum menyimpan.'
      );
      return;
    }

    const trimmedTitle = title.trim();

    try {
      setIsSaving(true);
      const updated = await saveProgram({
        ...program,
        id: program.id,
        title: trimmedTitle,
        category,
        date: date.trim() || 'Sepanjang Bulan',
        location: location.trim() || 'Kelantan',
        organizer: organizer.trim() || 'K-Belia Kelantan',
        grantAmount: grantAmount.trim(),
        registrationLink: registrationLink.trim() || '#',
        description: description.trim(),
        imageUrl: imageUrl.trim(),
        isFeatured,
        createdAt: program.createdAt
      });
      onSaved(updated);
    } catch (err) {
      console.error('Gagal mengemas kini program:', err);
      setError(
        isEn
          ? 'Failed to save program changes. Please try again.'
          : 'Gagal menyimpan perubahan program. Sila cuba lagi.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeSave();
  };

  return (
    <div
      className="fixed inset-0 z-[9990] flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-program-modal-title"
      onClick={() => {
        if (!isSaving) onClose();
      }}
    >
      <div
        className={`relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border shadow-2xl ${adminTheme.surfaceClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`sticky top-0 z-10 border-b px-6 py-4 flex items-center justify-between ${adminTheme.surfaceMutedClass} ${adminTheme.dividerClass}`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${adminTheme.activeMiniBtnClass}`}>
              <Edit3 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 id="edit-program-modal-title" className="text-sm sm:text-base font-bold text-black dark:text-white truncate">
                {isEn ? 'Edit Youth Program & Grant' : 'Edit Program & Geran Belia'}
              </h3>
              <p className="text-[0.875rem] text-black/70 dark:text-white/75 truncate">
                {isEn
                  ? 'Modify title, category, schedule, location, grant amount, and description.'
                  : 'Ubah suai tajuk, kategori, tarikh, lokasi, jumlah bantuan dan penerangan program.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label={isEn ? 'Close edit dialog' : 'Tutup tetingkap edit'}
            className={`${adminTheme.iconButtonClass} disabled:opacity-40`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <ErrorRetryPanel
              compact
              message={error}
              onRetry={() => {
                void executeSave();
              }}
              isRetrying={isSaving}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Program Title' : 'Tajuk Program'} <span className="text-black dark:text-white">*</span>
              </label>
              <input
                type="text"
                maxLength={200}
                value={title}
                onChange={(e) => {
                  const val = e.target.value;
                  setTitle(val);
                  programValidation.handleFieldChange('title', val, { title: val });
                }}
                onBlur={() => programValidation.handleFieldBlur('title', title, { title })}
                aria-invalid={Boolean(programValidation.errors.title)}
                placeholder={isEn ? 'Enter program or grant title' : 'Masukkan tajuk program atau geran'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${adminTheme.inputClass}`}
              />
              {programValidation.errors.title && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{programValidation.errors.title}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Program Category' : 'Kategori Program'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as YouthProgram['category'])}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none cursor-pointer ${adminTheme.inputClass}`}
              >
                <option value="Geran & Dana">{localizeProgramCategory('Geran & Dana', language)}</option>
                <option value="Bengkel & Latihan">{localizeProgramCategory('Bengkel & Latihan', language)}</option>
                <option value="Pameran & Ekspo">{localizeProgramCategory('Pameran & Ekspo', language)}</option>
                <option value="Pitching & Inkubasi">{localizeProgramCategory('Pitching & Inkubasi', language)}</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Grant Value or Fee' : 'Nilai Bantuan'}
              </label>
              <input
                type="text"
                maxLength={100}
                value={grantAmount}
                onChange={(e) => setGrantAmount(e.target.value)}
                placeholder={isEn ? 'Enter grant amount or fee' : 'Masukkan nilai bantuan atau yuran'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${adminTheme.inputClass}`}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Schedule Date' : 'Tarikh Pelaksanaan'}
              </label>
              <ModernDatePicker
                value={date}
                onChange={setDate}
                valueFormat="program-date"
                allowRange
                allowOngoingPreset
                placeholder={isEn ? 'Select date or duration' : 'Pilih tarikh atau tempoh'}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Location' : 'Lokasi'}
              </label>
              <input
                type="text"
                maxLength={150}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={isEn ? 'Enter program location' : 'Masukkan lokasi program'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${adminTheme.inputClass}`}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Organizer' : 'Penganjur'}
              </label>
              <input
                type="text"
                maxLength={120}
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                placeholder={isEn ? 'Enter organizer name' : 'Masukkan nama penganjur'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${adminTheme.inputClass}`}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Registration Link' : 'Pautan Pendaftaran'}
              </label>
              <input
                type="text"
                maxLength={500}
                value={registrationLink}
                onChange={(e) => setRegistrationLink(e.target.value)}
                placeholder={isEn ? 'Enter registration URL' : 'Masukkan pautan pendaftaran'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${adminTheme.inputClass}`}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Program Description' : 'Keterangan Program'}
              </label>
              <textarea
                rows={4}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={isEn ? 'Enter program details and requirements' : 'Masukkan maklumat dan syarat program'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${adminTheme.inputClass}`}
              />
            </div>

            <div className="sm:col-span-2">
              <ImageDropzone
                value={imageUrl}
                onChange={(val) => setImageUrl(val)}
                label={isEn ? 'Program Poster' : 'Poster Program'}
                aspectRatio="16:9"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsFeatured(!isFeatured)}
            className={`w-full min-h-[42px] px-4 py-2 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              isFeatured
                ? adminTheme.activeNavClass
                : adminTheme.secondaryButtonClass
            }`}
          >
            <Star className="w-4 h-4 shrink-0" />
            <span>
              {isFeatured
                ? (isEn ? 'Featured Pick (Yes)' : 'Pilihan Utama (Ya)')
                : (isEn ? 'Featured Program' : 'Program Pilihan')}
            </span>
          </button>

          <div className={`flex flex-col-reverse sm:flex-row justify-end items-center gap-3 pt-4 border-t ${adminTheme.dividerClass}`}>
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className={`w-full sm:w-auto min-h-[42px] px-5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-semibold transition-colors cursor-pointer disabled:opacity-50 ${adminTheme.secondaryButtonClass}`}
            >
              {isEn ? 'Cancel' : 'Batal'}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className={`w-full sm:w-auto min-h-[42px] px-6 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-semibold shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 ${adminTheme.primaryButtonClass}`}
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>{isEn ? 'Saving program...' : 'Menyimpan program...'}</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 shrink-0" />
                  <span>{isEn ? 'Save' : 'Simpan'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
