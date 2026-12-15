import React, { useEffect, useState } from 'react';
import { X, Save, Loader2, Edit3, CheckCircle2, Star } from 'lucide-react';
import { BusinessCategory, BusinessListing, KelantanDistrict } from '../types';
import { saveBusinessListing } from '../services/dataService';
import { getRoleTheme } from '../utils/roleTheme';
import { useLanguage } from '../context/LanguageContext';
import { useFormValidation } from '../hooks/useFormValidation';
import { ErrorRetryPanel } from './ErrorRetryPanel';
import { localizeBusinessCategory } from '../utils/i18nHelpers';
import { ModernTimePicker } from './ModernDateTimePicker';

const adminTheme = getRoleTheme('admin');

const CATEGORIES: BusinessCategory[] = [
  'Makanan & Minuman (F&B)',
  'Fesyen, Batik & Kraf Kelantan',
  'Teknologi & Servis Digital',
  'Kecantikan & Kesihatan',
  'Pertanian & Agrotek',
  'Runcit & Gaya Hidup'
];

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

interface EditBusinessModalProps {
  isOpen: boolean;
  business: BusinessListing | null;
  isCreating?: boolean;
  onClose: () => void;
  onSaved: (updated: BusinessListing) => void;
}

export const EditBusinessModal: React.FC<EditBusinessModalProps> = ({
  isOpen,
  business,
  isCreating = false,
  onClose,
  onSaved
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [category, setCategory] = useState<BusinessCategory>('Makanan & Minuman (F&B)');
  const [district, setDistrict] = useState<KelantanDistrict>('Kota Bharu');
  const [ssmNumber, setSsmNumber] = useState('');
  const [businessHours, setBusinessHours] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [isApproved, setIsApproved] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bizValidation = useFormValidation(
    {
      businessName: (val, _values, lang) =>
        !val.trim()
          ? lang === 'en'
            ? 'Please enter the business name.'
            : 'Sila masukkan nama perniagaan.'
          : undefined
    },
    language
  );

  useEffect(() => {
    if (!isOpen) return;
    if (business) {
      setBusinessName(business.businessName || '');
      setOwnerName(business.ownerName || '');
      setOwnerPhone(business.ownerPhone || '');
      setWhatsapp(business.whatsapp || business.ownerPhone || '');
      setCategory(business.category || 'Makanan & Minuman (F&B)');
      setDistrict(business.district || 'Kota Bharu');
      setSsmNumber(business.ssmNumber || '');
      setBusinessHours(business.businessHours || '');
      setBusinessAddress(business.businessAddress || '');
      setTagline(business.tagline || '');
      setDescription(business.description || '');
      setIsApproved(business.isApproved !== false);
      setIsFeatured(Boolean(business.isFeatured));
    } else if (isCreating) {
      setBusinessName('');
      setOwnerName('');
      setOwnerPhone('');
      setWhatsapp('');
      setCategory('Makanan & Minuman (F&B)');
      setDistrict('Kota Bharu');
      setSsmNumber('');
      setBusinessHours('9.00 PG - 6.00 PTG');
      setBusinessAddress('');
      setTagline('');
      setDescription('');
      setIsApproved(true);
      setIsFeatured(false);
    }
    setError(null);
    setIsSaving(false);
    bizValidation.resetValidation();
  }, [isOpen, business, isCreating]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen || (!business && !isCreating)) return null;

  const executeSave = async () => {
    setError(null);

    if (Object.keys(bizValidation.validateAll({ businessName })).length > 0) {
      setError(
        isEn
          ? 'Please enter the business name before saving.'
          : 'Sila masukkan nama perniagaan sebelum menyimpan.'
      );
      return;
    }

    const trimmedName = businessName.trim();

    try {
      setIsSaving(true);
      const updated = await saveBusinessListing({
        ...(business || {}),
        id: business?.id,
        ownerId: business?.ownerId || `admin-owner-${Date.now()}`,
        ownerEmail: business?.ownerEmail || 'urusetia@kbelia.kelantan.gov.my',
        businessName: trimmedName,
        ownerName: ownerName.trim() || business?.ownerName || 'Usahawan Belia',
        ownerPhone: ownerPhone.trim(),
        whatsapp: whatsapp.trim() || ownerPhone.trim(),
        category,
        district,
        ssmNumber: ssmNumber.trim(),
        businessHours: businessHours.trim(),
        businessAddress: businessAddress.trim(),
        tagline: tagline.trim(),
        description: description.trim(),
        isApproved,
        isFeatured
      });
      onSaved(updated);
    } catch (err) {
      console.error('Gagal mengemas kini perniagaan:', err);
      setError(
        isEn
          ? 'Failed to save business changes. Please try again.'
          : 'Gagal menyimpan perubahan perniagaan. Sila cuba lagi.'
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
      aria-labelledby="edit-business-modal-title"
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
              <h3 id="edit-business-modal-title" className="text-sm sm:text-base font-bold text-stone-900 dark:text-[#F5F2EC] truncate">
                {business
                  ? (isEn ? 'Edit Business Details' : 'Edit Maklumat Perniagaan')
                  : (isEn ? 'Add New Business' : 'Tambah Perniagaan Baharu')}
              </h3>
              <p className="text-[0.875rem] text-stone-600 dark:text-stone-300 truncate">
                {isEn
                  ? 'Update business name, category, location, phone number, and display status.'
                  : 'Ubah suai nama perniagaan, kategori, lokasi, nombor telefon dan status paparan.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label={isEn ? 'Close edit dialog' : 'Tutup tetingkap edit'}
            className="kbelia-hit-target p-2 rounded-xl text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/70 dark:hover:bg-stone-800 transition-colors cursor-pointer disabled:opacity-40 shrink-0"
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
                {isEn ? 'Business Name' : 'Nama Perniagaan'} <span className="text-black dark:text-white">*</span>
              </label>
              <input
                type="text"
                maxLength={150}
                value={businessName}
                onChange={(e) => {
                  const val = e.target.value;
                  setBusinessName(val);
                  bizValidation.handleFieldChange('businessName', val, { businessName: val });
                }}
                onBlur={() => bizValidation.handleFieldBlur('businessName', businessName, { businessName })}
                aria-invalid={Boolean(bizValidation.errors.businessName)}
                placeholder={isEn ? 'Enter business name' : 'Masukkan nama perniagaan'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${adminTheme.inputClass}`}
              />
              {bizValidation.errors.businessName && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{bizValidation.errors.businessName}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Owner Name' : 'Nama Pemilik'}
              </label>
              <input
                type="text"
                maxLength={120}
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder={isEn ? 'Enter owner name' : 'Masukkan nama pemilik'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${adminTheme.inputClass}`}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Phone Number' : 'Nombor Telefon'}
              </label>
              <input
                type="tel"
                inputMode="tel"
                maxLength={30}
                value={whatsapp}
                onChange={(e) => {
                  setWhatsapp(e.target.value);
                  setOwnerPhone(e.target.value);
                }}
                placeholder={isEn ? 'Enter phone number' : 'Masukkan nombor telefon'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${adminTheme.inputClass}`}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Business Category' : 'Kategori Perniagaan'}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BusinessCategory)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none cursor-pointer ${adminTheme.inputClass}`}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{localizeBusinessCategory(c, language)}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'District' : 'Jajahan'}
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value as KelantanDistrict)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none cursor-pointer ${adminTheme.inputClass}`}
              >
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'SSM Registration Number' : 'Nombor Pendaftaran SSM'}
              </label>
              <input
                type="text"
                maxLength={50}
                value={ssmNumber}
                onChange={(e) => setSsmNumber(e.target.value)}
                placeholder={isEn ? 'Enter SSM registration number' : 'Masukkan nombor pendaftaran SSM'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] font-mono focus:outline-none ${adminTheme.inputClass}`}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Operating Hours' : 'Waktu Operasi'}
              </label>
              <ModernTimePicker
                mode="range"
                allowRangeToggle
                allowCustomText
                value={businessHours}
                onChange={setBusinessHours}
                isEn={isEn}
                accentColor="amber"
                placeholder={isEn ? 'e.g. 09:00 AM - 06:00 PM' : 'cth: 09:00 PG - 06:00 PTG'}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Premises Address' : 'Alamat Premis'}
              </label>
              <input
                type="text"
                maxLength={400}
                value={businessAddress}
                onChange={(e) => setBusinessAddress(e.target.value)}
                placeholder={isEn ? 'Enter premises address' : 'Masukkan alamat premis'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${adminTheme.inputClass}`}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Business Tagline' : 'Slogan Perniagaan'}
              </label>
              <input
                type="text"
                maxLength={200}
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder={isEn ? 'Enter business tagline' : 'Masukkan slogan perniagaan'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${adminTheme.inputClass}`}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-semibold text-black dark:text-white mb-1.5">
                {isEn ? 'Business Description' : 'Keterangan Perniagaan'}
              </label>
              <textarea
                rows={3}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={isEn ? 'Enter brief business description' : 'Masukkan keterangan ringkas mengenai perniagaan'}
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none ${adminTheme.inputClass}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => setIsApproved(!isApproved)}
              className={`min-h-[42px] px-4 py-2 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                isApproved
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500/70 text-emerald-800 dark:text-emerald-300'
                  : adminTheme.secondaryButtonClass
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {isApproved
                  ? (isEn ? 'Status: Active' : 'Status: Aktif')
                  : (isEn ? 'Status: Hidden' : 'Status: Disembunyikan')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsFeatured(!isFeatured)}
              className={`min-h-[42px] px-4 py-2 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                isFeatured
                  ? adminTheme.activeNavClass
                  : adminTheme.secondaryButtonClass
              }`}
            >
              <Star className="w-4 h-4 shrink-0" />
              <span>
                {isFeatured
                  ? (isEn ? 'Featured Pick (Yes)' : 'Pilihan Utama (Ya)')
                  : (isEn ? 'Featured Business' : 'Perniagaan Pilihan')}
              </span>
            </button>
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
                  <span>{isEn ? 'Saving business...' : 'Menyimpan perniagaan...'}</span>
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
