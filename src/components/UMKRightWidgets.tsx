import React from 'react';
import { MessageSquare } from 'lucide-react';
import { UMKTab } from './UMKHeader';
import { CapsuleSlot, BusinessListing, YouthProgram } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { CardHeaderSvgEmblem } from './PortalSvgArtwork';

interface UMKRightWidgetsProps {
  setActiveTab: (tab: UMKTab) => void;
  onOpenBooking: () => void;
  slots?: CapsuleSlot[];
  businesses?: BusinessListing[];
  programs?: YouthProgram[];
}

export const UMKRightWidgets: React.FC<UMKRightWidgetsProps> = ({
  onOpenBooking,
}) => {
  const { isAdmin, isMentor } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const dashboardRole = getDashboardRole(isAdmin, isMentor);
  const roleTheme = getRoleTheme(dashboardRole);
  const waHref = `https://wa.me/601155552026?text=${encodeURIComponent(
    isEn
      ? 'Hello K-Belia Admin, I would like to inquire about kiosk rentals'
      : 'Salam Admin K-Belia, saya ingin bertanya berkaitan sewaan kiosk niaga'
  )}`;
  return (
    <div className="space-y-4 w-full min-w-0">
      {/* 1. PENGUMUMAN RASMI (ALERT BOX) */}
      <div
        style={{ '--stagger': 1 } as React.CSSProperties}
        className="animate-dashboard-card kbelia-motion-active-edge bg-white dark:bg-slate-800 rounded-2xl border border-slate-300 dark:border-slate-600 p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md w-full min-w-0 overflow-hidden"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5 text-sm font-bold text-black dark:text-white">
            <CardHeaderSvgEmblem kind="announcementBell" role="belia" className="w-8 h-8 shrink-0" />
            <span>{isEn ? 'Official Announcement' : 'Pengumuman Rasmi'}</span>
          </div>
        </div>

        <div className={`p-3.5 rounded-xl border text-left ${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass}`}>
          <div className="text-sm font-bold text-black dark:text-white">
            {isEn ? 'Modular Kiosk Intake' : 'Pengambilan Kiosk Modular'}
          </div>
          <p className="text-[0.875rem] text-black dark:text-white mt-1 leading-relaxed">
            {isEn
              ? 'Applications are open for prime hubs in Kota Bharu, Bachok, Kubang Kerian & Jeli.'
              : 'Permohonan dibuka untuk lokasi tumpuan Kota Bharu, Bachok, Kubang Kerian & Jeli.'}
          </p>
          <div
            className="mt-2.5 flex items-center gap-1 text-[0.8125rem] font-bold text-black dark:text-white/75 cursor-pointer hover:underline"
            onClick={onOpenBooking}
          >
            <span>{isEn ? 'Fill Application Form →' : 'Isi Borang Permohonan →'}</span>
          </div>
        </div>
      </div>

      {/* 3. KHIDMAT BANTUAN & WHATSAPP URUSETIA */}
      <div
        style={{ '--stagger': 2 } as React.CSSProperties}
        className="animate-dashboard-card bg-white dark:bg-slate-800 rounded-2xl border border-slate-300 dark:border-slate-600 p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md w-full min-w-0 overflow-hidden"
      >
        <div className="flex items-center gap-2.5 text-sm font-bold text-black dark:text-white mb-2.5">
          <CardHeaderSvgEmblem kind="helpdesk" role="mentor" className="w-8 h-8 shrink-0" />
          <span>{isEn ? 'K-Belia Helpdesk' : 'Khidmat Bantuan K-Belia'}</span>
        </div>
        <p className="text-[0.875rem] text-black dark:text-white leading-relaxed mb-3">
          {isEn
            ? 'For inquiries regarding kiosk rentals, application approval, or grant support:'
            : 'Sebarang pertanyaan berkaitan sewaan kiosk, kelulusan borang atau bantuan geran:'}
        </p>

        <div className="space-y-2.5">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className={`w-full py-2.5 px-3 text-sm inline-flex items-center justify-center gap-2 shadow-2xs ${roleTheme.primaryButtonClass}`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>{isEn ? 'WhatsApp Secretariat' : 'WhatsApp Urusetia'}</span>
          </a>

          <div className="pt-2.5 border-t border-slate-300 dark:border-slate-600 flex items-center justify-between text-[0.8125rem] text-black dark:text-white">
            <span>{isEn ? 'Office Line:' : 'Talian Pejabat:'}</span>
            <span className="font-bold font-mono tabular-nums text-black dark:text-white">09-771 2000</span>
          </div>
          <div className="text-[0.8125rem] text-black/70 dark:text-white/75 text-right">
            {isEn ? 'Sun – Thu (8:30 AM – 4:30 PM)' : 'Ahad – Khamis (8.30 pg – 4.30 ptg)'}
          </div>
        </div>
      </div>

    </div>
  );
};
