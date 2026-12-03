import React, { useEffect, useState } from 'react';
import { X, Save, Loader2, Edit3 } from 'lucide-react';
import { CapsuleSlot, KelantanDistrict, SlotStatus } from '../types';
import { ImageDropzone } from './ImageDropzone';
import { saveCapsuleSlot } from '../services/dataService';
import { getRoleTheme } from '../utils/roleTheme';
import { useLanguage } from '../context/LanguageContext';
import { useFormValidation } from '../hooks/useFormValidation';
import { ErrorRetryPanel } from './ErrorRetryPanel';
import { DEFAULT_KIOSK_IMAGE, inferKioskImageByContext } from '../utils/visualAssets';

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

interface EditSlotModalProps {
  isOpen: boolean;
  slot: CapsuleSlot | null;
  onClose: () => void;
  onSaved: (updated: CapsuleSlot) => void;
}

export const EditSlotModal: React.FC<EditSlotModalProps> = ({
  isOpen,
  slot,
  onClose,
  onSaved
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [hubLocation, setHubLocation] = useState('');
  const [district, setDistrict] = useState<KelantanDistrict>('Bachok');
  const [size, setSize] = useState('');
  const [monthlyRate, setMonthlyRate] = useState('150');
  const [dailyRate, setDailyRate] = useState('15');
  const [status, setStatus] = useState<SlotStatus>('available');
  const [currentTenantBusinessName, setCurrentTenantBusinessName] = useState('');
  const [amenities, setAmenities] = useState('');
  const [imageUrl, setImageUrl] = useState(DEFAULT_KIOSK_IMAGE);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const slotValidation = useFormValidation(
    {
      code: (val, _values, lang) =>
        !val.trim()
          ? lang === 'en'
            ? 'Please enter a kiosk code.'
            : 'Sila masukkan kod kiosk.'
          : undefined,
      name: (val, _values, lang) =>
        !val.trim()
          ? lang === 'en'
            ? 'Please enter a kiosk name.'
            : 'Sila masukkan nama kiosk.'
          : undefined,
      monthlyRate: (val, _values, lang) => {
        const parsed = parseFloat(val);
        return val.trim() === '' || isNaN(parsed) || parsed < 0
          ? lang === 'en'
            ? 'Please enter a valid monthly rental rate.'
            : 'Sila masukkan kadar sewa bulanan yang sah.'
          : undefined;
      }
    },
    language
  );

  useEffect(() => {
    if (isOpen && slot) {
      setCode(slot.code || '');
      setName(slot.name || '');
      setHubLocation(slot.hubLocation || '');
      setDistrict(slot.district || 'Bachok');
      setSize(slot.size || '10ft x 10ft Kapsul Standard');
      setMonthlyRate(String(slot.monthlyRate ?? 150));
      setDailyRate(String(slot.dailyRate ?? 15));
      setStatus(slot.status || 'available');
      setCurrentTenantBusinessName(slot.currentTenantBusinessName || '');
      setAmenities(Array.isArray(slot.amenities) ? slot.amenities.join(', ') : '');
      setImageUrl(
        slot.imageUrl ||
          inferKioskImageByContext({
            slotId: slot.id,
            slotCode: slot.code,
            slotName: slot.name,
            district: slot.district,
            businessCategory: slot.currentTenantBusinessName
          })
      );
      setError(null);
      setIsSaving(false);
      slotValidation.resetValidation();
    }
  }, [isOpen, slot]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen || !slot) return null;

  const executeSave = async () => {
    setError(null);

    const nextErrors = slotValidation.validateAll({ code, name, monthlyRate });
    if (Object.keys(nextErrors).length > 0) {
      setError(
        isEn
          ? 'Please complete the highlighted kiosk details before saving.'
          : 'Sila lengkapkan maklumat kiosk yang bertanda sebelum menyimpan.'
      );
      return;
    }

    const trimmedCode = code.trim();
    const trimmedName = name.trim();
    const parsedMonthly = parseFloat(monthlyRate);
    const parsedDaily = parseFloat(dailyRate);

    try {
      setIsSaving(true);
      const amenitiesList = amenities
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const updated = await saveCapsuleSlot({
        ...slot,
        id: slot.id,
        code: trimmedCode,
        name: trimmedName,
        hubLocation: hubLocation.trim() || slot.hubLocation,
        district,
        size: size.trim() || '10ft x 10ft Kapsul Standard',
        monthlyRate: parsedMonthly,
        dailyRate: isNaN(parsedDaily) ? Math.round(parsedMonthly / 10) : parsedDaily,
        status,
        currentTenantBusinessName: status === 'available' ? '' : currentTenantBusinessName.trim(),
        currentTenantId: status === 'available' ? '' : (slot.currentTenantId || ''),
        amenities: amenitiesList.length > 0 ? amenitiesList : ['Elektrik', 'WiFi'],
        imageUrl:
          imageUrl.trim() ||
          inferKioskImageByContext({
            slotId: slot.id,
            slotCode: trimmedCode,
            slotName: trimmedName,
            district,
            businessCategory: currentTenantBusinessName.trim()
          }),
        createdAt: slot.createdAt
      });
      onSaved(updated);
    } catch (err) {
      console.error('Gagal mengemas kini slot kiosk:', err);
      setError(
        isEn
          ? 'Failed to save kiosk slot changes. Please try again.'
          : 'Gagal menyimpan perubahan slot kiosk. Sila cuba lagi.'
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
      aria-labelledby="edit-slot-modal-title"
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
              <h3 id="edit-slot-modal-title" className="text-sm sm:text-base font-bold text-black dark:text-white truncate">
                {isEn ? 'Edit Kiosk Slot Details' : 'Edit Maklumat Slot Kiosk'}
              </h3>
              <p className="text-[0.875rem] text-black/70 dark:text-white/75 truncate">
                {isEn
                  ? 'Modify kiosk code, name, location, monthly rental rate, and current status.'
                  : 'Ubah suai kod, nama kiosk, lokasi, kadar sewa bulanan dan status semasa.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label={isEn ? 'Close edit dialog' : 'Tutup tetingkap edit'}
            className="kbelia-hit-target p-2 rounded-xl text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer disabled:opacity-40 shrink-0"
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
            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Kiosk Code' : 'Kod Kiosk'} <span className="text-black dark:text-white">*</span>
              </label>
              <input
                type="text"
                maxLength={30}
                value={code}
                onChange={(e) => {
                  const val = e.target.value;
                  setCode(val);
                  slotValidation.handleFieldChange('code', val, { code: val, name, monthlyRate });
                }}
                onBlur={() => slotValidation.handleFieldBlur('code', code, { code, name, monthlyRate })}
                aria-invalid={Boolean(slotValidation.errors.code)}
                placeholder={isEn ? 'Enter kiosk code' : 'Masukkan kod kiosk'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-mono focus:outline-none ${adminTheme.inputClass}`}
              />
              {slotValidation.errors.code && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{slotValidation.errors.code}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Kiosk Name' : 'Nama Kiosk'} <span className="text-black dark:text-white">*</span>
              </label>
              <input
                type="text"
                maxLength={100}
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  slotValidation.handleFieldChange('name', val, { code, name: val, monthlyRate });
                }}
                onBlur={() => slotValidation.handleFieldBlur('name', name, { code, name, monthlyRate })}
                aria-invalid={Boolean(slotValidation.errors.name)}
                placeholder={isEn ? 'Example: Bachok Youth Kiosk 02' : 'Contoh: Kiosk Belia Bachok 02'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${adminTheme.inputClass}`}
              />
              {slotValidation.errors.name && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{slotValidation.errors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Site Location' : 'Lokasi Tapak'}
              </label>
              <input
                type="text"
                maxLength={150}
                value={hubLocation}
                onChange={(e) => setHubLocation(e.target.value)}
                placeholder={isEn ? 'Enter site location' : 'Masukkan lokasi tapak'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${adminTheme.inputClass}`}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'District' : 'Jajahan'}
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value as KelantanDistrict)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] cursor-pointer focus:outline-none ${adminTheme.inputClass}`}
              >
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Monthly Rent' : 'Sewa Bulanan'} <span className="text-black dark:text-white">*</span>
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={monthlyRate}
                onChange={(e) => {
                  const val = e.target.value;
                  setMonthlyRate(val);
                  slotValidation.handleFieldChange('monthlyRate', val, { code, name, monthlyRate: val });
                }}
                onBlur={() => slotValidation.handleFieldBlur('monthlyRate', monthlyRate, { code, name, monthlyRate })}
                aria-invalid={Boolean(slotValidation.errors.monthlyRate)}
                placeholder={isEn ? 'Enter monthly rental rate' : 'Masukkan kadar sewa bulanan'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-mono tabular-nums focus:outline-none ${adminTheme.inputClass}`}
              />
              {slotValidation.errors.monthlyRate && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{slotValidation.errors.monthlyRate}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Unit Size' : 'Saiz Unit'}
              </label>
              <input
                type="text"
                maxLength={50}
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder={isEn ? 'Enter kiosk unit size' : 'Masukkan saiz unit kiosk'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${adminTheme.inputClass}`}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Current Status' : 'Status Semasa'}
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as SlotStatus)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] cursor-pointer focus:outline-none ${adminTheme.inputClass}`}
              >
                <option value="available">{isEn ? 'Available (Open for Application)' : 'Kosong (Boleh Mohon)'}</option>
                <option value="occupied">{isEn ? 'Currently Operating' : 'Sedang Beroperasi'}</option>
                <option value="reserved">{isEn ? 'Reserved' : 'Ditempah'}</option>
                <option value="maintenance">{isEn ? 'Under Maintenance' : 'Dalam Penyelenggaraan'}</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Tenant Name' : 'Nama Penyewa'}
              </label>
              <input
                type="text"
                maxLength={150}
                disabled={status === 'available'}
                value={status === 'available' ? '' : currentTenantBusinessName}
                onChange={(e) => setCurrentTenantBusinessName(e.target.value)}
                placeholder={status === 'available' ? (isEn ? 'No tenant' : 'Tiada penyewa') : (isEn ? 'Enter tenant name' : 'Masukkan nama penyewa')}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] disabled:opacity-50 focus:outline-none ${adminTheme.inputClass}`}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Included Facilities' : 'Kemudahan Disediakan'}
              </label>
              <input
                type="text"
                value={amenities}
                onChange={(e) => setAmenities(e.target.value)}
                placeholder={isEn ? 'Enter comma-separated facilities' : 'Masukkan senarai kemudahan'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${adminTheme.inputClass}`}
              />
            </div>

            <div className="sm:col-span-2">
              <ImageDropzone
                label={isEn ? 'Kiosk Image' : 'Gambar Kiosk'}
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
                  <span>{isEn ? 'Saving kiosk slot...' : 'Menyimpan slot kiosk...'}</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 shrink-0" />
                  <span>{isEn ? 'Save Changes' : 'Simpan Perubahan'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
