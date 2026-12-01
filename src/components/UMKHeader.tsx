import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Home, 
  Briefcase, 
  Building2, 
  Menu,
  X,
  LogOut, 
  User, 
  ShieldCheck, 
  Store, 
  LogIn, 
  Clock,
  Bell,
  Sun,
  Moon,
  ChevronsLeft,
  ChevronsRight,
  GraduationCap,
  MoreVertical,
  Coins,
  Award,
  Network,
  Users,
  FileCheck,
  LayoutDashboard,
  Calendar,
  Sparkles,
  Search,
  ExternalLink,
  Check,
  Newspaper,
  MessagesSquare,
  MapPin,
  ClipboardCheck,
  BarChart3,
  Sliders,
  FileText,
  ShoppingBag,
  MessageCircle,
  Compass,
  Megaphone,
  CalendarDays,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { NotificationDropdown } from './NotificationDropdown';
import { KBeliaLogo } from './KBeliaLogo';
import { showToast } from './ToastNotification';
import { DashboardRole, getRoleTheme } from '../utils/roleTheme';
import { CapsuleSlot, BusinessListing, YouthProgram, MerchantSubTab, AdminSubTab, MentorSubTab } from '../types';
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

export type UMKTab = 
  | 'home' 
  | 'academic' 
  | 'hepa' 
  | 'ceed' 
  | 'events' 
  | 'b2b' 
  | 'calculator' 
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
  onOpenBooking?: () => void;
  slots?: CapsuleSlot[];
  businesses?: BusinessListing[];
  programs?: YouthProgram[];
  onSelectSlot?: (slot: CapsuleSlot) => void;
  onSelectBusiness?: (biz: BusinessListing) => void;
  onOpenGrantModal?: (title?: string, amount?: string) => void;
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
  slots = [],
  businesses = [],
  programs = [],
  onSelectSlot,
  onSelectBusiness,
  onOpenGrantModal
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

  const isEn = language === 'en';
  const searchResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return null;

    // Mentors are strictly isolated from Youth Kiosk/Directory/Grant-Application search results
    if (isMentor) {
      const mentorQuickLinks = [
        {
          id: 'overview' as MentorSubTab,
          label: isEn ? 'Mentor Dashboard' : 'Papan Pemuka Mentor',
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
      return { matchedSlots: [], matchedBiz: [], matchedProg: [], mentorQuickLinks, totalCount: mentorQuickLinks.length };
    }

    const matchedSlots = (slots || []).filter(s =>
      (s.name && s.name.toLowerCase().includes(q)) ||
      (s.code && s.code.toLowerCase().includes(q)) ||
      (s.district && s.district.toLowerCase().includes(q)) ||
      (s.hubLocation && s.hubLocation.toLowerCase().includes(q))
    ).slice(0, 3);

    const matchedBiz = (businesses || []).filter(b =>
      (b.businessName && b.businessName.toLowerCase().includes(q)) ||
      (b.ownerName && b.ownerName.toLowerCase().includes(q)) ||
      (b.category && b.category.toLowerCase().includes(q)) ||
      (b.district && b.district.toLowerCase().includes(q))
    ).slice(0, 3);

    const matchedProg = (programs || []).filter(p =>
      (p.title && p.title.toLowerCase().includes(q)) ||
      (p.category && p.category.toLowerCase().includes(q))
    ).slice(0, 3);

    const totalCount = matchedSlots.length + matchedBiz.length + matchedProg.length;
    return { matchedSlots, matchedBiz, matchedProg, mentorQuickLinks: [], totalCount };
  }, [globalSearch, slots, businesses, programs, isMentor, isEn]);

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
  const avatarSrc = userProfile?.avatarUrl || user?.photoURL || (isAdmin 
    ? '/assets/generated/avatar_admin_kelantan_1793924251898.jpg' 
    : userProfile?.role === 'mentor' 
      ? '/assets/generated/avatar_mentor_umk_1793924250411.jpg' 
      : '/assets/generated/avatar_youth_male_1793924250192.jpg');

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
    () => (businesses || []).find(b => b.ownerId === user?.uid || (user?.email && b.ownerEmail === user.email)),
    [businesses, user?.uid, user?.email]
  );

  const roleDetails = useMemo(() => {
    if (isAdmin) {
      return {
        sectionTitle: language === 'en' ? 'Administration Details' : 'Maklumat Pentadbiran',
        rows: [
          {
            label: isEn ? 'Department' : 'Jabatan / Bahagian',
            value: userProfile?.department || (isEn ? 'KBelia Kelantan Secretariat' : 'Urus Setia KBelia Kelantan'),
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
            label: isEn ? 'Agency / Institution' : 'Agensi / Institusi',
            value:
              userProfile?.institution ||
              userProfile?.department ||
              (isEn ? 'Entrepreneur Hub / Industry Partner' : 'Hab Usahawan / Rakan Industri'),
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
          label: language === 'en' ? 'SSM Status / Number' : 'Status / Nombor SSM',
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
          <Tooltip side="bottom" content={isEn ? 'KBelia — Back to Home' : 'KBelia — Kembali ke Laman Utama'}>
            <button
              id="kbelia-logo-btn"
              type="button"
              onClick={() => setActiveTab(user ? 'home' : 'landing')}
              className={`flex items-center gap-2.5 hover:opacity-95 transition-opacity text-left shrink-0 cursor-pointer ${isSidebarCollapsed ? 'justify-center' : ''}`}
              aria-label={isEn ? 'KBelia — Back to Home' : 'KBelia — Kembali ke Laman Utama'}
            >
              <KBeliaLogo size="sm" showWordmark={false} />

              {!isSidebarCollapsed && (
                <div className="leading-tight">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-base font-bold tracking-tight text-black dark:text-white">
                      KBelia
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
                    placeholder={t('search_global_ph') || 'Masukkan kata kunci carian'}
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
                            <div className="space-y-0.5">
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

                        {/* Kiosks results (Admin monitoring or Youth booking) */}
                        {searchResults.matchedSlots.length > 0 && (
                          <div>
                            <div className="text-[0.8125rem] kbelia-small-caps text-black dark:text-white/80 px-2 mb-1 flex items-center gap-1.5">
                              <Building2 className="w-3.5 h-3.5" />
                              <span>{t('search_results_kiosks')}</span>
                            </div>
                            <div className="space-y-0.5">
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
                            <div className="space-y-0.5">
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
                            <div className="space-y-0.5">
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
                  <div className="py-2.5 px-2 text-[0.8125rem] text-black/75 dark:text-white/80">
                    {isMentor
                      ? isEn
                        ? 'Search Mentor Portal modules such as sessions, endorsements, log, or profile.'
                        : 'Taip modul Portal Mentor seperti sesi, perakuan, log atau profil.'
                      : isEn
                      ? 'Type a kiosk name, entrepreneur business, or grant for quick search.'
                      : 'Taip nama kiosk, produk usahawan, atau geran untuk carian pantas.'}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Theme Mode Selector Dropdown */}
          <div ref={themeDropdownRef} className="relative">
            <Tooltip side="bottom" content={isEn ? 'Choose Theme Mode (Light / Dark)' : 'Pilih Mod Tema (Cerah / Gelap)'} disabled={themeDropdownOpen}>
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
          <NotificationDropdown onNavigateTab={(tab) => setActiveTab(tab as UMKTab)} />

            {/* Small Screen 3-Dots Overflow Menu */}
            <div className="relative md:hidden">
              <Tooltip side="bottom" content={isEn ? 'More Navigation Options' : 'Pilihan Navigasi Lanjut'} disabled={mobileMenuOpen}>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                    mobileMenuOpen 
                      ? 'bg-amber-50 text-black border-amber-300 dark:bg-slate-800 dark:text-white/75 dark:border-amber-400' 
                      : 'text-black dark:text-white hover:text-black hover:bg-amber-50 dark:hover:bg-slate-800 border-slate-300 dark:border-slate-600 dark:hover:text-white'
                  }`}
                  aria-label={isEn ? 'Small screen navigation menu' : 'Menu navigasi skrin kecil'}
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
              </Tooltip>

              {mobileMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-300 dark:border-slate-600 p-2.5 z-50 animate-popover-enter">
                  <div className="text-[0.8125rem] kbelia-small-caps text-black/75 dark:text-white/80 px-2.5 py-1 mb-1">
                    {t('nav_quick_nav')}
                  </div>
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => { setActiveTab('home'); setMobileMenuOpen(false); }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left transition-colors cursor-pointer ${
                        activeTab === 'home' 
                          ? 'bg-blue-50 dark:bg-blue-950/60 text-black dark:text-white border border-blue-200 dark:border-blue-800/70' 
                          : 'text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      <Home className="w-4 h-4 text-black dark:text-white/75" />
                      <span>{t('nav_portal_main')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => { setActiveTab('news'); setMobileMenuOpen(false); }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left transition-colors cursor-pointer ${
                        activeTab === 'news' 
                          ? 'bg-amber-50 dark:bg-amber-950/60 text-black dark:text-white border border-amber-200 dark:border-amber-800/70' 
                          : 'text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      <Newspaper className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                      <span className="truncate">{isEn ? 'News & Announcements' : 'Berita & Pengumuman'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => { setActiveTab('community'); setMobileMenuOpen(false); }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left transition-colors cursor-pointer ${
                        activeTab === 'community' 
                          ? 'bg-blue-50 dark:bg-blue-950/60 text-black dark:text-white border border-blue-200 dark:border-blue-800/70' 
                          : 'text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700'
                      }`}
                    >
                      <MessagesSquare className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                      <span className="truncate">{isEn ? 'Entrepreneur Community' : 'Komuniti Usahawan'}</span>
                    </button>

                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('admin'); onSelectAdminSubTab?.('queue'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <LayoutDashboard className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{isEn ? 'Admin Dashboard' : 'Papan Pemuka Pentadbir'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('admin'); onSelectAdminSubTab?.('bookings'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Clock className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Kiosk Applications' : 'Permohonan Kiosk'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('admin'); onSelectAdminSubTab?.('slots'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Building2 className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Kiosk Slot Management' : 'Pengurusan Slot Kiosk'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('academic'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <MapPin className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Kiosk Monitoring' : 'Pemantauan Kiosk'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('ceed'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Award className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Youth Grants & Programs' : 'Geran & Program Belia'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('admin'); onSelectAdminSubTab?.('programs'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Network className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Manage Grants & Programs' : 'Urus Geran & Program'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('admin'); onSelectAdminSubTab?.('mentors'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <GraduationCap className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Mentor Panel' : 'Senarai Panel Mentor'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('admin'); onSelectAdminSubTab?.('events'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Calendar className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Manage Events' : 'Urus Acara & Karnival'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('admin'); onSelectAdminSubTab?.('businesses'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Store className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Registered Entrepreneurs' : 'Senarai Usahawan'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('hepa'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <ClipboardCheck className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Entrepreneur Directory' : 'Direktori Usahawan'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('admin'); onSelectAdminSubTab?.('b2b'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Megaphone className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Manage B2B Suppliers' : 'Urus Pembekal B2B'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('admin'); onSelectAdminSubTab?.('news'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Newspaper className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Manage Portal News' : 'Urus Berita Portal'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('admin'); onSelectAdminSubTab?.('users'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Users className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'User Management' : 'Pengurusan Pengguna'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('admin'); onSelectAdminSubTab?.('settings'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Sliders className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Portal Operations' : 'Tetapan Operasi'}</span>
                        </button>
                      </>
                    )}

                    {isMentor && (
                      <>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('mentor'); onSelectMentorSubTab?.('overview'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <LayoutDashboard className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{isEn ? 'Mentor Dashboard' : 'Papan Pemuka Mentor'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('mentor'); onSelectMentorSubTab?.('sessions'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Calendar className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Advisory Sessions' : 'Sesi Bimbingan'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('mentor'); onSelectMentorSubTab?.('mentees'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Users className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Assigned Entrepreneurs' : 'Usahawan Bimbingan'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('mentor'); onSelectMentorSubTab?.('logbook'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <FileText className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Session Logbook' : 'Rekod Sesi Bimbingan'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('mentor'); onSelectMentorSubTab?.('schedule'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <CalendarDays className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Advisory Schedule' : 'Jadual Bimbingan'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('mentor'); onSelectMentorSubTab?.('readiness'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <ClipboardCheck className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Grant Eligibility Check' : 'Semakan Kelayakan Geran'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('mentor'); onSelectMentorSubTab?.('endorsements'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Award className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Grant Endorsements' : 'Surat Sokongan Geran'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('mentor'); onSelectMentorSubTab?.('impact'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <BarChart3 className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Advisory Report' : 'Laporan Bimbingan'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('mentor'); onSelectMentorSubTab?.('profile'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Sliders className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Mentor Profile' : 'Profil Mentor'}</span>
                        </button>
                      </>
                    )}

                    {!isAdmin && userProfile?.role !== 'mentor' && (
                      <>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('merchant'); if (onSelectMerchantSubTab) onSelectMerchantSubTab('overview'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <LayoutDashboard className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{isEn ? 'Entrepreneur Dashboard' : 'Papan Pemuka Usahawan'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('academic'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Building2 className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Youth Kiosks' : 'Kiosk Belia'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('merchant'); if (onSelectMerchantSubTab) onSelectMerchantSubTab('cashflow'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Coins className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Daily Sales Log' : 'Rekod Jualan Harian'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('merchant'); if (onSelectMerchantSubTab) onSelectMerchantSubTab('profile'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Store className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Business Profile' : 'Profil Perniagaan'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('merchant'); if (onSelectMerchantSubTab) onSelectMerchantSubTab('products'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <ShoppingBag className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Product Catalog' : 'Katalog Produk'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('merchant'); if (onSelectMerchantSubTab) onSelectMerchantSubTab('vault'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <FileCheck className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Official Documents' : 'Dokumen Rasmi'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('merchant'); if (onSelectMerchantSubTab) onSelectMerchantSubTab('card'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <MessageCircle className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Digital Business Card' : 'Kad Digital Perniagaan'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('ceed'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Award className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Youth Grants & Programs' : 'Geran & Program Belia'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('mentorship'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <GraduationCap className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Mentor Advisory' : 'Bimbingan Mentor'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('b2b'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Network className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'B2B Supplier Network' : 'Rangkaian Pembekal B2B'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('events'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Calendar className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Events & Carnivals' : 'Acara & Karnival'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setActiveTab('hepa'); setMobileMenuOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-left text-black dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <Compass className="w-4 h-4 text-black dark:text-white/75 shrink-0" />
                          <span className="truncate">{language === 'en' ? 'Entrepreneur Directory' : 'Direktori Usahawan'}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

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
                        className="w-full h-full object-cover aspect-square"
                      />
                    ) : (
                      <span className={`w-full h-full flex items-center justify-center text-[0.7rem] font-bold ${profileTriggerTone.fallback}`}>
                        {avatarInitials}
                      </span>
                    )}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900"
                  />
                </span>

                <span className="hidden sm:flex flex-col items-start text-left min-w-0">
                  <span className="text-[0.8125rem] font-semibold text-slate-900 dark:text-white max-w-[135px] lg:max-w-[175px] truncate leading-tight">
                    {displayName}
                  </span>
                  <span className={`text-[0.6875rem] font-semibold leading-tight mt-0.5 truncate max-w-[135px] lg:max-w-[175px] ${roleTheme.accentTextClass}`}>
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
                <div className={`absolute right-0 mt-2 w-76 sm:w-80 max-w-[calc(100vw-1.5rem)] max-h-[calc(100vh-5rem)] overflow-y-auto rounded-2xl shadow-2xl border divide-y z-50 animate-popover-enter ${roleTheme.surfaceClass} ${roleTheme.dividerClass}`}>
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
                            className="w-full h-full object-cover aspect-square"
                          />
                        ) : (
                          <span className={`w-full h-full flex items-center justify-center text-sm font-bold ${profileTriggerTone.fallback}`}>
                            {avatarInitials}
                          </span>
                        )}
                      </div>
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-slate-900 dark:text-white leading-snug truncate">
                          {displayName}
                        </span>
                        <ShieldCheck className={`w-4 h-4 shrink-0 ${roleTheme.accentTextClass}`} />
                      </div>
                      <div className="text-xs text-slate-600 dark:text-stone-400 truncate mt-0.5">
                        {user.email}
                      </div>
                      <div className="mt-1.5 inline-flex items-center gap-1.5 text-[0.75rem] font-semibold">
                        <span className={roleTheme.accentTextClass}>{roleLabel}</span>
                        <span className="text-slate-400 dark:text-slate-500">•</span>
                        <span className="inline-flex items-center gap-1 text-slate-600 dark:text-stone-400 font-medium">
                          <Clock className="w-3 h-3 shrink-0" />
                          <span>{isDemoSession ? (isEn ? 'Demo Sandbox' : 'Mod Demo Ujian') : t('active_session')}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Ringkasan Maklumat Ringkas */}
                  <div className="px-4 py-3 space-y-1.5">
                    <div className="text-[0.7rem] font-bold uppercase tracking-wider text-slate-500 dark:text-stone-400">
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
                  <div className="p-2 space-y-0.5">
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
                          ? language === 'en'
                            ? 'Admin Dashboard'
                            : 'Papan Pemuka Pentadbir'
                          : isMentor
                          ? language === 'en'
                            ? 'Mentor Profile'
                            : 'Profil Mentor'
                          : language === 'en'
                          ? 'Business Profile'
                          : 'Profil Perniagaan'}
                      </span>
                    </button>

                    <button
                      id="kbelia-dropdown-settings-btn"
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        setActiveTab('settings');
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm font-semibold rounded-xl text-left transition-colors cursor-pointer ${
                        activeTab === 'settings'
                          ? roleTheme.activeNavClass
                          : 'text-slate-800 dark:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.05]'
                      }`}
                    >
                      <User className="w-4 h-4 shrink-0" />
                      <span>
                        {language === 'en' ? 'Account Settings' : 'Tetapan Akaun'}
                      </span>
                    </button>

                    {/* QUICK ROLE SWITCHER STRICTLY RESTRICTED TO ISOLATED DEMO SESSIONS */}
                    {isDemoSession && (
                      <div className="pt-2 px-2 pb-1">
                        <div className="text-[0.75rem] font-semibold text-slate-500 dark:text-stone-400 mb-1.5 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Demo Sandbox Mode' : 'Mod Demo Ujian'}</span>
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
            aria-label={t('close') || 'Tutup'}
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
