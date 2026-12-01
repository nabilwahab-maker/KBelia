import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { UMKTab } from './UMKHeader';
import { useLanguage } from '../context/LanguageContext';
import { AdminSubTab, MentorSubTab, MerchantSubTab } from '../types';
import { DashboardRole, getRoleTheme } from '../utils/roleTheme';
import { resolvePortalPageLabel } from '../utils/portalLabels';

interface DashboardBannerHeaderProps {
  activeTab: UMKTab;
  role: DashboardRole;
  userName?: string;
  merchantSubTab?: MerchantSubTab;
  adminSubTab?: AdminSubTab;
  mentorSubTab?: MentorSubTab;
  onNavigateHome?: () => void;
  onNavigateTab?: (tab: UMKTab) => void;
}

export const DashboardBannerHeader: React.FC<DashboardBannerHeaderProps> = ({
  activeTab,
  role,
  merchantSubTab,
  adminSubTab,
  mentorSubTab,
  onNavigateHome
}) => {
  const { language } = useLanguage();
  const isMs = language === 'ms';
  const theme = getRoleTheme(role);

  const breadcrumbLabel = resolvePortalPageLabel({
    activeTab,
    role,
    language,
    merchantSubTab,
    adminSubTab,
    mentorSubTab
  });

  return (
    <div className="w-full px-1 sm:px-2 pb-2.5 pt-0.5">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs sm:text-[0.875rem] font-medium text-slate-600 dark:text-stone-400 min-w-0 flex-wrap"
      >
        <button
          type="button"
          onClick={onNavigateHome}
          className="hover:text-slate-900 dark:hover:text-[#F5F3EE] transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 kbelia-link kbelia-trim"
        >
          <Home className="w-3.5 h-3.5 inline" />
          <span>{isMs ? 'Utama' : 'Home'}</span>
        </button>
        <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" aria-hidden="true" />
        <span className={`font-semibold tracking-tight truncate kbelia-trim ${theme.accentTextClass}`}>
          {breadcrumbLabel}
        </span>
      </nav>
    </div>
  );
};
