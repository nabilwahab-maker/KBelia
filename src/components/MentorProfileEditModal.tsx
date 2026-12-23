import React, { useState, useEffect } from 'react';
import { 
  X, 
  Award, 
  KeyRound, 
  Check, 
  Tag, 
  Save,
  GraduationCap,
  Eye,
  EyeOff,
  Loader2
} from 'lucide-react';
import { MentorProfile } from '../types';
import { ImageDropzone } from './ImageDropzone';
import { useConfirmDelete } from '../context/ConfirmDeleteContext';
import { useLanguage } from '../context/LanguageContext';
import { useRoleTheme } from '../hooks/useRoleTheme';
import { getRoleTheme } from '../utils/roleTheme';
import { generateRandomMentorPassword, hashPortalPassword } from '../utils/securityUtils';
import {
  saveLocalAccountCredentialHash,
  saveMentorCredentialHash,
  savePortalUserRecord
} from '../services/dataService';
import { useFormValidation, bilingualRules } from '../hooks/useFormValidation';
import { ErrorRetryPanel } from './ErrorRetryPanel';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { getUniqueDemoAvatarUrl, isLegacyAvatarUrl } from '../utils/visualAssets';

interface MentorProfileEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  mentor: MentorProfile | null;
  onSave: (updatedMentor: MentorProfile) => void;
  isAdminEditing?: boolean;
}

export const MentorProfileEditModal: React.FC<MentorProfileEditModalProps> = ({
  isOpen,
  onClose,
  mentor,
  onSave,
  isAdminEditing = false
}) => {
  const isCreating = !mentor;
  const [name, setName] = useState(mentor?.name || '');
  const [title, setTitle] = useState(mentor?.title || '');
  const [agency, setAgency] = useState(mentor?.agency || 'Hab Usahawan K-Belia (Mentor Dalaman)');
  const [phone, setPhone] = useState(mentor?.phone || '');
  const [email, setEmail] = useState(mentor?.email || '');
  const [avatarUrl, setAvatarUrl] = useState(
    mentor?.avatarUrl && !isLegacyAvatarUrl(mentor.avatarUrl)
      ? mentor.avatarUrl
      : getUniqueDemoAvatarUrl({
          id: mentor?.id || 'mentor-new',
          fullName: mentor?.name || 'Mentor K-Belia',
          role: 'mentor'
        })
  );
  const [availableDays, setAvailableDays] = useState(mentor?.availableDays || '');
  const [bio, setBio] = useState(mentor?.bio || '');
  const [expertise, setExpertise] = useState<string[]>(mentor?.expertise || []);
  const [newExpertiseInput, setNewExpertiseInput] = useState('');
  const [assignedPassword, setAssignedPassword] = useState('');
  const [showAssignedPassword, setShowAssignedPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const { confirmDelete } = useConfirmDelete();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const { theme } = useRoleTheme();
  const modalTheme = isAdminEditing ? getRoleTheme('admin') : theme;
  const fieldClass = `w-full px-4 py-2.5 rounded-xl text-sm sm:text-[0.9375rem] focus:outline-none transition-all ${modalTheme.inputClass}`;

  const mentorValidation = useFormValidation(
    {
      name: bilingualRules.required('Nama Penuh', 'Full Name'),
      title: bilingualRules.required('Jawatan', 'Title'),
      agency: bilingualRules.required('Agensi', 'Agency'),
      phone: (val, _values, lang) =>
        !val.trim()
          ? lang === 'en'
            ? 'Please enter a phone number.'
            : 'Sila masukkan nombor telefon.'
          : undefined,
      email: bilingualRules.email(),
      assignedPassword: (val, _values, lang) => {
        const t = val.trim();
        if (isAdminEditing && isCreating && t.length < 6) {
          return lang === 'en'
            ? 'Please set a mentor password of at least 6 characters.'
            : 'Sila tetapkan kata laluan mentor sekurang-kurangnya 6 aksara.';
        }
        if (isAdminEditing && !isCreating && t.length > 0 && t.length < 6) {
          return lang === 'en'
            ? 'New password must be at least 6 characters.'
            : 'Kata laluan baharu mestilah sekurang-kurangnya 6 aksara.';
        }
        return undefined;
      }
    },
    language
  );

  useEffect(() => {
    if (isOpen) {
      setName(mentor?.name || '');
      setTitle(mentor?.title || '');
      setAgency(mentor?.agency || 'Hab Usahawan K-Belia (Mentor Dalaman)');
      setPhone(mentor?.phone || '');
      setEmail(mentor?.email || '');
      setAvatarUrl(
        mentor?.avatarUrl && !isLegacyAvatarUrl(mentor.avatarUrl)
          ? mentor.avatarUrl
          : getUniqueDemoAvatarUrl({
              id: mentor?.id || 'mentor-new',
              fullName: mentor?.name || 'Mentor K-Belia',
              role: 'mentor'
            })
      );
      setAvailableDays(mentor?.availableDays || '');
      setBio(mentor?.bio || '');
      setExpertise(mentor?.expertise || []);
      setAssignedPassword('');
      setShowAssignedPassword(false);
      setFormError(null);
      setSuccessToast(null);
      mentorValidation.resetValidation();
    }
  }, [isOpen, mentor]);

  const { handleBackdropClick } = useModalDismiss(isOpen, onClose, isSaving);

  if (!isOpen) return null;

  const handleAddExpertise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpertiseInput.trim()) return;
    if (!expertise.includes(newExpertiseInput.trim())) {
      setExpertise([...expertise, newExpertiseInput.trim()]);
    }
    setNewExpertiseInput('');
  };

  const handleRemoveExpertise = (tagToRemove: string) => {
    setExpertise(expertise.filter(tag => tag !== tagToRemove));
  };

  const executeSave = async () => {
    setFormError(null);

    const nextErrors = mentorValidation.validateAll({
      name,
      title,
      agency,
      phone,
      email,
      assignedPassword
    });
    if (Object.keys(nextErrors).length > 0) {
      setFormError(
        isEn
          ? 'Please correct the highlighted mentor profile fields before saving.'
          : 'Sila betulkan medan profil mentor yang ditanda sebelum menyimpan.'
      );
      return;
    }

    const trimmedPass = assignedPassword.trim();
    setIsSaving(true);
    const mentorId = mentor?.id || `mentor-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`;
    const cleanEmail = email.trim().toLowerCase();
    const nowIso = new Date().toISOString();

    const updatedProfile: MentorProfile = {
      ...(mentor || {}),
      id: mentorId,
      name: name.trim(),
      title: title.trim(),
      agency: agency.trim(),
      phone: phone.trim(),
      email: cleanEmail,
      avatarUrl:
        (avatarUrl.trim() && !isLegacyAvatarUrl(avatarUrl.trim()) ? avatarUrl.trim() : '') ||
        (mentor?.avatarUrl && !isLegacyAvatarUrl(mentor.avatarUrl) ? mentor.avatarUrl : '') ||
        getUniqueDemoAvatarUrl({
          id: mentorId,
          fullName: name.trim(),
          role: 'mentor'
        }),
      availableDays: availableDays.trim(),
      bio: bio.trim(),
      expertise: expertise.length > 0 ? expertise : ['Bimbingan Keusahawanan', 'Pemasaran'],
      activeMenteesCount: mentor?.activeMenteesCount ?? 0,
      updatedAt: nowIso
    };

    try {
      let passwordHash: string | undefined;
      if (isAdminEditing && trimmedPass.length >= 6) {
        passwordHash = await hashPortalPassword(trimmedPass);
        saveMentorCredentialHash(mentorId, cleanEmail, passwordHash);
        saveLocalAccountCredentialHash({
          userId: `user-${mentorId}`,
          fullName: updatedProfile.name,
          email: cleanEmail,
          phone: updatedProfile.phone,
          district: 'Kota Bharu',
          role: 'mentor',
          mentorId,
          passwordHash,
          avatarUrl: updatedProfile.avatarUrl,
          createdAt: nowIso
        });
      }

      if (isAdminEditing) {
        await savePortalUserRecord({
          userId: `user-${mentorId}`,
          fullName: updatedProfile.name,
          email: cleanEmail,
          phone: updatedProfile.phone,
          district: 'Kota Bharu',
          role: 'mentor',
          mentorId,
          institution: updatedProfile.agency,
          designation: updatedProfile.title,
          avatarUrl: updatedProfile.avatarUrl,
          ...(passwordHash ? { passwordHash, passwordUpdatedAt: nowIso } : {})
        }).catch(() => {});
      }

      onSave(updatedProfile);
      setIsSaving(false);
      setSuccessToast(
        isCreating
          ? isEn
            ? 'New mentor registered successfully!'
            : 'Mentor baharu berjaya didaftarkan!'
          : isEn
            ? 'Mentor profile updated successfully!'
            : 'Profil mentor berjaya dikemas kini!'
      );
      setTimeout(() => {
        onClose();
      }, 500);
    } catch {
      setIsSaving(false);
      setFormError(
        isEn
          ? 'Could not save mentor profile. Please check your connection and try again.'
          : 'Gagal menyimpan maklumat mentor. Sila semak sambungan dan cuba lagi.'
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeSave();
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        className={`relative w-full max-w-2xl rounded-2xl shadow-xl border overflow-hidden flex flex-col max-h-[92vh] transition-colors my-6 backdrop-blur-md ${modalTheme.surfaceClass}`}
      >
        
        {/* Header */}
        <div className={`border-b py-4 px-6 sm:px-7 flex items-center justify-between shrink-0 ${modalTheme.surfaceMutedClass} ${modalTheme.dividerClass}`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${modalTheme.surfaceClass} ${modalTheme.dividerClass} ${modalTheme.accentTextClass}`}>
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-black dark:text-white tracking-tight">
                {isCreating
                  ? isEn
                    ? 'Add New Mentor'
                    : 'Tambah Mentor Baharu'
                  : isAdminEditing
                  ? isEn
                    ? 'Edit Mentor Profile'
                    : 'Sunting Profil Mentor'
                  : isEn
                  ? 'Edit My Profile'
                  : 'Sunting Profil Saya'}
              </h3>
              <p className="text-sm text-black/65 dark:text-white/70">
                {isEn
                  ? 'Official mentor coaching and contact information'
                  : 'Maklumat bimbingan dan perhubungan rasmi mentor'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'Tutup'}
            className={modalTheme.iconButtonClass}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form noValidate onSubmit={handleSubmit} className="p-6 sm:p-7 overflow-y-auto space-y-5">
          
          {formError && (
            <ErrorRetryPanel
              compact
              message={formError}
              onRetry={() => {
                void executeSave();
              }}
              isRetrying={isSaving}
            />
          )}

          {successToast && (
            <div className={`p-3.5 border rounded-xl text-black dark:text-white text-sm sm:text-[0.9375rem] flex items-center gap-2 ${modalTheme.surfaceMutedClass} ${modalTheme.dividerClass}`}>
              <Check className={`w-4 h-4 shrink-0 ${modalTheme.accentTextClass}`} />
              <span className="font-semibold">{successToast}</span>
            </div>
          )}

          {/* Gambar Profil Mentor */}
          <div>
            <ImageDropzone
              value={avatarUrl}
              onChange={(val) => setAvatarUrl(val)}
              label={isEn ? 'Profile Photo' : 'Gambar Profil'}
              aspectRatio="1:1"
            />
          </div>

          {/* 2-Column Row 1: Nama Penuh + Jawatan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-black dark:text-white mb-1.5">
                {isEn ? 'Full Name' : 'Nama Penuh'} <span className={modalTheme.accentTextClass}>*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  mentorValidation.handleFieldChange('name', val, { name: val, title, agency, phone, email, assignedPassword });
                }}
                onBlur={() => mentorValidation.handleFieldBlur('name', name, { name, title, agency, phone, email, assignedPassword })}
                aria-invalid={Boolean(mentorValidation.errors.name)}
                placeholder={isEn ? 'Enter full name' : 'Masukkan nama penuh'}
                className={`${fieldClass} font-medium`}
              />
              {mentorValidation.errors.name && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{mentorValidation.errors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-black dark:text-white mb-1.5">
                {isEn ? 'Designation' : 'Jawatan'} <span className={modalTheme.accentTextClass}>*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  const val = e.target.value;
                  setTitle(val);
                  mentorValidation.handleFieldChange('title', val, { name, title: val, agency, phone, email, assignedPassword });
                }}
                onBlur={() => mentorValidation.handleFieldBlur('title', title, { name, title, agency, phone, email, assignedPassword })}
                aria-invalid={Boolean(mentorValidation.errors.title)}
                placeholder={isEn ? 'Enter title' : 'Masukkan jawatan'}
                className={`${fieldClass} font-medium`}
              />
              {mentorValidation.errors.title && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{mentorValidation.errors.title}</p>
              )}
            </div>
          </div>

          {/* 2-Column Row 2: Agensi + Telefon */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-black dark:text-white mb-1.5">
                {isEn ? 'Agency or Organization' : 'Agensi'} <span className={modalTheme.accentTextClass}>*</span>
              </label>
              <input
                type="text"
                value={agency}
                onChange={(e) => {
                  const val = e.target.value;
                  setAgency(val);
                  mentorValidation.handleFieldChange('agency', val, { name, title, agency: val, phone, email, assignedPassword });
                }}
                onBlur={() => mentorValidation.handleFieldBlur('agency', agency, { name, title, agency, phone, email, assignedPassword })}
                aria-invalid={Boolean(mentorValidation.errors.agency)}
                placeholder={isEn ? 'Enter agency' : 'Masukkan agensi'}
                className={`${fieldClass} font-medium`}
              />
              {mentorValidation.errors.agency && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{mentorValidation.errors.agency}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-black dark:text-white mb-1.5">
                {isEn ? 'Phone Number' : 'Nombor Telefon'} <span className={modalTheme.accentTextClass}>*</span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => {
                  const val = e.target.value;
                  setPhone(val);
                  mentorValidation.handleFieldChange('phone', val, { name, title, agency, phone: val, email, assignedPassword });
                }}
                onBlur={() => mentorValidation.handleFieldBlur('phone', phone, { name, title, agency, phone, email, assignedPassword })}
                aria-invalid={Boolean(mentorValidation.errors.phone)}
                placeholder={isEn ? 'Enter phone number' : 'Masukkan nombor telefon'}
                className={`${fieldClass} font-mono`}
              />
              {mentorValidation.errors.phone && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{mentorValidation.errors.phone}</p>
              )}
            </div>
          </div>

          {/* Row 3: Kredensial Log Masuk Mentor (Emel + Kata Laluan) */}
          <div className={`p-4 rounded-xl border space-y-3.5 ${modalTheme.surfaceMutedClass} ${modalTheme.dividerClass}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <KeyRound className={`w-4 h-4 shrink-0 ${modalTheme.accentTextClass}`} />
                <span className="text-sm font-semibold text-black dark:text-white">
                  {isEn ? 'Mentor Login Credentials' : 'Kredensial Log Masuk Mentor'}
                </span>
              </div>
              {isAdminEditing && (
                <button
                  type="button"
                  onClick={() => {
                    setAssignedPassword(generateRandomMentorPassword());
                    setShowAssignedPassword(true);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${modalTheme.secondaryButtonClass}`}
                >
                  {isEn ? 'Generate Password' : 'Jana Kata Laluan'}
                </button>
              )}
            </div>

            <div className={`grid grid-cols-1 ${isAdminEditing ? 'sm:grid-cols-2' : ''} gap-3.5`}>
              <div>
                <label className="block text-sm font-medium text-black dark:text-white mb-1.5">
                  {isEn ? 'Official Email Address' : 'Alamat Emel Rasmi'} <span className={modalTheme.accentTextClass}>*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    const val = e.target.value;
                    setEmail(val);
                    mentorValidation.handleFieldChange('email', val, { name, title, agency, phone, email: val, assignedPassword });
                  }}
                  onBlur={() => mentorValidation.handleFieldBlur('email', email, { name, title, agency, phone, email, assignedPassword })}
                  aria-invalid={Boolean(mentorValidation.errors.email)}
                  placeholder="mentor@kbelia.my"
                  className={fieldClass}
                />
                {mentorValidation.errors.email && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{mentorValidation.errors.email}</p>
                )}
              </div>

              {isAdminEditing && (
                <div>
                  <label className="block text-sm font-medium text-black dark:text-white mb-1.5">
                    {isEn ? 'Mentor Password' : 'Kata Laluan Mentor'}{' '}
                    {isCreating ? (
                      <span className={modalTheme.accentTextClass}>*</span>
                    ) : (
                      <span className="text-xs text-black/60 dark:text-white/60">
                        {isEn ? '(Optional)' : '(Pilihan)'}
                      </span>
                    )}
                  </label>
                  <div className="relative">
                    <input
                      type={showAssignedPassword ? 'text' : 'password'}
                      value={assignedPassword}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAssignedPassword(val);
                        mentorValidation.handleFieldChange('assignedPassword', val, { name, title, agency, phone, email, assignedPassword: val });
                      }}
                      onBlur={() => mentorValidation.handleFieldBlur('assignedPassword', assignedPassword, { name, title, agency, phone, email, assignedPassword })}
                      aria-invalid={Boolean(mentorValidation.errors.assignedPassword)}
                      placeholder={
                        isCreating
                          ? isEn
                            ? 'Minimum 6 characters'
                            : 'Minimum 6 aksara'
                          : isEn
                          ? 'Leave blank to keep current'
                          : 'Biarkan kosong jika kekal'
                      }
                      className={`${fieldClass} pr-10 font-mono`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowAssignedPassword((prev) => !prev)}
                      className="kbelia-hit-target absolute right-3 top-1/2 -translate-y-1/2 text-black/65 dark:text-white/70 hover:text-black dark:hover:text-white cursor-pointer"
                      aria-label={
                        showAssignedPassword
                          ? isEn
                            ? 'Hide password'
                            : 'Sembunyi kata laluan'
                          : isEn
                          ? 'Show password'
                          : 'Papar kata laluan'
                      }
                    >
                      {showAssignedPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {mentorValidation.errors.assignedPassword && (
                    <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{mentorValidation.errors.assignedPassword}</p>
                  )}
                </div>
              )}
            </div>
            {isAdminEditing && (
              <p className="text-xs text-black/65 dark:text-white/65 leading-relaxed">
                {isEn
                  ? 'The mentor will sign in to the Mentor Portal using the official email and password set here.'
                  : 'Mentor akan log masuk ke Portal Mentor menggunakan emel rasmi dan kata laluan yang ditetapkan di sini.'}
              </p>
            )}
          </div>

          {/* Section: Bidang Pengkhususan */}
          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-1.5">
              {isEn ? 'Areas of Expertise' : 'Bidang Kepakaran'}
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {expertise.map((tag, idx) => (
                <span
                  key={idx}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 border rounded-lg text-sm font-medium text-black dark:text-white ${modalTheme.surfaceMutedClass} ${modalTheme.dividerClass}`}
                >
                  <Award className={`w-3.5 h-3.5 shrink-0 ${modalTheme.accentTextClass}`} />
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() =>
                      confirmDelete({
                        itemName: tag,
                        itemType: isEn ? 'Mentor Expertise Area' : 'Bidang Pengkhususan Mentor',
                        onConfirm: () => handleRemoveExpertise(tag)
                      })
                    }
                    className="kbelia-hit-target hover:text-black cursor-pointer ml-1 text-black/65 dark:text-white/70 dark:hover:text-white"
                    title={isEn ? 'Remove tag' : 'Padam tag'}
                    aria-label={`${isEn ? 'Remove' : 'Padam'} ${tag}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newExpertiseInput}
                onChange={(e) => setNewExpertiseInput(e.target.value)}
                placeholder={isEn ? 'Enter area of expertise' : 'Masukkan bidang kepakaran'}
                className={`flex-1 px-4 py-2.5 text-sm sm:text-[0.9375rem] rounded-xl focus:outline-none transition-all ${modalTheme.inputClass}`}
              />
              <button
                type="button"
                onClick={handleAddExpertise}
                className={`py-2.5 px-4 text-sm inline-flex items-center gap-1.5 ${modalTheme.secondaryButtonClass}`}
              >
                <Tag className={`w-4 h-4 ${modalTheme.accentTextClass}`} />
                <span>{isEn ? 'Add' : 'Tambah'}</span>
              </button>
            </div>
          </div>

          {/* Section: Bio / Latar Belakang */}
          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-1.5">
              {isEn ? 'Profile Summary' : 'Ringkasan Profil'}
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder={isEn ? 'Enter profile summary' : 'Masukkan ringkasan profil'}
              className={fieldClass}
            />
          </div>

          {/* Action Buttons Footer */}
          <div className={`flex justify-end items-center gap-3 pt-5 border-t ${modalTheme.dividerClass}`}>
            <button
              type="button"
              onClick={onClose}
              className={`py-2.5 px-5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${modalTheme.secondaryButtonClass}`}
            >
              {isEn ? 'Cancel' : 'Batal'}
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className={`py-2.5 px-6 rounded-xl text-sm font-semibold shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 ${modalTheme.primaryButtonClass}`}
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>{isEn ? 'Saving mentor profile...' : 'Menyimpan profil mentor...'}</span>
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
