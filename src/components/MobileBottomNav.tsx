import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  Compass,
  Award,
  Settings,
  Calendar,
  Users,
  Clock,
  MoreHorizontal,
  X,
  Wallet,
  FileText,
  ArrowLeftRight,
  Newspaper,
  MessagesSquare,
  GraduationCap,
  MessageSquareWarning,
  Bookmark,
  BookOpen,
  BarChart3,
  RefreshCw,
  ClipboardCheck,
  UserCheck
} from 'lucide-react';
import { UMKTab } from './UMKHeader';
import { AdminSubTab, MentorSubTab, MerchantSubTab } from '../types';
import { DashboardRole, getRoleTheme } from '../utils/roleTheme';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useBookmarks } from '../hooks/useBookmarks';

interface MobileBottomNavProps {
  activeTab: UMKTab;
  setActiveTab: (tab: UMKTab) => void;
  role: DashboardRole;
  merchantSubTab?: MerchantSubTab;
  onSelectMerchantSubTab?: (sub: MerchantSubTab) => void;
  adminSubTab?: AdminSubTab;
  onSelectAdminSubTab?: (sub: AdminSubTab) => void;
  mentorSubTab?: MentorSubTab;
  onSelectMentorSubTab?: (sub: MentorSubTab) => void;
}

interface BottomNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isActive: boolean;
  onClick: () => void;
}

interface QuickDrawerTile {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  isActive?: boolean;
  tinted?: boolean;
  onClick: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
  role,
  merchantSubTab = 'overview',
  onSelectMerchantSubTab,
  adminSubTab = 'queue',
  onSelectAdminSubTab,
  mentorSubTab = 'overview',
  onSelectMentorSubTab
}) => {
  const { language } = useLanguage();
  const { user } = useAuth();
  const { totalCount: bookmarkCount } = useBookmarks(user?.uid);
  const isMs = language === 'ms';
  const roleTheme = getRoleTheme(role);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDrawerOpen]);

  const runAndClose = (fn: () => void) => {
    setIsDrawerOpen(false);
    fn();
  };

  const isSecondaryActive =
    activeTab === 'settings' ||
    activeTab === 'b2b' ||
    activeTab === 'events' ||
    activeTab === 'news' ||
    activeTab === 'community' ||
    activeTab === 'mentorship' ||
    (role === 'belia' && activeTab === 'merchant' && merchantSubTab !== 'overview') ||
    (role === 'admin' &&
      activeTab === 'admin' &&
      !['queue', 'bookings', 'slots', 'programs'].includes(adminSubTab)) ||
    (role === 'mentor' &&
      activeTab === 'mentor' &&
      !['overview', 'sessions', 'mentees', 'endorsements'].includes(mentorSubTab));

  const primaryItems: BottomNavItem[] =
    role === 'admin'
      ? [
          {
            id: 'admin-home',
            label: isMs ? 'Utama' : 'Home',
            icon: LayoutDashboard,
            isActive: activeTab === 'home' || (activeTab === 'admin' && adminSubTab === 'queue'),
            onClick: () => runAndClose(() => {
              onSelectAdminSubTab?.('queue');
              setActiveTab('admin');
            })
          },
          {
            id: 'admin-bookings',
            label: isMs ? 'Permohonan' : 'Applications',
            icon: Clock,
            isActive: activeTab === 'admin' && adminSubTab === 'bookings',
            onClick: () => runAndClose(() => {
              onSelectAdminSubTab?.('bookings');
              setActiveTab('admin');
            })
          },
          {
            id: 'admin-kiosk',
            label: 'Kiosk',
            icon: Building2,
            isActive: activeTab === 'admin' && adminSubTab === 'slots',
            onClick: () => runAndClose(() => {
              onSelectAdminSubTab?.('slots');
              setActiveTab('admin');
            })
          },
          {
            id: 'admin-grants',
            label: isMs ? 'Geran' : 'Grants',
            icon: Award,
            isActive: activeTab === 'admin' && adminSubTab === 'programs',
            onClick: () => runAndClose(() => {
              onSelectAdminSubTab?.('programs');
              setActiveTab('admin');
            })
          }
        ]
      : role === 'mentor'
        ? [
            {
              id: 'mentor-home',
              label: isMs ? 'Utama' : 'Home',
              icon: LayoutDashboard,
              isActive: activeTab === 'home' || (activeTab === 'mentor' && mentorSubTab === 'overview'),
              onClick: () => runAndClose(() => {
                onSelectMentorSubTab?.('overview');
                setActiveTab('mentor');
              })
            },
            {
              id: 'mentor-sessions',
              label: isMs ? 'Sesi' : 'Sessions',
              icon: Calendar,
              isActive: activeTab === 'mentor' && mentorSubTab === 'sessions',
              onClick: () => runAndClose(() => {
                onSelectMentorSubTab?.('sessions');
                setActiveTab('mentor');
              })
            },
            {
              id: 'mentor-mentees',
              label: isMs ? 'Usahawan' : 'Mentees',
              icon: Users,
              isActive: activeTab === 'mentor' && mentorSubTab === 'mentees',
              onClick: () => runAndClose(() => {
                onSelectMentorSubTab?.('mentees');
                setActiveTab('mentor');
              })
            },
            {
              id: 'mentor-endorsements',
              label: isMs ? 'Sokongan' : 'Endorse',
              icon: Award,
              isActive: activeTab === 'mentor' && mentorSubTab === 'endorsements',
              onClick: () => runAndClose(() => {
                onSelectMentorSubTab?.('endorsements');
                setActiveTab('mentor');
              })
            }
          ]
        : [
            {
              id: 'belia-home',
              label: isMs ? 'Utama' : 'Home',
              icon: LayoutDashboard,
              isActive: activeTab === 'home' || (activeTab === 'merchant' && merchantSubTab === 'overview'),
              onClick: () => runAndClose(() => {
                onSelectMerchantSubTab?.('overview');
                setActiveTab('merchant');
              })
            },
            {
              id: 'belia-kiosk',
              label: 'Kiosk',
              icon: Building2,
              isActive: activeTab === 'academic',
              onClick: () => runAndClose(() => setActiveTab('academic'))
            },
            {
              id: 'belia-directory',
              label: isMs ? 'Direktori' : 'Directory',
              icon: Compass,
              isActive: activeTab === 'hepa',
              onClick: () => runAndClose(() => setActiveTab('hepa'))
            },
            {
              id: 'belia-grants',
              label: isMs ? 'Geran' : 'Grants',
              icon: Award,
              isActive: activeTab === 'ceed',
              onClick: () => runAndClose(() => setActiveTab('ceed'))
            }
          ];

  const items: BottomNavItem[] = [
    ...primaryItems,
    {
      id: `${role}-more`,
      label: isMs ? 'Lagi' : 'More',
      icon: MoreHorizontal,
      isActive: isDrawerOpen || isSecondaryActive,
      onClick: () => setIsDrawerOpen((prev) => !prev)
    }
  ];

  const drawerTiles: QuickDrawerTile[] =
    role === 'admin'
      ? [
          {
            id: 'adm-dir',
            label: isMs ? 'Direktori' : 'Directory',
            icon: Compass,
            isActive: activeTab === 'admin' && adminSubTab === 'businesses',
            onClick: () => runAndClose(() => {
              onSelectAdminSubTab?.('businesses');
              setActiveTab('admin');
            })
          },
          {
            id: 'adm-users',
            label: isMs ? 'Pengguna' : 'Users',
            icon: UserCheck,
            isActive: activeTab === 'admin' && adminSubTab === 'users',
            onClick: () => runAndClose(() => {
              onSelectAdminSubTab?.('users');
              setActiveTab('admin');
            })
          },
          {
            id: 'adm-b2b',
            label: isMs ? 'Padanan B2B' : 'B2B Market',
            icon: ArrowLeftRight,
            tinted: true,
            isActive: activeTab === 'admin' && adminSubTab === 'b2b',
            onClick: () => runAndClose(() => {
              onSelectAdminSubTab?.('b2b');
              setActiveTab('admin');
            })
          },
          {
            id: 'adm-events',
            label: isMs ? 'Acara' : 'Events',
            icon: Calendar,
            isActive: activeTab === 'admin' && adminSubTab === 'events',
            onClick: () => runAndClose(() => {
              onSelectAdminSubTab?.('events');
              setActiveTab('admin');
            })
          },
          {
            id: 'adm-news',
            label: isMs ? 'Berita' : 'News',
            icon: Newspaper,
            tinted: true,
            isActive: activeTab === 'admin' && adminSubTab === 'news',
            onClick: () => runAndClose(() => {
              onSelectAdminSubTab?.('news');
              setActiveTab('admin');
            })
          },
          {
            id: 'adm-community',
            label: isMs ? 'Komuniti' : 'Community',
            icon: MessagesSquare,
            isActive: activeTab === 'community',
            onClick: () => runAndClose(() => setActiveTab('community'))
          },
          {
            id: 'adm-mentors',
            label: 'Mentor',
            icon: GraduationCap,
            isActive: activeTab === 'admin' && adminSubTab === 'mentors',
            onClick: () => runAndClose(() => {
              onSelectAdminSubTab?.('mentors');
              setActiveTab('admin');
            })
          },
          {
            id: 'adm-sync',
            label: isMs ? 'Segerak' : 'Data Sync',
            icon: RefreshCw,
            tinted: true,
            isActive: activeTab === 'admin' && adminSubTab === 'sync',
            onClick: () => runAndClose(() => {
              onSelectAdminSubTab?.('sync');
              setActiveTab('admin');
            })
          },
          {
            id: 'adm-saved',
            label: isMs ? 'Disimpan' : 'Saved',
            icon: Bookmark,
            badge: bookmarkCount > 0 ? bookmarkCount : undefined,
            isActive: false,
            onClick: () => runAndClose(() => setActiveTab('ceed'))
          }
        ]
      : role === 'mentor'
        ? [
            {
              id: 'mnt-schedule',
              label: isMs ? 'Jadual' : 'Schedule',
              icon: Calendar,
              isActive: activeTab === 'mentor' && mentorSubTab === 'schedule',
              onClick: () => runAndClose(() => {
                onSelectMentorSubTab?.('schedule');
                setActiveTab('mentor');
              })
            },
            {
              id: 'mnt-readiness',
              label: isMs ? 'Semak Geran' : 'Readiness',
              icon: ClipboardCheck,
              isActive: activeTab === 'mentor' && mentorSubTab === 'readiness',
              onClick: () => runAndClose(() => {
                onSelectMentorSubTab?.('readiness');
                setActiveTab('mentor');
              })
            },
            {
              id: 'mnt-b2b',
              label: isMs ? 'Padanan B2B' : 'B2B Market',
              icon: ArrowLeftRight,
              tinted: true,
              isActive: activeTab === 'b2b',
              onClick: () => runAndClose(() => setActiveTab('b2b'))
            },
            {
              id: 'mnt-logbook',
              label: isMs ? 'Jurnal Log' : 'Logbook',
              icon: BookOpen,
              isActive: activeTab === 'mentor' && mentorSubTab === 'logbook',
              onClick: () => runAndClose(() => {
                onSelectMentorSubTab?.('logbook');
                setActiveTab('mentor');
              })
            },
            {
              id: 'mnt-news',
              label: isMs ? 'Berita' : 'News',
              icon: Newspaper,
              tinted: true,
              isActive: activeTab === 'news',
              onClick: () => runAndClose(() => setActiveTab('news'))
            },
            {
              id: 'mnt-community',
              label: isMs ? 'Komuniti' : 'Community',
              icon: MessagesSquare,
              isActive: activeTab === 'community',
              onClick: () => runAndClose(() => setActiveTab('community'))
            },
            {
              id: 'mnt-impact',
              label: isMs ? 'Impak' : 'Impact',
              icon: BarChart3,
              isActive: activeTab === 'mentor' && mentorSubTab === 'impact',
              onClick: () => runAndClose(() => {
                onSelectMentorSubTab?.('impact');
                setActiveTab('mentor');
              })
            },
            {
              id: 'mnt-events',
              label: isMs ? 'Acara' : 'Events',
              icon: Award,
              tinted: true,
              isActive: activeTab === 'events',
              onClick: () => runAndClose(() => setActiveTab('events'))
            },
            {
              id: 'mnt-saved',
              label: isMs ? 'Disimpan' : 'Saved',
              icon: Bookmark,
              badge: bookmarkCount > 0 ? bookmarkCount : undefined,
              isActive: false,
              onClick: () => runAndClose(() => setActiveTab('ceed'))
            }
          ]
        : [
            {
              id: 'belia-cashflow',
              label: isMs ? 'Buku Tunai' : 'Cashflow',
              icon: Wallet,
              isActive: activeTab === 'merchant' && merchantSubTab === 'cashflow',
              onClick: () => runAndClose(() => {
                onSelectMerchantSubTab?.('cashflow');
                setActiveTab('merchant');
              })
            },
            {
              id: 'belia-docs',
              label: isMs ? 'Dokumen' : 'Documents',
              icon: FileText,
              isActive: activeTab === 'merchant' && merchantSubTab === 'vault',
              onClick: () => runAndClose(() => {
                onSelectMerchantSubTab?.('vault');
                setActiveTab('merchant');
              })
            },
            {
              id: 'belia-b2b',
              label: isMs ? 'Padanan B2B' : 'B2B Market',
              icon: ArrowLeftRight,
              tinted: true,
              isActive: activeTab === 'b2b',
              onClick: () => runAndClose(() => setActiveTab('b2b'))
            },
            {
              id: 'belia-events',
              label: isMs ? 'Acara' : 'Events',
              icon: Calendar,
              isActive: activeTab === 'events',
              onClick: () => runAndClose(() => setActiveTab('events'))
            },
            {
              id: 'belia-news',
              label: isMs ? 'Berita' : 'News',
              icon: Newspaper,
              tinted: true,
              isActive: activeTab === 'news',
              onClick: () => runAndClose(() => setActiveTab('news'))
            },
            {
              id: 'belia-community',
              label: isMs ? 'Komuniti' : 'Community',
              icon: MessagesSquare,
              isActive: activeTab === 'community',
              onClick: () => runAndClose(() => setActiveTab('community'))
            },
            {
              id: 'belia-mentor',
              label: 'Mentor',
              icon: GraduationCap,
              isActive: activeTab === 'mentorship',
              onClick: () => runAndClose(() => setActiveTab('mentorship'))
            },
            {
              id: 'belia-reports',
              label: isMs ? 'Aduan Kiosk' : 'Kiosk Report',
              icon: MessageSquareWarning,
              tinted: true,
              isActive: false,
              onClick: () => runAndClose(() => setActiveTab('academic'))
            },
            {
              id: 'belia-saved',
              label: isMs ? 'Disimpan' : 'Saved',
              icon: Bookmark,
              badge: bookmarkCount > 0 ? bookmarkCount : undefined,
              isActive: false,
              onClick: () => runAndClose(() => setActiveTab('ceed'))
            }
          ];

  return (
    <>
      {isDrawerOpen && (
        <div
          className="md:hidden fixed inset-0 z-40"
          role="dialog"
          aria-modal="true"
          aria-label={isMs ? 'Menu Pantas' : 'Quick Menu'}
        >
          {/* Dimmed backdrop */}
          <div
            className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px] animate-in fade-in duration-150"
            onClick={() => setIsDrawerOpen(false)}
          />

          {/* Slide-up bottom sheet sitting directly above the bottom nav bar */}
          <div
            className="absolute inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] max-h-[75dvh] overflow-y-auto rounded-t-3xl bg-white dark:bg-zinc-900 border-t border-slate-200 dark:border-zinc-700 shadow-[0_-12px_36px_rgba(15,23,42,0.18)] dark:shadow-[0_-12px_40px_rgba(0,0,0,0.6)] animate-in slide-in-from-bottom-6 duration-200 px-4 pt-3 pb-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag handle */}
            <div className="flex justify-center mb-3">
              <span aria-hidden="true" className="w-10 h-1 rounded-full bg-slate-300 dark:bg-zinc-700" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between mb-4 px-0.5">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
                {isMs ? 'Menu Pantas' : 'Quick Menu'}
              </h2>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                aria-label={isMs ? 'Tutup menu pantas' : 'Close quick menu'}
                className="w-9 h-9 rounded-full flex items-center justify-center text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 3-Column Icon Tile Grid */}
            <div className="grid grid-cols-3 gap-2.5">
              {drawerTiles.map((tile) => {
                const TileIcon = tile.icon;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={tile.onClick}
                    className={`relative flex flex-col items-center justify-center gap-1.5 min-h-[84px] px-2 py-3 rounded-2xl border transition-all cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 ${
                      tile.isActive
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                        : tile.tinted
                        ? 'bg-slate-100/80 dark:bg-zinc-800/70 border-slate-200/80 dark:border-zinc-700 text-slate-800 dark:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800'
                        : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-800 dark:text-zinc-100 hover:bg-slate-50 dark:hover:bg-zinc-800/80 shadow-2xs'
                    }`}
                  >
                    {tile.badge !== undefined && tile.badge > 0 && (
                      <span
                        aria-label={`${tile.badge} ${isMs ? 'disimpan' : 'saved'}`}
                        className="absolute top-2 right-2 min-w-[20px] h-5 px-1.5 rounded-md bg-amber-500 text-white text-[11px] font-extrabold leading-none flex items-center justify-center tabular-nums shadow-2xs"
                      >
                        {tile.badge > 99 ? '99+' : tile.badge}
                      </span>
                    )}
                    <TileIcon
                      className={`w-6 h-6 shrink-0 ${
                        tile.isActive ? roleTheme.accentTextClass : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    />
                    <span className="text-xs font-bold leading-tight text-center">
                      {tile.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Full-width Account Settings row */}
            <button
              type="button"
              onClick={() => runAndClose(() => setActiveTab('settings'))}
              className={`mt-3 w-full min-h-[48px] px-4 py-2.5 rounded-2xl border flex items-center justify-center gap-2 text-sm font-bold transition-colors cursor-pointer active:scale-[0.99] ${
                activeTab === 'settings'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                  : 'bg-slate-50 dark:bg-zinc-800/80 border-slate-200 dark:border-zinc-700 text-slate-800 dark:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800'
              }`}
            >
              <Settings className="w-4 h-4 shrink-0" />
              <span>{isMs ? 'Tetapan Akaun' : 'Account Settings'}</span>
            </button>
          </div>
        </div>
      )}

      <nav
        id="kbelia-mobile-bottom-nav"
        aria-label={isMs ? 'Navigasi pantas mudah alih' : 'Mobile quick navigation'}
        className={`md:hidden fixed bottom-0 inset-x-0 z-50 border-t backdrop-blur-md shadow-[0_-4px_20px_rgba(15,23,42,0.06)] dark:shadow-[0_-4px_24px_rgba(0,0,0,0.4)] pb-[env(safe-area-inset-bottom)] ${roleTheme.topbarBgClass}`}
      >
        <div className="grid grid-cols-5 items-stretch h-16 px-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isMoreButton = item.id.endsWith('-more');
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                aria-current={!isMoreButton && item.isActive ? 'page' : undefined}
                aria-expanded={isMoreButton ? isDrawerOpen : undefined}
                aria-haspopup={isMoreButton ? 'dialog' : undefined}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] px-1 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/30 ${
                  item.isActive
                    ? roleTheme.accentTextClass
                    : 'text-slate-600 dark:text-stone-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.isActive && (
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full kbelia-motion-nav-glow-top ${roleTheme.progressFillClass}`}
                  />
                )}
                <span
                  className={`w-9 h-7 rounded-xl flex items-center justify-center transition-colors ${
                    item.isActive ? roleTheme.activeMiniBtnClass : ''
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" />
                </span>
                <span className="text-[11px] font-semibold leading-snug tracking-tight truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default MobileBottomNav;
