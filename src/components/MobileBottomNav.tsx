import React from 'react';
import {
  LayoutDashboard,
  Building2,
  Compass,
  Award,
  Settings,
  Calendar,
  Users,
  Clock
} from 'lucide-react';
import { UMKTab } from './UMKHeader';
import { AdminSubTab, MentorSubTab, MerchantSubTab } from '../types';
import { DashboardRole, getRoleTheme } from '../utils/roleTheme';
import { useLanguage } from '../context/LanguageContext';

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
  const isMs = language === 'ms';
  const roleTheme = getRoleTheme(role);

  const items: BottomNavItem[] =
    role === 'admin'
      ? [
          {
            id: 'admin-home',
            label: isMs ? 'Utama' : 'Home',
            icon: LayoutDashboard,
            isActive: activeTab === 'home' || (activeTab === 'admin' && adminSubTab === 'queue'),
            onClick: () => {
              onSelectAdminSubTab?.('queue');
              setActiveTab('admin');
            }
          },
          {
            id: 'admin-bookings',
            label: isMs ? 'Permohonan' : 'Applications',
            icon: Clock,
            isActive: activeTab === 'admin' && adminSubTab === 'bookings',
            onClick: () => {
              onSelectAdminSubTab?.('bookings');
              setActiveTab('admin');
            }
          },
          {
            id: 'admin-kiosk',
            label: 'Kiosk',
            icon: Building2,
            isActive: activeTab === 'admin' && adminSubTab === 'slots',
            onClick: () => {
              onSelectAdminSubTab?.('slots');
              setActiveTab('admin');
            }
          },
          {
            id: 'admin-grants',
            label: isMs ? 'Geran' : 'Grants',
            icon: Award,
            isActive: activeTab === 'admin' && adminSubTab === 'programs',
            onClick: () => {
              onSelectAdminSubTab?.('programs');
              setActiveTab('admin');
            }
          },
          {
            id: 'admin-settings',
            label: isMs ? 'Tetapan' : 'Settings',
            icon: Settings,
            isActive: activeTab === 'settings',
            onClick: () => setActiveTab('settings')
          }
        ]
      : role === 'mentor'
        ? [
            {
              id: 'mentor-home',
              label: isMs ? 'Utama' : 'Home',
              icon: LayoutDashboard,
              isActive: activeTab === 'home' || (activeTab === 'mentor' && mentorSubTab === 'overview'),
              onClick: () => {
                onSelectMentorSubTab?.('overview');
                setActiveTab('mentor');
              }
            },
            {
              id: 'mentor-sessions',
              label: isMs ? 'Sesi' : 'Sessions',
              icon: Calendar,
              isActive: activeTab === 'mentor' && mentorSubTab === 'sessions',
              onClick: () => {
                onSelectMentorSubTab?.('sessions');
                setActiveTab('mentor');
              }
            },
            {
              id: 'mentor-mentees',
              label: isMs ? 'Usahawan' : 'Mentees',
              icon: Users,
              isActive: activeTab === 'mentor' && mentorSubTab === 'mentees',
              onClick: () => {
                onSelectMentorSubTab?.('mentees');
                setActiveTab('mentor');
              }
            },
            {
              id: 'mentor-endorsements',
              label: isMs ? 'Sokongan' : 'Endorse',
              icon: Award,
              isActive: activeTab === 'mentor' && mentorSubTab === 'endorsements',
              onClick: () => {
                onSelectMentorSubTab?.('endorsements');
                setActiveTab('mentor');
              }
            },
            {
              id: 'mentor-settings',
              label: isMs ? 'Tetapan' : 'Settings',
              icon: Settings,
              isActive: activeTab === 'settings',
              onClick: () => setActiveTab('settings')
            }
          ]
        : [
            {
              id: 'belia-home',
              label: isMs ? 'Utama' : 'Home',
              icon: LayoutDashboard,
              isActive: activeTab === 'home' || (activeTab === 'merchant' && merchantSubTab === 'overview'),
              onClick: () => {
                onSelectMerchantSubTab?.('overview');
                setActiveTab('merchant');
              }
            },
            {
              id: 'belia-kiosk',
              label: 'Kiosk',
              icon: Building2,
              isActive: activeTab === 'academic',
              onClick: () => setActiveTab('academic')
            },
            {
              id: 'belia-directory',
              label: isMs ? 'Direktori' : 'Directory',
              icon: Compass,
              isActive: activeTab === 'hepa',
              onClick: () => setActiveTab('hepa')
            },
            {
              id: 'belia-grants',
              label: isMs ? 'Geran' : 'Grants',
              icon: Award,
              isActive: activeTab === 'ceed',
              onClick: () => setActiveTab('ceed')
            },
            {
              id: 'belia-settings',
              label: isMs ? 'Tetapan' : 'Settings',
              icon: Settings,
              isActive: activeTab === 'settings',
              onClick: () => setActiveTab('settings')
            }
          ];

  return (
    <nav
      id="kbelia-mobile-bottom-nav"
      aria-label={isMs ? 'Navigasi pantas mudah alih' : 'Mobile quick navigation'}
      className={`md:hidden fixed bottom-0 inset-x-0 z-40 border-t backdrop-blur-md shadow-[0_-4px_20px_rgba(15,23,42,0.06)] dark:shadow-[0_-4px_24px_rgba(0,0,0,0.4)] pb-[env(safe-area-inset-bottom)] ${roleTheme.topbarBgClass}`}
    >
      <div className="grid grid-cols-5 items-stretch h-16 px-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-current={item.isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] px-1 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/30 ${
                item.isActive
                  ? roleTheme.accentTextClass
                  : 'text-slate-600 dark:text-stone-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.isActive && (
                <span
                  aria-hidden="true"
                  className={`absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full ${roleTheme.progressFillClass}`}
                />
              )}
              <span
                className={`w-9 h-7 rounded-xl flex items-center justify-center transition-colors ${
                  item.isActive ? roleTheme.activeMiniBtnClass : ''
                }`}
              >
                <Icon className="w-[18px] h-[18px]" />
              </span>
              <span className="text-[11px] font-semibold leading-none tracking-tight truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;
