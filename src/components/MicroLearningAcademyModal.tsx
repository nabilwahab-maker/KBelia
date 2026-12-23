import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  X, 
  CheckCircle2, 
  Award, 
  Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { showToast } from './ToastNotification';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { PortalLinearProgress } from './PortalProgressBar';

interface MicroLearningAcademyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CourseModule {
  id: string;
  title: string;
  category: string;
  duration: string;
  description: string;
  keyPoints: string[];
  isCompleted: boolean;
  badge: string;
}

const getCourses = (isEn: boolean): CourseModule[] => [
  {
    id: '1',
    title: isEn
      ? 'Cashflow Management & Kiosk Net Profit'
      : 'Pengurusan Aliran Tunai & Untung Bersih Kiosk',
    category: isEn ? 'Finance' : 'Kewangan',
    duration: isEn ? '5 Mins' : '5 Minit',
    description: isEn
      ? 'Practical guide to separating working capital, paying subsidized rent, and calculating daily net profit.'
      : 'Panduan praktikal mengasingkan duit modal pusingan, bayaran sewa bersubsidi, dan mengira untung bersih harian.',
    keyPoints: isEn
      ? [
          'Strictly separate personal bank accounts from business accounts.',
          'Set aside at least RM150 at the start of the month for subsidized kiosk rent.',
          'Use cashless QR payments to prevent physical cash leakage.'
        ]
      : [
          'Asingkan akaun bank peribadi dan akaun perniagaan secara mutlak.',
          'Simpan sekurang-kurangnya RM150 pada awal bulan untuk sewa kiosk bersubsidi.',
          'Gunakan pembayaran QR tanpa tunai untuk mengelakkan ketirisan tunai fizikal.'
        ],
    isCompleted: false,
    badge: isEn ? 'K-Belia Smart Finance Badge' : 'Lencana Kewangan Bijak K-Belia'
  },
  {
    id: '2',
    title: isEn
      ? 'Hygiene Standards & Kiosk Operations Compliance'
      : 'Standard Kebersihan & Pematuhan Operasi Kiosk',
    category: isEn ? 'Operations' : 'Operasi',
    duration: isEn ? '6 Mins' : '6 Minit',
    description: isEn
      ? 'Compliance with food safety standards, typhoid vaccination, and smart modular kiosk layout.'
      : 'Pematuhan standard keselamatan makanan, suntikan tifoid, dan susun atur ruang niaga kiosk kapsul.',
    keyPoints: isEn
      ? [
          'Food & Beverage tenants must hold a valid typhoid vaccination certificate.',
          'Food waste must be neatly sealed and disposed of in the business hub recycling bins.',
          'Ensure electrical switches and sockets are never overloaded.'
        ]
      : [
          'Penyewa Makanan & Minuman wajib mempunyai sijil suntikan tifoid yang sah.',
          'Sisa makanan mesti dibungkus rapi dan dibuang ke tong kitar semula hab niaga.',
          'Pastikan suis elektrik dan soket tidak terlebih beban.'
        ],
    isCompleted: false,
    badge: isEn ? 'K-Belia Hygiene Standard Badge' : 'Lencana Kebersihan Piawai K-Belia'
  },
  {
    id: '3',
    title: isEn
      ? 'WhatsApp Commerce & Local Short-Video Marketing'
      : 'Pemasaran WhatsApp Commerce & Video Digital Tempatan',
    category: isEn ? 'Digital Marketing' : 'Pemasaran Digital',
    duration: isEn ? '7 Mins' : '7 Minit',
    description: isEn
      ? 'Techniques to attract customers around Entrepreneur Hubs and local districts to visit your kiosk.'
      : 'Teknik menarik pelanggan sekitar Hab Usahawan dan komuniti jajahan berkunjung ke kiosk anda.',
    keyPoints: isEn
      ? [
          'Use a short WhatsApp link with a ready-made order message.',
          'Post short clips of your kiosk atmosphere with #NiagaBeliaKelantan.',
          'Offer a 10% community bundle deal for returning hub customers.'
        ]
      : [
          'Gunakan pautan WhatsApp ringkas dengan mesej pesanan siap sedia.',
          'Muat naik video pendek suasana kiosk dengan tanda pagar #NiagaBeliaKelantan.',
          'Tawarkan promosi pakej komuniti 10% untuk pelanggan tetap di hab niaga.'
        ],
    isCompleted: false,
    badge: isEn ? 'Youth Digital Marketer Badge' : 'Lencana Pemasar Digital Belia'
  }
];

export const MicroLearningAcademyModal: React.FC<MicroLearningAcademyModalProps> = ({
  isOpen,
  onClose
}) => {
  const { user, isAdmin, isMentor } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const dashboardRole = getDashboardRole(isAdmin, isMentor);
  const roleTheme = getRoleTheme(dashboardRole);
  const storageKey = `kbelia_academy_completed_${user?.uid || 'guest'}`;

  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const baseCourses = getCourses(isEn);
  const [activeCourseId, setActiveCourseId] = useState<string>(baseCourses[0].id);

  useEffect(() => {
    if (!isOpen) return;
    try {
      const saved = localStorage.getItem(storageKey);
      setCompletedIds(saved ? JSON.parse(saved) : []);
    } catch {
      setCompletedIds([]);
    }
  }, [isOpen, storageKey]);

  const courses = baseCourses.map(c => ({
    ...c,
    isCompleted: completedIds.includes(c.id)
  }));
  const activeCourse = courses.find(c => c.id === activeCourseId) || courses[0];

  const { handleBackdropClick } = useModalDismiss(isOpen, onClose);

  if (!isOpen) return null;

  const handleCompleteCourse = (courseId: string) => {
    if (completedIds.includes(courseId)) return;
    const next = [...completedIds, courseId];
    setCompletedIds(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore
    }
    const course = baseCourses.find(c => c.id === courseId);
    showToast(
      isEn
        ? `Congratulations! ${course?.badge || 'Micro-course badge'} redeemed and saved.`
        : `Tahniah! ${course?.badge || 'Lencana kursus mikro'} berjaya ditebus dan disimpan.`,
      'success'
    );
  };

  const completedCount = courses.filter(c => c.isCompleted).length;

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-2xl border border-amber-300/60 dark:border-amber-500/30 scale-100 transition-all max-h-[92vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-4 pb-4 border-b border-slate-300 dark:border-slate-600">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-black dark:text-white/75 flex items-center justify-center border border-amber-300/40 shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-black dark:text-white">
                {isEn ? 'Youth Entrepreneurship Micro-Learning Academy' : 'Akademi Mikro-Latihan Keusahawanan Belia'}
              </h3>
              <span className="text-[0.8125rem] font-semibold text-black dark:text-white/75">
                {isEn ? 'Kelantan Youth Entrepreneur Development Hub (K-Belia)' : 'Hab Pembangunan Usahawan Belia Kelantan (K-Belia)'}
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

        {/* Progress Tracker Banner */}
        <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/60 p-4 mb-6 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="text-sm font-bold text-black dark:text-white block mb-0.5">
                {isEn
                  ? `Micro-Course Progress: ${completedCount} Completed`
                  : `Pencapaian Kursus Mikro: ${completedCount} Kursus Selesai`}
              </span>
              <span className="text-[0.8125rem] text-black dark:text-white/75">
                {isEn
                  ? 'Each badge earned boosts your grant approval priority score by +15%!'
                  : 'Setiap lencana yang diperoleh meningkatkan skor keutamaan kelulusan dana geran sebanyak +15%!'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-sm font-bold text-black dark:text-white bg-amber-200/60 dark:bg-amber-900/60 px-3 py-1.5 rounded-xl shrink-0">
              <Award className="w-4 h-4" />
              {completedCount} {isEn ? 'Badges' : 'Lencana'}
            </div>
          </div>
          <PortalLinearProgress
            value={Math.round((completedCount / Math.max(1, courses.length)) * 100)}
            role={dashboardRole}
            tone={completedCount === courses.length ? 'success' : 'role'}
            variant="detailed"
            ariaLabel={isEn ? 'Micro-course completion progress' : 'Kemajuan kursus mikro'}
          />
        </div>

        {/* Main Content Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left Course List */}
          <div className="md:col-span-5 flex flex-col gap-2.5">
            {courses.map((course) => {
              const isSelected = activeCourse.id === course.id;
              return (
                <div
                  key={course.id}
                  onClick={() => setActiveCourseId(course.id)}
                  className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-2 ${
                    isSelected
                      ? 'bg-amber-100/70 dark:bg-amber-950/60 border-amber-400 dark:border-amber-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <div>
                    <span className="text-[0.8125rem] kbelia-small-caps text-black dark:text-white/75 block mb-0.5">
                      {course.category} · {course.duration}
                    </span>
                    <h5 className="text-sm font-bold text-black dark:text-white kbelia-clamp-2 kbelia-trim">
                      {course.title}
                    </h5>
                  </div>
                  {course.isCompleted && (
                    <CheckCircle2 className="w-4 h-4 text-black dark:text-white/75 shrink-0 mt-0.5" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Active Course Viewer */}
          <div className="md:col-span-7 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2.5 py-0.5 rounded-lg text-[0.8125rem] font-bold border ${roleTheme.activeMiniBtnClass}`}>
                  {activeCourse.category}
                </span>
                <span className="text-sm text-black/70 dark:text-white/75 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {activeCourse.duration}
                </span>
              </div>

              <h4 className="text-sm font-bold text-black dark:text-white mb-2">
                {activeCourse.title}
              </h4>
              <p className="text-[0.9375rem] text-black dark:text-white leading-relaxed mb-4">
                {activeCourse.description}
              </p>

              <div className="space-y-2 mb-4">
                <span className="text-sm font-bold text-black dark:text-white block">
                  {isEn ? 'Key Practical Takeaways:' : 'Isi Penting Praktikal:'}
                </span>
                {activeCourse.keyPoints.map((point, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-sm text-black dark:text-white">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0 mt-1.5" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-300 dark:border-slate-600 flex items-center justify-between gap-2">
              <span className="text-[0.8125rem] font-semibold text-black dark:text-white/75 flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                {activeCourse.badge}
              </span>

              {!activeCourse.isCompleted ? (
                <button
                  type="button"
                  onClick={() => handleCompleteCourse(activeCourse.id)}
                  className={roleTheme.compactPrimaryButtonClass}
                >
                  {isEn ? 'Redeem' : 'Tebus'}
                </button>
              ) : (
                <span className="text-sm font-bold text-black dark:text-white/75 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> {isEn ? 'Badge Earned' : 'Lencana Diperoleh'}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
