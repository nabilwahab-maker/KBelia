import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  User,
  ShieldCheck,
  FileText,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  Store,
  CheckCircle2,
  Check,
  AlertCircle,
  Save,
  Sliders,
  RefreshCw,
  Camera,
  Upload,
  Trash2,
  Lock,
  Eye,
  EyeOff,
  Bell,
  Landmark,
  Share2,
  Sparkles,
  Sun,
  Moon,
  Globe,
  GraduationCap,
  Palette,
  Image as ImageIcon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import {
  BusinessListing,
  BusinessCategory,
  KelantanDistrict,
  MentorProfile,
  formatBusinessCategory
} from '../types';
import { localizeBusinessCategory } from '../utils/i18nHelpers';
import { INITIAL_MENTOR_PROFILES } from '../data/mentorData';
import {
  DEFAULT_PORTAL_SETTINGS,
  saveBusinessListing,
  saveMentorProfileRecord,
  loadLocalPortalSettings,
  savePortalSettingsRecord
} from '../services/dataService';
import confetti from 'canvas-confetti';
import { ToggleSwitch } from './ToggleSwitch';
import { showToast } from './ToastNotification';
import { useConfirmDelete } from '../context/ConfirmDeleteContext';
import { getRoleTheme, DashboardRole } from '../utils/roleTheme';
import { Tooltip, usePasswordErrorShake } from './MotionPrimitives';
import { useFormValidation, bilingualRules } from '../hooks/useFormValidation';
import { ErrorRetryPanel } from './ErrorRetryPanel';
import { validateMalaysianPhone, validateMyKad } from '../utils/securityUtils';
import { PortalLinearProgress } from './PortalProgressBar';
import {
  DASHBOARD_BANNER_CONFIG,
  useDashboardBannerPreference
} from './DashboardHeroBanner';
import { CardHeaderSvgEmblem } from './PortalSvgArtwork';
import { LivingNumber } from './LivingNumber';
import { getUniqueDemoAvatarUrl, isLegacyAvatarUrl, resolveMediaUrl } from '../utils/visualAssets';
import { ModernTimePicker } from './ModernDateTimePicker';

interface SettingsPageProps {
  myBusiness: BusinessListing | null;
  onRefresh: () => void;
}

type SettingsSectionId =
  | 'all'
  | 'appearance'
  | 'profile'
  | 'business'
  | 'banking'
  | 'notifications'
  | 'security'
  | 'admin';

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

const BANK_OPTIONS = [
  'Maybank (Malayan Banking Berhad)',
  'Bank Islam Malaysia Berhad',
  'CIMB Bank Berhad',
  'RHB Bank Berhad',
  'Bank Muamalat Malaysia',
  'Bank Simpanan Nasional (BSN)',
  'Public Bank Berhad',
  'AmBank (M) Berhad',
  'Agrobank (Bank Pertanian Malaysia)',
  'Bank Kerjasama Rakyat Malaysia (Bank Rakyat)',
  'Hong Leong Bank'
];

export const SettingsPage: React.FC<SettingsPageProps> = ({ myBusiness, onRefresh }) => {
  const { user, userProfile, updateProfileData, changeUserPassword, isAdmin } = useAuth();
  const { isDark, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const { confirmDelete } = useConfirmDelete();
  const isEn = language === 'en';

  // Role detection: youth vs mentor vs admin
  const isMentor = userProfile?.role === 'mentor';
  const isYouth = !isAdmin && !isMentor;
  const dashboardRole: DashboardRole = isAdmin ? 'admin' : isMentor ? 'mentor' : 'belia';
  const roleTheme = getRoleTheme(dashboardRole);
  const [dashboardBannerEnabled, setDashboardBannerEnabledState] = useDashboardBannerPreference(dashboardRole);

  // Navigation Filter Tab within Settings
  const [activeSection, setActiveSection] = useState<SettingsSectionId>('all');

  // 1. Profile & Avatar States
  const [settingsAvatarUrl, setSettingsAvatarUrl] = useState<string>(
    userProfile?.avatarUrl || user?.photoURL || ''
  );
  const [settingsFullName, setSettingsFullName] = useState(userProfile?.fullName || user?.displayName || '');
  const [settingsIcNumber, setSettingsIcNumber] = useState(userProfile?.icNumber || '');
  const [settingsPhone, setSettingsPhone] = useState(userProfile?.phone || userProfile?.whatsapp || myBusiness?.whatsapp || '');
  const [settingsDistrict, setSettingsDistrict] = useState<KelantanDistrict>((userProfile?.district as KelantanDistrict) || myBusiness?.district || 'Kota Bharu');

  // Mentor Specific States (Non-business)
  const [mentorExpertise, setMentorExpertise] = useState(userProfile?.expertise || 'Pemasaran Digital & E-Dagang');
  const [mentorDepartment, setMentorDepartment] = useState(userProfile?.department || 'Unit Bimbingan & Keusahawanan Hab Usahawan K-Belia');
  const [mentorClinicHours, setMentorClinicHours] = useState(userProfile?.businessHours || '09:00 PG - 05:30 PTG');

  // 2. Business & Brand States
  const savedBannerUrl = isYouth
    ? (myBusiness ? (myBusiness.bannerUrl ?? '') : (userProfile?.bannerUrl ?? ''))
    : (userProfile?.bannerUrl ?? '');
  const [settingsBannerUrl, setSettingsBannerUrl] = useState<string>(savedBannerUrl);
  const [bannerPreviewError, setBannerPreviewError] = useState<boolean>(false);
  const [isBannerDragging, setIsBannerDragging] = useState<boolean>(false);
  const [bannerUploadError, setBannerUploadError] = useState<string | null>(null);
  const bannerFileInputRef = useRef<HTMLInputElement>(null);
  const hasUnsavedBannerChanges = settingsBannerUrl !== savedBannerUrl;

  const [settingsLogoUrl, setSettingsLogoUrl] = useState<string>(userProfile?.logoUrl || myBusiness?.logoUrl || '');
  const [settingsBusinessName, setSettingsBusinessName] = useState(userProfile?.businessName || myBusiness?.businessName || '');
  const [settingsCategory, setSettingsCategory] = useState<BusinessCategory>(userProfile?.category || myBusiness?.category || 'Makanan & Minuman (F&B)');
  const [settingsSsmStatus, setSettingsSsmStatus] = useState<'registered' | 'in_progress' | 'not_registered'>(
    userProfile?.ssmStatus || (myBusiness?.ssmNumber ? 'registered' : 'in_progress')
  );
  const [settingsSsmNumber, setSettingsSsmNumber] = useState(userProfile?.ssmNumber || myBusiness?.ssmNumber || '');
  const [settingsBusinessStage, setSettingsBusinessStage] = useState<'idea' | 'startup' | 'growth'>(
    userProfile?.businessStage || 'startup'
  );
  const [settingsBusinessHours, setSettingsBusinessHours] = useState(userProfile?.businessHours || myBusiness?.businessHours || '08:30 PG - 09:30 MLM');
  const [settingsBusinessAddress, setSettingsBusinessAddress] = useState(userProfile?.businessAddress || myBusiness?.businessAddress || '');

  // 3. Social Media States
  const [settingsFacebook, setSettingsFacebook] = useState(userProfile?.facebook || myBusiness?.facebook || '');
  const [settingsInstagram, setSettingsInstagram] = useState(userProfile?.instagram || myBusiness?.instagram || '');
  const [settingsTiktok, setSettingsTiktok] = useState(userProfile?.tiktok || myBusiness?.tiktok || '');

  // 4. Banking States
  const [settingsBankName, setSettingsBankName] = useState(userProfile?.bankName || myBusiness?.bankName || 'Maybank (Malayan Banking Berhad)');
  const [settingsBankAccountNumber, setSettingsBankAccountNumber] = useState(userProfile?.bankAccountNumber || myBusiness?.bankAccountNumber || '');
  const [settingsBankAccountHolder, setSettingsBankAccountHolder] = useState(userProfile?.bankAccountHolder || '');

  // 5. Notifications & Privacy States
  const [settingsNotifyWhatsApp, setSettingsNotifyWhatsApp] = useState<boolean>(userProfile?.notifyWhatsApp ?? true);
  const [settingsNotifyEmail, setSettingsNotifyEmail] = useState<boolean>(userProfile?.notifyEmail ?? true);
  const [settingsHidePhonePublic, setSettingsHidePhonePublic] = useState<boolean>(userProfile?.hidePhonePublic ?? false);
  const [settingsBusinessStatus, setSettingsBusinessStatus] = useState<'active' | 'temporary_closed'>(userProfile?.businessStatus || 'active');

  // 6. Password Change States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const currentPassShake = usePasswordErrorShake();
  const newPassShake = usePasswordErrorShake();
  const confirmPassShake = usePasswordErrorShake();

  // Status & Feedback
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSaveFailed, setSettingsSaveFailed] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const {
    errors: fieldErrors,
    handleFieldBlur,
    handleFieldChange,
    validateAll,
  } = useFormValidation<{
    fullName: string;
    phone: string;
    icNumber: string;
    bankAccountNumber: string;
  }>(
    {
      fullName: bilingualRules.required('nama penuh anda', 'your full name'),
      phone: (value, _vals, lang) => {
        if (!value.trim()) {
          return lang === 'en'
            ? 'Please enter an official phone or WhatsApp number.'
            : 'Sila masukkan nombor telefon atau WhatsApp rasmi.';
        }
        if (!validateMalaysianPhone(value)) {
          return lang === 'en'
            ? 'Please enter a valid Malaysian phone number.'
            : 'Sila masukkan nombor telefon Malaysia yang sah.';
        }
        return undefined;
      },
      icNumber: (value, _vals, lang) => {
        if (!value.trim()) return undefined;
        const res = validateMyKad(value);
        if (!res.isValid) {
          return (
            res.errorMessage ||
            (lang === 'en'
              ? 'Please enter a valid 12-digit MyKad number.'
              : 'Sila masukkan nombor MyKad 12 digit yang sah.')
          );
        }
        return undefined;
      },
      bankAccountNumber: (value, _vals, lang) => {
        const cleaned = value.replace(/[\s-]/g, '');
        if (!cleaned) return undefined;
        if (!/^\d{6,20}$/.test(cleaned)) {
          return lang === 'en'
            ? 'Bank account number must be 6–20 digits.'
            : 'Nombor akaun bank mestilah 6–20 digit sahaja.';
        }
        return undefined;
      },
    },
    language
  );

  // Profile Completeness Progress
  const completeness = useMemo(() => {
    const items = [
      { key: 'avatar', label: isEn ? 'Profile Photo' : 'Foto Profil', done: !!settingsAvatarUrl },
      { key: 'name', label: isEn ? 'Full Name' : 'Nama Penuh', done: !!settingsFullName },
      { key: 'phone', label: isEn ? 'Phone Number' : 'Nombor Telefon', done: !!settingsPhone },
      { key: 'bizName', label: isEn ? 'Business Name' : 'Nama Perniagaan', done: !!settingsBusinessName },
      { key: 'category', label: isEn ? 'Category' : 'Kategori', done: !!settingsCategory },
      { key: 'ssm', label: isEn ? 'SSM Registration' : 'Pendaftaran SSM', done: !!settingsSsmNumber },
      { key: 'bank', label: isEn ? 'Bank Account' : 'Akaun Bank', done: !!(settingsBankName && settingsBankAccountNumber) },
    ];
    let completedCount = 0;
    items.forEach((i) => {
      if (i.done) completedCount += 1;
    });
    const percent = Math.round((completedCount / items.length) * 100);
    const nextItem = items.find((i) => !i.done);
    return { percent, nextItem, items, completedCount, totalCount: items.length };
  }, [
    settingsAvatarUrl,
    settingsFullName,
    settingsPhone,
    settingsBusinessName,
    settingsCategory,
    settingsSsmNumber,
    settingsBankName,
    settingsBankAccountNumber,
    isEn
  ]);

  // Hidden File Inputs Refs
  const avatarFileInputRef = useRef<HTMLInputElement>(null);
  const logoFileInputRef = useRef<HTMLInputElement>(null);

  // Admin Settings State (if admin)
  const initialPortalSettings = useMemo(() => loadLocalPortalSettings(), []);
  const [adminOfficerName, setAdminOfficerName] = useState(
    initialPortalSettings.adminOfficerName || DEFAULT_PORTAL_SETTINGS.adminOfficerName || 'Urusetia K-Belia'
  );
  const [adminHelpdeskPhone, setAdminHelpdeskPhone] = useState(
    initialPortalSettings.adminHelpdeskPhone || DEFAULT_PORTAL_SETTINGS.adminHelpdeskPhone || '+6011-2050 8890'
  );
  const [portalOperatingHours, setPortalOperatingHours] = useState(
    initialPortalSettings.portalOperatingHours || DEFAULT_PORTAL_SETTINGS.portalOperatingHours || '08:00 PG - 05:00 PTG'
  );
  const [portalSubsidyRate, setPortalSubsidyRate] = useState(
    String(initialPortalSettings.portalSubsidyRate ?? 50)
  );
  const [maxLeaseDurationMonths, setMaxLeaseDurationMonths] = useState(
    String(initialPortalSettings.maxLeaseDurationMonths ?? 12)
  );
  const [portalAnnouncement, setPortalAnnouncement] = useState(
    initialPortalSettings.portalAnnouncement || 'Permohonan Kiosk Belia & Geran Belia Kelantan Kini Dibuka!'
  );

  // Sync settings state if userProfile or myBusiness changes
  useEffect(() => {
    if (userProfile) {
      if (userProfile.avatarUrl) setSettingsAvatarUrl(userProfile.avatarUrl);
      else if (user?.photoURL && !settingsAvatarUrl) setSettingsAvatarUrl(user.photoURL);

      if (userProfile.fullName) setSettingsFullName(userProfile.fullName);
      if (userProfile.icNumber) setSettingsIcNumber(userProfile.icNumber);
      if (userProfile.phone) setSettingsPhone(userProfile.phone);
      if (userProfile.district) setSettingsDistrict(userProfile.district as KelantanDistrict);

      if (userProfile.logoUrl) setSettingsLogoUrl(userProfile.logoUrl);
      if (userProfile.businessName) setSettingsBusinessName(userProfile.businessName);
      if (userProfile.category) setSettingsCategory(userProfile.category);
      if (userProfile.ssmStatus) setSettingsSsmStatus(userProfile.ssmStatus);
      if (userProfile.ssmNumber) setSettingsSsmNumber(userProfile.ssmNumber);
      if (userProfile.businessStage) setSettingsBusinessStage(userProfile.businessStage);
      if (userProfile.businessHours) {
        setSettingsBusinessHours(userProfile.businessHours);
        setMentorClinicHours(userProfile.businessHours);
      }
      if (userProfile.businessAddress) setSettingsBusinessAddress(userProfile.businessAddress);

      if (userProfile.facebook) setSettingsFacebook(userProfile.facebook);
      if (userProfile.instagram) setSettingsInstagram(userProfile.instagram);
      if (userProfile.tiktok) setSettingsTiktok(userProfile.tiktok);

      if (userProfile.bankName) setSettingsBankName(userProfile.bankName);
      if (userProfile.bankAccountNumber) setSettingsBankAccountNumber(userProfile.bankAccountNumber);
      if (userProfile.bankAccountHolder) setSettingsBankAccountHolder(userProfile.bankAccountHolder);

      if (userProfile.department) setMentorDepartment(userProfile.department);
      if (userProfile.expertise) setMentorExpertise(userProfile.expertise);

      if (typeof userProfile.notifyWhatsApp === 'boolean') setSettingsNotifyWhatsApp(userProfile.notifyWhatsApp);
      if (typeof userProfile.notifyEmail === 'boolean') setSettingsNotifyEmail(userProfile.notifyEmail);
      if (typeof userProfile.hidePhonePublic === 'boolean') setSettingsHidePhonePublic(userProfile.hidePhonePublic);
      if (userProfile.businessStatus) setSettingsBusinessStatus(userProfile.businessStatus);
    } else if (user?.displayName) {
      setSettingsFullName(user.displayName);
      if (user.photoURL && !settingsAvatarUrl) setSettingsAvatarUrl(user.photoURL);
    }

    if (myBusiness && isYouth) {
      if (!settingsLogoUrl && myBusiness.logoUrl) setSettingsLogoUrl(myBusiness.logoUrl);
      if (!userProfile?.businessName && myBusiness.businessName) setSettingsBusinessName(myBusiness.businessName);
      if (!userProfile?.ssmNumber && myBusiness.ssmNumber) setSettingsSsmNumber(myBusiness.ssmNumber);
      if (!userProfile?.category && myBusiness.category) setSettingsCategory(myBusiness.category);
      if (!userProfile?.phone && myBusiness.whatsapp) setSettingsPhone(myBusiness.whatsapp);
      if (!settingsInstagram && myBusiness.instagram) setSettingsInstagram(myBusiness.instagram);
      if (!settingsTiktok && myBusiness.tiktok) setSettingsTiktok(myBusiness.tiktok);
      if (!settingsFacebook && myBusiness.facebook) setSettingsFacebook(myBusiness.facebook);
    }
  }, [userProfile, user, myBusiness, isYouth]);

  // Keep banner draft synchronized whenever saved banner updates (e.g. from Profil Perniagaan or Save)
  useEffect(() => {
    setSettingsBannerUrl(savedBannerUrl);
    setBannerPreviewError(false);
    setBannerUploadError(null);
  }, [savedBannerUrl]);

  // Handler: Sync with Google Profile Photo
  const handleSyncGooglePhoto = () => {
    if (user?.photoURL) {
      setSettingsAvatarUrl(user.photoURL);
      setSettingsMessage({
        type: 'success',
        text: isEn
          ? 'Google profile photo synced! Click “Save All Settings” to confirm.'
          : 'Gambar profil berjaya diselaraskan dengan gambar akaun Google anda! Klik “Simpan Semua Tetapan” untuk kekalkan.'
      });
    } else {
      setSettingsMessage({
        type: 'error',
        text: isEn
          ? 'This account does not have a Google profile photo linked. Please upload your own photo.'
          : 'Akaun semasa tiada pautan foto profil Google. Sila klik ikon kamera untuk muat naik gambar peribadi.'
      });
    }
  };

  // Handler: Upload Avatar from Local File & Auto-Save
  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setSettingsMessage({
          type: 'error',
          text: isEn
            ? 'Image file size exceeds 2MB. Please select a smaller image.'
            : 'Saiz fail gambar melebihi 2MB. Sila pilih gambar yang lebih kecil.'
        });
        return;
      }
      const reader = new FileReader();
      reader.onload = async () => {
        if (typeof reader.result === 'string') {
          const newAvatar = reader.result;
          setSettingsAvatarUrl(newAvatar);
          try {
            await updateProfileData({ avatarUrl: newAvatar });
            setSettingsMessage({
              type: 'success',
              text: isEn
                ? 'New profile photo uploaded and saved automatically!'
                : 'Gambar profil baharu berjaya dipilih dan disimpan secara automatik!'
            });
            showToast(isEn ? 'Profile photo updated!' : 'Foto profil berjaya dikemaskini dan disimpan!');
          } catch {
            setSettingsMessage({
              type: 'success',
              text: isEn
                ? 'Photo selected! Click “Save All Settings” to confirm.'
                : 'Gambar profil berjaya dipilih! Klik “Simpan Perubahan” untuk mengesahkan.'
            });
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Handler: Upload Business Logo
  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setSettingsMessage({
          type: 'error',
          text: isEn
            ? 'Logo size exceeds 2MB. Please select a smaller file.'
            : 'Saiz logo melebihi 2MB. Sila pilih fail yang lebih kecil.'
        });
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setSettingsLogoUrl(reader.result);
          setSettingsMessage({
            type: 'success',
            text: isEn
              ? 'Business logo uploaded! Click “Save All Settings” to save.'
              : 'Logo perniagaan berjaya dimuat naik! Klik “Simpan Semua Tetapan” untuk menyimpan.'
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Handler: Upload & Compress Dashboard Banner (Draft only — applied after clicking Save)
  const handleSettingsBannerFile = (file: File) => {
    setBannerUploadError(null);
    if (!file.type.startsWith('image/')) {
      setBannerUploadError(
        isEn
          ? 'Please choose a valid image file (PNG, JPG, WebP).'
          : 'Sila pilih fail imej yang sah (PNG, JPG, WebP).'
      );
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setBannerUploadError(
        isEn ? 'Banner image exceeds 5MB. Please select a smaller file.' : 'Saiz gambar banner melebihi 5MB. Sila pilih fail lebih kecil.'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) return;

      const MAX_BANNER_DATA_LEN = 760000;
      const applyDraft = (finalUrl: string) => {
        setSettingsBannerUrl(finalUrl);
        setBannerPreviewError(false);
        setSettingsMessage({
          type: 'success',
          text: isEn
            ? 'New banner preview ready! Click “Save All Settings” to apply it to your dashboard header.'
            : 'Pratonton banner baharu sedia! Klik “Simpan Semua Tetapan” untuk menerapkannya pada kepala papan pemuka.'
        });
      };

      if (rawDataUrl.length <= MAX_BANNER_DATA_LEN) {
        applyDraft(rawDataUrl);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const maxW = 1400;
        const maxH = 640;
        let width = img.naturalWidth || 1280;
        let height = img.naturalHeight || 540;
        if (width > maxW || height > maxH) {
          const ratio = Math.min(maxW / width, maxH / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          applyDraft(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.82;
        let output = canvas.toDataURL('image/jpeg', quality);
        while (output.length > MAX_BANNER_DATA_LEN && quality > 0.45) {
          quality -= 0.1;
          output = canvas.toDataURL('image/jpeg', quality);
        }

        if (output.length > MAX_BANNER_DATA_LEN) {
          setBannerUploadError(
            isEn
              ? 'Image is too detailed to compress safely. Please select a smaller photo.'
              : 'Imej terlalu besar selepas mampatan. Sila pilih gambar bersaiz lebih kecil.'
          );
          return;
        }
        applyDraft(output);
      };
      img.onerror = () => {
        setBannerUploadError(isEn ? 'Failed to process banner image.' : 'Gagal memproses fail gambar banner.');
      };
      img.src = rawDataUrl;
    };
    reader.onerror = () => {
      setBannerUploadError(isEn ? 'Failed to read banner image.' : 'Gagal membaca fail gambar banner.');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveSettingsBanner = (e: React.MouseEvent) => {
    e.stopPropagation();
    confirmDelete({
      title: isEn ? 'Delete Dashboard Banner?' : 'Padam Banner Dashboard?',
      itemName: isEn ? 'Dashboard Banner Photo' : 'Banner Foto Dashboard',
      description: isEn
        ? 'The banner will be cleared once you click Save All Settings.'
        : 'Banner akan dikosongkan sebaik anda menekan butang Simpan Semua Tetapan.',
      confirmLabel: isEn ? 'Delete Banner' : 'Padam Banner',
      onConfirm: () => {
        setSettingsBannerUrl('');
        setBannerPreviewError(false);
        setBannerUploadError(null);
        if (bannerFileInputRef.current) {
          bannerFileInputRef.current.value = '';
        }
      }
    });
  };

  // Handler: Change Password Submit
  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordNotice(null);

    if (!currentPassword.trim()) {
      currentPassShake.triggerError();
      setPasswordNotice({
        type: 'error',
        text: language === 'ms'
          ? 'Sila masukkan kata laluan semasa anda terlebih dahulu.'
          : 'Please enter your current password first.'
      });
      return;
    }
    if (newPassword.length < 6) {
      newPassShake.triggerError();
      setPasswordNotice({
        type: 'error',
        text: language === 'ms'
          ? 'Kata laluan baharu mestilah sekurang-kurangnya 6 aksara.'
          : 'New password must be at least 6 characters.'
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      newPassShake.triggerError();
      confirmPassShake.triggerError();
      setPasswordNotice({
        type: 'error',
        text: language === 'ms'
          ? 'Pengesahan kata laluan baharu tidak sepadan.'
          : 'Password confirmation does not match.'
      });
      return;
    }

    try {
      setIsChangingPassword(true);
      const res = await changeUserPassword(newPassword, currentPassword);
      if (res.success) {
        currentPassShake.clearError();
        newPassShake.clearError();
        confirmPassShake.clearError();
        setPasswordNotice({
          type: 'success',
          text: language === 'ms'
            ? 'Kata laluan anda telah berjaya dikemas kini!'
            : 'Your password has been updated successfully!'
        });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        currentPassShake.triggerError();
        setPasswordNotice({
          type: 'error',
          text: res.error || (language === 'ms' ? 'Gagal menukar kata laluan.' : 'Failed to change password.')
        });
      }
    } catch (err: any) {
      currentPassShake.triggerError();
      setPasswordNotice({
        type: 'error',
        text: err?.message || (language === 'ms' ? 'Ralat semasa menukar kata laluan.' : 'Error changing password.')
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Handler: Main Settings Save
  const executeSaveSettings = async () => {
    setSettingsSaveFailed(false);
    const nextErrors = validateAll({
      fullName: settingsFullName,
      phone: settingsPhone,
      icNumber: settingsIcNumber,
      bankAccountNumber: settingsBankAccountNumber,
    });
    if (Object.keys(nextErrors).length > 0) {
      setSettingsMessage({
        type: 'error',
        text: isEn
          ? 'Please fix the highlighted profile fields below before saving.'
          : 'Sila periksa dan betulkan maklumat yang bertanda merah sebelum menyimpan.',
      });
      return;
    }

    try {
      setSavingSettings(true);
      setSettingsMessage(null);

      if (isYouth) {
        await updateProfileData({
          avatarUrl: settingsAvatarUrl,
          logoUrl: settingsLogoUrl,
          bannerUrl: settingsBannerUrl,
          fullName: settingsFullName.trim(),
          icNumber: settingsIcNumber.trim(),
          phone: settingsPhone.trim(),
          whatsapp: settingsPhone.trim(),
          district: settingsDistrict,
          businessName: settingsBusinessName.trim(),
          category: settingsCategory,
          ssmStatus: settingsSsmStatus,
          ssmNumber: settingsSsmNumber.trim(),
          businessStage: settingsBusinessStage,
          businessHours: settingsBusinessHours.trim(),
          businessAddress: settingsBusinessAddress.trim(),
          facebook: settingsFacebook.trim(),
          instagram: settingsInstagram.trim(),
          tiktok: settingsTiktok.trim(),
          bankName: settingsBankName,
          bankAccountNumber: settingsBankAccountNumber.trim(),
          bankAccountHolder: settingsBankAccountHolder.trim() || settingsFullName.trim(),
          notifyWhatsApp: settingsNotifyWhatsApp,
          notifyEmail: settingsNotifyEmail,
          hidePhonePublic: settingsHidePhonePublic,
          businessStatus: settingsBusinessStatus
        });

        if (myBusiness) {
          await saveBusinessListing({
            ...myBusiness,
            ownerName: settingsFullName.trim(),
            ownerPhone: settingsPhone.trim(),
            whatsapp: settingsPhone.trim(),
            district: settingsDistrict,
            businessName: settingsBusinessName.trim() || myBusiness.businessName,
            category: settingsCategory,
            ssmNumber: settingsSsmNumber.trim(),
            logoUrl: settingsLogoUrl || myBusiness.logoUrl,
            bannerUrl: settingsBannerUrl,
            facebook: settingsFacebook.trim(),
            instagram: settingsInstagram.trim(),
            tiktok: settingsTiktok.trim(),
            bankName: settingsBankName,
            bankAccountNumber: settingsBankAccountNumber.trim(),
            businessHours: settingsBusinessHours.trim(),
            businessAddress: settingsBusinessAddress.trim()
          });
        } else if (settingsBusinessName.trim() && user) {
          await saveBusinessListing({
            id: `biz-${user.uid}`,
            ownerId: user.uid,
            ownerName: settingsFullName.trim() || user.displayName || 'Usahawan Belia',
            ownerEmail: user.email || '',
            ownerPhone: settingsPhone.trim(),
            businessName: settingsBusinessName.trim(),
            tagline: `${formatBusinessCategory(settingsCategory)} · ${settingsDistrict}`,
            category: settingsCategory,
            district: settingsDistrict,
            description: settingsBusinessAddress.trim()
              ? `${settingsBusinessName.trim()} beroperasi di ${settingsBusinessAddress.trim()}, ${settingsDistrict}.`
              : `${settingsBusinessName.trim()} merupakan perniagaan usahawan belia di daerah ${settingsDistrict}.`,
            ssmNumber: settingsSsmNumber.trim(),
            whatsapp: settingsPhone.trim(),
            facebook: settingsFacebook.trim(),
            instagram: settingsInstagram.trim(),
            tiktok: settingsTiktok.trim(),
            logoUrl: settingsLogoUrl,
            bannerUrl: settingsBannerUrl,
            bankName: settingsBankName,
            bankAccountNumber: settingsBankAccountNumber.trim(),
            businessHours: settingsBusinessHours.trim(),
            businessAddress: settingsBusinessAddress.trim(),
            isApproved: false,
            isFeatured: false,
            createdAt: new Date().toISOString()
          });
        }

        confetti({ particleCount: 50, spread: 60 });
        setSettingsMessage({
          type: 'success',
          text: isEn
            ? 'Profile, business details, and banking information saved successfully.'
            : 'Semua tetapan maklumat profil, perniagaan, perbankan, dan notifikasi berjaya disimpan.'
        });
        showToast({
          type: 'success',
          title: isEn ? 'Profile & Settings Updated!' : 'Profil & Tetapan Dikemas Kini!',
          message: isEn
            ? 'Your business and youth profile details were saved successfully.'
            : 'Perubahan maklumat usahawan dan premis anda telah disimpan dengan jayanya.'
        });
      } else if (isMentor) {
        await updateProfileData({
          avatarUrl: settingsAvatarUrl,
          bannerUrl: settingsBannerUrl,
          fullName: settingsFullName.trim(),
          icNumber: settingsIcNumber.trim(),
          phone: settingsPhone.trim(),
          whatsapp: settingsPhone.trim(),
          district: settingsDistrict,
          department: mentorDepartment.trim(),
          expertise: mentorExpertise.trim(),
          businessHours: mentorClinicHours.trim() || '09:00 PG - 05:30 PTG',
          notifyWhatsApp: settingsNotifyWhatsApp,
          notifyEmail: settingsNotifyEmail,
          hidePhonePublic: settingsHidePhonePublic
        });

        if (userProfile?.mentorId) {
          let storedMentors: MentorProfile[] = INITIAL_MENTOR_PROFILES;
          try {
            const raw = localStorage.getItem('kbelia_mentor_profiles');
            if (raw) {
              const parsed = JSON.parse(raw);
              if (Array.isArray(parsed) && parsed.length > 0) storedMentors = parsed;
            }
          } catch {
            // ignore
          }
          const matchedMentor =
            storedMentors.find((m) => m.id === userProfile.mentorId) ||
            INITIAL_MENTOR_PROFILES.find((m) => m.id === userProfile.mentorId) ||
            INITIAL_MENTOR_PROFILES[0];
          const parsedExpertise = mentorExpertise
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean);
          await saveMentorProfileRecord({
            ...matchedMentor,
            id: userProfile.mentorId,
            name: settingsFullName.trim() || matchedMentor.name,
            phone: settingsPhone.trim() || matchedMentor.phone,
            email: user?.email || matchedMentor.email,
            agency: mentorDepartment.trim() || matchedMentor.agency,
            expertise: parsedExpertise.length > 0 ? parsedExpertise : matchedMentor.expertise,
            avatarUrl: settingsAvatarUrl || matchedMentor.avatarUrl
          });
        }

        confetti({ particleCount: 40, spread: 50 });
        setSettingsMessage({
          type: 'success',
          text: isEn
            ? 'Mentor profile and clinic hours updated successfully!'
            : 'Profil mentor, bidang bimbingan, dan waktu operasi klinik berjaya dikemaskini!'
        });
        showToast({
          type: 'success',
          title: isEn ? 'Mentor Profile Saved!' : 'Profil Mentor Disimpan!',
          message: isEn
            ? 'Your official mentoring profile and operating hours have been updated.'
            : 'Maklumat bimbingan dan waktu operasi anda telah dikemas kini.'
        });
      } else {
        const cleanPortalHours = portalOperatingHours.trim() || '08:00 PG - 05:00 PTG';
        await updateProfileData({
          avatarUrl: settingsAvatarUrl,
          bannerUrl: settingsBannerUrl,
          fullName: settingsFullName.trim(),
          phone: settingsPhone.trim(),
          district: settingsDistrict,
          businessHours: cleanPortalHours,
          notifyWhatsApp: settingsNotifyWhatsApp,
          notifyEmail: settingsNotifyEmail
        });

        const currentPortal = loadLocalPortalSettings();
        await savePortalSettingsRecord({
          ...currentPortal,
          adminOfficerName: adminOfficerName.trim() || 'Urusetia K-Belia',
          adminHelpdeskPhone: adminHelpdeskPhone.trim() || '+6011-2050 8890',
          portalOperatingHours: cleanPortalHours,
          portalSubsidyRate: Number(portalSubsidyRate) || 50,
          maxLeaseDurationMonths: Number(maxLeaseDurationMonths) || 12,
          portalAnnouncement: portalAnnouncement.trim()
        });

        setSettingsMessage({
          type: 'success',
          text: isEn
            ? 'Secretariat profile and portal settings saved successfully!'
            : 'Tetapan Urusetia dan konfigurasi portal berjaya disimpan!'
        });
        showToast({
          type: 'success',
          title: isEn ? 'Portal Settings Saved!' : 'Tetapan Portal Disimpan!',
          message: isEn
            ? 'Secretariat operating hours and portal preferences updated.'
            : 'Waktu operasi Urusetia dan tetapan portal telah dikemas kini.'
        });
      }

      onRefresh();
    } catch (err) {
      console.error(err);
      setSettingsSaveFailed(true);
      setSettingsMessage({
        type: 'error',
        text: isEn
          ? 'Failed to save settings. Please check your connection and retry.'
          : 'Gagal menyimpan tetapan. Sila semak sambungan dan cuba semula.',
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeSaveSettings();
  };

  const navItems: Array<{
    id: SettingsSectionId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'all', label: t('tab_all'), icon: Sparkles },
    { id: 'appearance', label: isEn ? 'Display & Language' : 'Paparan & Bahasa', icon: Palette },
    { id: 'profile', label: t('tab_profile'), icon: User },
    ...(isYouth
      ? [
          { id: 'business' as const, label: t('tab_business'), icon: Store },
          { id: 'banking' as const, label: t('tab_banking'), icon: Landmark }
        ]
      : []),
    { id: 'notifications', label: t('tab_notifications'), icon: Bell },
    { id: 'security', label: t('tab_security'), icon: Lock },
    ...(isAdmin ? [{ id: 'admin' as const, label: t('tab_admin'), icon: Sliders }] : [])
  ];

  const displayRoleSubtitle = isAdmin
    ? isEn
      ? 'K-Belia Secretariat'
      : 'Urusetia Portal K-Belia'
    : isMentor
    ? mentorDepartment
    : isEn
    ? `${settingsDistrict} District`
    : `Jajahan ${settingsDistrict}`;

  return (
    <div id="kbelia-settings-module" className="w-full space-y-5 animate-dashboard-tab">
      {/* Compact Top Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="flex items-start sm:items-center gap-3">
          <CardHeaderSvgEmblem kind="settingsGear" role={dashboardRole} className="w-10 h-10 mt-0.5 sm:mt-0" />
          <div>
            <h1 className="font-display text-fluid-portal font-extrabold text-black dark:text-white tracking-tight kbelia-trim">
              {t('settings_title')}
            </h1>
            <p className="text-sm text-black/65 dark:text-white/70 mt-1 max-w-2xl leading-relaxed kbelia-prose">
              {t('settings_desc')}
            </p>
          </div>
        </div>
      </div>

      {/* Global Feedback Alert */}
      {settingsMessage && (
        settingsMessage.type === 'error' ? (
          <ErrorRetryPanel
            message={settingsMessage.text}
            onRetry={settingsSaveFailed ? () => void executeSaveSettings() : undefined}
            isRetrying={savingSettings}
          />
        ) : (
          <div className="p-4 rounded-xl text-sm font-semibold flex items-center justify-between shadow-xs transition-all bg-emerald-50 dark:bg-emerald-950/40 text-black dark:text-white border border-emerald-300 dark:border-emerald-800">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>{settingsMessage.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setSettingsMessage(null)}
              aria-label={isEn ? 'Dismiss notice' : 'Tutup makluman'}
              className="kbelia-hit-target text-sm font-bold opacity-60 hover:opacity-100 px-2 py-0.5 cursor-pointer"
            >
              ×
            </button>
          </div>
        )
      )}

      {/* Hidden File Inputs */}
      <input
        type="file"
        ref={avatarFileInputRef}
        onChange={handleAvatarFileChange}
        accept="image/*"
        className="hidden"
      />
      <input
        type="file"
        ref={logoFileInputRef}
        onChange={handleLogoFileChange}
        accept="image/*"
        className="hidden"
      />

      {/* Modern 2-Column Settings Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Profile Identity Card + Vertical Settings Rail */}
        <aside className="lg:col-span-4 lg:sticky lg:top-4 space-y-4">
          {/* Profile Identity & Avatar Card */}
          <div
            style={{ '--stagger': 0 } as React.CSSProperties}
            className={`animate-dashboard-card relative overflow-hidden p-5 rounded-2xl border shadow-2xs space-y-4 transition-colors ${roleTheme.surfaceClass}`}
          >
            <div className="kbelia-motion-aurora-drift" aria-hidden="true" />
            <div className="relative z-10 flex flex-col items-center text-center space-y-3">
              <div className="relative">
                <div
                  className={`w-24 h-24 rounded-full overflow-hidden border-2 ring-4 ring-black/[0.04] dark:ring-white/[0.05] ${roleTheme.dividerClass} ${roleTheme.surfaceMutedClass} flex items-center justify-center`}
                >
                  {settingsAvatarUrl || settingsFullName ? (
                    <img
                      src={
                        settingsAvatarUrl && !isLegacyAvatarUrl(settingsAvatarUrl)
                          ? resolveMediaUrl(settingsAvatarUrl)
                          : getUniqueDemoAvatarUrl({
                              id: userProfile?.userId || user?.uid || settingsFullName || 'user',
                              fullName: settingsFullName || 'Usahawan Belia',
                              role: isAdmin ? 'admin' : isMentor ? 'mentor' : 'user'
                            })
                      }
                      alt={settingsFullName || (isEn ? 'Profile Avatar' : 'Avatar Profil')}
                      width={96}
                      height={96}
                      loading="eager" decoding="sync"
                      className="w-full h-full object-cover object-top aspect-square"
                    />
                  ) : (
                    <div
                      className={`w-full h-full font-black text-3xl flex items-center justify-center ${roleTheme.primaryButtonClass}`}
                    >
                      {(settingsFullName || 'U').charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                {/* Integrated Circular Camera Button on Avatar Rim */}
                <Tooltip
                  side="top"
                  content={isEn ? 'Change profile photo' : 'Tukar foto profil'}
                  className="!absolute bottom-0 right-0"
                >
                  <button
                    type="button"
                    onClick={() => avatarFileInputRef.current?.click()}
                    aria-label={isEn ? 'Change profile photo' : 'Tukar foto profil'}
                    className={`kbelia-hit-target w-8 h-8 rounded-full shadow-md border-2 border-white dark:border-zinc-900 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer ${roleTheme.primaryButtonClass}`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                </Tooltip>
              </div>

              <div className="min-w-0 w-full space-y-1">
                <h2 className="text-base font-extrabold text-black dark:text-white truncate">
                  {settingsFullName ||
                    (isAdmin
                      ? isEn
                        ? 'K-Belia Secretariat'
                        : 'Urusetia K-Belia'
                      : isMentor
                      ? isEn
                        ? 'K-Belia Mentor'
                        : 'Mentor Bimbingan K-Belia'
                      : isEn
                      ? 'Kelantan Youth Entrepreneur'
                      : 'Usahawan Belia Kelantan')}
                </h2>
                <p className="text-xs text-black/65 dark:text-white/70 truncate">
                  {user?.email || t('settings_verified_account')}
                </p>
                <p className="text-xs font-medium text-black/55 dark:text-white/60 truncate">
                  {displayRoleSubtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
                <span
                  className={`px-2.5 py-1 border rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${roleTheme.activeMiniBtnClass}`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isAdmin
                      ? t('settings_superadmin_badge')
                      : isMentor
                      ? isEn
                        ? 'K-Belia Mentor'
                        : 'Mentor K-Belia'
                      : t('settings_verified_account')}
                  </span>
                </span>
              </div>

              {user?.photoURL && (
                <button
                  type="button"
                  onClick={handleSyncGooglePhoto}
                  className={`text-xs font-semibold inline-flex items-center gap-1.5 hover:underline cursor-pointer ${roleTheme.accentTextClass}`}
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>{isEn ? 'Sync Google Photo' : 'Selaraskan Foto Google'}</span>
                </button>
              )}
            </div>

            {/* Integrated Profile Completeness Bar (Youth Only) */}
            {isYouth && (
              <div className={`relative z-10 pt-4 border-t ${roleTheme.dividerClass} space-y-2.5`}>
                <PortalLinearProgress
                  value={completeness.percent}
                  role={dashboardRole}
                  tone={completeness.percent === 100 ? 'success' : 'role'}
                  variant="detailed"
                  showMilestones
                  label={
                    <span className="inline-flex items-center gap-1.5 font-bold text-black dark:text-white">
                      <Sparkles className={`w-3.5 h-3.5 ${roleTheme.accentTextClass}`} />
                      <span>{isEn ? 'Profile Completeness' : 'Kelengkapan Profil'}</span>
                    </span>
                  }
                  valueText={
                    <span className={`font-mono font-extrabold tabular-nums ${roleTheme.accentTextClass}`}>
                      {completeness.percent === 100 ? (
                        <span>{isEn ? 'Complete' : 'Lengkap Sepenuhnya'}</span>
                      ) : (
                        <>
                          <LivingNumber value={completeness.percent} role={dashboardRole} />%{' '}
                          {isEn ? 'complete' : 'lengkap'}
                        </>
                      )}
                    </span>
                  }
                  ariaLabel={isEn ? 'Profile completeness' : 'Kelengkapan profil'}
                />
                {completeness.nextItem ? (
                  <p className="text-xs text-black/65 dark:text-white/70 leading-relaxed">
                    {isEn
                      ? `Next: Complete “${completeness.nextItem.label}” to qualify for youth grants.`
                      : `Seterusnya: Lengkapkan “${completeness.nextItem.label}” supaya layak memohon geran.`}
                  </p>
                ) : (
                  <p className={`text-xs font-semibold flex items-center gap-1 ${roleTheme.accentTextClass}`}>
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{isEn ? 'Complete & Verified' : 'Lengkap & Disahkan'}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Vertical Settings Navigation Rail (Horizontal scrollable pills on mobile) */}
          <nav
            aria-label={isEn ? 'Settings sections' : 'Bahagian tetapan'}
            role="tablist"
            className={`p-2 rounded-2xl border shadow-2xs flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible scrollbar-none ${roleTheme.surfaceClass}`}
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveSection(item.id)}
                  className={`relative flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 lg:w-full text-left cursor-pointer border ${
                    isActive
                      ? `${roleTheme.activeNavClass} lg:pl-4`
                      : 'border-transparent text-slate-700 dark:text-stone-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] hover:text-black dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className={`hidden lg:block absolute left-1 top-1/2 -translate-y-1/2 w-1 h-5 rounded-full ${roleTheme.progressFillClass}`}
                    />
                  )}
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      isActive
                        ? roleTheme.activeMiniBtnClass
                        : `${roleTheme.surfaceMutedClass} text-black/65 dark:text-white/70`
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* RIGHT COLUMN: Focused Form Cards */}
        <div className="lg:col-span-8 min-w-0">
          <form noValidate onSubmit={handleSaveSettings} className="space-y-5">
            {/* ======================================================== */}
            {/* SEKSYEN 1: PAPARAN & BAHASA (SIDE-BY-SIDE CARDS)          */}
            {/* ======================================================== */}
            {(activeSection === 'all' || activeSection === 'appearance') && (
              <section
                style={{ '--stagger': 1 } as React.CSSProperties}
                className={`animate-dashboard-card p-5 sm:p-6 rounded-2xl border space-y-5 transition-colors ${roleTheme.surfaceClass}`}
              >
                <div className={`flex items-center gap-2.5 pb-3 border-b ${roleTheme.dividerClass}`}>
                  <div
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${roleTheme.activeMiniBtnClass}`}
                  >
                    <Palette className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold text-black dark:text-white tracking-tight">
                      {isEn ? 'Display Theme & Language' : 'Paparan Tema & Bahasa Sistem'}
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Visual Mini Theme Preview Cards */}
                  <div className="space-y-2.5">
                    <label className="block text-sm font-bold text-black dark:text-white">
                      {t('theme_display_title')}
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {/* Light Mode Mini Card */}
                      <button
                        type="button"
                        onClick={() => setTheme('light')}
                        aria-pressed={!isDark}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer space-y-2 ${
                          !isDark
                            ? `${roleTheme.activeNavClass} ring-2 ring-current/15`
                            : `${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass} opacity-80 hover:opacity-100`
                        }`}
                      >
                        <div className="h-14 rounded-lg bg-[#FAF8F3] border border-[#E4DEC9] p-1.5 flex gap-1.5 overflow-hidden">
                          <div className="w-4 h-full rounded bg-[#0B6E52]/20 shrink-0" />
                          <div className="flex-1 space-y-1">
                            <div className="h-2 w-3/4 rounded bg-slate-300" />
                            <div className="h-6 w-full rounded bg-white border border-slate-200" />
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-black dark:text-white inline-flex items-center gap-2">
                            <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            <span>{t('mode_light_btn')}</span>
                          </span>
                          {!isDark && (
                            <span className={`w-4 h-4 rounded-full inline-flex items-center justify-center ${roleTheme.badgeClass}`}>
                              <Check className="w-2.5 h-2.5" />
                            </span>
                          )}
                        </div>
                      </button>

                      {/* Dark Mode Mini Card */}
                      <button
                        type="button"
                        onClick={() => setTheme('dark')}
                        aria-pressed={isDark}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer space-y-2 ${
                          isDark
                            ? `${roleTheme.activeNavClass} ring-2 ring-current/15`
                            : `${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass} opacity-80 hover:opacity-100`
                        }`}
                      >
                        <div className="h-14 rounded-lg bg-[#0D1311] border border-[#24342D] p-1.5 flex gap-1.5 overflow-hidden">
                          <div className="w-4 h-full rounded bg-[#34D399]/25 shrink-0" />
                          <div className="flex-1 space-y-1">
                            <div className="h-2 w-3/4 rounded bg-zinc-700" />
                            <div className="h-6 w-full rounded bg-[#141D1A] border border-[#24342D]" />
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-black dark:text-white inline-flex items-center gap-2">
                            <Moon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                            <span>{t('mode_dark_btn')}</span>
                          </span>
                          {isDark && (
                            <span className={`w-4 h-4 rounded-full inline-flex items-center justify-center ${roleTheme.badgeClass}`}>
                              <Check className="w-2.5 h-2.5" />
                            </span>
                          )}
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Language Selection Cards */}
                  <div className="space-y-2.5">
                    <label className="block text-sm font-bold text-black dark:text-white inline-flex items-center gap-1.5">
                      <Globe className={`w-4 h-4 ${roleTheme.accentTextClass}`} />
                      <span>{t('lang_setting_title')}</span>
                    </label>
                    <div className="grid grid-cols-1 gap-2.5">
                      <button
                        type="button"
                        id="btn-switch-lang-ms"
                        onClick={() => {
                          setLanguage('ms');
                          showToast('Bahasa sistem ditetapkan kepada Bahasa Melayu (Rasmi)');
                        }}
                        className={`px-3.5 py-3 rounded-xl border flex items-center justify-between gap-2 text-sm font-bold transition-all cursor-pointer ${
                          language === 'ms'
                            ? `${roleTheme.activeNavClass} ring-2 ring-current/15`
                            : `${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass} text-black/80 dark:text-white/80 hover:opacity-95`
                        }`}
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <span className="text-base">🇲🇾</span>
                          <span>Bahasa Melayu (Rasmi)</span>
                        </span>
                        {language === 'ms' && (
                          <span className={`w-5 h-5 rounded-full inline-flex items-center justify-center ${roleTheme.badgeClass}`}>
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </button>

                      <button
                        type="button"
                        id="btn-switch-lang-en"
                        onClick={() => {
                          setLanguage('en');
                          showToast('System language set to English (International)');
                        }}
                        className={`px-3.5 py-3 rounded-xl border flex items-center justify-between gap-2 text-sm font-bold transition-all cursor-pointer ${
                          language === 'en'
                            ? `${roleTheme.activeNavClass} ring-2 ring-current/15`
                            : `${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass} text-black/80 dark:text-white/80 hover:opacity-95`
                        }`}
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <span className="text-base">🌐</span>
                          <span>English (International)</span>
                        </span>
                        {language === 'en' && (
                          <span className={`w-5 h-5 rounded-full inline-flex items-center justify-center ${roleTheme.badgeClass}`}>
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Dashboard Photo Banner Preference & Upload (Belia, Mentor & Urusetia) */}
                {(() => {
                  const bannerPreviewMeta = DASHBOARD_BANNER_CONFIG[dashboardRole];
                  const resolvedDraftBanner =
                    settingsBannerUrl && settingsBannerUrl.trim()
                      ? resolveMediaUrl(settingsBannerUrl.trim())
                      : '';
                  const hasValidDraftBanner = Boolean(resolvedDraftBanner) && !bannerPreviewError;

                  return (
                    <div className={`pt-4 border-t space-y-3.5 ${roleTheme.dividerClass}`}>
                      <input
                        ref={bannerFileInputRef}
                        type="file"
                        accept="image/png, image/jpeg, image/jpg, image/webp"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleSettingsBannerFile(file);
                          }
                          e.target.value = '';
                        }}
                        className="hidden"
                      />

                      <div className={`p-3.5 sm:p-4 rounded-xl border space-y-3.5 ${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass}`}>
                        {/* Header row: Label + ON/OFF Toggle */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-black dark:text-white flex items-center gap-1.5">
                              <ImageIcon className={`w-4 h-4 shrink-0 ${roleTheme.accentTextClass}`} />
                              <span>
                                {isEn ? 'Dashboard Photo Banner' : 'Banner Foto Dashboard'}
                              </span>
                            </p>
                            <p className="text-xs text-black/65 dark:text-white/70 mt-0.5 leading-relaxed">
                              {isYouth
                                ? isEn
                                  ? 'Synced with your Business Profile Premises Banner. Displayed full-width with role theme fade on your dashboard header after saving.'
                                  : 'Diselaraskan dengan Banner Premis Profil Perniagaan anda. Dipaparkan penuh lebar dengan pudar warna tema pada kepala papan pemuka selepas disimpan.'
                                : isEn
                                  ? 'Upload your own full-width banner photo for your dashboard header. Switch off anytime for a minimal header.'
                                  : 'Muat naik gambar banner penuh lebar pilihan anda untuk kepala papan pemuka. Matikan pada bila-bila masa untuk paparan minimalis.'}
                            </p>
                          </div>

                          <div className="flex items-center justify-end gap-2.5 shrink-0">
                            <span className="text-xs font-bold tabular-nums text-black/70 dark:text-white/75">
                              {dashboardBannerEnabled ? 'ON' : 'OFF'}
                            </span>
                            <ToggleSwitch
                              checked={dashboardBannerEnabled}
                              onChange={(nextVal) => {
                                setDashboardBannerEnabledState(nextVal);
                                showToast(
                                  nextVal
                                    ? isEn
                                      ? 'Dashboard photo banner enabled.'
                                      : 'Banner foto papan pemuka dihidupkan.'
                                    : isEn
                                      ? 'Dashboard photo banner turned off (minimal header).'
                                      : 'Banner foto papan pemuka dimatikan (paparan minimalis).'
                                );
                              }}
                              label={isEn ? 'Toggle dashboard photo banner' : 'Togol banner foto papan pemuka'}
                            />
                          </div>
                        </div>

                        {/* Interactive Full-Width Banner Preview / Upload Zone (Strictly Tukar Banner & Padam only) */}
                        <div
                          role="button"
                          tabIndex={0}
                          aria-label={isEn ? 'Upload or change dashboard banner photo' : 'Muat naik atau tukar gambar banner papan pemuka'}
                          onClick={() => bannerFileInputRef.current?.click()}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              bannerFileInputRef.current?.click();
                            }
                          }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsBannerDragging(true);
                          }}
                          onDragLeave={(e) => {
                            e.preventDefault();
                            setIsBannerDragging(false);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            setIsBannerDragging(false);
                            const file = e.dataTransfer.files?.[0];
                            if (file) {
                              handleSettingsBannerFile(file);
                            }
                          }}
                          className={`relative w-full rounded-xl overflow-hidden transition-all cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current ${
                            hasValidDraftBanner
                              ? `h-36 sm:h-44 border ${bannerPreviewMeta.baseBgClass} ${bannerPreviewMeta.borderClass} group ${
                                  !dashboardBannerEnabled ? 'opacity-65' : ''
                                }`
                              : isBannerDragging
                                ? `h-32 sm:h-36 border-2 border-dashed border-current bg-white/80 dark:bg-zinc-900/70 flex flex-col items-center justify-center text-center px-4`
                                : `h-32 sm:h-36 border-2 border-dashed border-slate-300 dark:border-zinc-700 bg-white/70 dark:bg-zinc-900/50 hover:border-slate-400 dark:hover:border-zinc-500 flex flex-col items-center justify-center text-center px-4`
                          }`}
                        >
                          {hasValidDraftBanner ? (
                            <>
                              <img
                                src={resolvedDraftBanner}
                                alt={isEn ? bannerPreviewMeta.altEn : bannerPreviewMeta.altMs}
                                referrerPolicy="no-referrer"
                                loading="eager" decoding="sync"
                                onError={() => setBannerPreviewError(true)}
                                className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-[1.01] transition-transform duration-300"
                              />
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0"
                                style={{ background: bannerPreviewMeta.fadeGradientStyle }}
                              />
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 bg-gradient-to-bl from-black/35 via-transparent to-transparent"
                              />

                              {/* Left Sample Typography Preview */}
                              <div className="relative z-10 h-full p-4 sm:p-5 flex flex-col justify-center max-w-[65%]">
                                <span className="text-[0.7rem] font-semibold text-white/80">
                                  {isEn ? 'Header Preview' : 'Pratonton Kepala Dashboard'}
                                </span>
                                <span className="font-display text-base sm:text-lg font-bold text-white leading-tight mt-0.5 truncate drop-shadow-xs">
                                  {settingsFullName.trim() || userProfile?.fullName || (isEn ? 'Your Dashboard' : 'Dashboard Anda')}
                                </span>
                                {!dashboardBannerEnabled && (
                                  <span className="text-[0.75rem] text-white/85 mt-1">
                                    {isEn ? 'Banner currently switched OFF' : 'Paparan banner kini dimatikan (OFF)'}
                                  </span>
                                )}
                              </div>

                              {/* Top-Right Actions: Strictly Tukar Banner & Padam */}
                              <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    bannerFileInputRef.current?.click();
                                  }}
                                  className="min-h-9 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-zinc-900/95 text-slate-900 dark:text-[#F4F1EA] border border-slate-200/90 dark:border-zinc-700 text-xs font-semibold shadow-sm hover:bg-white dark:hover:bg-zinc-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                                >
                                  <Camera className="w-3.5 h-3.5" />
                                  <span>{isEn ? 'Change Banner' : 'Tukar Banner'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={handleRemoveSettingsBanner}
                                  title={isEn ? 'Delete Banner' : 'Padam Banner'}
                                  aria-label={isEn ? 'Delete Banner' : 'Padam Banner'}
                                  className="kbelia-hit-target w-9 h-9 rounded-xl bg-white/95 dark:bg-zinc-900/95 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/70 shadow-sm hover:bg-rose-50 dark:hover:bg-rose-950/70 transition-colors inline-flex items-center justify-center cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </>
                          ) : (
                            <div className="flex flex-col items-center justify-center gap-1.5">
                              <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 flex items-center justify-center text-slate-600 dark:text-stone-300">
                                <Upload className="w-4 h-4" />
                              </div>
                              <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-[#F4F1EA]">
                                {isEn ? 'Click or drag to upload banner photo' : 'Klik atau seret gambar untuk muat naik banner'}
                              </p>
                              <p className="text-[0.75rem] text-slate-500 dark:text-stone-400">
                                {isEn
                                  ? 'PNG, JPG or WebP (Max 5MB) · Minimal header shown when empty'
                                  : 'PNG, JPG atau WebP (Maks 5MB) · Paparan minimalis jika kosong'}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Draft Save Reminder or Upload Error */}
                        {bannerUploadError && (
                          <p className="text-xs font-medium text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{bannerUploadError}</span>
                          </p>
                        )}
                        {hasUnsavedBannerChanges && !bannerUploadError && (
                          <p className="text-xs font-medium text-slate-700 dark:text-stone-300 flex items-center gap-1.5">
                            <AlertCircle className={`w-3.5 h-3.5 shrink-0 ${roleTheme.accentTextClass}`} />
                            <span>
                              {settingsBannerUrl
                                ? isEn
                                  ? 'New banner draft selected — click “Save All Settings” to apply it to your dashboard header.'
                                  : 'Pratonton banner baharu — klik “Simpan Semua Tetapan” untuk terapkan pada kepala papan pemuka.'
                                : isEn
                                  ? 'Banner cleared in draft — click “Save All Settings” to apply the minimal header.'
                                  : 'Banner dipadam dalam draf — klik “Simpan Semua Tetapan” untuk mengesahkan perubahan.'}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </section>
            )}

            {/* ======================================================== */}
            {/* SEKSYEN 2: MAKLUMAT PERIBADI & HUBUNGAN                  */}
            {/* ======================================================== */}
            {(activeSection === 'all' || activeSection === 'profile') && (
              <section
                className={`p-5 sm:p-6 rounded-2xl border space-y-5 transition-colors ${roleTheme.surfaceClass}`}
              >
                <div className={`flex items-center gap-2.5 pb-3 border-b ${roleTheme.dividerClass}`}>
                  <div
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center font-bold ${roleTheme.activeMiniBtnClass}`}
                  >
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-base sm:text-lg font-extrabold text-black dark:text-white tracking-tight">
                      {t('settings_personal_info_title')}
                    </h4>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Nama Penuh */}
                  <div>
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {t('settings_full_name')} <span className="text-black dark:text-white/75">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-black/60 dark:text-white/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        required
                        aria-invalid={Boolean(fieldErrors.fullName)}
                        value={settingsFullName}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setSettingsFullName(nextVal);
                          handleFieldChange('fullName', nextVal, {
                            fullName: nextVal,
                            phone: settingsPhone,
                            icNumber: settingsIcNumber,
                            bankAccountNumber: settingsBankAccountNumber,
                          });
                        }}
                        onBlur={(e) =>
                          handleFieldBlur('fullName', e.target.value, {
                            fullName: e.target.value,
                            phone: settingsPhone,
                            icNumber: settingsIcNumber,
                            bankAccountNumber: settingsBankAccountNumber,
                          })
                        }
                        placeholder={t('settings_full_name_ph')}
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden transition-all ${roleTheme.inputClass} ${
                          fieldErrors.fullName ? 'border-rose-500 focus:ring-rose-500' : ''
                        }`}
                      />
                    </div>
                    {fieldErrors.fullName && (
                      <p className="mt-1 text-xs font-medium text-rose-700 dark:text-rose-300 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        {fieldErrors.fullName}
                      </p>
                    )}
                  </div>

                  {/* No. MyKad */}
                  <div>
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {t('settings_ic_number')}
                    </label>
                    <div className="relative">
                      <FileText className="w-4 h-4 text-black/60 dark:text-white/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        inputMode="numeric"
                        data-tabular="true"
                        aria-invalid={Boolean(fieldErrors.icNumber)}
                        value={settingsIcNumber}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setSettingsIcNumber(nextVal);
                          handleFieldChange('icNumber', nextVal, {
                            fullName: settingsFullName,
                            phone: settingsPhone,
                            icNumber: nextVal,
                            bankAccountNumber: settingsBankAccountNumber,
                          });
                        }}
                        onBlur={(e) =>
                          handleFieldBlur('icNumber', e.target.value, {
                            fullName: settingsFullName,
                            phone: settingsPhone,
                            icNumber: e.target.value,
                            bankAccountNumber: settingsBankAccountNumber,
                          })
                        }
                        placeholder={t('settings_ic_number_ph')}
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm font-medium font-mono focus:outline-hidden transition-all ${roleTheme.inputClass} ${
                          fieldErrors.icNumber ? 'border-rose-500 focus:ring-rose-500' : ''
                        }`}
                      />
                    </div>
                    {fieldErrors.icNumber && (
                      <p className="mt-1 text-xs font-medium text-rose-700 dark:text-rose-300 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        {fieldErrors.icNumber}
                      </p>
                    )}
                  </div>

                  {/* Alamat Emel */}
                  <div>
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {t('settings_email_registered')}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-black/60 dark:text-white/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="email"
                        disabled
                        value={user?.email || ''}
                        placeholder={isEn ? 'Enter email address' : 'Masukkan alamat emel'}
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl text-[0.9375rem] font-medium border ${roleTheme.dividerClass} ${roleTheme.surfaceMutedClass} text-black/70 dark:text-white/75 cursor-not-allowed`}
                      />
                    </div>
                  </div>

                  {/* Nombor Telefon / WhatsApp */}
                  <div>
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {t('settings_phone_number')} <span className="text-black dark:text-white/75">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-black/60 dark:text-white/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="tel"
                        inputMode="tel"
                        required
                        aria-invalid={Boolean(fieldErrors.phone)}
                        value={settingsPhone}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setSettingsPhone(nextVal);
                          handleFieldChange('phone', nextVal, {
                            fullName: settingsFullName,
                            phone: nextVal,
                            icNumber: settingsIcNumber,
                            bankAccountNumber: settingsBankAccountNumber,
                          });
                        }}
                        onBlur={(e) =>
                          handleFieldBlur('phone', e.target.value, {
                            fullName: settingsFullName,
                            phone: e.target.value,
                            icNumber: settingsIcNumber,
                            bankAccountNumber: settingsBankAccountNumber,
                          })
                        }
                        placeholder={t('settings_phone_number_ph')}
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm font-medium font-mono focus:outline-hidden transition-all ${roleTheme.inputClass} ${
                          fieldErrors.phone ? 'border-rose-500 focus:ring-rose-500' : ''
                        }`}
                      />
                    </div>
                    {fieldErrors.phone && (
                      <p className="mt-1 text-xs font-medium text-rose-700 dark:text-rose-300 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>

                  {/* Jajahan Operasi / Kediaman */}
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {t('settings_district_label')} <span className="text-black dark:text-white/75">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-black/60 dark:text-white/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        value={settingsDistrict}
                        onChange={(e) => setSettingsDistrict(e.target.value as KelantanDistrict)}
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden transition-all cursor-pointer ${roleTheme.inputClass}`}
                      >
                        {DISTRICTS.map((d) => (
                          <option key={d} value={d} className="bg-white dark:bg-stone-900 text-black dark:text-white">
                            {language === 'ms' ? `Jajahan ${d}` : `${d} District`}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* MAKLUMAT PENGKHUSUSAN PEMENTORAN & WAKTU KLINIK (KHUSUS MENTOR) */}
                {isMentor && (
                  <div className={`pt-4 border-t ${roleTheme.dividerClass} space-y-4`}>
                    <div className="flex items-center gap-2">
                      <GraduationCap className={`w-4 h-4 ${roleTheme.accentTextClass}`} />
                      <h5 className="text-sm text-black dark:text-white kbelia-small-caps">
                        {isEn ? 'Mentoring Focus & Clinic Operating Hours' : 'Maklumat Bimbingan & Waktu Operasi Klinik'}
                      </h5>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                          {isEn ? 'Mentoring Field' : 'Bidang Bimbingan'} <span className="text-black dark:text-white">*</span>
                        </label>
                        <input
                          type="text"
                          value={mentorDepartment}
                          onChange={(e) => setMentorDepartment(e.target.value)}
                          placeholder={isEn ? 'Enter mentoring unit' : 'Masukkan unit atau jabatan bimbingan'}
                          className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden transition-all ${roleTheme.inputClass}`}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                          {isEn ? 'Area of Expertise' : 'Bidang Kepakaran'} <span className="text-black dark:text-white">*</span>
                        </label>
                        <input
                          type="text"
                          value={mentorExpertise}
                          onChange={(e) => setMentorExpertise(e.target.value)}
                          placeholder={isEn ? 'Enter area of expertise' : 'Masukkan bidang kepakaran'}
                          className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden transition-all ${roleTheme.inputClass}`}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                          {isEn ? 'Clinic Operating Hours' : 'Waktu Operasi Klinik Bimbingan'}
                        </label>
                        <ModernTimePicker
                          mode="range"
                          allowRangeToggle
                          allowCustomText
                          value={mentorClinicHours}
                          onChange={setMentorClinicHours}
                          isEn={isEn}
                          accentColor="blue"
                          placeholder={isEn ? 'e.g. 09:00 AM - 05:30 PM' : 'cth: 09:00 PG - 05:30 PTG'}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* ======================================================== */}
            {/* SEKSYEN 3: MAKLUMAT BISNES, LOGO SYARIKAT & MEDIA SOSIAL */}
            {/* ======================================================== */}
            {isYouth && (activeSection === 'all' || activeSection === 'business') && (
              <section
                className={`p-5 sm:p-6 rounded-2xl border space-y-6 transition-colors ${roleTheme.surfaceClass}`}
              >
                <div className={`flex items-center gap-2.5 pb-3 border-b ${roleTheme.dividerClass}`}>
                  <div
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center font-bold ${roleTheme.activeMiniBtnClass}`}
                  >
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-base sm:text-lg font-extrabold text-black dark:text-white tracking-tight">
                      {t('settings_business_details_title')}
                    </h4>
                  </div>
                </div>

                {/* Logo Syarikat / Jenama Box */}
                <div
                  className={`p-4 rounded-2xl border ${roleTheme.dividerClass} ${roleTheme.surfaceMutedClass} flex flex-col sm:flex-row items-center gap-4`}
                >
                  <div
                    className={`w-16 h-16 rounded-xl border ${roleTheme.dividerClass} ${roleTheme.surfaceClass} overflow-hidden flex items-center justify-center shrink-0`}
                  >
                    {settingsLogoUrl ? (
                      <img
                        src={settingsLogoUrl}
                        alt={isEn ? 'Business Logo' : 'Logo Perniagaan'}
                        width={64}
                        height={64}
                        loading="eager" decoding="sync"
                        className="w-full h-full object-contain p-1 aspect-square"
                      />
                    ) : (
                      <Store className="w-7 h-7 text-black/35 dark:text-white/35" />
                    )}
                  </div>
                  <div className="flex-1 text-center sm:text-left space-y-1">
                    <div className="text-sm font-bold text-black dark:text-white">
                      {t('settings_business_logo_title')}
                    </div>
                    <p className="text-[0.875rem] text-black/70 dark:text-white/75">
                      {t('settings_business_logo_desc')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => logoFileInputRef.current?.click()}
                      className={`px-3 py-1.5 rounded-xl text-sm font-bold transition-all flex items-center gap-1.5 cursor-pointer ${roleTheme.secondaryButtonClass}`}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{t('settings_choose_logo_btn')}</span>
                    </button>
                    {settingsLogoUrl && (
                      <Tooltip side="top" content={t('settings_delete_logo_btn')}>
                        <button
                          type="button"
                          onClick={() =>
                            confirmDelete({
                              itemName: settingsBusinessName || (isEn ? 'Business Logo' : 'Logo Perniagaan'),
                              itemType: isEn ? 'Business Logo' : 'Logo Perniagaan',
                              onConfirm: () => setSettingsLogoUrl('')
                            })
                          }
                          className={roleTheme.iconButtonClass}
                          aria-label={t('settings_delete_logo_btn')}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </Tooltip>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Nama Perniagaan */}
                  <div>
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {t('settings_business_name')}
                    </label>
                    <div className="relative">
                      <Store className="w-4 h-4 text-black/60 dark:text-white/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={settingsBusinessName}
                        onChange={(e) => setSettingsBusinessName(e.target.value)}
                        placeholder={t('settings_business_name_ph')}
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden transition-all ${roleTheme.inputClass}`}
                      />
                    </div>
                  </div>

                  {/* Kategori Perniagaan */}
                  <div>
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {t('settings_business_category')}
                    </label>
                    <select
                      value={settingsCategory}
                      onChange={(e) => setSettingsCategory(e.target.value as BusinessCategory)}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden transition-all cursor-pointer ${roleTheme.inputClass}`}
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat} className="bg-white dark:bg-stone-900 text-black dark:text-white">
                          {localizeBusinessCategory(cat, language)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Status Pendaftaran SSM */}
                  <div>
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {t('settings_ssm_status')}
                    </label>
                    <select
                      value={settingsSsmStatus}
                      onChange={(e) =>
                        setSettingsSsmStatus(e.target.value as 'registered' | 'in_progress' | 'not_registered')
                      }
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden transition-all cursor-pointer ${roleTheme.inputClass}`}
                    >
                      <option value="registered" className="bg-white dark:bg-stone-900 text-black dark:text-white">
                        {t('settings_ssm_reg_official')}
                      </option>
                      <option value="in_progress" className="bg-white dark:bg-stone-900 text-black dark:text-white">
                        {t('settings_ssm_in_progress')}
                      </option>
                      <option value="not_registered" className="bg-white dark:bg-stone-900 text-black dark:text-white">
                        {t('settings_ssm_not_registered')}
                      </option>
                    </select>
                  </div>

                  {/* No. Pendaftaran SSM */}
                  <div>
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {t('settings_ssm_number')}
                    </label>
                    <div className="relative">
                      <FileText className="w-4 h-4 text-black/60 dark:text-white/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={settingsSsmNumber}
                        onChange={(e) => setSettingsSsmNumber(e.target.value)}
                        placeholder={t('settings_ssm_number_ph')}
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm font-medium font-mono focus:outline-hidden transition-all ${roleTheme.inputClass}`}
                      />
                    </div>
                  </div>

                  {/* Waktu Operasi */}
                  <div>
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {t('settings_operating_hours')}
                    </label>
                    <ModernTimePicker
                      mode="range"
                      allowRangeToggle
                      allowCustomText
                      value={settingsBusinessHours}
                      onChange={setSettingsBusinessHours}
                      isEn={isEn}
                      accentColor="emerald"
                      placeholder={t('settings_operating_hours_ph')}
                    />
                  </div>

                  {/* Status Operasi Semasa */}
                  <div>
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {isEn ? 'Premises Operating Status' : 'Status Operasi Premis'}
                    </label>
                    <select
                      value={settingsBusinessStatus}
                      onChange={(e) => setSettingsBusinessStatus(e.target.value as 'active' | 'temporary_closed')}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden transition-all cursor-pointer ${roleTheme.inputClass}`}
                    >
                      <option value="active" className="bg-white dark:bg-stone-900 text-black dark:text-white">
                        {isEn ? 'Open / Operating Normally' : 'Aktif Beroperasi'}
                      </option>
                      <option value="temporary_closed" className="bg-white dark:bg-stone-900 text-black dark:text-white">
                        {isEn ? 'Temporarily Closed' : 'Tutup Sementara'}
                      </option>
                    </select>
                  </div>

                  {/* Alamat Premis / Kiosk */}
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {t('settings_premise_address')}
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-black/60 dark:text-white/65 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={settingsBusinessAddress}
                        onChange={(e) => setSettingsBusinessAddress(e.target.value)}
                        placeholder={t('settings_premise_address_ph')}
                        className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden transition-all ${roleTheme.inputClass}`}
                      />
                    </div>
                  </div>
                </div>

                {/* Rangkaian Media Sosial */}
                <div className={`pt-3 border-t ${roleTheme.dividerClass} space-y-3`}>
                  <div className="flex items-center gap-2">
                    <Share2 className={`w-4 h-4 ${roleTheme.accentTextClass}`} />
                    <h5 className="text-sm text-black dark:text-white kbelia-small-caps">
                      {t('settings_social_media_title')}
                    </h5>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-sm font-bold text-black dark:text-white mb-1">
                        {t('settings_facebook_label')}
                      </label>
                      <input
                        type="text"
                        value={settingsFacebook}
                        onChange={(e) => setSettingsFacebook(e.target.value)}
                        placeholder={isEn ? 'Enter Facebook link' : 'Masukkan pautan Facebook'}
                        className={`w-full px-3 py-2 rounded-xl text-sm font-medium focus:outline-hidden transition-all ${roleTheme.inputClass}`}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-black dark:text-white mb-1">
                        {t('settings_instagram_label')}
                      </label>
                      <input
                        type="text"
                        value={settingsInstagram}
                        onChange={(e) => setSettingsInstagram(e.target.value)}
                        placeholder={isEn ? 'Enter Instagram username' : 'Masukkan nama akaun Instagram'}
                        className={`w-full px-3 py-2 rounded-xl text-sm font-medium focus:outline-hidden transition-all ${roleTheme.inputClass}`}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-black dark:text-white mb-1">
                        {t('settings_tiktok_label')}
                      </label>
                      <input
                        type="text"
                        value={settingsTiktok}
                        onChange={(e) => setSettingsTiktok(e.target.value)}
                        placeholder={isEn ? 'Enter TikTok username' : 'Masukkan nama akaun TikTok'}
                        className={`w-full px-3 py-2 rounded-xl text-sm font-medium focus:outline-hidden transition-all ${roleTheme.inputClass}`}
                      />
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* ======================================================== */}
            {/* SEKSYEN 4: AKAUN BANK PENYALURAN DANA & GERAN            */}
            {/* ======================================================== */}
            {isYouth && (activeSection === 'all' || activeSection === 'banking') && (
              <section
                className={`p-5 sm:p-6 rounded-2xl border space-y-5 transition-colors ${roleTheme.surfaceClass}`}
              >
                <div className={`flex items-center gap-2.5 pb-3 border-b ${roleTheme.dividerClass}`}>
                  <div
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center font-bold ${roleTheme.activeMiniBtnClass}`}
                  >
                    <Landmark className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-base sm:text-lg font-extrabold text-black dark:text-white tracking-tight">
                      {t('settings_banking_title')}
                    </h4>
                  </div>
                </div>

                <div className="p-3.5 bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 rounded-xl text-sm text-black dark:text-white flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="leading-relaxed">
                    <span className="font-bold">{t('settings_privacy_assured')}</span> {t('settings_privacy_assured_desc')}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {t('settings_bank_name')}
                    </label>
                    <select
                      value={settingsBankName}
                      onChange={(e) => setSettingsBankName(e.target.value)}
                      className={`w-full px-3 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden transition-all ${roleTheme.inputClass}`}
                    >
                      {BANK_OPTIONS.map((b) => (
                        <option key={b} value={b} className="bg-white dark:bg-stone-900 text-black dark:text-white">
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {t('settings_bank_account_no')}
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      data-tabular="true"
                      aria-invalid={Boolean(fieldErrors.bankAccountNumber)}
                      value={settingsBankAccountNumber}
                      onChange={(e) => {
                        const nextVal = e.target.value;
                        setSettingsBankAccountNumber(nextVal);
                        handleFieldChange('bankAccountNumber', nextVal, {
                          fullName: settingsFullName,
                          phone: settingsPhone,
                          icNumber: settingsIcNumber,
                          bankAccountNumber: nextVal,
                        });
                      }}
                      onBlur={(e) =>
                        handleFieldBlur('bankAccountNumber', e.target.value, {
                          fullName: settingsFullName,
                          phone: settingsPhone,
                          icNumber: settingsIcNumber,
                          bankAccountNumber: e.target.value,
                        })
                      }
                      placeholder={t('settings_bank_account_no_ph')}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium font-mono focus:outline-hidden transition-all ${roleTheme.inputClass} ${
                        fieldErrors.bankAccountNumber ? 'border-rose-500 focus:ring-rose-500' : ''
                      }`}
                    />
                    {fieldErrors.bankAccountNumber && (
                      <p className="mt-1 text-xs font-medium text-rose-700 dark:text-rose-300 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        {fieldErrors.bankAccountNumber}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {t('settings_bank_holder_name')}
                    </label>
                    <input
                      type="text"
                      value={settingsBankAccountHolder}
                      onChange={(e) => setSettingsBankAccountHolder(e.target.value)}
                      placeholder={isEn ? 'Enter account holder name' : 'Masukkan nama pemilik akaun'}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden transition-all ${roleTheme.inputClass}`}
                    />
                  </div>
                </div>
              </section>
            )}

            {/* ======================================================== */}
            {/* SEKSYEN 5: TETAPAN MAKLUMAN & NOTIFIKASI                 */}
            {/* ======================================================== */}
            {(activeSection === 'all' || activeSection === 'notifications') && (
              <section
                className={`p-5 sm:p-6 rounded-2xl border space-y-5 transition-colors ${roleTheme.surfaceClass}`}
              >
                <div className={`flex items-center gap-2.5 pb-3 border-b ${roleTheme.dividerClass}`}>
                  <div
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center font-bold ${roleTheme.activeMiniBtnClass}`}
                  >
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-base sm:text-lg font-extrabold text-black dark:text-white tracking-tight">
                      {t('settings_notifications_title')}
                    </h4>
                  </div>
                </div>

                <div className={`divide-y ${roleTheme.dividerClass} rounded-2xl border ${roleTheme.surfaceMutedClass}`}>
                  <div className="flex items-center justify-between p-4 transition-colors">
                    <div className="flex items-start gap-3.5 pr-4">
                      <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                        <Phone className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-black dark:text-white">
                          {t('settings_notify_wa_title')}
                        </div>
                        <div className="text-[0.8125rem] text-black/70 dark:text-white/75 mt-0.5">
                          {t('settings_notify_wa_desc')}
                        </div>
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={settingsNotifyWhatsApp}
                      onChange={setSettingsNotifyWhatsApp}
                      label={isEn ? 'WhatsApp Notifications' : 'Notifikasi WhatsApp'}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 transition-colors">
                    <div className="flex items-start gap-3.5 pr-4">
                      <div
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${roleTheme.activeMiniBtnClass}`}
                      >
                        <Mail className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-black dark:text-white">
                          {t('settings_notify_email_title')}
                        </div>
                        <div className="text-[0.8125rem] text-black/70 dark:text-white/75 mt-0.5">
                          {t('settings_notify_email_desc')}
                        </div>
                      </div>
                    </div>
                    <ToggleSwitch
                      checked={settingsNotifyEmail}
                      onChange={setSettingsNotifyEmail}
                      label={isEn ? 'Email Notifications' : 'Notifikasi Emel'}
                    />
                  </div>

                  {isYouth && (
                    <div className="flex items-center justify-between p-4 transition-colors">
                      <div className="flex items-start gap-3.5 pr-4">
                        <div
                          className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${roleTheme.activeMiniBtnClass}`}
                        >
                          <ShieldCheck className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-black dark:text-white">
                            {isEn ? 'Hide Phone in Public Directory' : 'Sembunyikan Nombor Telefon Awam'}
                          </div>
                          <div className="text-[0.8125rem] text-black/70 dark:text-white/75 mt-0.5">
                            {isEn
                              ? 'Keep your direct phone number private while maintaining in-portal inquiries.'
                              : 'Hadkan paparan terus nombor peribadi anda di penyenaraian awam direktori.'}
                          </div>
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={settingsHidePhonePublic}
                        onChange={setSettingsHidePhonePublic}
                        label={isEn ? 'Hide Phone Publicly' : 'Sembunyi Telefon Awam'}
                      />
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ======================================================== */}
            {/* SEKSYEN 6: KESELAMATAN & TUKAR KATA LALUAN               */}
            {/* ======================================================== */}
            {(activeSection === 'all' || activeSection === 'security') && (
              <section
                className={`p-5 sm:p-6 rounded-2xl border space-y-5 transition-colors ${roleTheme.surfaceClass}`}
              >
                <div className={`flex items-center gap-2.5 pb-3 border-b ${roleTheme.dividerClass}`}>
                  <div
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center font-bold ${roleTheme.activeMiniBtnClass}`}
                  >
                    <Lock className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-base sm:text-lg font-extrabold text-black dark:text-white tracking-tight">
                      {t('settings_security_title')}
                    </h4>
                  </div>
                </div>

                {passwordNotice && (
                  <div
                    className={`p-3.5 rounded-xl text-sm font-semibold flex items-center gap-2 ${
                      passwordNotice.type === 'success'
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-black dark:text-white border border-emerald-300 dark:border-emerald-800'
                        : 'bg-rose-50 dark:bg-rose-950/40 text-black dark:text-white border border-rose-300 dark:border-rose-800'
                    }`}
                  >
                    {passwordNotice.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0" />
                    )}
                    <span>{passwordNotice.text}</span>
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {t('settings_current_password_label')} <span className="text-black dark:text-white/75">*</span>
                    </label>
                    <div
                      key={currentPassShake.shakeTick}
                      className={`relative ${currentPassShake.isShaking ? 'animate-password-shake' : ''}`}
                    >
                      <Lock
                        className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                          currentPassShake.hasError ? 'text-rose-600 dark:text-rose-400' : 'text-black/60 dark:text-white/65'
                        }`}
                      />
                      <input
                        type={showCurrentPassword ? 'text' : 'password'}
                        aria-invalid={currentPassShake.hasError}
                        value={currentPassword}
                        onChange={(e) => {
                          setCurrentPassword(e.target.value);
                          if (currentPassShake.hasError) currentPassShake.clearError();
                        }}
                        placeholder={t('settings_current_password_ph')}
                        className={`w-full pl-10 pr-11 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden transition-all border ${
                          currentPassShake.hasError
                            ? 'bg-rose-50/75 dark:bg-rose-950/35 border-rose-500 dark:border-rose-500 ring-2 ring-rose-500/25 text-black dark:text-white'
                            : roleTheme.inputClass
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        aria-label={showCurrentPassword ? (isEn ? 'Hide password' : 'Sembunyi kata laluan') : (isEn ? 'Show password' : 'Papar kata laluan')}
                        className="kbelia-hit-target absolute right-3 top-1/2 -translate-y-1/2 text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white cursor-pointer"
                      >
                        {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                        {t('settings_new_password_label')}
                      </label>
                      <div
                        key={newPassShake.shakeTick}
                        className={`relative ${newPassShake.isShaking ? 'animate-password-shake' : ''}`}
                      >
                        <Lock
                          className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                            newPassShake.hasError ? 'text-rose-600 dark:text-rose-400' : 'text-black/60 dark:text-white/65'
                          }`}
                        />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          aria-invalid={newPassShake.hasError}
                          value={newPassword}
                          onChange={(e) => {
                            setNewPassword(e.target.value);
                            if (newPassShake.hasError) newPassShake.clearError();
                          }}
                          placeholder={isEn ? 'Enter new password' : 'Masukkan kata laluan baharu'}
                          className={`w-full pl-10 pr-11 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden transition-all border ${
                            newPassShake.hasError
                              ? 'bg-rose-50/75 dark:bg-rose-950/35 border-rose-500 dark:border-rose-500 ring-2 ring-rose-500/25 text-black dark:text-white'
                              : roleTheme.inputClass
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? (isEn ? 'Hide password' : 'Sembunyi kata laluan') : (isEn ? 'Show password' : 'Papar kata laluan')}
                          className="kbelia-hit-target absolute right-3 top-1/2 -translate-y-1/2 text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                        {t('settings_confirm_new_password_label')}
                      </label>
                      <div
                        key={confirmPassShake.shakeTick}
                        className={`relative ${confirmPassShake.isShaking ? 'animate-password-shake' : ''}`}
                      >
                        <Lock
                          className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                            confirmPassShake.hasError ? 'text-rose-600 dark:text-rose-400' : 'text-black/60 dark:text-white/65'
                          }`}
                        />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          aria-invalid={confirmPassShake.hasError}
                          value={confirmPassword}
                          onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            if (confirmPassShake.hasError) confirmPassShake.clearError();
                          }}
                          placeholder={isEn ? 'Re-enter new password' : 'Masukkan semula kata laluan baharu'}
                          className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden transition-all border ${
                            confirmPassShake.hasError
                              ? 'bg-rose-50/75 dark:bg-rose-950/35 border-rose-500 dark:border-rose-500 ring-2 ring-rose-500/25 text-black dark:text-white'
                              : roleTheme.inputClass
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleChangePasswordSubmit}
                    disabled={isChangingPassword || !newPassword}
                    className={`px-4 py-2 rounded-xl text-sm font-bold transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer shadow-xs ${roleTheme.primaryButtonClass}`}
                  >
                    {isChangingPassword ? (
                      <span>{t('settings_updating_password')}</span>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>{t('settings_update_password_btn')}</span>
                      </>
                    )}
                  </button>
                </div>
              </section>
            )}

            {/* ======================================================== */}
            {/* SEKSYEN 7: TETAPAN PORTAL & URUSETIA KBELIA (ADMIN ONLY) */}
            {/* ======================================================== */}
            {isAdmin && (activeSection === 'all' || activeSection === 'admin') && (
              <section
                className={`text-black dark:text-white p-5 sm:p-6 rounded-2xl border space-y-6 ${roleTheme.surfaceClass}`}
              >
                <div className={`flex items-center gap-2.5 pb-3 border-b ${roleTheme.dividerClass}`}>
                  <div
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center font-bold ${roleTheme.activeMiniBtnClass}`}
                  >
                    <Sliders className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-base sm:text-lg font-extrabold text-black dark:text-white tracking-tight">
                      {language === 'ms'
                        ? 'Tetapan Portal & Urusetia K-Belia'
                        : 'K-Belia Portal & Secretariat Settings'}
                    </h4>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {language === 'ms' ? 'Nama Pegawai Urusetia' : 'Secretariat Officer Name'}
                    </label>
                    <input
                      type="text"
                      value={adminOfficerName}
                      onChange={(e) => setAdminOfficerName(e.target.value)}
                      placeholder={language === 'ms' ? 'Masukkan nama pegawai urusetia' : 'Enter secretariat officer name'}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden transition-all ${roleTheme.inputClass}`}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {language === 'ms' ? 'Nombor Telefon Urusetia' : 'Secretariat Phone Number'}
                    </label>
                    <input
                      type="tel"
                      inputMode="tel"
                      value={adminHelpdeskPhone}
                      onChange={(e) => setAdminHelpdeskPhone(e.target.value)}
                      placeholder={language === 'ms' ? 'Masukkan nombor telefon urusetia' : 'Enter secretariat phone number'}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium font-mono focus:outline-hidden transition-all ${roleTheme.inputClass}`}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {language === 'ms' ? 'Waktu Operasi Urusetia' : 'Secretariat Operating Hours'}
                    </label>
                    <ModernTimePicker
                      mode="range"
                      allowRangeToggle
                      allowCustomText
                      value={portalOperatingHours}
                      onChange={setPortalOperatingHours}
                      isEn={isEn}
                      accentColor="amber"
                      placeholder={isEn ? 'e.g. 08:00 AM - 05:00 PM' : 'cth: 08:00 PG - 05:00 PTG'}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {language === 'ms' ? 'Kadar Subsidi Sewaan (%)' : 'Kiosk Rent Subsidy Rate (%)'}
                    </label>
                    <input
                      type="number"
                      inputMode="numeric"
                      min="0"
                      max="100"
                      value={portalSubsidyRate}
                      onChange={(e) => setPortalSubsidyRate(e.target.value)}
                      placeholder={language === 'ms' ? 'Masukkan peratusan subsidi' : 'Enter subsidy percentage'}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden transition-all ${roleTheme.inputClass}`}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {language === 'ms' ? 'Tempoh Maksimum Sewaan (Bulan)' : 'Maximum Lease Duration (Months)'}
                    </label>
                    <input
                      type="number"
                      inputMode="numeric"
                      min="1"
                      max="36"
                      value={maxLeaseDurationMonths}
                      onChange={(e) => setMaxLeaseDurationMonths(e.target.value)}
                      placeholder={language === 'ms' ? 'Masukkan tempoh dalam bulan' : 'Enter duration in months'}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden transition-all ${roleTheme.inputClass}`}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-sm font-bold text-black dark:text-white mb-1.5">
                      {language === 'ms' ? 'Teks Pengumuman Portal' : 'Portal Announcement Text'}
                    </label>
                    <input
                      type="text"
                      value={portalAnnouncement}
                      onChange={(e) => setPortalAnnouncement(e.target.value)}
                      placeholder={language === 'ms' ? 'Masukkan teks pengumuman portal' : 'Enter portal announcement text'}
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium focus:outline-hidden transition-all ${roleTheme.inputClass}`}
                    />
                  </div>
                </div>
              </section>
            )}

            {/* ======================================================== */}
            {/* STICKY BOTTOM SAVE BAR                                   */}
            {/* ======================================================== */}
            <div
              className={`sticky bottom-20 md:bottom-4 z-30 p-4 rounded-2xl border shadow-lg flex flex-col sm:flex-row items-center justify-between gap-3 transition-colors ${roleTheme.surfaceClass}`}
            >
              <div className="text-sm text-black dark:text-white text-center sm:text-left">
                {t('settings_bottom_notice')}
              </div>
              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className={`w-full sm:w-auto px-6 py-3 rounded-xl font-bold text-sm sm:text-[0.9375rem] shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer ${roleTheme.primaryButtonClass}`}
                >
                  {savingSettings ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>{t('settings_saving_progress')}</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>{t('settings_save_all_btn')}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
