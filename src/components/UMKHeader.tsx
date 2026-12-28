import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Briefcase, 
  Building2, 
  Menu,
  X,
  LogOut, 
  ShieldCheck, 
  Store, 
  LogIn, 
  Clock,
  Sun,
  Moon,
  ChevronsLeft,
  ChevronsRight,
  GraduationCap,
  Award,
  FileCheck,
  Sparkles,
  Search,
  Check,
  Newspaper,
  MessagesSquare,
  MapPin,
  ChevronDown,
  Compass,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { HeaderNotificationContext, NotificationDropdown } from './NotificationDropdown';
import { KBeliaLogo } from './KBeliaLogo';
import { showToast } from './ToastNotification';
import { DashboardRole, getRoleTheme } from '../utils/roleTheme';
import { CapsuleSlot, BusinessListing, YouthProgram, MerchantSubTab, AdminSubTab, MentorSubTab } from '../types';
import type { KioskPageView } from './KioskBookingPage';
import { findOwnedBusiness } from '../services/dataService';
import {
  localizeBusinessCategory,
  localizeDistrict,
  localizeProgramCategory,
  localizeProgramDisplay,
  localizeSlotDisplay,
  localizeSlotStatus
} from '../utils/i18nHelpers';
import { AcronymText, MiddleTruncate, TabLabel } from './TypographyPrimitives';
import { Tooltip } from './MotionPrimitives';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { getUniqueDemoAvatarUrl, isLegacyAvatarUrl } from '../utils/visualAssets';

export type UMKTab = 
  | 'home' 
  | 'academic' 
  | 'hepa' 
  | 'ceed' 
  | 'events' 
  | 'b2b' 
  | 'admin' 
  | 'merchant' 
  | 'mentor' 
  | 'mentorship'
  | 'login' 
  | 'register' 
  | 'landing' 
  | 'news'
  | 'community'
  | 'settings';

interface UMKHeaderProps {
  activeTab: UMKTab;
  setActiveTab: (tab: UMKTab) => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  onToggleMobileSidebar?: () => void;
  onSelectMerchantSubTab?: (sub: MerchantSubTab) => void;
  onSelectAdminSubTab?: (sub: AdminSubTab) => void;
  onSelectMentorSubTab?: (sub: MentorSubTab) => void;
  onSelectKioskView?: (view: KioskPageView) => void;
  onOpenBooking?: () => void;
  slots?: CapsuleSlot[];
  businesses?: BusinessListing[];
  programs?: YouthProgram[];
  onSelectSlot?: (slot: CapsuleSlot) => void;
  onSelectBusiness?: (biz: BusinessListing) => void;
  onOpenGrantModal?: (title?: string, amount?: string) => void;
  notificationContext?: HeaderNotificationContext;
}

export const UMKHeader: React.FC<UMKHeaderProps> = ({
  activeTab,
  setActiveTab,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  onToggleMobileSidebar,
  onSelectMerchantSubTab,
  onSelectAdminSubTab,
  onSelectMentorSubTab,
  onSelectKioskView,
  slots = [],
  businesses = [],
  programs = [],
  onSelectSlot,
  onSelectBusiness,
  onOpenGrantModal,
  notificationContext
}) => {
  const { user, userProfile, isAdmin, isMentor, isYouth, isDemoSession, logout, loginAsDemoUser } = useAuth();
  const currentRole: DashboardRole = isAdmin ? 'admin' : isMentor ? 'mentor' : 'belia';
  const roleTheme = getRoleTheme(currentRole);
  const { isDark, setTheme } = useTheme();
  const { t, language } = useLanguage();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  useModalDismiss(showLogoutConfirm, () => setShowLogoutConfirm(false));
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const [avatarImgError, setAvatarImgError] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const themeDropdownRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
      if (themeDropdownRef.current && !themeDropdownRef.current.contains(e.target as Node)) {
        setThemeDropdownOpen(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(e.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 60);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      } else if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isSearchOpen]);

  const isEn = language === 'en';
  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return null;

    // Mentors are strictly isolated from Youth Kiosk/Directory/Grant-Application search results
    if (isMentor) {
      const mentorQuickLinks = [
        {
          id: 'overview' as MentorSubTab,
          label: 'Dashboard',
          desc: isEn ? 'KPIs, district breakdown & upcoming appointments' : 'KPI, pecahan jajahan & janji temu terdekat'
        },
        {
          id: 'sessions' as MentorSubTab,
          label: isEn ? 'Advisory Sessions' : 'Sesi Bimbingan',
          desc: isEn ? 'Session applications, schedule & advisory plan' : 'Permohonan sesi, jadual & pelan bimbingan'
        },
        {
          id: 'mentees' as MentorSubTab,
          label: isEn ? 'Assigned Entrepreneurs' : 'Usahawan Bimbingan',
          desc: isEn ? 'Assigned youth entrepreneurs, businesses & WhatsApp contacts' : 'Senarai usahawan bimbingan, perniagaan & nombor WhatsApp'
        },
        {
          id: 'logbook' as MentorSubTab,
          label: isEn ? 'Session Logbook' : 'Rekod Sesi Bimbingan',
          desc: isEn ? 'Advisory notes & action item checklists' : 'Catatan bimbingan & senarai semak tindakan'
        },
        {
          id: 'schedule' as MentorSubTab,
          label: isEn ? 'Advisory Schedule' : 'Jadual Bimbingan',
          desc: isEn ? 'Calendar view of appointments & advisory slots' : 'Paparan kalendar janji temu & slot bimbingan'
        },
        {
          id: 'readiness' as MentorSubTab,
          label: isEn ? 'Grant Eligibility Check' : 'Semakan Kelayakan Geran',
          desc: isEn ? '4-point eligibility checklist prior to grant endorsement' : 'Senarai semak 4 kriteria asas sebelum surat sokongan geran'
        },
        {
          id: 'endorsements' as MentorSubTab,
          label: isEn ? 'Grant Endorsements' : 'Surat Sokongan Geran',
          desc: isEn ? 'Issue & review official grant endorsement letters' : 'Keluarkan & semak surat sokongan geran rasmi'
        },
        {
          id: 'impact' as MentorSubTab,
          label: isEn ? 'Advisory Report' : 'Laporan Bimbingan',
          desc: isEn ? 'Summary metrics, district breakdown & printable report' : 'Ringkasan prestasi, pecahan jajahan & cetak laporan'
        },
        {
          id: 'profile' as MentorSubTab,
          label: isEn ? 'Mentor Profile' : 'Profil Mentor',
          desc: isEn ? 'Update mentor profile & expertise details' : 'Kemas kini profil & maklumat kepakaran mentor'
        }
      ].filter(item => item.label.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q));
      return { matchedSlots: [], matchedBiz: [], matchedProg: [], mentorQuickLinks, youthQuickLinks: [], totalCount: mentorQuickLinks.length };
    }

    const allYouthQuickLinks: {
      id: string;
      label: string;
      desc: string;
      keywords: string;
      run: () => void;
    }[] = [
      {
        id: 'kiosk',
        label: isEn ? 'Kiosk Booking & Status' : 'Tempahan & Status Kiosk',
        desc: isEn ? 'Hub map, available units & rental payment' : 'Peta hab, unit tersedia & bayaran sewa',
        keywords: 'kiosk tempah sewa peta hab bayaran agreement perjanjian surat tawaran hub book rent',
        run: () => {
          setActiveTab('academic');
          onSelectKioskView?.('browse');
        }
      },
      {
        id: 'cashflow',
        label: isEn ? 'Daily Sales & Cashflow' : 'Buku Tunai & Jualan Harian',
        desc: isEn ? 'Record sales, expenses & export PDF/Excel' : 'Rekod jualan, belanja & eksport PDF/Excel',
        keywords: 'aliran tunai jualan buku tunai duitnow qr belanja untung penyata pdf excel cashflow sales',
        run: () => {
          setActiveTab('merchant');
          onSelectMerchantSubTab?.('cashflow');
        }
      },
      {
        id: 'grants',
        label: isEn ? 'Programs & Grants' : 'Program & Geran Belia',
        desc: isEn ? 'Explore funding & track grant approval' : 'Teroka dana & semak status permohonan geran',
        keywords: 'geran dana program bantuan permohonan grant funding',
        run: () => setActiveTab('ceed')
      },
      {
        id: 'documents',
        label: isEn ? 'Documents Vault' : 'Peti Dokumen & Surat',
        desc: isEn ? 'Offer letters, agreements & official QR' : 'Surat tawaran, perjanjian & pengesahan QR',
        keywords: 'dokumen surat tawaran perjanjian resit qr documents vault offer receipt',
        run: () => {
          setActiveTab('merchant');
          onSelectMerchantSubTab?.('vault');
        }
      },
      {
        id: 'maintenance',
        label: isEn ? 'Kiosk Maintenance Reports' : 'Aduan Kerosakan Kiosk',
        desc: isEn ? 'Submit or track facility repair requests' : 'Hantar atau pantau status laporan kerosakan',
        keywords: 'aduan kerosakan baik pulih penyelenggaraan fasiliti maintenance issue report repair',
        run: () => {
          setActiveTab('academic');
          onSelectKioskView?.('maintenance');
        }
      },
      {
        id: 'b2b',
        label: isEn ? 'B2B & Supplier Network' : 'Rangkaian Pembekal & B2B',
        desc: isEn ? 'Supplier offers & sourcing requests' : 'Tawaran pembekal & permintaan bahan mentah',
        keywords: 'b2b pembekal bahan mentah borong supplier market',
        run: () => setActiveTab('b2b')
      },
      {
        id: 'directory',
        label: isEn ? 'Entrepreneur Directory' : 'Direktori Usahawan',
        desc: isEn ? 'Discover verified local youth businesses' : 'Teroka perniagaan belia Kelantan berdaftar',
        keywords: 'direktori usahawan perniagaan ssm kedai directory business',
        run: () => setActiveTab('hepa')
      },
      {
        id: 'events',
        label: isEn ? 'Events & Carnivals' : 'Acara & Karnival',
        desc: isEn ? 'Workshops, booths & upcoming programs' : 'Bengkel, tapak jualan & aktiviti terkini',
        keywords: 'acara karnival bengkel tapak event workshop booth',
        run: () => setActiveTab('events')
      },
      {
        id: 'mentorship',
        label: isEn ? 'Mentorship Clinic' : 'Klinik Mentor & Bimbingan',
        desc: isEn ? 'Book advisory sessions with mentors' : 'Tempah sesi bimbingan bersama mentor',
        keywords: 'mentor bimbingan klinik nasihat sesi advisory clinic',
        run: () => setActiveTab('mentorship')
      },
      {
        id: 'news',
        label: isEn ? 'News & Announcements' : 'Berita & Pengumuman',
        desc: isEn ? 'Latest official updates from secretariat' : 'Hebahan rasmi & berita terkini urusetia',
        keywords: 'berita pengumuman hebahan news announcement',
        run: () => setActiveTab('news')
      },
      {
        id: 'community',
        label: isEn ? 'Youth Community Forum' : 'Forum Komuniti Usahawan',
        desc: isEn ? 'Questions, tips & peer discussions' : 'Soal jawab, tip & perkongsian usahawan',
        keywords: 'komuniti forum soalan bincang community discussion',
        run: () => setActiveTab('community')
      },
      {
        id: 'settings',
        label: isEn ? 'Profile & Settings' : 'Profil & Tetapan Akaun',
        desc: isEn ? 'Update business details, theme & language' : 'Kemas kini maklumat, tema & bahasa portal',
        keywords: 'tetapan profil akaun bahasa tema settings profile language theme',
        run: () => setActiveTab('settings')
      }
    ];

    const youthQuickLinks = !isAdmin
      ? allYouthQuickLinks.filter(
          (item) =>
            item.label.toLowerCase().includes(q) ||
            item.desc.toLowerCase().includes(q) ||
            item.keywords.includes(q)
        ).slice(0, 4)
      : [];

    const matchedSlots = (slots || []).filter(s => {
      const disp = localizeSlotDisplay(s, language);
      return (
        (s.name && s.name.toLowerCase().includes(q)) ||
        (disp.name && disp.name.toLowerCase().includes(q)) ||
        (s.code && s.code.toLowerCase().includes(q)) ||
        (s.district && s.district.toLowerCase().includes(q)) ||
        (s.hubLocation && s.hubLocation.toLowerCase().includes(q)) ||
        (disp.hubLocation && disp.hubLocation.toLowerCase().includes(q))
      );
    }).slice(0, 3);

    const matchedBiz = (businesses || []).filter(b => {
      const dispCat = localizeBusinessCategory(b.category, language);
      return (
        (b.businessName && b.businessName.toLowerCase().includes(q)) ||
        (b.ownerName && b.ownerName.toLowerCase().includes(q)) ||
        (b.category && b.category.toLowerCase().includes(q)) ||
        (dispCat && dispCat.toLowerCase().includes(q)) ||
        (b.district && b.district.toLowerCase().includes(q))
      );
    }).slice(0, 3);

    const matchedProg = (programs || []).filter(p => {
      const disp = localizeProgramDisplay(p, language);
      const dispCat = localizeProgramCategory(p.category, language);
      return (
        (p.title && p.title.toLowerCase().includes(q)) ||
        (disp.title && disp.title.toLowerCase().includes(q)) ||
        (p.category && p.category.toLowerCase().includes(q)) ||
        (dispCat && dispCat.toLowerCase().includes(q))
      );
    }).slice(0, 3);

    const totalCount = youthQuickLinks.length + matchedSlots.length + matchedBiz.length + matchedProg.length;
    return { matchedSlots, matchedBiz, matchedProg, mentorQuickLinks: [], youthQuickLinks, totalCount };
  }, [globalSearch, slots, businesses, programs, isMentor, isAdmin, isEn, language, setActiveTab, onSelectKioskView, onSelectMerchantSubTab]);

  const displayName =
    userProfile?.fullName ||
    user?.displayName ||
    (isAdmin
      ? isEn
        ? 'System Admin'
        : 'Pentadbir Sistem'
      : isEn
      ? 'Youth Entrepreneur'
      : 'Usahawan Belia');
  const roleLabel = isAdmin
    ? (language === 'en' ? 'Administration' : 'Pentadbiran')
    : userProfile?.role === 'mentor'
      ? t('role_mentor')
      : t('role_youth');
  const rawAvatarSrc = userProfile?.avatarUrl || user?.photoURL || '';
  const avatarSrc =
    rawAvatarSrc && !isLegacyAvatarUrl(rawAvatarSrc)
      ? rawAvatarSrc
      : getUniqueDemoAvatarUrl({
          id: userProfile?.userId || user?.uid || displayName,
          fullName: displayName,
          role: isAdmin ? 'admin' : userProfile?.role === 'mentor' ? 'mentor' : 'user'
        });

  useEffect(() => {
    setAvatarImgError(false);
  }, [avatarSrc]);

  const avatarInitials = useMemo(() => {
    const parts = (displayName || 'U').trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return (parts[0] || 'U').slice(0, 2).toUpperCase();
  }, [displayName]);

  const profileTriggerTone =
    currentRole === 'admin'
      ? {
          ring: 'ring-[#9A5628] dark:ring-[#D98A4E]',
          buttonHover: 'hover:border-[#9A5628]/55 dark:hover:border-[#D98A4E]/55 focus:ring-[#D98A4E]/35',
          fallback: 'bg-[#9A5628] text-white dark:bg-[#D98A4E] dark:text-[#141312]',
        }
      : currentRole === 'mentor'
        ? {
            ring: 'ring-[#1D4ED8] dark:ring-[#60A5FA]',
            buttonHover: 'hover:border-[#1D4ED8]/55 dark:hover:border-[#60A5FA]/55 focus:ring-[#3B82F6]/35',
            fallback: 'bg-[#1D4ED8] text-white dark:bg-[#60A5FA] dark:text-[#081226]',
          }
        : {
            ring: 'ring-[#0B6E52] dark:ring-[#34D399]',
            buttonHover: 'hover:border-[#0B6E52]/55 dark:hover:border-[#34D399]/55 focus:ring-[#10B981]/35',
            fallback: 'bg-[#0B6E52] text-white dark:bg-[#10B981] dark:text-[#08120E]',
          };

  const myBusiness = useMemo(
    () => findOwnedBusiness(businesses || [], user),
    [businesses, user]
  );

  const roleDetails = useMemo(() => {
    if (isAdmin) {
      return {
        sectionTitle: language === 'en' ? 'Administration Details' : 'Maklumat Pentadbiran',
        rows: [
          {
            label: isEn ? 'Department' : 'Jabatan atau Bahagian',
            value: userProfile?.department || (isEn ? 'K-Belia Kelantan Secretariat' : 'Urus Setia K-Belia Kelantan'),
            icon: 'building' as const,
          },
          {
            label: isEn ? 'Designation' : 'Jawatan',
            value: userProfile?.designation || (isEn ? 'System Administrator' : 'Pentadbir Sistem'),
            icon: 'shield' as const,
          },
          {
            label: isEn ? 'Coverage' : 'Kawasan Tugas',
            value: userProfile?.district || (isEn ? 'Kelantan State' : 'Negeri Kelantan'),
            icon: 'pin' as const,
          },
        ],
      };
    }

    if (userProfile?.role === 'mentor') {
      return {
        sectionTitle: isEn ? 'Agency & Mentorship Details' : 'Maklumat Agensi & Bimbingan',
        rows: [
          {
            label: isEn ? 'Agency or Institution' : 'Agensi atau Institusi',
            value:
              userProfile?.institution ||
              userProfile?.department ||
              (isEn ? 'Entrepreneur Hub · Industry Partner' : 'Hab Usahawan · Rakan Industri'),
            icon: 'building' as const,
          },
          {
            label: isEn ? 'Designation' : 'Jawatan',
            value: userProfile?.designation || (isEn ? 'Entrepreneurship Mentor' : 'Mentor Bimbingan Usahawan'),
            icon: 'briefcase' as const,
          },
          {
            label: isEn ? 'Expertise' : 'Kepakaran',
            value:
              userProfile?.expertise ||
              (isEn ? 'Entrepreneurship & Business Development' : 'Keusahawanan & Pembangunan Perniagaan'),
            icon: 'file' as const,
          },
        ],
      };
    }

    const ssmValue =
      userProfile?.ssmNumber ||
      myBusiness?.ssmNumber ||
      (userProfile?.ssmStatus === 'registered'
        ? (language === 'en' ? 'Registered' : 'Berdaftar')
        : userProfile?.ssmStatus === 'in_progress'
          ? (language === 'en' ? 'In Progress' : 'Dalam Proses')
          : (language === 'en' ? 'Not Registered Yet' : 'Belum Berdaftar'));

    return {
      sectionTitle: language === 'en' ? 'Business Details' : 'Maklumat Perniagaan',
      rows: [
        {
          label: language === 'en' ? 'Business Name' : 'Perniagaan',
          value: userProfile?.businessName || myBusiness?.businessName || (language === 'en' ? 'Not registered yet' : 'Belum didaftarkan'),
          icon: 'store' as const,
        },
        {
          label: language === 'en' ? 'District' : 'Jajahan',
          value: userProfile?.district || myBusiness?.district || 'Kelantan',
          icon: 'pin' as const,
        },
        {
          label: language === 'en' ? 'SSM Status & Number' : 'Status dan Nombor SSM',
          value: ssmValue,
          icon: 'file' as const,
        },
      ],
    };
  }, [isAdmin, userProfile, myBusiness, language]);

  return (
    <header className={`backdrop-blur-md border-b sticky top-0 z-40 transition-colors duration-200 shadow-2xs w-full shrink-0 ${roleTheme.topbarBgClass}`}>
      {/* Top Main Navigation Row */}
      <div className="w-full flex items-stretch h-15 sm:h-16">
        
        {/* Left Column: Aligned with Sidebar below */}
        <div className={`${isSidebarCollapsed ? 'md:w-18 px-3 md:px-2 md:justify-center gap-1.5' : 'md:w-64 px-3 sm:px-4 justify-between'} shrink-0 h-full md:border-r flex items-center transition-all duration-200 ${roleTheme.sidebarBgClass}`}>
          
          {/* Mobile Drawer Hamburger */}
          {onToggleMobileSidebar && (
            <Tooltip side="bottom" content={isEn ? 'Open Menu' : 'Buka Menu'}>
              <button
                type="button"
                onClick={onToggleMobileSidebar}
                className="kbelia-hit-target md:hidden p-2 rounded-xl text-black dark:text-white hover:text-black dark:hover:text-white hover:bg-amber-50 dark:hover:bg-slate-800 transition-colors cursor-pointer mr-1"
                aria-label={isEn ? 'Open sidebar menu' : 'Buka menu sisi'}
              >
                <Menu className="w-5 h-5" />
              </button>
            </Tooltip>
          )}

          {/* KBelia Brand Wordmark -> Navigate Home cleanly */}
          <Tooltip side="bottom" content={isEn ? 'K-Belia — Back to Home' : 'K-Belia — Kembali ke Laman Utama'}>
            <button
              id="kbelia-logo-btn"
              type="button"
              onClick={() =>
                setActiveTab(
                  user
                    ? isAdmin
                      ? 'admin'
                      : userProfile?.role === 'mentor'
                      ? 'mentor'
                      : 'merchant'
                    : 'landing'
                )
              }
              className={`flex items-center gap-2.5 hover:opacity-95 transition-opacity text-left shrink-0 cursor-pointer ${isSidebarCollapsed ? 'justify-center' : ''}`}
              aria-label={isEn ? 'K-Belia — Back to Home' : 'K-Belia — Kembali ke Laman Utama'}
            >
              <KBeliaLogo size="sm" showWordmark={false} />

              {!isSidebarCollapsed && (
                <div className="leading-tight">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-base font-bold tracking-tight text-black dark:text-white">
                      K-Belia
                    </span>
                  </div>
                  <p className="text-[0.8125rem] text-black/75 dark:text-white/80 font-medium">
                    {isAdmin
                      ? isEn
                        ? 'Admin Panel'
                        : 'Panel Pentadbir'
                      : userProfile?.role === 'mentor'
                      ? isEn
                        ? 'Mentor Panel'
                        : 'Panel Mentor'
                      : isEn
                      ? 'Youth Entrepreneur Portal'
                      : 'Portal Usahawan Belia'}
                  </p>
                </div>
              )}
            </button>
          </Tooltip>

          {/* Toggle Desktop Sidebar Collapse Button */}
          <Tooltip
            side="bottom"
            content={isSidebarCollapsed ? t('nav_expand_sidebar') : t('nav_collapse_sidebar')}
            className="hidden md:inline-flex"
          >
            <button
              id="toggle-sidebar-collapse-btn"
              type="button"
              onClick={() => setIsSidebarCollapsed(prev => !prev)}
              aria-label={isSidebarCollapsed ? t('nav_expand_sidebar') : t('nav_collapse_sidebar')}
              className="kbelia-hit-target flex p-1.5 rounded-xl text-black/70 dark:text-white/75 hover:text-black dark:hover:text-white hover:bg-amber-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
            >
              {isSidebarCollapsed ? (
                <ChevronsRight className="w-4 h-4" />
              ) : (
                <ChevronsLeft className="w-4 h-4" />
              )}
            </button>
          </Tooltip>
        </div>

        {/* Right Section */}
        <div className="flex-1 min-w-0 px-3 sm:px-4 lg:px-6 flex items-center justify-between h-full gap-3">
          {user ? (
            <nav
              aria-label={isEn ? 'Header Quick Navigation' : 'Navigasi Pantas Header'}
              className="inline-flex items-center gap-2 sm:gap-2.5 shrink-0"
            >
              <Tooltip side="bottom" content={isEn ? 'News & Announcements' : 'Berita & Pengumuman'}>
                <button
                  id="kbelia-header-news-btn"
                  type="button"
                  onClick={() => setActiveTab('news')}
                  aria-current={activeTab === 'news' ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTab === 'news'
                      ? roleTheme.primaryButtonClass
                      : roleTheme.secondaryButtonClass
                  }`}
                >
                  <Newspaper className="w-4 h-4 shrink-0 opacity-85" />
                  <span className="hidden sm:inline">{isEn ? 'News & Announcements' : 'Berita & Pengumuman'}</span>
                  <span className="sm:hidden">{isEn ? 'News' : 'Berita'}</span>
                </button>
              </Tooltip>

              <Tooltip side="bottom" content={isEn ? 'Entrepreneur Community' : 'Komuniti Usahawan'}>
                <button
                  id="kbelia-header-community-btn"
                  type="button"
                  onClick={() => setActiveTab('community')}
                  aria-current={activeTab === 'community' ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTab === 'community'
                      ? roleTheme.primaryButtonClass
                      : roleTheme.secondaryButtonClass
                  }`}
                >
                  <MessagesSquare className="w-4 h-4 shrink-0 opacity-85" />
                  <span className="hidden sm:inline">{isEn ? 'Entrepreneur Community' : 'Komuniti Usahawan'}</span>
                  <span className="sm:hidden">{isEn ? 'Community' : 'Komuniti'}</span>
                </button>
              </Tooltip>
            </nav>
          ) : (
            <div />
          )}

        <div className="flex items-center gap-2 shrink-0">

          {/* Global Search Button & Popover */}
          <div ref={searchContainerRef} className="relative">
            <Tooltip side="bottom" content={isEn ? 'Search Portal' : 'Carian Sistem'} disabled={isSearchOpen}>
              <button
                type="button"
                onClick={() => setIsSearchOpen(prev => !prev)}
                className={`kbelia-hit-target relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center border transition-all duration-200 cursor-pointer shadow-2xs focus:outline-none ${
                  isSearchOpen
                    ? 'bg-amber-50 text-black border-amber-300 dark:bg-slate-800 dark:text-white/75 dark:border-amber-400'
                    : 'bg-slate-50 hover:bg-slate-100 text-black border-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-white dark:border-slate-600'
                }`}
                aria-label={isEn ? 'Open search' : 'Buka carian'}
              >
                <Search className="w-4 h-4" />
              </button>
            </Tooltip>

            {isSearchOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-300 dark:border-slate-600 p-3 z-50 animate-popover-enter">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!searchResults || searchResults.totalCount === 0) return;
                    if (searchResults.mentorQuickLinks.length > 0) {
                      setActiveTab('mentor');
                      onSelectMentorSubTab?.(searchResults.mentorQuickLinks[0].id);
                    } else if (searchResults.youthQuickLinks.length > 0) {
                      searchResults.youthQuickLinks[0].run();
                    } else if (searchResults.matchedSlots.length > 0) {
                      const slot = searchResults.matchedSlots[0];
                      if (isYouth && onSelectSlot) onSelectSlot(slot);
                      else setActiveTab('academic');
                    } else if (searchResults.matchedBiz.length > 0) {
                      const biz = searchResults.matchedBiz[0];
                      if (onSelectBusiness) onSelectBusiness(biz);
                      else setActiveTab('hepa');
                    } else if (searchResults.matchedProg.length > 0) {
                      const prog = searchResults.matchedProg[0];
                      if (isYouth && onOpenGrantModal) onOpenGrantModal(prog.title, prog.grantAmount);
                      else setActiveTab('ceed');
                    }
                    setIsSearchOpen(false);
                    setGlobalSearch('');
                  }}
                  className="relative flex items-center mb-2"
                >
                  <input
                    ref={searchInputRef}
                    type="search"
                    placeholder={t('search_global_ph') || (isEn ? 'Enter search keywords' : 'Masukkan kata kunci carian')}
                    value={globalSearch}
                    onChange={(e) => setGlobalSearch(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 text-[0.9375rem] bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl text-black dark:text-white placeholder:text-black/50 dark:placeholder:text-white/55 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-emerald-600 shadow-2xs dark:focus:border-blue-500"
                  />
                  <Search className="w-4 h-4 text-black/70 dark:text-white/75 absolute left-3 pointer-events-none" />
                  {globalSearch && (
                    <button
                      type="button"
                      onClick={() => setGlobalSearch('')}
                      aria-label={language === 'en' ? 'Clear search' : 'Kosongkan carian'}
                      className="kbelia-hit-target absolute right-2.5 p-1 text-black/70 dark:text-white/75 hover:text-black cursor-pointer dark:hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </form>

                {/* Instant Autocomplete Results */}
                {searchResults ? (
                  <div className="max-h-[60vh] overflow-y-auto space-y-3 pt-1">
                    {searchResults.totalCount === 0 ? (
                      <div className="py-5 px-3 text-center">
                        <Search className="w-6 h-6 text-black/35 dark:text-white/35 mx-auto mb-1.5" />
                        <p className="text-sm font-semibold text-black dark:text-white">
                          {t('search_no_results')} &ldquo;{globalSearch}&rdquo;
                        </p>
                      </div>
                    ) : (
                      <>
                        {searchResults.mentorQuickLinks.length > 0 && (
                          <div>
                            <div className="text-[0.8125rem] kbelia-small-caps text-black dark:text-white/80 px-2 mb-1 flex items-center gap-1.5">
                              <GraduationCap className="w-3.5 h-3.5" />
                              <span>{isEn ? 'Mentor Portal Modules' : 'Modul Portal Mentor'}</span>
                            </div>
                            <div className="space-y-1">
                              {searchResults.mentorQuickLinks.map(item => (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => {
                                    setActiveTab('mentor');
                                    onSelectMentorSubTab?.(item.id);
                                    setIsSearchOpen(false);
                                    setGlobalSearch('');
                                  }}
                                  className="w-full p-2 text-left rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-between transition-colors cursor-pointer"
                                >
                                  <div>
                                    <span className="font-bold text-sm text-black dark:text-white block">
                                      {item.label}
                                    </span>
                                    <span className="text-[0.8125rem] text-black/75 dark:text-white/80">
                                      {item.desc}
                                    </span>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {searchResults.youthQuickLinks.length > 0 && (
                          <div>
                            <div className="text-[0.8125rem] kbelia-small-caps text-black dark:text-white/80 px-2 mb-1 flex items-center gap-1.5">
                              <Compass className="w-3.5 h-3.5" />
                              <span>{isEn ? 'Quick Jump' : 'Lompat Terus'}</span>
                            </div>
                            <div className="space-y-1">
                              {searchResults.youthQuickLinks.map(item => (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => {
                                    item.run();
                                    setIsSearchOpen(false);
                                    setGlobalSearch('');
                                  }}
                                  className="w-full min-h-[44px] p-2.5 text-left rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                                >
                                  <div className="min-w-0">
                                    <span className="font-bold text-sm text-black dark:text-white block truncate">
                                      {item.label}
                                    </span>
                                    <span className="text-[0.8125rem] text-black/70 dark:text-white/75 block truncate">
                                      {item.desc}
                                    </span>
                                  </div>
                                  <ArrowRight className="w-4 h-4 shrink-0 text-black/45 dark:text-white/50" />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Kiosks results (Admin monitoring or Youth booking) */}
                        {searchResults.matchedSlots.length > 0 && (
                          <div>
                            <div className="text-[0.8125rem] kbelia-small-caps text-black dark:text-white/80 px-2 mb-1 flex items-center gap-1.5">
                              <Building2 className="w-3.5 h-3.5" />
                              <span>{t('search_results_kiosks')}</span>
                            </div>
                            <div className="space-y-1">
                              {searchResults.matchedSlots.map(rawSlot => {
                                const slot = localizeSlotDisplay(rawSlot, language);
                                return (
                                <button
                                  key={slot.id}
                                  type="button"
                                  onClick={() => {
                                    if (isYouth && onSelectSlot) onSelectSlot(rawSlot);
                                    else setActiveTab('academic');
                                    setIsSearchOpen(false);
                                    setGlobalSearch('');
                                  }}
                                  className="w-full p-2 text-left rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-between transition-colors cursor-pointer"
                                >
                                  <div>
                                    <span className="font-bold text-sm text-black dark:text-white block">
                                      {slot.name} ({slot.code})
                                    </span>
                                    <span className="text-[0.8125rem] text-black/75 dark:text-white/80 tabular-nums">
                                      {localizeDistrict(slot.district, language)} · RM{slot.monthlyRate}{t('per_month')}
                                    </span>
                                  </div>
                                  <span className={`text-[0.8125rem] font-bold px-2 py-0.5 rounded ${
                                    slot.status === 'available'
                                      ? 'bg-emerald-100 dark:bg-emerald-950/80 text-black dark:text-white'
                                      : 'bg-slate-100 dark:bg-slate-800 text-black dark:text-white/80'
                                  }`}>
                                    {localizeSlotStatus(slot.status, language)}
                                  </span>
                                </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Merchants results */}
                        {searchResults.matchedBiz.length > 0 && (
                          <div className="pt-2 border-t border-slate-300 dark:border-slate-600">
                            <div className="text-[0.8125rem] kbelia-small-caps text-black dark:text-white/80 px-2 mb-1 flex items-center gap-1.5">
                              <Store className="w-3.5 h-3.5" />
                              <span>{t('search_results_merchants')}</span>
                            </div>
                            <div className="space-y-1">
                              {searchResults.matchedBiz.map(biz => (
                                <button
                                  key={biz.id}
                                  type="button"
                                  onClick={() => {
                                    if (onSelectBusiness) onSelectBusiness(biz);
                                    else setActiveTab('hepa');
                                    setIsSearchOpen(false);
                                    setGlobalSearch('');
                                  }}
                                  className="w-full p-2 text-left rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-between transition-colors cursor-pointer"
                                >
                                  <div>
                                    <span className="font-bold text-sm text-black dark:text-white block">
                                      {biz.businessName}
                                    </span>
                                    <span className="text-[0.8125rem] text-black/75 dark:text-white/80">
                                      {localizeBusinessCategory(biz.category, language)} · {localizeDistrict(biz.district, language)}
                                    </span>
                                  </div>
                                  <span className="text-[0.8125rem] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/80 text-black dark:text-white">
                                    <span className="kbelia-acro">SSM</span> {isEn ? 'Verified' : 'Disahkan'}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Programs results (Youth can open grant modal; Admin views grant monitoring) */}
                        {searchResults.matchedProg.length > 0 && (
                          <div className="pt-2 border-t border-slate-300 dark:border-slate-600">
                            <div className="text-[0.8125rem] kbelia-small-caps text-black dark:text-white/80 px-2 mb-1 flex items-center gap-1.5">
                              <Award className="w-3.5 h-3.5" />
                              <span>{t('search_results_grants')}</span>
                            </div>
                            <div className="space-y-1">
                              {searchResults.matchedProg.map(rawProg => {
                                const prog = localizeProgramDisplay(rawProg, language);
                                return (
                                <button
                                  key={prog.id}
                                  type="button"
                                  onClick={() => {
                                    if (isYouth && onOpenGrantModal) onOpenGrantModal(prog.title, prog.grantAmount);
                                    else setActiveTab('ceed');
                                    setIsSearchOpen(false);
                                    setGlobalSearch('');
                                  }}
                                  className="w-full p-2 text-left rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-between transition-colors cursor-pointer"
                                >
                                  <div>
                                    <span className="font-bold text-sm text-black dark:text-white block">
                                      {prog.title}
                                    </span>
                                    <span className="text-[0.8125rem] text-black/75 dark:text-white/80">
                                      {localizeProgramCategory(prog.category, language)} · {prog.grantAmount}
                                    </span>
                                  </div>
                                  <span className="text-[0.8125rem] font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/80 text-black dark:text-white">
                                    {isEn ? 'Grant' : 'Bantuan'}
                                  </span>
                                </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ) : (
                  <div className="py-2 px-1 space-y-2.5">
                    <p className="px-1.5 text-[0.8125rem] text-black/75 dark:text-white/80">
                      {isMentor
                        ? isEn
                          ? 'Search Mentor Portal modules such as sessions, endorsements, log, or profile.'
                          : 'Taip modul Portal Mentor seperti sesi, perakuan, log atau profil.'
                        : isEn
                        ? 'Search kiosks, businesses, grants, or jump directly (Ctrl+K).'
                        : 'Cari kiosk, perniagaan, geran atau lompat terus ke halaman (Ctrl+K).'}
                    </p>
                    {!isMentor && !isAdmin && (
                      <div className="flex flex-wrap gap-1.5 px-1">
                        {[
                          { label: isEn ? 'Kiosk' : 'Kiosk', action: () => { setActiveTab('academic'); onSelectKioskView?.('browse'); } },
                          { label: isEn ? 'Cashflow' : 'Buku Tunai', action: () => { setActiveTab('merchant'); onSelectMerchantSubTab?.('cashflow'); } },
                          { label: isEn ? 'Grants' : 'Geran', action: () => setActiveTab('ceed') },
                          { label: isEn ? 'Documents' : 'Dokumen', action: () => { setActiveTab('merchant'); onSelectMerchantSubTab?.('vault'); } },
                          { label: isEn ? 'Mentors' : 'Mentor', action: () => setActiveTab('mentorship') },
                          { label: 'B2B', action: () => setActiveTab('b2b') }
                        ].map((chip) => (
                          <button
                            key={chip.label}
                            type="button"
                            onClick={() => {
                              chip.action();
                              setIsSearchOpen(false);
                              setGlobalSearch('');
                            }}
                            className="min-h-[36px] px-3 py-1 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-700/80 text-black dark:text-white hover:bg-emerald-100 dark:hover:bg-emerald-950/70 transition-colors cursor-pointer"
                          >
                            {chip.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Theme Mode Selector Dropdown */}
          <div ref={themeDropdownRef} className="relative">
            <Tooltip side="bottom" content={isEn ? 'Choose Theme Mode (Light or Dark)' : 'Pilih Mod Tema (Cerah atau Gelap)'} disabled={themeDropdownOpen}>
              <button
                id="kbelia-darkmode-toggle"
                type="button"
                onClick={() => setThemeDropdownOpen(prev => !prev)}
                className={`kbelia-hit-target relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center border transition-all duration-200 cursor-pointer shadow-2xs group focus:outline-none interactive-press hover:scale-105 ${
                  themeDropdownOpen
                    ? 'bg-amber-50 text-black border-amber-300 dark:bg-slate-700 dark:text-white dark:border-amber-500/50'
                    : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-black dark:text-white/75 border-slate-300 dark:border-slate-600'
                }`}
                aria-label={isEn ? 'Choose theme mode' : 'Pilih mod tema'}
              >
                {isDark ? (
                  <Moon className="w-4 h-4 text-black/70 dark:text-white/75 transition-transform duration-300 group-hover:rotate-12" />
                ) : (
                  <Sun className="w-4 h-4 text-black/70 dark:text-white/75 transition-transform duration-300 group-hover:rotate-45" />
                )}
              </button>
            </Tooltip>

            {/* Dropdown Menu below Theme Button */}
            {themeDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-300 dark:border-slate-600 p-1.5 z-50 animate-popover-enter">
                <div className="text-[0.8125rem] kbelia-small-caps text-black/75 dark:text-white/80 px-2.5 py-1 mb-1">
                  {isEn ? 'Theme Mode' : 'Pilihan Tema'}
                </div>

                {/* Light Mode Option */}
                <button
                  type="button"
                  onClick={() => {
                    setTheme('light');
                    setThemeDropdownOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-semibold text-left transition-colors cursor-pointer ${
                    !isDark 
                      ? 'bg-blue-50 text-black dark:bg-blue-950/60 dark:text-white font-bold' 
                      : 'text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Sun className="w-4 h-4 text-black/70 dark:text-white/75" />
                    <span>{isEn ? 'Light Mode' : 'Mod Cerah'}</span>
                  </div>
                  {!isDark && <Check className="w-4 h-4 text-black dark:text-white/75" />}
                </button>

                {/* Dark Mode Option */}
                <button
                  type="button"
                  onClick={() => {
                    setTheme('dark');
                    setThemeDropdownOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-semibold text-left transition-colors cursor-pointer ${
                    isDark 
                      ? 'bg-blue-50 text-black dark:bg-blue-950/60 dark:text-white font-bold' 
                      : 'text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Moon className="w-4 h-4 text-black/70 dark:text-white/75" />
                    <span>{isEn ? 'Dark Mode' : 'Mod Gelap'}</span>
                  </div>
                  {isDark && <Check className="w-4 h-4 text-black dark:text-white/75" />}
                </button>
              </div>
            )}
          </div>

          {/* Notification Bell Dropdown */}
          <NotificationDropdown
            onNavigateTab={(tab) => setActiveTab(tab as UMKTab)}
            onSelectMerchantSubTab={onSelectMerchantSubTab}
            onSelectAdminSubTab={onSelectAdminSubTab}
            onSelectMentorSubTab={onSelectMentorSubTab}
            onSelectKioskView={onSelectKioskView}
            smartContext={notificationContext}
          />

            {/* User Profile Dropdown */}
            {user ? (
              <div ref={profileDropdownRef} className="relative">
              <Tooltip side="bottom" content={`${displayName} — ${roleLabel}`} disabled={profileDropdownOpen}>
                <button
                  id="kbelia-user-profile-btn"
                  type="button"
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  aria-label={`${displayName} - ${roleLabel}`}
                  aria-expanded={profileDropdownOpen}
                  className={`relative inline-flex items-center justify-center w-10 h-10 sm:w-auto sm:h-10 sm:pl-1.5 sm:pr-2.5 sm:gap-2.5 rounded-full hover:bg-black/[0.04] dark:hover:bg-white/[0.06] focus:outline-none focus:ring-2 transition-all border border-transparent hover:border-slate-200/80 dark:hover:border-white/10 cursor-pointer shrink-0 group ${
                    profileDropdownOpen ? 'bg-black/[0.05] dark:bg-white/[0.07] border-slate-200/80 dark:border-white/15' : ''
                  } ${profileTriggerTone.buttonHover}`}
                >
                <span className="relative shrink-0 inline-flex items-center justify-center">
                  <span
                    className={`w-8 h-8 rounded-full overflow-hidden ring-2 ring-offset-1 ring-offset-white dark:ring-offset-slate-900 flex items-center justify-center transition-transform duration-150 group-hover:scale-[1.03] ${profileTriggerTone.ring}`}
                  >
                    {!avatarImgError && avatarSrc ? (
                      <img
                        src={avatarSrc}
                        alt={displayName}
                        width={32}
                        height={32}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarImgError(true)}
                        className="w-full h-full object-cover object-top aspect-square"
                      />
                    ) : (
                      <span className={`w-full h-full flex items-center justify-center text-[0.7rem] font-bold ${profileTriggerTone.fallback}`}>
                        {avatarInitials}
                      </span>
                    )}
                  </span>
                </span>

                <span className="hidden sm:flex flex-col items-start text-left gap-0.5 min-w-0">
                  <span className="text-[0.8125rem] font-semibold text-slate-900 dark:text-white max-w-[140px] lg:max-w-[180px] truncate leading-snug">
                    {displayName}
                  </span>
                  <span className={`text-[0.75rem] font-semibold leading-snug truncate max-w-[140px] lg:max-w-[180px] ${roleTheme.accentTextClass}`}>
                    {roleLabel}
                  </span>
                </span>

                <ChevronDown
                  className={`hidden sm:block w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-200 ${
                    profileDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              </Tooltip>

              {/* Modern Airy Profile Dropdown Menu */}
              {profileDropdownOpen && (
                <div className={`absolute right-0 mt-2 w-76 sm:w-80 max-w-[calc(100vw-1.5rem)] max-h-[calc(100vh-5rem)] overflow-y-auto rounded-2xl shadow-2xl border divide-y z-50 animate-popover-enter bg-[#FFFFFF] dark:bg-slate-800 ${roleTheme.dividerClass}`}>
                  {/* Header Identiti Bersih */}
                  <div className="p-4 flex items-center gap-3.5">
                    <div className="relative shrink-0">
                      <div
                        className={`w-12 h-12 rounded-full overflow-hidden ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 flex items-center justify-center ${profileTriggerTone.ring}`}
                      >
                        {!avatarImgError && avatarSrc ? (
                          <img
                            src={avatarSrc}
                            alt={displayName}
                            width={48}
                            height={48}
                            referrerPolicy="no-referrer"
                            onError={() => setAvatarImgError(true)}
                            className="w-full h-full object-cover object-top aspect-square"
                          />
                        ) : (
                          <span className={`w-full h-full flex items-center justify-center text-sm font-bold ${profileTriggerTone.fallback}`}>
                            {avatarInitials}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white leading-snug truncate">
                          {displayName}
                        </span>
                        <ShieldCheck className={`w-4 h-4 shrink-0 ${roleTheme.accentTextClass}`} />
                      </div>
                      <div className="text-xs text-slate-600 dark:text-stone-400 truncate leading-snug">
                        {user.email}
                      </div>
                      <div className="pt-0.5 inline-flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.75rem] font-semibold leading-snug">
                        <span className={roleTheme.accentTextClass}>{roleLabel}</span>
                        <span className="text-slate-400 dark:text-slate-500">•</span>
                        <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-stone-400 font-medium">
                          <Clock className="w-3 h-3 shrink-0" />
                          <span>{isDemoSession ? (isEn ? 'Live Firebase Demo' : 'Demo Data Langsung Firebase') : t('active_session')}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Ringkasan Maklumat Ringkas */}
                  <div className="px-4 py-3.5 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-stone-400">
                      {roleDetails.sectionTitle}
                    </div>
                    {roleDetails.rows.map((row) => (
                      <div key={row.label} className="flex items-start gap-2.5 text-[0.8125rem]">
                        <span className="mt-0.5 text-slate-500 dark:text-stone-400 shrink-0">
                          {row.icon === 'store' && <Store className="w-3.5 h-3.5" />}
                          {row.icon === 'pin' && <MapPin className="w-3.5 h-3.5" />}
                          {row.icon === 'file' && <FileCheck className="w-3.5 h-3.5" />}
                          {row.icon === 'building' && <Building2 className="w-3.5 h-3.5" />}
                          {row.icon === 'briefcase' && <Briefcase className="w-3.5 h-3.5" />}
                          {row.icon === 'shield' && <ShieldCheck className="w-3.5 h-3.5" />}
                        </span>
                        <div className="min-w-0 flex-1 leading-snug">
                          <span className="text-slate-500 dark:text-stone-400 font-medium">
                            <AcronymText text={row.label} />:{' '}
                          </span>
                          <span className="text-slate-900 dark:text-white font-semibold break-words">
                            {row.icon === 'file' && /\d{4,}/.test(row.value) ? (
                              <MiddleTruncate text={row.value} startChars={10} endChars={5} />
                            ) : (
                              <AcronymText text={row.value} />
                            )}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pintasan Akaun */}
                  <div className="p-2 space-y-1">
                    <button
                      id="kbelia-dropdown-profile-btn"
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        if (isAdmin) {
                          if (onSelectAdminSubTab) {
                            onSelectAdminSubTab('queue');
                          } else {
                            setActiveTab('admin');
                          }
                        } else if (isMentor) {
                          if (onSelectMentorSubTab) {
                            onSelectMentorSubTab('profile');
                          } else {
                            setActiveTab('mentor');
                          }
                        } else if (onSelectMerchantSubTab) {
                          onSelectMerchantSubTab('profile');
                        } else {
                          setActiveTab('merchant');
                        }
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm font-semibold rounded-xl text-left transition-colors cursor-pointer ${
                        (isAdmin && activeTab === 'admin') ||
                        (isMentor && activeTab === 'mentor') ||
                        (!isAdmin && !isMentor && activeTab === 'merchant')
                          ? roleTheme.activeNavClass
                          : 'text-slate-800 dark:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.05]'
                      }`}
                    >
                      {isAdmin ? (
                        <ShieldCheck className="w-4 h-4 shrink-0" />
                      ) : isMentor ? (
                        <GraduationCap className="w-4 h-4 shrink-0" />
                      ) : (
                        <Store className="w-4 h-4 shrink-0" />
                      )}
                      <span>
                        {isAdmin
                          ? 'Dashboard'
                          : isMentor
                          ? language === 'en'
                            ? 'Mentor Profile'
                            : 'Profil Mentor'
                          : language === 'en'
                          ? 'Business Profile'
                          : 'Profil Perniagaan'}
                      </span>
                    </button>

                    {/* QUICK ROLE SWITCHER FOR LIVE FIREBASE DEMO PRESENTATIONS */}
                    {isDemoSession && (
                      <div className="pt-2 px-2 pb-1">
                        <div className="text-[0.75rem] font-semibold text-slate-500 dark:text-stone-400 mb-1.5 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Quick Switch (Firebase Demo)' : 'Tukar Peranan (Demo Firebase)'}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              loginAsDemoUser('merchant_faizul');
                              setActiveTab('merchant');
                              setProfileDropdownOpen(false);
                            }}
                            className={`px-1.5 py-1.5 rounded-lg text-[0.75rem] font-bold text-center transition-colors cursor-pointer border ${
                              !isAdmin && userProfile?.role !== 'mentor'
                                ? 'bg-[#0B6E52] text-white border-[#0B6E52] dark:bg-[#10B981] dark:text-[#08120E] dark:border-[#10B981]'
                                : 'bg-slate-50 dark:bg-slate-900 text-black dark:text-white border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            {t('role_youth')}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              loginAsDemoUser('mentor_wanazhar');
                              setActiveTab('mentor');
                              setProfileDropdownOpen(false);
                            }}
                            className={`px-1.5 py-1.5 rounded-lg text-[0.75rem] font-bold text-center transition-colors cursor-pointer border ${
                              userProfile?.role === 'mentor'
                                ? 'bg-[#1D4ED8] text-white border-[#1D4ED8] dark:bg-[#0EA5E9] dark:text-[#07111A] dark:border-[#0EA5E9]'
                                : 'bg-slate-50 dark:bg-slate-900 text-black dark:text-white border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            {t('role_mentor')}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              loginAsDemoUser('admin');
                              setActiveTab('admin');
                              setProfileDropdownOpen(false);
                            }}
                            className={`px-1.5 py-1.5 rounded-lg text-[0.75rem] font-bold text-center transition-colors cursor-pointer border ${
                              isAdmin
                                ? 'bg-[#9A5628] text-white border-[#9A5628] dark:bg-[#D98A4E] dark:text-[#141312] dark:border-[#D98A4E]'
                                : 'bg-slate-50 dark:bg-slate-900 text-black dark:text-white border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            {t('role_admin')}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Log Keluar */}
                  <div className="p-2">
                    <button
                      id="kbelia-dropdown-logout-btn"
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        setShowLogoutConfirm(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-semibold text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl text-left transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      <span>{t('logout')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              id="kbelia-header-login-btn"
              type="button"
              onClick={() => setActiveTab('login')}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm shadow-2xs ${roleTheme.primaryButtonClass}`}
            >
              <LogIn className="w-4 h-4" />
              <span>{t('login')}</span>
            </button>
          )}

        </div>

      </div>
    </div>

    {/* Confirmation Modal */}
    {showLogoutConfirm && (
      <div 
        id="kbelia-logout-confirm-modal"
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs animate-in fade-in duration-150"
      >
        <div 
          className="fixed inset-0" 
          onClick={() => setShowLogoutConfirm(false)}
        />
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative bg-white dark:bg-slate-800 rounded-3xl max-w-sm w-full p-6 border border-slate-300 dark:border-slate-600 shadow-2xl text-center space-y-4 z-10"
        >
          <button
            type="button"
            onClick={() => setShowLogoutConfirm(false)}
            aria-label={t('close') || (isEn ? 'Close' : 'Tutup')}
            className={`absolute top-3.5 right-3.5 ${roleTheme.iconButtonClass}`}
          >
            <X className="w-4 h-4" />
          </button>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/70 mx-auto flex items-center justify-center">
            <LogOut className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-black dark:text-white">
              {t('logout_confirm_title')}
            </h3>
            <p className="text-[0.9375rem] text-black/75 dark:text-white/80 mt-1.5 leading-relaxed">
              {t('logout_confirm_desc')}
            </p>
          </div>
          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              id="btn-logout-confirm-no"
              onClick={() => setShowLogoutConfirm(false)}
              className={`flex-1 py-2.5 px-4 text-sm ${roleTheme.secondaryButtonClass}`}
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              id="btn-logout-confirm-yes"
              onClick={async () => {
                await logout();
                setShowLogoutConfirm(false);
                setActiveTab('login');
              }}
              className={`flex-1 py-2.5 px-4 text-sm shadow-xs ${roleTheme.dangerButtonClass}`}
            >
              {t('confirm_logout')}
            </button>
          </div>
        </div>
      </div>
    )}
  </header>
  );
};
