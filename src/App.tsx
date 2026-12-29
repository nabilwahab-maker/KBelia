import React, { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react';
import { MotionConfig } from 'motion/react';
import { TooltipGroupProvider } from './components/MotionPrimitives';
import { 
  collection, 
  doc,
  limit,
  onSnapshot,
  query,
  where
} from 'firebase/firestore';
import { auth, db, isFirestoreNetworkError, reportFirestoreOffline, reportFirestoreOnline } from './lib/firebase';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ConfirmDeleteProvider } from './context/ConfirmDeleteContext';
import { useTheme } from './context/ThemeContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { 
  BusinessListing, 
  CapsuleBooking, 
  CapsuleSlot, 
  SlotStatus,
  ProductItem, 
  YouthProgram,
  GrantApplication,
  MentorProfile,
  MentorshipRegistration,
  KioskDailySale,
  MaintenanceTicket,
  PortalSettings,
  PortalNews,
  CommunityPost,
  CommunityReply,
  GrantEndorsement,
  ProgramRegistration,
  MerchantSubTab,
  AdminSubTab,
  MentorSubTab,
  KelantanDistrict
} from './types';
import { 
  INITIAL_BUSINESSES, 
  INITIAL_CAPSULE_SLOTS, 
  INITIAL_PRODUCTS, 
  INITIAL_PROGRAMS,
  normalizeCapsuleSlot,
  normalizeLegacySlotName
} from './data/seedData';
import { 
  INITIAL_MENTOR_PROFILES, 
  INITIAL_MENTORSHIP_REGISTRATIONS 
} from './data/mentorData';
import { INITIAL_PORTAL_NEWS } from './data/newsData';
import { INITIAL_COMMUNITY_POSTS, INITIAL_COMMUNITY_REPLIES } from './data/communityData';
import { 
  findOwnedBusiness,
  getDeletedIds, 
  isProductionAuthenticated,
  seedInitialData, 
  DEFAULT_PORTAL_SETTINGS, 
  loadLocalPortalSettings,
  loadLocalDemoNews,
  loadLocalDemoCommunityPosts,
  loadLocalDemoCommunityReplies,
  saveMentorshipRegistrationRecord,
  saveMentorProfileRecord,
  subscribeProgramRegistrations,
  updateGrantApplicationStatus,
  getSeededDemoCashflowRecords
} from './services/dataService';
import { emitAdminOrMentorNotification } from './services/notificationStore';
import {
  mergeUniqueById,
  subscribeCrossTabSync,
  subscribeDemoSyncCollection
} from './services/realtimeSync';
import {
  LIFELIKE_CAPSULE_BOOKINGS,
  LIFELIKE_GRANT_APPLICATIONS,
  LIFELIKE_GRANT_ENDORSEMENTS,
  LIFELIKE_MAINTENANCE_TICKETS
} from './data/lifelikeSeedDataset';
import {
  cleanResetAndReseedDatabase,
  ensureDemoFirebaseSeeded,
  hasCleanResetSentinel,
  subscribePortalMedia,
  syncMissingAndDedupeImagesToFirebase
} from './services/firebaseMediaAndSeedService';
import {
  getUniqueDemoAvatarUrl,
  inferKioskImageByContext,
  isLegacyAvatarUrl,
  isLegacyProductSlotImage
} from './utils/visualAssets';
import { UMKHeader, UMKTab } from './components/UMKHeader';
import { UMKSidebar } from './components/UMKSidebar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { UMKHomeFeed } from './components/UMKHomeFeed';
import { UMKRightWidgets } from './components/UMKRightWidgets';
import { DashboardBannerHeader } from './components/DashboardBannerHeader';
import { PageSkeleton } from './components/PageSkeleton';
import { LoginPage } from './components/LoginPage';
import { RegisterPage } from './components/RegisterPage';
import { LandingPage } from './components/LandingPage';
import type { KioskPageView } from './components/KioskBookingPage';
import { getRoleTheme } from './utils/roleTheme';
import { LoginModal } from './components/LoginModal';
import { isBookingPaid } from './components/KioskOnlinePaymentPanel';

const isDynamicImportError = (error: unknown): boolean => {
  const msg = error instanceof Error ? error.message : String(error || '');
  return (
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('Loading chunk') ||
    msg.includes('error loading dynamically imported module')
  );
};

const lazyWithRetry = <T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>
) =>
  lazy(async () => {
    const retryDelays = [250, 700];
    let lastError: unknown;
    for (let attempt = 0; attempt <= retryDelays.length; attempt++) {
      try {
        return await factory();
      } catch (error) {
        lastError = error;
        if (!isDynamicImportError(error)) {
          throw error;
        }
        if (attempt < retryDelays.length) {
          await new Promise((resolve) => setTimeout(resolve, retryDelays[attempt]));
        }
      }
    }

    // One-shot safe reload if dev server restarted or chunk hash went stale
    if (typeof window !== 'undefined') {
      try {
        const key = 'kbelia_chunk_reload_at';
        const lastReload = Number(sessionStorage.getItem(key) || '0');
        if (!lastReload || Date.now() - lastReload > 15000) {
          sessionStorage.setItem(key, String(Date.now()));
          window.location.reload();
          return new Promise<{ default: T }>(() => {});
        }
      } catch {
        // Ignore sessionStorage restrictions
      }
    }

    throw lastError;
  });

const CapsuleGrid = lazyWithRetry(() => import('./components/CapsuleGrid').then((m) => ({ default: m.CapsuleGrid })));
const DirectorySection = lazyWithRetry(() => import('./components/DirectorySection').then((m) => ({ default: m.DirectorySection })));
const ProgramsSection = lazyWithRetry(() => import('./components/ProgramsSection').then((m) => ({ default: m.ProgramsSection })));
const EventsSection = lazyWithRetry(() => import('./components/EventsSection').then((m) => ({ default: m.EventsSection })));
const B2BMarketSection = lazyWithRetry(() => import('./components/B2BMarketSection').then((m) => ({ default: m.B2BMarketSection })));
const MerchantPortal = lazyWithRetry(() => import('./components/MerchantPortal').then((m) => ({ default: m.MerchantPortal })));
const MentorPortal = lazyWithRetry(() => import('./components/MentorPortal').then((m) => ({ default: m.MentorPortal })));
const AdminDashboard = lazyWithRetry(() => import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));
const NewsPage = lazyWithRetry(() => import('./components/NewsPage').then((m) => ({ default: m.NewsPage })));
const CommunityPage = lazyWithRetry(() => import('./components/CommunityPage').then((m) => ({ default: m.CommunityPage })));
const SettingsPage = lazyWithRetry(() => import('./components/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const KioskBookingPage = lazyWithRetry(() => import('./components/KioskBookingPage').then((m) => ({ default: m.KioskBookingPage })));
const MentorshipPage = lazyWithRetry(() => import('./components/MentorshipPage').then((m) => ({ default: m.MentorshipPage })));

const CapsuleTenantDetailModal = lazyWithRetry(() => import('./components/CapsuleTenantDetailModal').then((m) => ({ default: m.CapsuleTenantDetailModal })));
const BusinessDetailModal = lazyWithRetry(() => import('./components/BusinessDetailModal').then((m) => ({ default: m.BusinessDetailModal })));
const GrantModal = lazyWithRetry(() => import('./components/GrantModal').then((m) => ({ default: m.GrantModal })));
const OfferLetterModal = lazyWithRetry(() => import('./components/OfferLetterModal').then((m) => ({ default: m.OfferLetterModal })));
const DigitalTenancyAgreementModal = lazyWithRetry(() => import('./components/DigitalTenancyAgreementModal').then((m) => ({ default: m.DigitalTenancyAgreementModal })));
const PublicVerificationModal = lazyWithRetry(() => import('./components/PublicVerificationModal').then((m) => ({ default: m.PublicVerificationModal })));
const ApplicationStatusDocumentsModal = lazyWithRetry(() => import('./components/ApplicationStatusDocumentsModal').then((m) => ({ default: m.ApplicationStatusDocumentsModal })));
const KioskCashflowModal = lazyWithRetry(() => import('./components/KioskCashflowModal').then((m) => ({ default: m.KioskCashflowModal })));
const MicroLearningAcademyModal = lazyWithRetry(() => import('./components/MicroLearningAcademyModal').then((m) => ({ default: m.MicroLearningAcademyModal })));
const KioskMaintenanceModal = lazyWithRetry(() => import('./components/KioskMaintenanceModal').then((m) => ({ default: m.KioskMaintenanceModal })));
const YouthB2BNetworkModal = lazyWithRetry(() => import('./components/YouthB2BNetworkModal').then((m) => ({ default: m.YouthB2BNetworkModal })));
const YouthEventsCalendarModal = lazyWithRetry(() => import('./components/YouthEventsCalendarModal').then((m) => ({ default: m.YouthEventsCalendarModal })));
import { PrintFallbackModal } from './components/PrintFallbackModal';
import { SessionTimeoutModal } from './components/SessionTimeoutModal';
import { ToastContainer, showToast } from './components/ToastNotification';
import { TopProgressBar, triggerTopNavigationProgress } from './components/TopProgressBar';
import { AppErrorBoundary } from './components/ErrorRetryPanel';
import { AccessDeniedView } from './components/AccessDeniedView';
import { KBeliaLogo } from './components/KBeliaLogo';
import {
  getRequestedAdminRouteLabel,
  isAdminRouteRequest,
  logRbacGuardBlock,
  resetUrlToRoot,
  syncAdminUrl
} from './utils/rbacRouteGuard';
import { 
  Building2, 
  Store, 
  Award, 
  GraduationCap,
  ShieldCheck
} from 'lucide-react';

function MainApp() {
  const { user, userProfile, firebaseAuthUid, isAdmin, isMentor, isYouth: isAuthenticatedYouth, loading: authLoading, logout } = useAuth();
  const { t, language } = useLanguage();
  const isYouth = !isAdmin && !isMentor;
  const { theme } = useTheme();

  // Direct URL RBAC guard state (/admin, /admin/*, ?tab=admin, #admin)
  const [adminRouteRequested, setAdminRouteRequested] = useState<boolean>(() =>
    typeof window !== 'undefined' ? isAdminRouteRequest(window.location) : false
  );
  const [requestedAdminPath, setRequestedAdminPath] = useState<string>(() =>
    typeof window !== 'undefined' ? getRequestedAdminRouteLabel(window.location) : '/admin'
  );
  const lastLoggedRbacKeyRef = useRef<string | null>(null);

  // Default to 'landing' page unless an authorized Admin explicitly opened /admin
  const [activeTab, setActiveTab] = useState<UMKTab>('landing');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  // Youth Merchant, Admin, and Mentor Sub-Navigation States
  const [merchantSubTab, setMerchantSubTab] = useState<MerchantSubTab>('overview');
  const [adminSubTab, setAdminSubTab] = useState<AdminSubTab>('queue');
  const [mentorSubTab, setMentorSubTab] = useState<MentorSubTab>('overview');
  const [kioskPageView, setKioskPageView] = useState<KioskPageView>('browse');

  const [isPageSkeletonVisible, setIsPageSkeletonVisible] = useState(false);
  const [skeletonTransitionKey, setSkeletonTransitionKey] = useState('home');
  const mainScrollRef = useRef<HTMLElement>(null);
  const skeletonTimerRef = useRef<number | null>(null);

  const triggerSkeletonTransition = useCallback((targetTab: UMKTab, overrideSubTab?: string) => {
    if (skeletonTimerRef.current !== null) {
      window.clearTimeout(skeletonTimerRef.current);
      skeletonTimerRef.current = null;
    }

    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });

    if (targetTab === 'landing' || targetTab === 'login' || targetTab === 'register') {
      setIsPageSkeletonVisible(false);
      triggerTopNavigationProgress(300);
      return;
    }

    const currentRole = isAdmin ? 'admin' : isMentor ? 'mentor' : 'belia';
    const subKey = overrideSubTab || `${adminSubTab}:${mentorSubTab}:${merchantSubTab}`;
    setSkeletonTransitionKey(`${targetTab}:${currentRole}:${subKey}:${Date.now()}`);
    setIsPageSkeletonVisible(true);
    triggerTopNavigationProgress(800);

    skeletonTimerRef.current = window.setTimeout(() => {
      setIsPageSkeletonVisible(false);
      skeletonTimerRef.current = null;
    }, 800);
  }, [isAdmin, isMentor, merchantSubTab, mentorSubTab, adminSubTab]);

  const navigateWithSkeleton = useCallback((tab: UMKTab, overrideSubTab?: string) => {
    const safeTab: UMKTab = (tab as string) === 'calculator' ? 'ceed' : tab;
    if (safeTab === 'academic' && !overrideSubTab) {
      setKioskPageView('browse');
    }
    if (safeTab === 'home' && !overrideSubTab) {
      setAdminSubTab('queue');
      setMentorSubTab('overview');
      setMerchantSubTab('overview');
    }
    setActiveTab(safeTab);
    if (isAdmin) {
      if (safeTab === 'admin') {
        setAdminRouteRequested(true);
        setRequestedAdminPath('/admin');
        syncAdminUrl(true);
      } else {
        setAdminRouteRequested(false);
        syncAdminUrl(false);
      }
    } else if (safeTab !== 'admin') {
      setAdminRouteRequested(false);
      lastLoggedRbacKeyRef.current = null;
      resetUrlToRoot();
    }
    triggerSkeletonTransition(safeTab, overrideSubTab);
  }, [isAdmin, triggerSkeletonTransition]);

  useEffect(() => {
    return () => {
      if (skeletonTimerRef.current !== null) {
        window.clearTimeout(skeletonTimerRef.current);
      }
    };
  }, []);

  // Sync dark mode class consistently across all tabs
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Sync HTML lang dynamically (ms | en) so browser CSS auto-hyphenation uses the right dictionary
  useEffect(() => {
    document.documentElement.lang = language === 'en' ? 'en' : 'ms';
  }, [language]);

  // Reset scroll position whenever navigating tabs
  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [activeTab]);

  // Handle idle session termination: close open modals and redirect to login
  useEffect(() => {
    const handleSessionTerminated = () => {
      setIsTenantDetailModalOpen(false);
      setIsBusinessDetailModalOpen(false);
      setIsGrantModalOpen(false);
      setIsOfferLetterOpen(false);
      setIsTenancyModalOpen(false);
      setIsVerificationModalOpen(false);
      setIsStatusDocumentsModalOpen(false);
      setIsCashflowModalOpen(false);
      setIsAcademyModalOpen(false);
      setIsMaintenanceModalOpen(false);
      setIsB2BModalOpen(false);
      setIsEventsModalOpen(false);
      setIsMobileSidebarOpen(false);
      setAdminRouteRequested(false);
      lastLoggedRbacKeyRef.current = null;
      resetUrlToRoot();
      setActiveTab((prev) => (prev === 'landing' || prev === 'register' ? prev : 'login'));
    };

    const handleUserLogout = () => {
      setAdminRouteRequested(false);
      lastLoggedRbacKeyRef.current = null;
      resetUrlToRoot();
    };

    window.addEventListener('kbelia_session_terminated', handleSessionTerminated);
    window.addEventListener('kbelia_user_logout', handleUserLogout);
    return () => {
      window.removeEventListener('kbelia_session_terminated', handleSessionTerminated);
      window.removeEventListener('kbelia_user_logout', handleUserLogout);
    };
  }, []);

  // Re-evaluate /admin direct URL requests on browser Back/Forward or hash changes
  useEffect(() => {
    const handleLocationChange = () => {
      const requested = isAdminRouteRequest(window.location);
      setAdminRouteRequested(requested);
      if (requested) {
        setRequestedAdminPath(getRequestedAdminRouteLabel(window.location));
      } else {
        lastLoggedRbacKeyRef.current = null;
      }
    };
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // Enforce /admin RBAC guard and emit structured DevTools Console warning on blocked attempts
  useEffect(() => {
    if (!adminRouteRequested || authLoading) return;

    if (!user) {
      const logKey = `401|guest|${requestedAdminPath}`;
      if (lastLoggedRbacKeyRef.current !== logKey) {
        lastLoggedRbacKeyRef.current = logKey;
        logRbacGuardBlock({
          statusCode: 401,
          requestedPath: requestedAdminPath,
          role: 'guest',
          roleLabel: 'Guest / Unauthenticated'
        });
      }
      return;
    }

    if (!isAdmin) {
      const activeRole = isMentor ? 'mentor' : 'youth';
      const roleLabel = isMentor ? 'Mentor Industri' : 'Usahawan Belia';
      const userEmail = user.email || userProfile?.email || null;
      const logKey = `403|${activeRole}|${userEmail || ''}|${requestedAdminPath}`;
      if (lastLoggedRbacKeyRef.current !== logKey) {
        lastLoggedRbacKeyRef.current = logKey;
        logRbacGuardBlock({
          statusCode: 403,
          requestedPath: requestedAdminPath,
          role: activeRole,
          roleLabel,
          userEmail
        });
      }
      return;
    }

    // Authorized Admin opening /admin route directly
    lastLoggedRbacKeyRef.current = null;
    if (activeTab !== 'admin') {
      setActiveTab('admin');
    }
  }, [adminRouteRequested, authLoading, user, userProfile?.email, isAdmin, isMentor, requestedAdminPath, activeTab]);

  // Strict Portal Auth Guard: Only 'landing', 'login', and 'register' are accessible without an authenticated account
  // (When /admin is requested directly, preserve /admin in address bar and render 401/403 AccessDeniedView instead)
  useEffect(() => {
    if (authLoading || adminRouteRequested) return;
    if (!user && activeTab !== 'landing' && activeTab !== 'login' && activeTab !== 'register') {
      setActiveTab('login');
    }
  }, [authLoading, adminRouteRequested, user, activeTab]);

  // Core States
  const [slots, setSlots] = useState<CapsuleSlot[]>(INITIAL_CAPSULE_SLOTS);
  const [businesses, setBusinesses] = useState<BusinessListing[]>(INITIAL_BUSINESSES);
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [programs, setPrograms] = useState<YouthProgram[]>(INITIAL_PROGRAMS);
  const [bookings, setBookings] = useState<CapsuleBooking[]>([]);
  const [grantApplications, setGrantApplications] = useState<GrantApplication[]>([]);
  const [cashflowRecords, setCashflowRecords] = useState<KioskDailySale[]>([]);
  const [maintenanceTickets, setMaintenanceTickets] = useState<MaintenanceTicket[]>([]);
  const [portalSettings, setPortalSettings] = useState<PortalSettings>(() => loadLocalPortalSettings());
  const [newsItems, setNewsItems] = useState<PortalNews[]>(INITIAL_PORTAL_NEWS);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>(INITIAL_COMMUNITY_POSTS);
  const [communityReplies, setCommunityReplies] = useState<CommunityReply[]>(INITIAL_COMMUNITY_REPLIES);
  const [isCommunityLoading, setIsCommunityLoading] = useState(false);
  const [grantEndorsements, setGrantEndorsements] = useState<GrantEndorsement[]>([]);
  const [programRegistrations, setProgramRegistrations] = useState<ProgramRegistration[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    return subscribeProgramRegistrations(user?.uid, isAdmin, setProgramRegistrations);
  }, [user?.uid, user?.isDemo, isAdmin, refreshTrigger]);

  // Filters for Kapsul Niaga
  const [selectedHubFilter, setSelectedHubFilter] = useState('Semua');
  const [maxBudgetFilter, setMaxBudgetFilter] = useState(500);

  // Modals state
  const [selectedSlotForBooking, setSelectedSlotForBooking] = useState<CapsuleSlot | null>(null);
  const [selectedSlotForTenantDetail, setSelectedSlotForTenantDetail] = useState<CapsuleSlot | null>(null);
  const [isTenantDetailModalOpen, setIsTenantDetailModalOpen] = useState(false);
  const [selectedBusinessForDetail, setSelectedBusinessForDetail] = useState<BusinessListing | null>(null);
  const [isBusinessDetailModalOpen, setIsBusinessDetailModalOpen] = useState(false);
  const [isGrantModalOpen, setIsGrantModalOpen] = useState(false);
  const [selectedGrantTitle, setSelectedGrantTitle] = useState('');
  const [selectedGrantAmount, setSelectedGrantAmount] = useState('');
  const [isOfferLetterOpen, setIsOfferLetterOpen] = useState(false);
  const [selectedBookingForOffer, setSelectedBookingForOffer] = useState<CapsuleBooking | null>(null);

  // Additional Ecosystem Modals State
  const [isTenancyModalOpen, setIsTenancyModalOpen] = useState(false);
  const [selectedBookingForTenancy, setSelectedBookingForTenancy] = useState<CapsuleBooking | null>(null);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  const [verificationRefCode, setVerificationRefCode] = useState('');

  // Auto-open Public Verification Modal when a user scans any official KBelia QR URL (/?verify=CODE)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const verifyCode = params.get('verify');
      if (verifyCode && verifyCode.trim()) {
        setVerificationRefCode(verifyCode.trim().toUpperCase());
        setIsVerificationModalOpen(true);
      }
    } catch {
      // ignore invalid URL search params
    }
  }, []);
  
  // Quick Counter Interactive Modals
  const [isStatusDocumentsModalOpen, setIsStatusDocumentsModalOpen] = useState(false);
  const [isCashflowModalOpen, setIsCashflowModalOpen] = useState(false);
  const [isAcademyModalOpen, setIsAcademyModalOpen] = useState(false);
  const [isMaintenanceModalOpen, setIsMaintenanceModalOpen] = useState(false);
  const [isB2BModalOpen, setIsB2BModalOpen] = useState(false);
  const [isEventsModalOpen, setIsEventsModalOpen] = useState(false);

  // Mentor Portal & Mentorship State (v4 - streamlined to 3 mentors & 3 registrations)
  const [mentors, setMentors] = useState<MentorProfile[]>(() => {
    try {
      const version = localStorage.getItem('kbelia_mentor_v4');
      if (!version) {
        localStorage.setItem('kbelia_mentor_v4', 'true');
        localStorage.setItem('kbelia_mentor_profiles', JSON.stringify(INITIAL_MENTOR_PROFILES));
        return INITIAL_MENTOR_PROFILES;
      }
      const saved = localStorage.getItem('kbelia_mentor_profiles');
      return saved ? JSON.parse(saved) : INITIAL_MENTOR_PROFILES;
    } catch {
      return INITIAL_MENTOR_PROFILES;
    }
  });

  const [mentorshipRegistrations, setMentorshipRegistrations] = useState<MentorshipRegistration[]>(() => {
    try {
      const version = localStorage.getItem('kbelia_mentor_v4');
      if (!version) {
        localStorage.setItem('kbelia_mentorship_registrations', JSON.stringify(INITIAL_MENTORSHIP_REGISTRATIONS));
        return INITIAL_MENTORSHIP_REGISTRATIONS;
      }
      const saved = localStorage.getItem('kbelia_mentorship_registrations');
      return saved ? JSON.parse(saved) : INITIAL_MENTORSHIP_REGISTRATIONS;
    } catch {
      return INITIAL_MENTORSHIP_REGISTRATIONS;
    }
  });

  // Strict role-based auto-routing & boundary enforcement
  useEffect(() => {
    if (!user || adminRouteRequested) return;
    if (activeTab === 'landing' || activeTab === 'login' || activeTab === 'register') return;

    const adminAllowedTabs: UMKTab[] = ['home', 'admin', 'academic', 'ceed', 'hepa', 'news', 'community', 'settings'];
    const mentorAllowedTabs: UMKTab[] = ['home', 'mentor', 'news', 'community', 'settings'];
    const youthAllowedTabs: UMKTab[] = ['home', 'merchant', 'academic', 'ceed', 'hepa', 'events', 'b2b', 'mentorship', 'news', 'community', 'settings'];

    if (isAdmin && !adminAllowedTabs.includes(activeTab)) {
      setActiveTab('admin');
    } else if (isMentor && !mentorAllowedTabs.includes(activeTab)) {
      setActiveTab('mentor');
    } else if (isAuthenticatedYouth && !youthAllowedTabs.includes(activeTab)) {
      setActiveTab('merchant');
    }
  }, [user, adminRouteRequested, isAdmin, isMentor, isAuthenticatedYouth, activeTab]);

  // Snap directly to Mentor Hub upon mentor login
  useEffect(() => {
    if (adminRouteRequested) return;
    if (isMentor && (activeTab === 'login' || activeTab === 'register' || activeTab === 'home')) {
      setActiveTab('mentor');
    }
  }, [isMentor, adminRouteRequested]);

  const handleUpdateMentorProfile = (updated: MentorProfile) => {
    if (!isAdmin && (!isMentor || updated.id !== userProfile?.mentorId)) {
      return;
    }
    setMentors(prev =>
      prev.some(m => m.id === updated.id)
        ? prev.map(m => (m.id === updated.id ? updated : m))
        : [updated, ...prev]
    );
    saveMentorProfileRecord(updated).catch(() => {});
  };

  const handleUpdateMentorshipRegistration = (updated: MentorshipRegistration) => {
    // Only assigned Mentor or Admin (or Youth cancelling own booking) may update mentorship sessions
    if (isMentor && updated.mentorId !== userProfile?.mentorId) {
      return;
    }
    if (isAuthenticatedYouth && updated.applicantId !== user?.uid && updated.status !== 'cancelled') {
      return;
    }
    setMentorshipRegistrations(prev => prev.map(r => r.id === updated.id ? updated : r));
    saveMentorshipRegistrationRecord(updated).catch(() => {});
    if (updated.status === 'cancelled' && isYouth) {
      showToast({
        type: 'info',
        title: language === 'en' ? 'Appointment Cancelled' : 'Temu Janji Dibatalkan',
        message:
          language === 'en'
            ? 'Your coaching appointment has been cancelled. You may now select another mentor.'
            : 'Temu janji bimbingan anda telah dibatalkan. Anda kini boleh memilih mentor lain.'
      });
    }
  };

  const handleAddMentorshipRegistration = (newReg: MentorshipRegistration): boolean => {
    if (isAdmin || isMentor) {
      showToast({
        type: 'warning',
        title: language === 'en' ? 'Role Access Restricted' : 'Akses Terhad Mengikut Peranan',
        message:
          language === 'en'
            ? 'Coaching clinic bookings are exclusively for Youth Entrepreneur accounts.'
            : 'Tempahan klinik bimbingan hanya dibuka untuk akaun Usahawan Belia.'
      });
      return false;
    }
    const existingActive = mentorshipRegistrations.find(
      (r) =>
        (r.status === 'pending' || r.status === 'confirmed') &&
        (r.applicantId === user?.uid ||
          (user?.email && r.entrepreneurEmail?.toLowerCase() === user.email.toLowerCase()))
    );
    if (existingActive) {
      showToast({
        type: 'warning',
        title: language === 'en' ? '1 Active Appointment Limit' : 'Had Satu Temu Janji Aktif',
        message:
          language === 'en'
            ? 'You already have an active appointment. Please cancel your existing session first.'
            : 'Anda sudah mempunyai satu temu janji aktif. Sila batalkan temu janji sedia ada terlebih dahulu.'
      });
      return false;
    }
    const withOwner: MentorshipRegistration = {
      ...newReg,
      applicantId: newReg.applicantId || user?.uid,
      entrepreneurEmail: newReg.entrepreneurEmail || user?.email || userProfile?.email || 'usahawan@kbelia.my'
    };
    setMentorshipRegistrations(prev => [withOwner, ...prev.filter(r => r.id !== withOwner.id)]);
    saveMentorshipRegistrationRecord(withOwner).catch(() => {});
    showToast({
      type: 'success',
      title: language === 'en' ? 'Appointment Submitted' : 'Temu Janji Dihantar',
      message:
        language === 'en'
          ? `Session request with ${withOwner.mentorName} has been recorded.`
          : `Permohonan sesi bersama ${withOwner.mentorName} telah direkodkan.`
    });
    emitAdminOrMentorNotification({
      title:
        language === 'en'
          ? `New Mentor Session Booking: ${withOwner.businessName}`
          : `Tempahan Sesi Mentor Baharu: ${withOwner.businessName}`,
      message:
        language === 'en'
          ? `${withOwner.entrepreneurName} requested a coaching session (${withOwner.topic}) on ${withOwner.preferredDate} (${withOwner.preferredTime}).`
          : `${withOwner.entrepreneurName} memohon sesi bimbingan (${withOwner.topic}) pada ${withOwner.preferredDate} (${withOwner.preferredTime}).`,
      senderRole: 'user',
      targetRole: 'mentor',
      targetUserId: '',
      sender: withOwner.entrepreneurName || (language === 'en' ? 'Youth Entrepreneur' : 'Usahawan Belia'),
      type: 'mentorship',
      actionTab: 'mentor'
    });
    return true;
  };

  // Helper to normalize legacy /public/assets paths and pre-revert .webp extensions into active /assets/generated/*.jpg
  const normalizeAsset = (url?: string, fallback = '') => {
    if (!url) return fallback;
    const cleaned = url.replace('/public/assets/generated', '/assets/generated');
    if (/^\/assets\/generated\/.+\.(webp|jpeg|png)$/i.test(cleaned)) {
      return cleaned.replace(/\.(webp|jpeg|png)$/i, '.jpg');
    }
    return cleaned;
  };

  // 0. Portal Global Settings Listener (Firestore + DemoSync + Cross-Tab)
  useEffect(() => {
    let remoteSettings: PortalSettings | null = null;
    let demoSyncSettings: PortalSettings | null = null;

    const recomputeSettings = () => {
      const toTime = (s?: PortalSettings | null) => {
        if (!s?.updatedAt) return 0;
        const t = new Date(s.updatedAt).getTime();
        return Number.isNaN(t) ? 0 : t;
      };
      const prodAuth = isProductionAuthenticated();
      if (remoteSettings && demoSyncSettings) {
        const remoteTs = toTime(remoteSettings);
        const demoTs = toTime(demoSyncSettings);
        const winner =
          remoteTs > demoTs
            ? remoteSettings
            : demoTs > remoteTs
            ? demoSyncSettings
            : prodAuth
            ? remoteSettings
            : demoSyncSettings;
        setPortalSettings({ ...DEFAULT_PORTAL_SETTINGS, ...winner });
      } else if (remoteSettings) {
        setPortalSettings({ ...DEFAULT_PORTAL_SETTINGS, ...remoteSettings });
      } else if (demoSyncSettings) {
        setPortalSettings({ ...DEFAULT_PORTAL_SETTINGS, ...demoSyncSettings });
      } else {
        setPortalSettings(loadLocalPortalSettings());
      }
    };

    const handleLocalSettings = (e: Event) => {
      const custom = e as CustomEvent<PortalSettings>;
      if (custom.detail) setPortalSettings(custom.detail);
    };
    window.addEventListener('kbelia_portal_settings_updated', handleLocalSettings);

    const unsubCrossTab = subscribeCrossTabSync((entity) => {
      if (entity === 'all' || entity === 'settings') {
        recomputeSettings();
      }
    });

    const unsubSettings = onSnapshot(
      doc(db, 'portal_settings', 'global'),
      (snap) => {
        if (snap.exists()) {
          remoteSettings = { ...DEFAULT_PORTAL_SETTINGS, ...snap.data() } as PortalSettings;
          recomputeSettings();
        }
      },
      () => {
        recomputeSettings();
      }
    );

    const unsubDemoSettings = subscribeDemoSyncCollection<PortalSettings>('settings', (items) => {
      const found = items.find((item) => item.id === 'global') || items[0] || null;
      demoSyncSettings = found;
      recomputeSettings();
    });

    return () => {
      window.removeEventListener('kbelia_portal_settings_updated', handleLocalSettings);
      unsubCrossTab();
      unsubSettings();
      unsubDemoSettings();
    };
  }, [user?.uid, user?.isDemo, firebaseAuthUid, refreshTrigger]);

  // 0b. Real-time Compressed Portal Media Listener (Firestore portal_media + DemoSync media)
  useEffect(() => {
    const unsubMedia = subscribePortalMedia();
    return () => unsubMedia();
  }, [firebaseAuthUid, user?.uid]);

  // 1. Public Catalog Listeners (Slots, Businesses, Products, Programs) + DemoSync + Cross-Tab merge
  useEffect(() => {
    const loadDemoSlots = (): CapsuleSlot[] => {
      try {
        return JSON.parse(localStorage.getItem('kbelia_demo_slots') || '[]');
      } catch {
        return [];
      }
    };

    let firestoreSlots: CapsuleSlot[] = [];
    let demoSyncSlots: CapsuleSlot[] = [];
    let demoSyncDeleted: string[] = [];

    const recomputeSlots = () => {
      const deleted = [...getDeletedIds(), ...demoSyncDeleted];
      const demoExtra = loadDemoSlots();
      const prodAuth = isProductionAuthenticated();
      const priorityLists = prodAuth
        ? [firestoreSlots, demoSyncSlots, demoExtra, INITIAL_CAPSULE_SLOTS]
        : [demoSyncSlots, demoExtra, firestoreSlots, INITIAL_CAPSULE_SLOTS];
      const mergedSlots = mergeUniqueById<CapsuleSlot>(priorityLists, deleted).map((rawSlot) => {
        const s = normalizeCapsuleSlot(rawSlot);
        const seedSlot = INITIAL_CAPSULE_SLOTS.find((item) => item.id === s.id);
        const rawImg = normalizeAsset(s.imageUrl);
        if (!rawImg || isLegacyProductSlotImage(rawImg)) {
          return {
            ...s,
            imageUrl:
              seedSlot?.imageUrl ||
              inferKioskImageByContext({
                slotId: s.id,
                slotCode: s.code,
                slotName: s.name,
                district: s.district,
                businessCategory: s.currentTenantBusinessName
              })
          };
        }
        return rawImg === s.imageUrl ? s : { ...s, imageUrl: rawImg };
      });
      setSlots(mergedSlots);
    };

    recomputeSlots();

    const unsubCrossTab = subscribeCrossTabSync((entity) => {
      if (entity === 'all' || entity === 'slot' || entity === 'booking' || entity === 'deleted') {
        recomputeSlots();
      }
    });

    const unsubSlots = onSnapshot(
      query(collection(db, 'capsule_slots'), limit(150)),
      (snapshot) => {
        const loaded: CapsuleSlot[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          const seedSlot = INITIAL_CAPSULE_SLOTS.find(s => s.id === docSnap.id);
          const rawImg = normalizeAsset(data.imageUrl);
          const imageUrl = !rawImg || isLegacyProductSlotImage(rawImg)
            ? (seedSlot?.imageUrl || inferKioskImageByContext({
                slotId: docSnap.id,
                slotCode: data.code,
                slotName: data.name,
                district: data.district,
                businessCategory: data.currentTenantBusinessName
              }))
            : rawImg;
          loaded.push({
            id: docSnap.id,
            ...data,
            imageUrl,
            amenities: Array.isArray(data.amenities) ? data.amenities : ['Palam Elektrik', 'WiFi 500Mbps', 'Rak Display']
          } as CapsuleSlot);
        });
        firestoreSlots = loaded;
        recomputeSlots();
      },
      (err) => {
        console.debug('Slots listener notice:', err?.message || err);
        recomputeSlots();
      }
    );

    const unsubDemoSlots = subscribeDemoSyncCollection<CapsuleSlot>('slot', (items, delIds) => {
      demoSyncSlots = items;
      demoSyncDeleted = delIds;
      recomputeSlots();
    });

    return () => {
      unsubCrossTab();
      unsubSlots();
      unsubDemoSlots();
    };
  }, [user?.uid, user?.isDemo, firebaseAuthUid, refreshTrigger]);

  // 2. Real-time Businesses Listener
  useEffect(() => {
    const loadDemoBiz = (): BusinessListing[] => {
      try {
        return JSON.parse(localStorage.getItem('kbelia_demo_businesses') || '[]');
      } catch {
        return [];
      }
    };

    let firestoreBiz: BusinessListing[] = [];
    let demoSyncBiz: BusinessListing[] = [];
    let demoSyncDeleted: string[] = [];

    const recomputeBiz = () => {
      const deleted = [...getDeletedIds(), ...demoSyncDeleted];
      const demoExtra = loadDemoBiz();
      const prodAuth = isProductionAuthenticated();
      const priorityLists = prodAuth
        ? [firestoreBiz, demoSyncBiz, demoExtra, INITIAL_BUSINESSES]
        : [demoSyncBiz, demoExtra, firestoreBiz, INITIAL_BUSINESSES];
      const mergedBiz = mergeUniqueById<BusinessListing>(priorityLists, deleted).map((biz) => {
        const seedBiz = INITIAL_BUSINESSES.find((item) => item.id === biz.id);
        const nextBanner = isLegacyProductSlotImage(biz.bannerUrl)
          ? (seedBiz?.bannerUrl || '/assets/generated/banner_kelantan_landmark_1793924253242.jpg')
          : biz.bannerUrl;
        const nextLogo = !biz.logoUrl || isLegacyAvatarUrl(biz.logoUrl)
          ? (seedBiz?.logoUrl || getUniqueDemoAvatarUrl({ id: biz.ownerId || biz.id, fullName: biz.ownerName || biz.businessName, role: 'user' }))
          : biz.logoUrl;
        return nextBanner === biz.bannerUrl && nextLogo === biz.logoUrl
          ? biz
          : { ...biz, bannerUrl: nextBanner, logoUrl: nextLogo };
      });
      setBusinesses(mergedBiz);
    };

    recomputeBiz();

    const unsubCrossTab = subscribeCrossTabSync((entity) => {
      if (entity === 'all' || entity === 'business' || entity === 'deleted') {
        recomputeBiz();
      }
    });

    const unsubBiz = onSnapshot(
      query(collection(db, 'businesses'), limit(150)),
      (snapshot) => {
        const loaded: BusinessListing[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          const seedBiz = INITIAL_BUSINESSES.find(b => b.id === docSnap.id);
          const rawBanner =
            data.bannerUrl === ''
              ? ''
              : normalizeAsset(data.bannerUrl, seedBiz?.bannerUrl || '');
          const rawLogo = normalizeAsset(data.logoUrl);
          loaded.push({
            id: docSnap.id,
            ...data,
            bannerUrl: rawBanner && isLegacyProductSlotImage(rawBanner) ? (seedBiz?.bannerUrl || '') : rawBanner,
            logoUrl: !rawLogo || isLegacyAvatarUrl(rawLogo)
              ? (seedBiz?.logoUrl || getUniqueDemoAvatarUrl({ id: data.ownerId || docSnap.id, fullName: data.ownerName || data.businessName, role: 'user' }))
              : rawLogo
          } as BusinessListing);
        });
        firestoreBiz = loaded;
        recomputeBiz();
      },
      (err) => {
        console.debug('Businesses listener notice:', err?.message || err);
        recomputeBiz();
      }
    );

    const unsubDemoBiz = subscribeDemoSyncCollection<BusinessListing>('business', (items, delIds) => {
      demoSyncBiz = items;
      demoSyncDeleted = delIds;
      recomputeBiz();
    });

    return () => {
      unsubCrossTab();
      unsubBiz();
      unsubDemoBiz();
    };
  }, [user?.uid, user?.isDemo, firebaseAuthUid, refreshTrigger]);

  // 3. Real-time Products Listener
  useEffect(() => {
    const loadDemoProd = (): ProductItem[] => {
      try {
        return JSON.parse(localStorage.getItem('kbelia_demo_products') || '[]');
      } catch {
        return [];
      }
    };

    let firestoreProd: ProductItem[] = [];
    let demoSyncProd: ProductItem[] = [];
    let demoSyncDeleted: string[] = [];

    const recomputeProd = () => {
      const deleted = [...getDeletedIds(), ...demoSyncDeleted];
      const demoExtra = loadDemoProd();
      const prodAuth = isProductionAuthenticated();
      const priorityLists = prodAuth
        ? [firestoreProd, demoSyncProd, demoExtra, INITIAL_PRODUCTS]
        : [demoSyncProd, demoExtra, firestoreProd, INITIAL_PRODUCTS];
      setProducts(mergeUniqueById<ProductItem>(priorityLists, deleted));
    };

    recomputeProd();

    const unsubCrossTab = subscribeCrossTabSync((entity) => {
      if (entity === 'all' || entity === 'product' || entity === 'deleted') {
        recomputeProd();
      }
    });

    const unsubProd = user && auth.currentUser
      ? onSnapshot(
          query(collection(db, 'products'), limit(200)),
          (snapshot) => {
            const loaded: ProductItem[] = [];
            snapshot.forEach((docSnap) => {
              const data = docSnap.data();
              const seedProd = INITIAL_PRODUCTS.find(p => p.id === docSnap.id);
              loaded.push({
                id: docSnap.id,
                ...data,
                imageUrl: normalizeAsset(data.imageUrl, seedProd?.imageUrl || '/assets/generated/product_kelantan_delights_1793924253401.jpg')
              } as ProductItem);
            });
            firestoreProd = loaded;
            recomputeProd();
          },
          (err) => {
            console.debug('Products listener notice:', err?.message || err);
            recomputeProd();
          }
        )
      : () => {};

    const unsubDemoProd = subscribeDemoSyncCollection<ProductItem>('product', (items, delIds) => {
      demoSyncProd = items;
      demoSyncDeleted = delIds;
      recomputeProd();
    });

    return () => {
      unsubCrossTab();
      unsubProd();
      unsubDemoProd();
    };
  }, [user?.uid, user?.isDemo, firebaseAuthUid, refreshTrigger]);

  // 4. Real-time Programs Listener
  useEffect(() => {
    const loadDemoProg = (): YouthProgram[] => {
      try {
        return JSON.parse(localStorage.getItem('kbelia_demo_programs') || '[]');
      } catch {
        return [];
      }
    };

    let firestoreProg: YouthProgram[] = [];
    let demoSyncProg: YouthProgram[] = [];
    let demoSyncDeleted: string[] = [];

    const recomputeProg = () => {
      const deleted = [...getDeletedIds(), ...demoSyncDeleted];
      const demoExtra = loadDemoProg();
      const prodAuth = isProductionAuthenticated();
      const priorityLists = prodAuth
        ? [firestoreProg, demoSyncProg, demoExtra, INITIAL_PROGRAMS]
        : [demoSyncProg, demoExtra, firestoreProg, INITIAL_PROGRAMS];
      setPrograms(mergeUniqueById<YouthProgram>(priorityLists, deleted));
    };

    recomputeProg();

    const unsubCrossTab = subscribeCrossTabSync((entity) => {
      if (entity === 'all' || entity === 'program' || entity === 'deleted') {
        recomputeProg();
      }
    });

    const unsubProg = onSnapshot(
      query(collection(db, 'programs'), limit(100)),
      (snapshot) => {
        const loaded: YouthProgram[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          const seedProg = INITIAL_PROGRAMS.find(p => p.id === docSnap.id);
          loaded.push({
            id: docSnap.id,
            ...data,
            imageUrl: normalizeAsset(data.imageUrl, seedProg?.imageUrl)
          } as YouthProgram);
        });
        firestoreProg = loaded;
        recomputeProg();
      },
      (err) => {
        console.debug('Programs listener notice:', err?.message || err);
        recomputeProg();
      }
    );

    const unsubDemoProg = subscribeDemoSyncCollection<YouthProgram>('program', (items, delIds) => {
      demoSyncProg = items;
      demoSyncDeleted = delIds;
      recomputeProg();
    });

    return () => {
      unsubCrossTab();
      unsubProg();
      unsubDemoProg();
    };
  }, [user?.uid, user?.isDemo, firebaseAuthUid, refreshTrigger]);

  // 4b. Real-time Portal News Listener (Published visible to all users; Admin sees drafts too)
  useEffect(() => {
    let firestoreNews: PortalNews[] = [];
    let demoSyncNews: PortalNews[] = [];
    let demoSyncDeleted: string[] = [];

    const recomputeNews = () => {
      const deleted = [...getDeletedIds(), ...demoSyncDeleted];
      const demoNews = loadLocalDemoNews();
      const prodAuth = isProductionAuthenticated();
      const priorityLists = prodAuth
        ? [firestoreNews, demoSyncNews, demoNews, INITIAL_PORTAL_NEWS]
        : [demoSyncNews, demoNews, firestoreNews, INITIAL_PORTAL_NEWS];
      const merged = mergeUniqueById<PortalNews>(priorityLists, deleted);
      setNewsItems(isAdmin ? merged : merged.filter(n => n.status === 'published'));
    };

    recomputeNews();

    const handleDemoNewsUpdate = () => recomputeNews();
    window.addEventListener('kbelia_demo_news_updated', handleDemoNewsUpdate);

    const unsubCrossTab = subscribeCrossTabSync((entity) => {
      if (entity === 'all' || entity === 'news' || entity === 'deleted') {
        recomputeNews();
      }
    });

    const newsQuery = (isAdmin && isProductionAuthenticated())
      ? query(collection(db, 'portal_news'), limit(100))
      : query(collection(db, 'portal_news'), where('status', '==', 'published'), limit(100));

    const unsubNews = onSnapshot(
      newsQuery,
      (snapshot) => {
        const loaded: PortalNews[] = [];
        snapshot.forEach((docSnap) => {
          loaded.push({ id: docSnap.id, ...docSnap.data() } as PortalNews);
        });
        firestoreNews = loaded;
        recomputeNews();
      },
      (err) => {
        console.debug('News listener notice:', err?.message || err);
        recomputeNews();
      }
    );

    const unsubDemoNews = subscribeDemoSyncCollection<PortalNews>('news', (items, delIds) => {
      demoSyncNews = items;
      demoSyncDeleted = delIds;
      recomputeNews();
    });

    return () => {
      window.removeEventListener('kbelia_demo_news_updated', handleDemoNewsUpdate);
      unsubCrossTab();
      unsubNews();
      unsubDemoNews();
    };
  }, [user?.uid, user?.isDemo, firebaseAuthUid, isAdmin, refreshTrigger]);

  // 4b2. Real-time Community Forum Listener (Posts & Replies, All Signed-In Users)
  useEffect(() => {
    let firestorePosts: CommunityPost[] = [];
    let firestoreReplies: CommunityReply[] = [];
    let demoSyncPosts: CommunityPost[] = [];
    let demoSyncReplies: CommunityReply[] = [];
    let demoSyncDeletedPosts: string[] = [];
    let demoSyncDeletedReplies: string[] = [];

    const recomputeCommunity = () => {
      const deleted = [...getDeletedIds(), ...demoSyncDeletedPosts, ...demoSyncDeletedReplies];
      const localPosts = loadLocalDemoCommunityPosts();
      const localReplies = loadLocalDemoCommunityReplies();
      const prodAuth = isProductionAuthenticated();

      const postPriority = prodAuth
        ? [firestorePosts, demoSyncPosts, localPosts, INITIAL_COMMUNITY_POSTS]
        : [demoSyncPosts, localPosts, firestorePosts, INITIAL_COMMUNITY_POSTS];
      const replyPriority = prodAuth
        ? [firestoreReplies, demoSyncReplies, localReplies, INITIAL_COMMUNITY_REPLIES]
        : [demoSyncReplies, localReplies, firestoreReplies, INITIAL_COMMUNITY_REPLIES];

      setCommunityPosts(mergeUniqueById<CommunityPost>(postPriority, deleted));
      setCommunityReplies(mergeUniqueById<CommunityReply>(replyPriority, deleted));
    };

    recomputeCommunity();

    const handleDemoCommunityUpdate = () => recomputeCommunity();
    window.addEventListener('kbelia_demo_community_updated', handleDemoCommunityUpdate);

    const unsubCrossTab = subscribeCrossTabSync((entity) => {
      if (
        entity === 'all' ||
        entity === 'community_post' ||
        entity === 'community_reply' ||
        entity === 'deleted'
      ) {
        recomputeCommunity();
      }
    });

    let unsubPosts = () => {};
    let unsubReplies = () => {};

    if (auth.currentUser) {
      setIsCommunityLoading(true);
      unsubPosts = onSnapshot(
        query(collection(db, 'community_posts'), limit(100)),
        (snapshot) => {
          const loaded: CommunityPost[] = [];
          snapshot.forEach((docSnap) => {
            loaded.push({ id: docSnap.id, ...docSnap.data() } as CommunityPost);
          });
          firestorePosts = loaded;
          setIsCommunityLoading(false);
          recomputeCommunity();
        },
        (err) => {
          console.debug('Community posts listener notice:', err?.message || err);
          setIsCommunityLoading(false);
          recomputeCommunity();
        }
      );

      unsubReplies = onSnapshot(
        query(collection(db, 'community_replies'), limit(200)),
        (snapshot) => {
          const loaded: CommunityReply[] = [];
          snapshot.forEach((docSnap) => {
            loaded.push({ id: docSnap.id, ...docSnap.data() } as CommunityReply);
          });
          firestoreReplies = loaded;
          recomputeCommunity();
        },
        (err) => {
          console.debug('Community replies listener notice:', err?.message || err);
          recomputeCommunity();
        }
      );
    }

    const unsubDemoPosts = subscribeDemoSyncCollection<CommunityPost>('community_post', (items, delIds) => {
      demoSyncPosts = items;
      demoSyncDeletedPosts = delIds;
      recomputeCommunity();
    });

    const unsubDemoReplies = subscribeDemoSyncCollection<CommunityReply>('community_reply', (items, delIds) => {
      demoSyncReplies = items;
      demoSyncDeletedReplies = delIds;
      recomputeCommunity();
    });

    return () => {
      window.removeEventListener('kbelia_demo_community_updated', handleDemoCommunityUpdate);
      unsubCrossTab();
      unsubPosts();
      unsubReplies();
      unsubDemoPosts();
      unsubDemoReplies();
    };
  }, [user?.uid, user?.isDemo, firebaseAuthUid, refreshTrigger]);

  // 4c. Real-time Mentor Profiles Listener
  useEffect(() => {
    const loadLocalMentors = (): MentorProfile[] => {
      try {
        const raw = localStorage.getItem('kbelia_mentor_profiles');
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    };

    let firestoreMentors: MentorProfile[] = [];
    let demoSyncMentors: MentorProfile[] = [];
    let demoSyncDeleted: string[] = [];

    const recomputeMentors = () => {
      const localMentors = loadLocalMentors();
      const deleted = [...getDeletedIds(), ...demoSyncDeleted];
      const prodAuth = isProductionAuthenticated();
      const priorityLists = prodAuth
        ? [firestoreMentors, demoSyncMentors, localMentors, INITIAL_MENTOR_PROFILES]
        : [demoSyncMentors, localMentors, firestoreMentors, INITIAL_MENTOR_PROFILES];
      const mergedMentors = mergeUniqueById<MentorProfile>(priorityLists, deleted).map((m) => {
        if (!m.avatarUrl || isLegacyAvatarUrl(m.avatarUrl)) {
          const seedMentor = INITIAL_MENTOR_PROFILES.find((sm) => sm.id === m.id);
          return {
            ...m,
            avatarUrl:
              seedMentor?.avatarUrl ||
              getUniqueDemoAvatarUrl({ id: m.id, fullName: m.name, role: 'mentor' })
          };
        }
        return m;
      });
      setMentors(mergedMentors);
    };

    recomputeMentors();

    const unsubCrossTab = subscribeCrossTabSync((entity) => {
      if (entity === 'all' || entity === 'mentor' || entity === 'deleted') {
        recomputeMentors();
      }
    });

    const unsubMentors = onSnapshot(
      query(collection(db, 'mentor_profiles'), limit(100)),
      (snapshot) => {
        const loaded: MentorProfile[] = [];
        snapshot.forEach((docSnap) => {
          loaded.push({ id: docSnap.id, ...docSnap.data() } as MentorProfile);
        });
        firestoreMentors = loaded;
        recomputeMentors();
      },
      (err) => {
        console.debug('Mentor profiles listener notice:', err?.message || err);
        recomputeMentors();
      }
    );

    const unsubDemoMentors = subscribeDemoSyncCollection<MentorProfile>('mentor', (items, delIds) => {
      demoSyncMentors = items;
      demoSyncDeleted = delIds;
      recomputeMentors();
    });

    return () => {
      unsubCrossTab();
      unsubMentors();
      unsubDemoMentors();
    };
  }, [user?.uid, user?.isDemo, firebaseAuthUid, refreshTrigger]);

  // 5. Protected Collections Listeners (Real-Time Firestore + DemoSync + Cross-Tab)
  useEffect(() => {
    const prodAuth = isProductionAuthenticated();

    let prodBookings: CapsuleBooking[] = [];
    let demoSyncBookings: CapsuleBooking[] = [];
    let demoSyncDeletedBookings: string[] = [];
    let prodGrants: GrantApplication[] = [];
    let demoSyncGrants: GrantApplication[] = [];
    let demoSyncDeletedGrants: string[] = [];
    let prodTickets: MaintenanceTicket[] = [];
    let demoSyncTickets: MaintenanceTicket[] = [];
    let demoSyncDeletedTickets: string[] = [];
    let prodCashflow: KioskDailySale[] = [];
    let demoSyncCashflow: KioskDailySale[] = [];
    let demoSyncDeletedCashflow: string[] = [];
    let prodSessions: MentorshipRegistration[] = [];
    let demoSyncSessions: MentorshipRegistration[] = [];
    let demoSyncDeletedSessions: string[] = [];
    let prodEndorsements: GrantEndorsement[] = [];
    let demoSyncEndorsements: GrantEndorsement[] = [];
    let demoSyncDeletedEndorsements: string[] = [];

    const readLocalArray = <T,>(key: string, fallback: T[] = []): T[] => {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    };

    const recomputeProtectedState = () => {
      const baseDeleted = getDeletedIds();
      const bookingDeleted = [...baseDeleted, ...demoSyncDeletedBookings];
      const grantDeleted = [...baseDeleted, ...demoSyncDeletedGrants];
      const ticketDeleted = [...baseDeleted, ...demoSyncDeletedTickets];
      const cashflowDeleted = [...baseDeleted, ...demoSyncDeletedCashflow];
      const sessionDeleted = [...baseDeleted, ...demoSyncDeletedSessions];
      const endorsementDeleted = [...baseDeleted, ...demoSyncDeletedEndorsements];

      const demoBookingsLocal = readLocalArray<CapsuleBooking>('kbelia_demo_bookings');
      const demoGrantsLocal = readLocalArray<GrantApplication>('kbelia_demo_grants');
      const demoTicketsLocal = readLocalArray<MaintenanceTicket>('kbelia_demo_maintenance_tickets');
      const demoSessionsLocal = readLocalArray<MentorshipRegistration>('kbelia_mentorship_registrations', INITIAL_MENTORSHIP_REGISTRATIONS);
      const demoEndorsementsLocal = readLocalArray<GrantEndorsement>('kbelia_mentor_endorsements_v1');

      if (!user) {
        setBookings([]);
        setGrantApplications([]);
        setMaintenanceTickets([]);
        setCashflowRecords([]);
        setMentorshipRegistrations([]);
        setGrantEndorsements([]);
        return;
      }

      if (isMentor) {
        // Mentors never see bookings, tickets, or cashflow; grants are visible strictly for mentor endorsement review
        setBookings([]);
        setGrantApplications(
          mergeUniqueById<GrantApplication>(
            prodAuth
              ? [prodGrants, demoSyncGrants, demoGrantsLocal, LIFELIKE_GRANT_APPLICATIONS]
              : [demoSyncGrants, demoGrantsLocal, LIFELIKE_GRANT_APPLICATIONS],
            grantDeleted
          )
        );
        setMaintenanceTickets([]);
        setCashflowRecords([]);
        const mentorSessionSource = mergeUniqueById<MentorshipRegistration>(
          prodAuth
            ? [prodSessions, demoSyncSessions, demoSessionsLocal, INITIAL_MENTORSHIP_REGISTRATIONS]
            : [demoSyncSessions, demoSessionsLocal, INITIAL_MENTORSHIP_REGISTRATIONS],
          sessionDeleted
        ).filter(r => !userProfile?.mentorId || r.mentorId === userProfile.mentorId);
        setMentorshipRegistrations(mentorSessionSource);

        const mentorEndSource = mergeUniqueById<GrantEndorsement>(
          prodAuth
            ? [prodEndorsements, demoSyncEndorsements, demoEndorsementsLocal, LIFELIKE_GRANT_ENDORSEMENTS]
            : [demoSyncEndorsements, demoEndorsementsLocal, LIFELIKE_GRANT_ENDORSEMENTS],
          endorsementDeleted
        ).filter(e => !userProfile?.mentorId || e.mentorId === userProfile.mentorId);
        setGrantEndorsements(mentorEndSource);
        return;
      }

      const normalizeBookingList = (list: CapsuleBooking[]) =>
        list.map((b) => {
          const normalizedSlotName = normalizeLegacySlotName(b.slotId || b.slotCode, b.slotName);
          return normalizedSlotName === b.slotName ? b : { ...b, slotName: normalizedSlotName };
        });

      if (isAdmin) {
        // Admin sees governance queues across BOTH production & live Demo Firebase streams
        setBookings(normalizeBookingList(mergeUniqueById<CapsuleBooking>([prodBookings, demoSyncBookings, demoBookingsLocal, LIFELIKE_CAPSULE_BOOKINGS], bookingDeleted)));
        setGrantApplications(mergeUniqueById<GrantApplication>([prodGrants, demoSyncGrants, demoGrantsLocal, LIFELIKE_GRANT_APPLICATIONS], grantDeleted));
        setMaintenanceTickets(mergeUniqueById<MaintenanceTicket>([prodTickets, demoSyncTickets, demoTicketsLocal, LIFELIKE_MAINTENANCE_TICKETS], ticketDeleted));
        setCashflowRecords([]); // Privacy isolation: personal daily cashflow belongs strictly to owner
        setMentorshipRegistrations(
          mergeUniqueById<MentorshipRegistration>(
            [prodSessions, demoSyncSessions, demoSessionsLocal, INITIAL_MENTORSHIP_REGISTRATIONS],
            sessionDeleted
          )
        );
        setGrantEndorsements(
          mergeUniqueById<GrantEndorsement>([prodEndorsements, demoSyncEndorsements, demoEndorsementsLocal, LIFELIKE_GRANT_ENDORSEMENTS], endorsementDeleted)
        );
        return;
      }

      // Youth Entrepreneur: strictly scoped to own UID across BOTH production & live Demo Firebase streams
      const allDemoBookings = mergeUniqueById<CapsuleBooking>([demoSyncBookings, demoBookingsLocal, LIFELIKE_CAPSULE_BOOKINGS], bookingDeleted)
        .filter(b => b.applicantId === user.uid);
      setBookings(normalizeBookingList(prodAuth ? mergeUniqueById<CapsuleBooking>([prodBookings, allDemoBookings], bookingDeleted) : allDemoBookings));

      const allDemoGrants = mergeUniqueById<GrantApplication>([demoSyncGrants, demoGrantsLocal, LIFELIKE_GRANT_APPLICATIONS], grantDeleted)
        .filter(g => g.applicantId === user.uid || (user.email && g.applicantEmail?.toLowerCase() === user.email.toLowerCase()));
      setGrantApplications(prodAuth ? mergeUniqueById<GrantApplication>([prodGrants, allDemoGrants], grantDeleted) : allDemoGrants);

      const allDemoTickets = mergeUniqueById<MaintenanceTicket>([demoSyncTickets, demoTicketsLocal, LIFELIKE_MAINTENANCE_TICKETS], ticketDeleted)
        .filter(t => t.ownerId === user.uid);
      setMaintenanceTickets(prodAuth ? mergeUniqueById<MaintenanceTicket>([prodTickets, allDemoTickets], ticketDeleted) : allDemoTickets);

      const cfLocal = getSeededDemoCashflowRecords(user.uid, Boolean(user.isDemo));
      const scopedDemoCashflow = mergeUniqueById<KioskDailySale>([demoSyncCashflow, cfLocal], cashflowDeleted)
        .filter(r => !r.ownerId || r.ownerId === user.uid);
      setCashflowRecords(
        prodAuth
          ? mergeUniqueById<KioskDailySale>([prodCashflow, scopedDemoCashflow], cashflowDeleted)
          : scopedDemoCashflow
      );

      const youthSessionsSource = mergeUniqueById<MentorshipRegistration>(
        prodAuth
          ? [prodSessions, demoSyncSessions, demoSessionsLocal, INITIAL_MENTORSHIP_REGISTRATIONS]
          : [demoSyncSessions, demoSessionsLocal, INITIAL_MENTORSHIP_REGISTRATIONS],
        sessionDeleted
      ).filter(r => r.applicantId === user.uid || (user.email && r.entrepreneurEmail?.toLowerCase() === user.email.toLowerCase()));
      setMentorshipRegistrations(youthSessionsSource);

      const youthEndSource = mergeUniqueById<GrantEndorsement>(
        prodAuth
          ? [prodEndorsements, demoSyncEndorsements, demoEndorsementsLocal, LIFELIKE_GRANT_ENDORSEMENTS]
          : [demoSyncEndorsements, demoEndorsementsLocal, LIFELIKE_GRANT_ENDORSEMENTS],
        endorsementDeleted
      ).filter(e => e.menteeId === user.uid);
      setGrantEndorsements(youthEndSource);
    };

    recomputeProtectedState();

    const handleLocalDemoUpdate = () => recomputeProtectedState();
    window.addEventListener('kbelia_demo_data_updated', handleLocalDemoUpdate);
    window.addEventListener('kbelia_cashflow_updated', handleLocalDemoUpdate);

    const unsubCrossTab = subscribeCrossTabSync((entity) => {
      if (['all', 'booking', 'grant', 'ticket', 'cashflow', 'session', 'endorsement', 'deleted'].includes(entity)) {
        recomputeProtectedState();
      }
    });

    if (!user) {
      return () => {
        window.removeEventListener('kbelia_demo_data_updated', handleLocalDemoUpdate);
        window.removeEventListener('kbelia_cashflow_updated', handleLocalDemoUpdate);
        unsubCrossTab();
      };
    }

    let unsubBookings = () => {};
    let unsubGrants = () => {};
    let unsubCashflow = () => {};
    let unsubTickets = () => {};
    let unsubMentorSessions = () => {};
    let unsubEndorsements = () => {};

    if (prodAuth && auth.currentUser) {
      const handleSilentListenerError = (label: string, err: unknown) => {
        if (isFirestoreNetworkError(err)) {
          reportFirestoreOffline();
          console.warn(`${label}: temporary network interruption; reconnecting silently.`);
          return;
        }
        console.error(`${label}:`, err);
      };

      if (isAdmin) {
        unsubBookings = onSnapshot(
          query(collection(db, 'capsule_bookings'), limit(250)),
          (snap) => {
            prodBookings = snap.docs.map(d => ({ id: d.id, ...d.data() } as CapsuleBooking));
            reportFirestoreOnline();
            recomputeProtectedState();
          },
          (err) => handleSilentListenerError('Bookings admin listener error', err)
        );

        unsubGrants = onSnapshot(
          query(collection(db, 'grant_applications'), limit(250)),
          (snap) => {
            prodGrants = snap.docs.map(d => ({ id: d.id, ...d.data() } as GrantApplication));
            reportFirestoreOnline();
            recomputeProtectedState();
          },
          (err) => handleSilentListenerError('Grants admin listener error', err)
        );

        unsubTickets = onSnapshot(
          query(collection(db, 'maintenance_tickets'), limit(250)),
          (snap) => {
            prodTickets = snap.docs.map(d => ({ id: d.id, ...d.data() } as MaintenanceTicket));
            recomputeProtectedState();
          },
          (err) => handleSilentListenerError('Tickets admin listener error', err)
        );

        unsubMentorSessions = onSnapshot(
          query(collection(db, 'mentor_sessions'), limit(250)),
          (snap) => {
            prodSessions = snap.docs.map(d => ({ id: d.id, ...d.data() } as MentorshipRegistration));
            recomputeProtectedState();
          },
          (err) => handleSilentListenerError('Mentor sessions admin listener error', err)
        );

        unsubEndorsements = onSnapshot(
          query(collection(db, 'mentor_endorsements'), limit(250)),
          (snap) => {
            prodEndorsements = snap.docs.map(d => ({ id: d.id, ...d.data() } as GrantEndorsement));
            recomputeProtectedState();
          },
          (err) => handleSilentListenerError('Mentor endorsements listener error', err)
        );
      } else if (isMentor && userProfile?.mentorId) {
        unsubGrants = onSnapshot(
          query(collection(db, 'grant_applications'), limit(250)),
          (snap) => {
            prodGrants = snap.docs.map(d => ({ id: d.id, ...d.data() } as GrantApplication));
            reportFirestoreOnline();
            recomputeProtectedState();
          },
          (err) => handleSilentListenerError('Grants mentor listener error', err)
        );

        unsubMentorSessions = onSnapshot(
          query(collection(db, 'mentor_sessions'), where('mentorId', '==', userProfile.mentorId), limit(250)),
          (snap) => {
            prodSessions = snap.docs.map(d => ({ id: d.id, ...d.data() } as MentorshipRegistration));
            recomputeProtectedState();
          },
          (err) => handleSilentListenerError('Mentor sessions listener error', err)
        );

        unsubEndorsements = onSnapshot(
          query(collection(db, 'mentor_endorsements'), where('mentorId', '==', userProfile.mentorId), limit(250)),
          (snap) => {
            prodEndorsements = snap.docs.map(d => ({ id: d.id, ...d.data() } as GrantEndorsement));
            recomputeProtectedState();
          },
          (err) => handleSilentListenerError('Mentor endorsements listener error', err)
        );
      } else if (isAuthenticatedYouth) {
        unsubBookings = onSnapshot(
          query(collection(db, 'capsule_bookings'), where('applicantId', '==', user.uid), limit(100)),
          (snap) => {
            prodBookings = snap.docs.map(d => ({ id: d.id, ...d.data() } as CapsuleBooking));
            reportFirestoreOnline();
            recomputeProtectedState();
          },
          (err) => handleSilentListenerError('Youth bookings listener error', err)
        );

        unsubGrants = onSnapshot(
          query(collection(db, 'grant_applications'), where('applicantId', '==', user.uid), limit(100)),
          (snap) => {
            prodGrants = snap.docs.map(d => ({ id: d.id, ...d.data() } as GrantApplication));
            recomputeProtectedState();
          },
          (err) => handleSilentListenerError('Youth grants listener error', err)
        );

        unsubCashflow = onSnapshot(
          query(collection(db, 'cashflow_records'), where('ownerId', '==', user.uid), limit(250)),
          (snap) => {
            prodCashflow = snap.docs.map(d => ({ id: d.id, ...d.data() } as KioskDailySale));
            recomputeProtectedState();
          },
          (err) => handleSilentListenerError('Youth cashflow listener error', err)
        );

        unsubTickets = onSnapshot(
          query(collection(db, 'maintenance_tickets'), where('ownerId', '==', user.uid), limit(100)),
          (snap) => {
            prodTickets = snap.docs.map(d => ({ id: d.id, ...d.data() } as MaintenanceTicket));
            recomputeProtectedState();
          },
          (err) => handleSilentListenerError('Youth tickets listener error', err)
        );

        unsubMentorSessions = onSnapshot(
          query(collection(db, 'mentor_sessions'), where('applicantId', '==', user.uid), limit(100)),
          (snap) => {
            prodSessions = snap.docs.map(d => ({ id: d.id, ...d.data() } as MentorshipRegistration));
            recomputeProtectedState();
          },
          (err) => handleSilentListenerError('Youth sessions listener error', err)
        );

        unsubEndorsements = onSnapshot(
          query(collection(db, 'mentor_endorsements'), where('menteeId', '==', user.uid), limit(100)),
          (snap) => {
            prodEndorsements = snap.docs.map(d => ({ id: d.id, ...d.data() } as GrantEndorsement));
            recomputeProtectedState();
          },
          (err) => handleSilentListenerError('Youth endorsements listener error', err)
        );
      }
    }

    // Real-time DemoSync listeners for Demo sessions and Admin monitoring
    let unsubDemoBookings = () => {};
    let unsubDemoGrants = () => {};
    let unsubDemoTickets = () => {};
    let unsubDemoCashflow = () => {};
    let unsubDemoSessions = () => {};
    let unsubDemoEndorsements = () => {};

    if (auth.currentUser || user) {
      unsubDemoGrants = subscribeDemoSyncCollection<GrantApplication>('grant', (items, delIds) => {
        demoSyncGrants = items;
        demoSyncDeletedGrants = delIds;
        recomputeProtectedState();
      });
      if (!isMentor) {
        unsubDemoBookings = subscribeDemoSyncCollection<CapsuleBooking>('booking', (items, delIds) => {
          demoSyncBookings = items;
          demoSyncDeletedBookings = delIds;
          recomputeProtectedState();
        });
        unsubDemoTickets = subscribeDemoSyncCollection<MaintenanceTicket>('ticket', (items, delIds) => {
          demoSyncTickets = items;
          demoSyncDeletedTickets = delIds;
          recomputeProtectedState();
        });
        if (!isAdmin) {
          unsubDemoCashflow = subscribeDemoSyncCollection<KioskDailySale>('cashflow', (items, delIds) => {
            demoSyncCashflow = items;
            demoSyncDeletedCashflow = delIds;
            recomputeProtectedState();
          });
        }
      }
      unsubDemoSessions = subscribeDemoSyncCollection<MentorshipRegistration>('session', (items, delIds) => {
        demoSyncSessions = items;
        demoSyncDeletedSessions = delIds;
        recomputeProtectedState();
      });
      unsubDemoEndorsements = subscribeDemoSyncCollection<GrantEndorsement>('endorsement', (items, delIds) => {
        demoSyncEndorsements = items;
        demoSyncDeletedEndorsements = delIds;
        recomputeProtectedState();
      });
    }

    return () => {
      window.removeEventListener('kbelia_demo_data_updated', handleLocalDemoUpdate);
      window.removeEventListener('kbelia_cashflow_updated', handleLocalDemoUpdate);
      unsubCrossTab();
      unsubBookings();
      unsubGrants();
      unsubCashflow();
      unsubTickets();
      unsubMentorSessions();
      unsubEndorsements();
      unsubDemoBookings();
      unsubDemoGrants();
      unsubDemoTickets();
      unsubDemoCashflow();
      unsubDemoSessions();
      unsubDemoEndorsements();
    };
  }, [user?.uid, user?.isDemo, user?.email, firebaseAuthUid, isAdmin, isMentor, isAuthenticatedYouth, userProfile?.mentorId, refreshTrigger]);

  // Auto-run ONE-TIME clean reset (remove manual records, keep user's admin account, replace with clean unique dataset)
  // guarded by both Firestore sentinel and localStorage flag, then fall back to non-destructive smart sync.
  const languageRef = useRef(language);
  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    if (!user) return;
    if (isProductionAuthenticated() && isAdmin) {
      let cancelled = false;
      (async () => {
        try {
          const alreadyReset = await hasCleanResetSentinel();
          if (cancelled) return;
          const isEn = languageRef.current === 'en';
          if (!alreadyReset) {
            showToast({
              type: 'info',
              title: isEn ? 'Cleaning Database' : 'Membersihkan Pangkalan Data',
              message: isEn
                ? 'Removing manual records and restoring the clean system dataset (your admin account is preserved)...'
                : 'Memadam rekod manual dan menggantikan dengan set data bersih sistem (akaun admin anda dikekalkan)...'
            });
            const resetRes = await cleanResetAndReseedDatabase({ forceRun: false });
            if (cancelled) return;
            if (resetRes.ok && !resetRes.skippedAlreadyDone) {
              setRefreshTrigger((prev) => prev + 1);
              window.dispatchEvent(new CustomEvent('kbelia_clean_reset_completed', { detail: resetRes }));
              showToast({
                type: 'success',
                title: isEn ? 'Database Cleaned' : 'Pangkalan Data Bersih',
                message: isEn
                  ? `Removed ${resetRes.deletedDocs} manual record(s), synced ${resetRes.rewrittenDocs} clean records, and kept your admin account.`
                  : `${resetRes.deletedDocs} rekod manual dipadam, ${resetRes.rewrittenDocs} rekod bersih disegerak, dan akaun admin anda dikekalkan.`
              });
            } else if (!resetRes.ok) {
              window.dispatchEvent(new CustomEvent('kbelia_clean_reset_completed', { detail: resetRes }));
              showToast({
                type: 'error',
                title: isEn ? 'Cleanup Failed' : 'Pembersihan Gagal',
                message:
                  resetRes.error ||
                  (isEn
                    ? 'Could not complete the automatic cleanup. Please retry from Admin Settings.'
                    : 'Pembersihan automatik gagal diselesaikan. Sila cuba semula di Tetapan Admin.')
              });
            }
            return;
          }

          const sessionKey = 'kbelia_smart_sync_done_v1';
          if (!sessionStorage.getItem(sessionKey)) {
            syncMissingAndDedupeImagesToFirebase().then((res) => {
              if (res.ok) {
                try {
                  sessionStorage.setItem(sessionKey, 'true');
                } catch {
                  // ignore
                }
              }
            });
          }
        } catch {
          // ignore
        }
      })();
      return () => {
        cancelled = true;
      };
    }
    if (user.isDemo && firebaseAuthUid) {
      void ensureDemoFirebaseSeeded();
    }
  }, [user?.uid, user?.isDemo, firebaseAuthUid, isAdmin]);

  // Synchronize slot status with active maintenance tickets, reserved/occupied bookings, and released cancellations
  const enrichedSlots = React.useMemo(() => {
    return slots.map(slot => {
      // 0. Active maintenance ticket (in_progress) overrides slot status to 'maintenance'
      const activeMaintenance = maintenanceTickets.find(
        t => t.status === 'in_progress' && t.slotCode?.trim().toUpperCase() === slot.code?.trim().toUpperCase()
      );
      if (activeMaintenance) {
        return {
          ...slot,
          status: 'maintenance' as SlotStatus
        };
      }

      // 1. Check if there is an approved booking for this slot
      const approvedBooking = bookings.find(b => 
        b.status === 'approved' && (b.slotId === slot.id || b.slotCode === slot.code)
      );
      if (approvedBooking) {
        const isPaid = approvedBooking.paymentStatus === 'paid' && Boolean(approvedBooking.paymentReference);
        const isActivated = Boolean(approvedBooking.tenancySigned && isPaid);
        return {
          ...slot,
          status: (isActivated ? 'occupied' : 'reserved') as SlotStatus,
          currentTenantBusinessName: approvedBooking.businessName || slot.currentTenantBusinessName,
          currentTenantId: approvedBooking.applicantId || slot.currentTenantId
        };
      }

      // 2. Pending booking does NOT lock/reserve the physical slot until Admin approves
      // 3. Release stale tenant metadata if slot previously belonged to a cancelled/rejected booking
      const releasedBooking = bookings.find(
        b =>
          (b.status === 'cancelled' || b.status === 'rejected') &&
          (b.slotId === slot.id || b.slotCode === slot.code) &&
          slot.currentTenantId &&
          b.applicantId === slot.currentTenantId
      );
      if (releasedBooking) {
        return {
          ...slot,
          status: 'available' as SlotStatus,
          currentTenantBusinessName: '',
          currentTenantId: ''
        };
      }

      // 4. Historical occupied tenant without a booking record stays occupied
      if (slot.currentTenantBusinessName && slot.status === 'available') {
        return {
          ...slot,
          status: 'occupied' as SlotStatus
        };
      }

      return slot;
    });
  }, [slots, bookings, maintenanceTickets]);

  const hasActiveYouthBooking =
    isYouth &&
    Boolean(user) &&
    bookings.some(
      (b) =>
        (b.applicantId === user?.uid ||
          (user?.email && b.applicantEmail?.toLowerCase() === user.email.toLowerCase())) &&
        (b.status === 'pending' || b.status === 'approved')
    );

  const promptBeliaLoginForAction = (message: string) => {
    showToast({
      type: 'info',
      title: language === 'en' ? 'Belia Login Required' : 'Log Masuk Belia Diperlukan',
      message
    });
    setActiveTab('login');
  };

  const handleOpenBookingForSlot = (slot: CapsuleSlot) => {
    if (!user) {
      setSelectedSlotForTenantDetail(slot);
      setIsTenantDetailModalOpen(true);
      return;
    }

    // If slot is occupied, reserved, or has an active tenant, display the Tenant & Capsule details dossier
    const isOccupied = slot.status !== 'available' || Boolean(slot.currentTenantBusinessName);
    if (isOccupied) {
      setSelectedSlotForTenantDetail(slot);
      setIsTenantDetailModalOpen(true);
      return;
    }

    // Strict role guard: Only Youth Entrepreneurs can apply for capsule bookings
    if (isAdmin || isMentor) {
      showToast({
        type: 'warning',
        title: language === 'en' ? 'Role Access Restricted' : 'Batas Peranan Sistem',
        message: isAdmin
          ? language === 'en'
            ? 'Admins only manage slot approvals and cannot apply for a kiosk.'
            : 'Pentadbir hanya mengurus kelulusan slot dan tidak dibenarkan memohon tapak kiosk.'
          : language === 'en'
          ? 'Mentors are not permitted to submit entrepreneur kiosk leases.'
          : 'Mentor bimbingan tidak dibenarkan membuat permohonan sewaan kiosk usahawan.'
      });
      return;
    }

    if (hasActiveYouthBooking) {
      showToast({
        type: 'warning',
        title: language === 'en' ? '1 Active Kiosk Booking Limit' : 'Had 1 Tempahan Kiosk Aktif',
        message:
          language === 'en'
            ? 'You already have 1 active kiosk booking. Please cancel your existing booking in Manage Bookings before selecting a new unit.'
            : 'Anda sudah mempunyai 1 tempahan kiosk aktif. Sila batalkan tempahan sedia ada di halaman Urus & Batal Tempahan sebelum memilih unit baharu.'
      });
      setKioskPageView('manage');
      navigateWithSkeleton('academic', 'manage');
      return;
    }

    setSelectedSlotForBooking(slot);
    setKioskPageView('book');
    navigateWithSkeleton('academic', 'book');
  };

  const handleOpenTenantDetail = (slot: CapsuleSlot) => {
    setSelectedSlotForTenantDetail(slot);
    setIsTenantDetailModalOpen(true);
  };

  const handleOpenNewBooking = () => {
    if (!user) {
      promptBeliaLoginForAction(
        language === 'en'
          ? 'Please sign in with a Belia account to apply for a kiosk.'
          : 'Sila log masuk akaun Belia Kelantan untuk memohon tapak kiosk.'
      );
      return;
    }

    if (isAdmin || isMentor) {
      showToast({
        type: 'warning',
        title: language === 'en' ? 'Role Access Restricted' : 'Batas Peranan Sistem',
        message:
          language === 'en'
            ? 'Kiosk application forms are reserved for Youth Entrepreneurs only.'
            : 'Borang permohonan tapak kiosk dikhaskan untuk Usahawan Belia sahaja.'
      });
      return;
    }

    if (hasActiveYouthBooking) {
      showToast({
        type: 'warning',
        title: language === 'en' ? '1 Active Kiosk Booking Limit' : 'Had 1 Tempahan Kiosk Aktif',
        message:
          language === 'en'
            ? 'You already have 1 active kiosk booking. Please cancel your existing booking first.'
            : 'Anda sudah mempunyai 1 tempahan kiosk aktif. Sila batalkan tempahan sedia ada terlebih dahulu.'
      });
      setKioskPageView('manage');
      navigateWithSkeleton('academic', 'manage');
      return;
    }

    const firstAvailable = enrichedSlots.find(s => s.status === 'available' && !s.currentTenantBusinessName);
    setSelectedSlotForBooking(firstAvailable || null);
    setKioskPageView('book');
    navigateWithSkeleton('academic', 'book');
  };

  const handleOpenGrantModal = (programTitle?: string, amount?: string) => {
    if (!user) {
      promptBeliaLoginForAction(
        language === 'en'
          ? 'Please sign in with a Belia account to apply for grants.'
          : 'Sila log masuk akaun Belia Kelantan untuk membuat permohonan geran.'
      );
      return;
    }

    if (isAdmin || isMentor) {
      showToast({
        type: 'warning',
        title: language === 'en' ? 'Role Access Restricted' : 'Batas Peranan Sistem',
        message: isMentor
          ? language === 'en'
            ? 'Mentors use the Grant Endorsements module in the Mentor Portal and do not submit youth grant applications.'
            : 'Mentor menggunakan modul Perakuan Geran di Portal Mentor dan tidak memohon geran sebagai belia.'
          : language === 'en'
          ? 'Admins manage grant approvals and do not submit grant funding applications.'
          : 'Pentadbir hanya mengurus kelulusan geran dan tidak membuat permohonan dana.'
      });
      return;
    }
    setSelectedGrantTitle(programTitle?.trim() || '');
    setSelectedGrantAmount(amount?.trim() || '');
    setIsGrantModalOpen(true);
  };

  const handleCloseGrantModal = () => {
    setIsGrantModalOpen(false);
    setSelectedGrantTitle('');
    setSelectedGrantAmount('');
  };

  const handleOpenMentorshipClinicGuarded = () => {
    if (isAdmin || isMentor) {
      showToast({
        type: 'warning',
        title: language === 'en' ? 'Role Access Restricted' : 'Batas Peranan Sistem',
        message:
          language === 'en'
            ? 'Mentor coaching booking is reserved for Youth Entrepreneur accounts.'
            : 'Halaman bimbingan mentor hanya dibuka untuk akaun Usahawan Belia.'
      });
      return;
    }
    navigateWithSkeleton('mentorship');
  };

  const handleViewOfferLetter = (booking: CapsuleBooking) => {
    if (isMentor) return;
    setSelectedBookingForOffer(booking);
    setIsOfferLetterOpen(true);
  };

  const handleOpenBusinessDetail = (biz: BusinessListing) => {
    setSelectedBusinessForDetail(biz);
    setIsBusinessDetailModalOpen(true);
  };

  const triggerRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleCancelGrantApplication = async (grant: GrantApplication) => {
    try {
      await updateGrantApplicationStatus(grant.id, 'cancelled', 'Permohonan geran dibatalkan oleh pemohon.', grant);
      triggerRefresh();
      showToast({
        type: 'info',
        title: language === 'en' ? 'Grant Request Cancelled' : 'Permohonan Geran Dibatalkan',
        message: grant.programTitle
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: language === 'en' ? 'Cancellation Failed' : 'Gagal Membatalkan',
        message: err?.message || (language === 'en' ? 'Please try again.' : 'Sila cuba lagi.')
      });
    }
  };

  // Strictly role-scoped derived collections
  const myBusiness = isYouth ? findOwnedBusiness(businesses, user) : null;
  const myProducts = isYouth ? products.filter(p => p.ownerId === user?.uid || (myBusiness && p.businessId === myBusiness.id)) : [];
  const myBookings = isYouth ? bookings.filter(b => b.applicantId === user?.uid) : [];
  const eligibleReportBooking = isYouth
    ? myBookings.find(b => b.status === 'approved' && Boolean(b.tenancySigned) && isBookingPaid(b)) || null
    : null;
  const myYouthTickets = isYouth
    ? maintenanceTickets.filter(t => Boolean(t.ownerId && t.ownerId === user?.uid))
    : maintenanceTickets;
  const handleOpenMaintenanceModalGuarded = () => {
    if (!isYouth) {
      setIsMaintenanceModalOpen(true);
      return;
    }
    if (!eligibleReportBooking) {
      showToast({
        type: 'info',
        title: language === 'en' ? 'Facility Reports Locked' : 'Aduan Fasiliti Belum Dibuka',
        message:
          language === 'en'
            ? 'Facility reports open after your kiosk is approved, tenancy agreement is signed, and rent is paid.'
            : 'Aduan fasiliti hanya dibuka selepas permohonan diluluskan, perjanjian sewa ditandatangani, dan sewa disahkan dibayar.'
      });
      return;
    }
    setIsMaintenanceModalOpen(true);
  };
  const myYouthGrants = isYouth
    ? grantApplications.filter(g => g.applicantId === user?.uid || (user?.email && g.applicantEmail.toLowerCase() === user.email.toLowerCase()))
    : [];
  const scopedMentorRegistrations = isMentor
    ? mentorshipRegistrations.filter(r => r.mentorId === (userProfile?.mentorId || ''))
    : isYouth
    ? mentorshipRegistrations.filter(r => r.applicantId === user?.uid || (user?.email && r.entrepreneurEmail?.toLowerCase() === user.email.toLowerCase()))
    : mentorshipRegistrations;

  // -1. DIRECT /admin URL RBAC GUARD (Never flash AdminDashboard before role is verified)
  if (adminRouteRequested) {
    if (authLoading) {
      return (
        <div
          lang={language === 'en' ? 'en' : 'ms'}
          className="min-h-screen flex flex-col items-center justify-center bg-[#F7F6F2] dark:bg-[#0D1110] text-[#18211E] dark:text-[#F2F0EA] px-6"
        >
          <KBeliaLogo size="md" />
          <p className="mt-4 text-sm text-[#4E5A54] dark:text-[#9FA9A4]">
            {language === 'en' ? 'Verifying route access permissions...' : 'Menyemak kebenaran akses laluan...'}
          </p>
        </div>
      );
    }

    // Unauthenticated guest attempting direct /admin access → 401 screen (/admin stays in URL bar)
    if (!user) {
      return (
        <>
          <AccessDeniedView
            statusCode={401}
            role="guest"
            requestedPath={requestedAdminPath}
            onPrimaryAction={() => {
              setAdminRouteRequested(false);
              lastLoggedRbacKeyRef.current = null;
              resetUrlToRoot();
              setActiveTab('login');
            }}
            onSecondaryAction={() => {
              setAdminRouteRequested(false);
              lastLoggedRbacKeyRef.current = null;
              resetUrlToRoot();
              setActiveTab('landing');
            }}
          />
          <LoginModal />
        </>
      );
    }

    // Authenticated non-Admin (Youth Entrepreneur or Industry Mentor) → 403 screen (/admin stays in URL bar)
    if (!isAdmin) {
      const blockedRole = isMentor ? 'mentor' : 'youth';
      return (
        <>
          <AccessDeniedView
            statusCode={403}
            role={blockedRole}
            requestedPath={requestedAdminPath}
            userEmail={user.email || userProfile?.email || null}
            onPrimaryAction={() => {
              setAdminRouteRequested(false);
              lastLoggedRbacKeyRef.current = null;
              resetUrlToRoot();
              setActiveTab(isMentor ? 'mentor' : 'merchant');
            }}
            onSecondaryAction={async () => {
              if (isMentor) {
                await logout();
                setAdminRouteRequested(false);
                lastLoggedRbacKeyRef.current = null;
                resetUrlToRoot();
                setActiveTab('login');
              } else {
                setAdminRouteRequested(false);
                lastLoggedRbacKeyRef.current = null;
                resetUrlToRoot();
                setActiveTab('landing');
              }
            }}
          />
          <LoginModal />
        </>
      );
    }
  }

  // 0. STANDALONE LANDING PAGE (Welcoming homepage on initial link load)
  if (activeTab === 'landing') {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-black dark:text-white font-sans antialiased transition-colors duration-200">
        <TopProgressBar />
        <LandingPage
          setActiveTab={setActiveTab}
          slots={enrichedSlots}
          businesses={businesses}
          programs={programs}
          onSelectSlot={handleOpenBookingForSlot}
          onSelectBusiness={handleOpenBusinessDetail}
          onOpenNewBooking={handleOpenNewBooking}
          onOpenGrantModal={handleOpenGrantModal}
        />

        <CapsuleTenantDetailModal
          isOpen={isTenantDetailModalOpen}
          onClose={() => setIsTenantDetailModalOpen(false)}
          slot={selectedSlotForTenantDetail}
          businesses={businesses}
          products={products}
          onSelectBusiness={(biz) => {
            setIsTenantDetailModalOpen(false);
            handleOpenBusinessDetail(biz);
          }}
          onApplySlot={(slot) => {
            setIsTenantDetailModalOpen(false);
            promptBeliaLoginForAction(
              language === 'en'
                ? `Please sign in with a Youth Entrepreneur account to apply for kiosk ${slot.code}.`
                : `Sila log masuk akaun Usahawan Belia untuk memohon unit kiosk ${slot.code}.`
            );
          }}
        />

        <BusinessDetailModal
          isOpen={isBusinessDetailModalOpen}
          onClose={() => setIsBusinessDetailModalOpen(false)}
          business={selectedBusinessForDetail}
          products={products.filter(p => selectedBusinessForDetail && p.businessId === selectedBusinessForDetail.id)}
        />

        <GrantModal
          isOpen={isGrantModalOpen}
          onClose={handleCloseGrantModal}
          initialProgramTitle={selectedGrantTitle}
          initialGrantAmount={selectedGrantAmount}
          programs={programs}
          portalSettings={portalSettings}
          myBusiness={myBusiness}
          existingGrants={myYouthGrants}
          onGoToBusinessProfile={() => {
            handleCloseGrantModal();
            setMerchantSubTab('profile');
            navigateWithSkeleton('merchant', 'profile');
          }}
          onSuccess={() => {
            triggerRefresh();
            handleCloseGrantModal();
          }}
        />

        <PublicVerificationModal
          isOpen={isVerificationModalOpen}
          defaultRefCode={verificationRefCode}
          bookings={bookings}
          businesses={businesses}
          grantApplications={grantApplications}
          grantEndorsements={grantEndorsements}
          onClose={() => setIsVerificationModalOpen(false)}
        />

        <LoginModal />
      </div>
    );
  }

  // 1. STANDALONE LOGIN PAGE (Separated from dashboard)
  if (activeTab === 'login') {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-black dark:text-white font-sans antialiased transition-colors duration-200">
        <LoginPage 
          setActiveTab={setActiveTab} 
          onOpenBooking={handleOpenNewBooking} 
        />

        <BusinessDetailModal
          isOpen={isBusinessDetailModalOpen}
          onClose={() => setIsBusinessDetailModalOpen(false)}
          business={selectedBusinessForDetail}
          products={products.filter(p => selectedBusinessForDetail && p.businessId === selectedBusinessForDetail.id)}
        />

        <LoginModal />
      </div>
    );
  }

  // 1b. STANDALONE REGISTER PAGE (Dedicated Laman Pendaftaran Usahawan Belia)
  if (activeTab === 'register') {
    return (
      <div lang={language === 'en' ? 'en' : 'ms'} className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-black dark:text-white font-sans antialiased transition-colors duration-200">
        <RegisterPage 
          setActiveTab={setActiveTab} 
          onOpenBooking={handleOpenNewBooking} 
        />

        <BusinessDetailModal
          isOpen={isBusinessDetailModalOpen}
          onClose={() => setIsBusinessDetailModalOpen(false)}
          business={selectedBusinessForDetail}
          products={products.filter(p => selectedBusinessForDetail && p.businessId === selectedBusinessForDetail.id)}
        />

        <LoginModal />
      </div>
    );
  }

  // Hard Auth Guard: Prevent any unauthenticated access to internal portal/dashboard modules
  if (!user) {
    return (
      <div lang={language === 'en' ? 'en' : 'ms'} className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-black dark:text-white font-sans antialiased transition-colors duration-200">
        <LoginPage
          setActiveTab={setActiveTab}
          onOpenBooking={handleOpenNewBooking}
        />
        <LoginModal />
      </div>
    );
  }

  return (
    <div lang={language === 'en' ? 'en' : 'ms'} className="h-screen bg-slate-50 dark:bg-zinc-950 flex flex-col text-black dark:text-white font-sans antialiased transition-colors duration-200 overflow-hidden">
      <TopProgressBar />
      {/* 1. TOP HEADER BAR */}
      <UMKHeader
        activeTab={activeTab}
        setActiveTab={navigateWithSkeleton}
        isSidebarCollapsed={isSidebarCollapsed}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
        onToggleMobileSidebar={() => setIsMobileSidebarOpen(prev => !prev)}
        onSelectMerchantSubTab={(sub) => {
          setMerchantSubTab(sub);
          navigateWithSkeleton('merchant', sub);
        }}
        onSelectAdminSubTab={(sub) => {
          setAdminSubTab(sub);
          navigateWithSkeleton('admin', sub);
        }}
        onSelectMentorSubTab={(sub) => {
          setMentorSubTab(sub);
          navigateWithSkeleton('mentor', sub);
        }}
        onSelectKioskView={(view) => {
          setKioskPageView(view);
          navigateWithSkeleton('academic', view);
        }}
        onOpenBooking={handleOpenNewBooking}
        slots={enrichedSlots}
        businesses={businesses}
        programs={programs}
        onSelectSlot={handleOpenBookingForSlot}
        onSelectBusiness={handleOpenBusinessDetail}
        onOpenGrantModal={handleOpenGrantModal}
        notificationContext={{
          myBookings,
          myGrants: myYouthGrants,
          myMentorships: scopedMentorRegistrations,
          bookings,
          grantApplications,
          maintenanceTickets,
          businesses,
          mentorshipRegistrations: scopedMentorRegistrations,
          portalSettings,
          mentorId: isMentor
            ? (mentors.find((m) => m.id === (userProfile?.mentorId || mentors[0]?.id)) || mentors[0])?.id
            : undefined
        }}
      />

      {/* 2. MAIN APPLICATION CONTAINER (Sidebar + Content Grid) */}
      <div className="flex-1 flex overflow-hidden min-h-0 relative">
        
        {/* Left Collapsible Sidebar + Responsive Mobile Drawer */}
        <UMKSidebar
          activeTab={activeTab}
          setActiveTab={navigateWithSkeleton}
          isCollapsed={isSidebarCollapsed}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          onOpenBooking={handleOpenNewBooking}
          onOpenMentorshipClinic={handleOpenMentorshipClinicGuarded}
          merchantSubTab={merchantSubTab}
          onSelectMerchantSubTab={(sub) => {
            setMerchantSubTab(sub);
            navigateWithSkeleton('merchant', sub);
          }}
          adminSubTab={adminSubTab}
          onSelectAdminSubTab={(sub) => {
            setAdminSubTab(sub);
            navigateWithSkeleton('admin', sub);
          }}
          mentorSubTab={mentorSubTab}
          onSelectMentorSubTab={(sub) => {
            setMentorSubTab(sub);
            navigateWithSkeleton('mentor', sub);
          }}
          notificationData={{
            userId: user?.uid,
            userEmail: user?.email || userProfile?.email,
            myBusiness,
            myProducts,
            myBookings,
            myGrants: myYouthGrants,
            myMentorships: scopedMentorRegistrations,
            cashflowRecords,
            businesses,
            bookings,
            slots: enrichedSlots,
            grantApplications,
            mentorshipRegistrations: scopedMentorRegistrations,
            maintenanceTickets,
            newsItems,
            portalSettings,
            currentMentor: isMentor
              ? mentors.find((m) => m.id === (userProfile?.mentorId || mentors[0]?.id)) || mentors[0] || null
              : null,
            grantEndorsements
          }}
        />

        {/* Center/Right Dynamic Body */}
        <main
          ref={mainScrollRef}
          className={`flex-1 h-full overflow-y-auto overflow-x-hidden p-3 sm:p-5 pb-24 md:pb-5 w-full max-w-none min-w-0 scroll-smooth transition-colors ${
            getRoleTheme(isAdmin ? 'admin' : isMentor ? 'mentor' : 'belia').canvasClass
          }`}
        >
          <div className="w-full">
          {/* Universal Dashboard Banner Header */}
          <DashboardBannerHeader
            activeTab={activeTab}
            role={isAdmin ? 'admin' : isMentor ? 'mentor' : 'belia'}
            userName={userProfile?.fullName || user?.displayName || (language === 'en' ? 'K-Belia User' : 'Pengguna K-Belia')}
            merchantSubTab={merchantSubTab}
            adminSubTab={adminSubTab}
            mentorSubTab={mentorSubTab}
            onNavigateHome={() => navigateWithSkeleton('home')}
            onNavigateTab={navigateWithSkeleton}
          />

          <PageSkeleton
            active={isPageSkeletonVisible}
            transitionKey={`${skeletonTransitionKey}:${activeTab}:${adminSubTab}:${mentorSubTab}:${merchantSubTab}`}
          >
          <Suspense
            fallback={
              <div className="space-y-4 py-2 animate-pulse" aria-busy="true">
                <div className="h-28 rounded-2xl bg-slate-200/70 dark:bg-zinc-800/70" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="h-24 rounded-2xl bg-slate-200/60 dark:bg-zinc-800/60" />
                  <div className="h-24 rounded-2xl bg-slate-200/60 dark:bg-zinc-800/60" />
                  <div className="h-24 rounded-2xl bg-slate-200/60 dark:bg-zinc-800/60" />
                </div>
                <div className="h-64 rounded-2xl bg-slate-200/50 dark:bg-zinc-800/50" />
              </div>
            }
          >
          {/* Tab Route Content: Home View strictly routed by role */}
          {activeTab === 'home' && (
            <>
              {/* 1. ADMIN DASHBOARD VIEW */}
              {isAdmin && (
                <div className="pt-0.5">
                  <AdminDashboard
                    slots={enrichedSlots}
                    businesses={businesses}
                    products={products}
                    bookings={bookings}
                    programs={programs}
                    programRegistrations={programRegistrations}
                    grantApplications={grantApplications}
                    grantEndorsements={grantEndorsements}
                    mentorshipRegistrations={mentorshipRegistrations}
                    mentors={mentors}
                    maintenanceTickets={maintenanceTickets}
                    portalSettings={portalSettings}
                    newsItems={newsItems}
                    communityPosts={communityPosts}
                    onUpdateMentor={handleUpdateMentorProfile}
                    onRefresh={triggerRefresh}
                    activeSubTab={adminSubTab}
                    onSelectSubTab={(sub) => {
                      setAdminSubTab(sub);
                      triggerSkeletonTransition('admin', sub);
                    }}
                    onOpenSettingsTab={() => navigateWithSkeleton('settings')}
                  />
                </div>
              )}

              {/* 2. MENTOR DASHBOARD VIEW */}
              {isMentor && (
                <div className="pt-0.5">
                  <MentorPortal
                    mentors={mentors}
                    registrations={scopedMentorRegistrations}
                    businesses={businesses}
                    grantApplications={grantApplications}
                    onUpdateRegistration={handleUpdateMentorshipRegistration}
                    onUpdateMentor={handleUpdateMentorProfile}
                    onRefresh={triggerRefresh}
                    activeSubTab={mentorSubTab}
                    onSelectSubTab={(sub) => {
                      setMentorSubTab(sub);
                      triggerSkeletonTransition('mentor', sub);
                    }}
                    onOpenSettingsTab={() => navigateWithSkeleton('settings')}
                  />
                </div>
              )}

              {/* 3. YOUTH ENTREPRENEUR DASHBOARD VIEW */}
              {isYouth && (
                <div className="pt-0.5">
                  <MerchantPortal
                    myBusiness={myBusiness}
                    myProducts={myProducts}
                    myBookings={myBookings}
                    slots={enrichedSlots}
                    grantApplications={myYouthGrants}
                    grantEndorsements={grantEndorsements}
                    cashflowRecords={cashflowRecords}
                    maintenanceTickets={myYouthTickets}
                    mentorshipRegistrations={scopedMentorRegistrations}
                    onViewOfferLetter={handleViewOfferLetter}
                    onOpenTenancyAgreement={(booking) => {
                      setSelectedBookingForTenancy(booking);
                      setIsTenancyModalOpen(true);
                    }}
                    onOpenVerification={(refCode) => {
                      setVerificationRefCode(refCode || myBookings[0]?.id || 'KBN-KB-2026-8819');
                      setIsVerificationModalOpen(true);
                    }}
                    onOpenBookingModal={handleOpenNewBooking}
                    onOpenBookingTab={(viewOverride) => {
                      const targetView: KioskPageView = viewOverride || (hasActiveYouthBooking ? 'manage' : 'browse');
                      setKioskPageView(targetView);
                      navigateWithSkeleton('academic', targetView);
                    }}
                    onOpenSettingsTab={() => navigateWithSkeleton('settings')}
                    onOpenMentorshipClinic={handleOpenMentorshipClinicGuarded}
                    onOpenMaintenanceModal={handleOpenMaintenanceModalGuarded}
                    onRefresh={triggerRefresh}
                    activeSubTab={merchantSubTab}
                    onSelectSubTab={(sub) => {
                      setMerchantSubTab(sub);
                      triggerSkeletonTransition('merchant', sub);
                    }}
                  />
                </div>
              )}
            </>
          )}

          {/* KAPSUL NIAGA VIEW */}
          {activeTab === 'academic' && (() => {
            const roleTheme = getRoleTheme(isAdmin ? 'admin' : isMentor ? 'mentor' : 'belia');
            return isMentor ? (
              <div className={`rounded-2xl border p-8 sm:p-10 text-center space-y-4 ${roleTheme.surfaceClass}`}>
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mx-auto ${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass} ${roleTheme.accentTextClass}`}>
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-[#F5F3EE]">
                    {language === 'en' ? 'Youth Entrepreneur Access Only' : 'Akses Khusus untuk Usahawan Belia'}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-stone-400 max-w-md mx-auto mt-1.5 leading-relaxed">
                    {language === 'en'
                      ? 'Mentor accounts focus on advisory sessions, meeting schedules, and entrepreneur endorsement letters in the Dashboard.'
                      : 'Akaun Mentor tertumpu kepada sesi bimbingan, jadual pertemuan, dan surat sokongan geran di Dashboard.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateWithSkeleton('mentor')}
                  className={`px-5 py-2.5 font-semibold rounded-xl text-sm transition-colors cursor-pointer inline-flex items-center gap-2 ${roleTheme.primaryButtonClass}`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>{language === 'en' ? 'Go to Dashboard' : 'Ke Dashboard'}</span>
                </button>
              </div>
            ) : isAdmin ? (
              <div className="pt-0.5">
                <CapsuleGrid
                  slots={enrichedSlots}
                  bookings={bookings}
                  portalSettings={portalSettings}
                  onSelectSlot={handleOpenBookingForSlot}
                  onViewTenantDetail={handleOpenTenantDetail}
                  onOpenNewBooking={handleOpenNewBooking}
                  onAddSlot={() => { setAdminSubTab('slots'); navigateWithSkeleton('admin', 'slots'); }}
                  selectedHub={selectedHubFilter}
                  onSelectHub={setSelectedHubFilter}
                  maxBudget={maxBudgetFilter}
                  onBudgetChange={setMaxBudgetFilter}
                  isReadOnly={true}
                />
              </div>
            ) : (
              <div className="pt-0.5">
                <KioskBookingPage
                  slots={enrichedSlots}
                  bookings={bookings}
                  maintenanceTickets={myYouthTickets}
                  portalSettings={portalSettings}
                  view={kioskPageView}
                  onChangeView={setKioskPageView}
                  preselectedSlot={selectedSlotForBooking}
                  onSelectSlotForBooking={(slot) => setSelectedSlotForBooking(slot)}
                  onViewTenantDetail={handleOpenTenantDetail}
                  selectedHub={selectedHubFilter}
                  onSelectHub={setSelectedHubFilter}
                  maxBudget={maxBudgetFilter}
                  onBudgetChange={setMaxBudgetFilter}
                  onRefresh={triggerRefresh}
                  onViewOfferLetter={handleViewOfferLetter}
                  onOpenTenancyAgreement={(booking) => {
                    setSelectedBookingForTenancy(booking);
                    setIsTenancyModalOpen(true);
                  }}
                  onOpenVerification={(refCode) => {
                    setVerificationRefCode(refCode || myBookings[0]?.id || 'KBN-KB-2026-8819');
                    setIsVerificationModalOpen(true);
                  }}
                  onOpenMaintenanceModal={handleOpenMaintenanceModalGuarded}
                />
              </div>
            );
          })()}

          {/* DIREKTORI USAHAWAN KELANTAN */}
          {activeTab === 'hepa' && (() => {
            const roleTheme = getRoleTheme(isAdmin ? 'admin' : isMentor ? 'mentor' : 'belia');
            return isMentor ? (
              <div className={`rounded-2xl border p-8 sm:p-10 text-center space-y-4 ${roleTheme.surfaceClass}`}>
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mx-auto ${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass} ${roleTheme.accentTextClass}`}>
                  <Store className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-[#F5F3EE]">
                    {language === 'en' ? 'Assigned Entrepreneurs Are in Dashboard' : 'Senarai Usahawan Bimbingan di Dashboard'}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-stone-400 max-w-md mx-auto mt-1.5 leading-relaxed">
                    {language === 'en'
                      ? 'For data privacy, Mentors only view entrepreneurs assigned to their advisory roster inside the Dashboard.'
                      : 'Bagi menjaga privasi data, Mentor hanya melihat senarai usahawan di bawah seliaan masing-masing melalui Dashboard.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateWithSkeleton('mentor')}
                  className={`px-5 py-2.5 font-semibold rounded-xl text-sm transition-colors cursor-pointer inline-flex items-center gap-2 ${roleTheme.primaryButtonClass}`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>{language === 'en' ? 'Go to Dashboard' : 'Ke Dashboard'}</span>
                </button>
              </div>
            ) : (
              <div className="pt-0.5">
                <DirectorySection
                  businesses={businesses}
                  products={products}
                  onSelectBusiness={handleOpenBusinessDetail}
                  onRegisterBusiness={isYouth ? () => navigateWithSkeleton('merchant') : undefined}
                />
              </div>
            );
          })()}

          {/* GERAN BELIA & PROGRAM */}
          {activeTab === 'ceed' && (() => {
            const roleTheme = getRoleTheme(isAdmin ? 'admin' : isMentor ? 'mentor' : 'belia');
            return isMentor ? (
              <div className={`rounded-2xl border p-8 sm:p-10 text-center space-y-4 ${roleTheme.surfaceClass}`}>
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mx-auto ${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass} ${roleTheme.accentTextClass}`}>
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-[#F5F3EE]">
                    {language === 'en' ? 'Grant Endorsements Are in Dashboard' : 'Urusan Surat Sokongan Geran di Dashboard'}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-stone-400 max-w-md mx-auto mt-1.5 leading-relaxed">
                    {language === 'en'
                      ? 'Mentors manage entrepreneur grant endorsement letters through the Grant Endorsements section in the Dashboard.'
                      : 'Mentor menguruskan surat sokongan geran usahawan melalui bahagian Surat Sokongan Geran di Dashboard.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateWithSkeleton('mentor')}
                  className={`px-5 py-2.5 font-semibold rounded-xl text-sm transition-colors cursor-pointer inline-flex items-center gap-2 ${roleTheme.primaryButtonClass}`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>{language === 'en' ? 'Go to Dashboard' : 'Ke Dashboard'}</span>
                </button>
              </div>
            ) : (
              <div className="pt-0.5">
                <ProgramsSection 
                  programs={programs} 
                  grantApplications={isAdmin ? grantApplications : myYouthGrants}
                  programRegistrations={programRegistrations}
                  myBusiness={myBusiness}
                  onOpenGrantModal={isYouth ? handleOpenGrantModal : undefined}
                  onCancelGrant={isYouth ? handleCancelGrantApplication : undefined}
                  onGoToBusinessProfile={isYouth ? () => {
                    setMerchantSubTab('profile');
                    navigateWithSkeleton('merchant', 'profile');
                  } : undefined}
                  onRequireLogin={promptBeliaLoginForAction}
                  onAddProgram={isAdmin ? () => { setAdminSubTab('programs'); navigateWithSkeleton('admin', 'programs'); } : undefined}
                  onRefresh={triggerRefresh}
                  isReadOnly={isAdmin}
                />
              </div>
            );
          })()}

          {/* ACARA & EKSPO KOMUNITI */}
          {activeTab === 'events' && (() => {
            const roleTheme = getRoleTheme(isAdmin ? 'admin' : isMentor ? 'mentor' : 'belia');
            return !isYouth ? (
              <div className={`rounded-2xl border p-8 sm:p-10 text-center space-y-4 ${roleTheme.surfaceClass}`}>
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mx-auto ${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass} ${roleTheme.accentTextClass}`}>
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-[#F5F3EE]">
                    {language === 'en' ? 'Event Participation for Youth Entrepreneurs' : 'Akses Khusus untuk Usahawan Belia'}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-stone-400 max-w-md mx-auto mt-1.5 leading-relaxed">
                    {language === 'en'
                      ? 'This events and carnivals page is reserved for Youth Entrepreneur accounts.'
                      : 'Halaman penyertaan acara dan karnival ini disediakan khusus untuk akaun Usahawan Belia.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateWithSkeleton(isAdmin ? 'admin' : 'mentor')}
                  className={`px-5 py-2.5 font-semibold rounded-xl text-sm transition-colors cursor-pointer inline-flex items-center gap-2 ${roleTheme.primaryButtonClass}`}
                >
                  <span>{language === 'en' ? 'Go to Dashboard' : 'Ke Dashboard'}</span>
                </button>
              </div>
            ) : (
              <div className="pt-0.5">
                <EventsSection />
              </div>
            );
          })()}

          {/* PEMBEKAL & B2B */}
          {activeTab === 'b2b' && (() => {
            const roleTheme = getRoleTheme(isAdmin ? 'admin' : isMentor ? 'mentor' : 'belia');
            return !isYouth ? (
              <div className={`rounded-2xl border p-8 sm:p-10 text-center space-y-4 ${roleTheme.surfaceClass}`}>
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mx-auto ${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass} ${roleTheme.accentTextClass}`}>
                  <Store className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-[#F5F3EE]">
                    {language === 'en' ? 'B2B Supplier Network for Youth' : 'Akses Khusus untuk Usahawan Belia'}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-stone-400 max-w-md mx-auto mt-1.5 leading-relaxed">
                    {language === 'en'
                      ? 'This B2B supplier network is reserved for Kelantan youth entrepreneurs.'
                      : 'Rangkaian pembekal B2B ini dikhaskan untuk usahawan belia Negeri Kelantan.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateWithSkeleton(isAdmin ? 'admin' : 'mentor')}
                  className={`px-5 py-2.5 font-semibold rounded-xl text-sm transition-colors cursor-pointer inline-flex items-center gap-2 ${roleTheme.primaryButtonClass}`}
                >
                  <span>{language === 'en' ? 'Go to Dashboard' : 'Ke Dashboard'}</span>
                </button>
              </div>
            ) : (
              <div className="pt-0.5">
                <B2BMarketSection defaultBusinessName={myBusiness?.businessName} />
              </div>
            );
          })()}

          {/* PANEL ADMIN (ADMIN ONLY) */}
          {activeTab === 'admin' && (() => {
            const roleTheme = getRoleTheme(isAdmin ? 'admin' : isMentor ? 'mentor' : 'belia');
            return !isAdmin ? (
              <div className={`rounded-2xl border p-8 sm:p-10 text-center space-y-4 ${roleTheme.surfaceClass}`}>
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mx-auto ${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass} ${roleTheme.accentTextClass}`}>
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-[#F5F3EE]">
                    {language === 'en' ? 'Administrator Access Only' : 'Akses Khusus untuk Pentadbir'}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-stone-400 max-w-md mx-auto mt-1.5 leading-relaxed">
                    {isMentor 
                      ? language === 'en'
                        ? 'Your account is registered as a Mentor. This administration section is reserved for Portal Administrators.'
                        : 'Akaun anda didaftarkan sebagai Mentor. Bahagian pentadbiran ini dikhaskan untuk Pentadbir Portal.'
                      : language === 'en'
                        ? 'This page is reserved exclusively for K-Belia Portal Administrators.'
                        : 'Halaman ini dikhaskan untuk Pentadbir Portal K-Belia sahaja.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateWithSkeleton(isMentor ? 'mentor' : 'home')}
                  className={`px-5 py-2.5 font-semibold rounded-xl text-sm transition-colors cursor-pointer inline-flex items-center gap-2 ${roleTheme.primaryButtonClass}`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isMentor ? (language === 'en' ? 'Go to Dashboard' : 'Ke Dashboard') : (language === 'en' ? 'Home' : 'Laman Utama')}</span>
                </button>
              </div>
            ) : (
              <div className="pt-0.5">
                <AdminDashboard
                  slots={enrichedSlots}
                  businesses={businesses}
                  products={products}
                  bookings={bookings}
                  programs={programs}
                  programRegistrations={programRegistrations}
                  grantApplications={grantApplications}
                  grantEndorsements={grantEndorsements}
                  mentorshipRegistrations={mentorshipRegistrations}
                  mentors={mentors}
                  maintenanceTickets={maintenanceTickets}
                  portalSettings={portalSettings}
                  newsItems={newsItems}
                  communityPosts={communityPosts}
                  onUpdateMentor={handleUpdateMentorProfile}
                  onRefresh={triggerRefresh}
                  activeSubTab={adminSubTab}
                  onSelectSubTab={(sub) => {
                    setAdminSubTab(sub);
                    triggerSkeletonTransition('admin', sub);
                  }}
                  onOpenSettingsTab={() => navigateWithSkeleton('settings')}
                />
              </div>
            );
          })()}

          {/* PORTAL MENTOR (MENTOR ONLY) */}
          {activeTab === 'mentor' && (() => {
            const roleTheme = getRoleTheme(isAdmin ? 'admin' : isMentor ? 'mentor' : 'belia');
            return !isMentor ? (
              <div className={`rounded-2xl border p-8 sm:p-10 text-center space-y-4 ${roleTheme.surfaceClass}`}>
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mx-auto ${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass} ${roleTheme.accentTextClass}`}>
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-[#F5F3EE]">
                    {language === 'en' ? 'Mentor Access Only' : 'Akses Khusus untuk Panel Mentor'}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-stone-400 max-w-md mx-auto mt-1.5 leading-relaxed">
                    {isAdmin
                      ? language === 'en'
                        ? 'Administrators manage the mentor panel via the Admin workspace, while this Dashboard is reserved for Mentors.'
                        : 'Pentadbir menguruskan senarai panel mentor melalui ruang kerja Pentadbir, manakala Dashboard ini dikhaskan untuk Mentor.'
                      : language === 'en'
                        ? 'This Dashboard is reserved for K-Belia entrepreneurship mentors and advisors.'
                        : 'Dashboard ini dikhaskan untuk panel mentor dan pembimbing keusahawanan K-Belia.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateWithSkeleton(isAdmin ? 'admin' : 'home')}
                  className={`px-5 py-2.5 font-semibold rounded-xl text-sm transition-colors cursor-pointer inline-flex items-center gap-2 ${roleTheme.primaryButtonClass}`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>{isAdmin ? (language === 'en' ? 'Go to Dashboard' : 'Ke Dashboard') : (language === 'en' ? 'Home' : 'Laman Utama')}</span>
                </button>
              </div>
            ) : (
              <div className="pt-0.5">
                <MentorPortal
                  mentors={mentors}
                  registrations={scopedMentorRegistrations}
                  businesses={businesses}
                  grantApplications={grantApplications}
                  onUpdateRegistration={handleUpdateMentorshipRegistration}
                  onUpdateMentor={handleUpdateMentorProfile}
                  onRefresh={triggerRefresh}
                  activeSubTab={mentorSubTab}
                  onSelectSubTab={(sub) => {
                    setMentorSubTab(sub);
                    triggerSkeletonTransition('mentor', sub);
                  }}
                  onOpenSettingsTab={() => navigateWithSkeleton('settings')}
                />
              </div>
            );
          })()}

          {/* DASHBOARD USAHAWAN (KHUSUS BELIA) */}
          {activeTab === 'merchant' && (() => {
            const roleTheme = getRoleTheme(isAdmin ? 'admin' : isMentor ? 'mentor' : 'belia');
            return isAdmin ? (
              <div className={`rounded-2xl border p-8 sm:p-10 text-center space-y-4 ${roleTheme.surfaceClass}`}>
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mx-auto ${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass} ${roleTheme.accentTextClass}`}>
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-[#F5F3EE]">
                    {language === 'en' ? 'Youth Entrepreneur Access Only' : 'Akses Khusus untuk Usahawan Belia'}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-stone-400 max-w-md mx-auto mt-1.5 leading-relaxed">
                    {language === 'en'
                      ? 'You are logged in as Administrator. Business and product workspaces are reserved for youth entrepreneurs.'
                      : 'Akaun anda ialah Pentadbir K-Belia. Halaman pengurusan perniagaan ini dikhaskan untuk usahawan belia Kelantan.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateWithSkeleton('admin')}
                  className={`px-5 py-2.5 font-semibold rounded-xl text-sm transition-colors cursor-pointer inline-flex items-center gap-2 ${roleTheme.primaryButtonClass}`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{language === 'en' ? 'Go to Dashboard' : 'Ke Dashboard'}</span>
                </button>
              </div>
            ) : isMentor ? (
              <div className={`rounded-2xl border p-8 sm:p-10 text-center space-y-4 ${roleTheme.surfaceClass}`}>
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mx-auto ${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass} ${roleTheme.accentTextClass}`}>
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-[#F5F3EE]">
                    {language === 'en' ? 'Youth Entrepreneur Access Only' : 'Akses Khusus untuk Usahawan Belia'}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-stone-400 max-w-md mx-auto mt-1.5 leading-relaxed">
                    {language === 'en'
                      ? 'You are logged in with a Mentor account. Please use your Dashboard to review sessions and support requests.'
                      : 'Akaun anda ialah Mentor K-Belia. Sila gunakan Dashboard untuk menyemak sesi dan memberikan bimbingan kepada usahawan.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateWithSkeleton('mentor')}
                  className={`px-5 py-2.5 font-semibold rounded-xl text-sm transition-colors cursor-pointer inline-flex items-center gap-2 ${roleTheme.primaryButtonClass}`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>{language === 'en' ? 'Go to Dashboard' : 'Ke Dashboard'}</span>
                </button>
              </div>
            ) : (
              <div className="pt-0.5">
                <MerchantPortal
                  myBusiness={myBusiness}
                  myProducts={myProducts}
                  myBookings={myBookings}
                  slots={enrichedSlots}
                  grantApplications={myYouthGrants}
                  grantEndorsements={grantEndorsements}
                  cashflowRecords={cashflowRecords}
                  maintenanceTickets={myYouthTickets}
                  mentorshipRegistrations={scopedMentorRegistrations}
                  onViewOfferLetter={handleViewOfferLetter}
                  onOpenTenancyAgreement={(booking) => {
                    setSelectedBookingForTenancy(booking);
                    setIsTenancyModalOpen(true);
                  }}
                  onOpenVerification={(refCode) => {
                    setVerificationRefCode(refCode || myBookings[0]?.id || 'KBN-KB-2026-8819');
                    setIsVerificationModalOpen(true);
                  }}
                  onOpenBookingModal={handleOpenNewBooking}
                  onOpenBookingTab={(viewOverride) => {
                    const targetView: KioskPageView = viewOverride || (hasActiveYouthBooking ? 'manage' : 'browse');
                    setKioskPageView(targetView);
                    navigateWithSkeleton('academic', targetView);
                  }}
                  onOpenSettingsTab={() => navigateWithSkeleton('settings')}
                  onOpenMentorshipClinic={handleOpenMentorshipClinicGuarded}
                  onOpenMaintenanceModal={handleOpenMaintenanceModalGuarded}
                  onRefresh={triggerRefresh}
                  activeSubTab={merchantSubTab}
                  onSelectSubTab={(sub) => {
                    setMerchantSubTab(sub);
                    triggerSkeletonTransition('merchant', sub);
                  }}
                />
              </div>
            );
          })()}

          {/* SESI & SENARAI MENTOR (YOUTH ONLY) */}
          {activeTab === 'mentorship' && (() => {
            const roleTheme = getRoleTheme(isAdmin ? 'admin' : isMentor ? 'mentor' : 'belia');
            return !isYouth ? (
              <div className={`rounded-2xl border p-8 sm:p-10 text-center space-y-4 ${roleTheme.surfaceClass}`}>
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mx-auto ${roleTheme.surfaceMutedClass} ${roleTheme.dividerClass} ${roleTheme.accentTextClass}`}>
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-[#F5F3EE]">
                    {language === 'en' ? 'Youth Entrepreneur Access Only' : 'Akses Khusus untuk Usahawan Belia'}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-stone-400 max-w-md mx-auto mt-1.5 leading-relaxed">
                    {language === 'en'
                      ? 'Mentor advisory booking is reserved for Youth Entrepreneur accounts.'
                      : 'Halaman tempahan sesi bimbingan dikhaskan kepada akaun Usahawan Belia.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateWithSkeleton(isAdmin ? 'admin' : 'mentor')}
                  className={`px-5 py-2.5 font-semibold rounded-xl text-sm transition-colors cursor-pointer inline-flex items-center gap-2 ${roleTheme.primaryButtonClass}`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>{language === 'en' ? 'Go to Dashboard' : 'Ke Dashboard'}</span>
                </button>
              </div>
            ) : (
              <div className="pt-0.5">
                <MentorshipPage
                  mentors={mentors}
                  registrations={scopedMentorRegistrations}
                  onBookMentorship={handleAddMentorshipRegistration}
                  onCancelMentorship={handleUpdateMentorshipRegistration}
                  defaultEntrepreneurName={userProfile?.fullName || user?.displayName || (language === 'en' ? 'Youth Entrepreneur' : 'Usahawan Belia')}
                  defaultEntrepreneurEmail={user?.email || userProfile?.email || 'usahawan@kbelia.my'}
                  defaultBusinessName={myBusiness?.businessName || userProfile?.businessName || (language === 'en' ? 'Your Business' : 'Perniagaan Anda')}
                  defaultPhone={userProfile?.phone || userProfile?.whatsapp || ''}
                  defaultDistrict={(userProfile?.district as KelantanDistrict) || 'Kota Bharu'}
                />
              </div>
            );
          })()}

          {/* BERITA & PERKONGSIAN */}
          {activeTab === 'news' && (
            <div className="pt-0.5">
              <NewsPage
                newsItems={newsItems}
                onRefresh={triggerRefresh}
                onOpenAdminNewsTab={
                  isAdmin
                    ? () => {
                        setAdminSubTab('news');
                        navigateWithSkeleton('admin', 'news');
                      }
                    : undefined
                }
              />
            </div>
          )}

          {/* FORUM & PERBINCANGAN KOMUNITI */}
          {activeTab === 'community' && (
            <div className="pt-0.5">
              <CommunityPage
                posts={communityPosts}
                replies={communityReplies}
                isLoading={isCommunityLoading}
                onRefresh={triggerRefresh}
              />
            </div>
          )}

          {/* TETAPAN AKAUN & PROFIL */}
          {activeTab === 'settings' && (
            <div className="pt-0.5">
              <SettingsPage
                myBusiness={myBusiness}
                onRefresh={triggerRefresh}
              />
            </div>
          )}
          </Suspense>
          </PageSkeleton>
          </div>
        </main>
      </div>

      {/* Mobile Sticky Bottom Quick-Navigation Bar */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={(tab) => navigateWithSkeleton(tab)}
        role={isAdmin ? 'admin' : isMentor ? 'mentor' : 'belia'}
        merchantSubTab={merchantSubTab}
        onSelectMerchantSubTab={(sub) => {
          setMerchantSubTab(sub);
          navigateWithSkeleton('merchant', sub);
        }}
        adminSubTab={adminSubTab}
        onSelectAdminSubTab={(sub) => {
          setAdminSubTab(sub);
          navigateWithSkeleton('admin', sub);
        }}
        mentorSubTab={mentorSubTab}
        onSelectMentorSubTab={(sub) => {
          setMentorSubTab(sub);
          navigateWithSkeleton('mentor', sub);
        }}
      />

      {/* Global Modals (lazy-loaded & mounted only when opened) */}
      <Suspense fallback={null}>
        {isTenantDetailModalOpen && (
          <CapsuleTenantDetailModal
            isOpen={isTenantDetailModalOpen}
            onClose={() => setIsTenantDetailModalOpen(false)}
            slot={selectedSlotForTenantDetail}
            businesses={businesses}
            products={products}
            onSelectBusiness={(biz) => {
              setSelectedBusinessForDetail(biz);
              setIsBusinessDetailModalOpen(true);
            }}
            onApplySlot={(slot) => {
              setIsTenantDetailModalOpen(false);
              handleOpenBookingForSlot(slot);
            }}
          />
        )}

        {isBusinessDetailModalOpen && (
          <BusinessDetailModal
            isOpen={isBusinessDetailModalOpen}
            onClose={() => setIsBusinessDetailModalOpen(false)}
            business={selectedBusinessForDetail}
            products={products.filter(p => selectedBusinessForDetail && p.businessId === selectedBusinessForDetail.id)}
          />
        )}

        {isGrantModalOpen && (
          <GrantModal
            isOpen={isGrantModalOpen}
            onClose={handleCloseGrantModal}
            initialProgramTitle={selectedGrantTitle}
            initialGrantAmount={selectedGrantAmount}
            programs={programs}
            portalSettings={portalSettings}
            myBusiness={myBusiness}
            existingGrants={myYouthGrants}
            onGoToBusinessProfile={() => {
              handleCloseGrantModal();
              setMerchantSubTab('profile');
              navigateWithSkeleton('merchant', 'profile');
            }}
            onSuccess={() => {
              triggerRefresh();
              handleCloseGrantModal();
            }}
          />
        )}

        {isOfferLetterOpen && (
          <OfferLetterModal
            isOpen={isOfferLetterOpen}
            booking={selectedBookingForOffer}
            slots={enrichedSlots}
            onClose={() => setIsOfferLetterOpen(false)}
            onOpenVerification={(refCode) => {
              if (refCode) setVerificationRefCode(refCode);
              setIsVerificationModalOpen(true);
            }}
          />
        )}

        {isTenancyModalOpen && selectedBookingForTenancy && (
          <DigitalTenancyAgreementModal
            isOpen={isTenancyModalOpen}
            booking={selectedBookingForTenancy}
            slots={enrichedSlots}
            onClose={() => setIsTenancyModalOpen(false)}
            onAgreementSigned={() => triggerRefresh()}
          />
        )}

        {isVerificationModalOpen && (
          <PublicVerificationModal
            isOpen={isVerificationModalOpen}
            defaultRefCode={verificationRefCode}
            bookings={bookings}
            businesses={businesses}
            grantApplications={grantApplications}
            grantEndorsements={grantEndorsements}
            onClose={() => setIsVerificationModalOpen(false)}
          />
        )}

        {isStatusDocumentsModalOpen && (
          <ApplicationStatusDocumentsModal
            isOpen={isStatusDocumentsModalOpen}
            onClose={() => setIsStatusDocumentsModalOpen(false)}
            userBooking={myBookings.find(b => b.status === 'pending' || b.status === 'approved') || null}
            grantApplications={grantApplications.filter(g => g.applicantId === user?.uid || (user?.email && g.applicantEmail.toLowerCase() === user.email.toLowerCase()))}
            mentorshipRegistrations={mentorshipRegistrations.filter(r => r.applicantId === user?.uid || (user?.email && r.entrepreneurEmail?.toLowerCase() === user.email.toLowerCase()))}
            onOpenBooking={handleOpenNewBooking}
            onOpenGrantModal={handleOpenGrantModal}
            onOpenMentorship={() => {
              setIsStatusDocumentsModalOpen(false);
              if (isYouth) navigateWithSkeleton('mentorship');
            }}
            onOpenVerification={(refCode) => {
              const fallbackRef = myBookings[0]
                ? `KBN-${myBookings[0].slotCode}-${new Date(myBookings[0].createdAt || Date.now()).getFullYear()}-8819`
                : `REG-${new Date().getFullYear()}-BELIA`;
              setVerificationRefCode(refCode || fallbackRef);
              setIsVerificationModalOpen(true);
            }}
            onCancelMentorship={(regId) => {
              const target = mentorshipRegistrations.find(r => r.id === regId);
              if (target) handleUpdateMentorshipRegistration({ ...target, status: 'cancelled' });
            }}
          />
        )}

        {isCashflowModalOpen && (
          <KioskCashflowModal
            isOpen={isCashflowModalOpen}
            onClose={() => setIsCashflowModalOpen(false)}
            kioskName={myBookings[0]?.slotName || (language === 'en' ? 'K-Belia Modular Kiosk' : 'Kiosk Modular K-Belia')}
            businessName={myBusiness?.businessName || userProfile?.businessName || (language === 'en' ? 'Your Business' : 'Perniagaan Anda')}
          />
        )}

        {isAcademyModalOpen && (
          <MicroLearningAcademyModal
            isOpen={isAcademyModalOpen}
            onClose={() => setIsAcademyModalOpen(false)}
          />
        )}

        {isMaintenanceModalOpen && (
          <KioskMaintenanceModal
            isOpen={isMaintenanceModalOpen}
            isEligible={!isYouth || Boolean(eligibleReportBooking)}
            defaultSlotCode={eligibleReportBooking?.slotCode || myBookings[0]?.slotCode || 'CAP-BCH-01'}
            defaultKioskName={eligibleReportBooking?.slotName || myBookings[0]?.slotName || (language === 'en' ? 'K-Belia Modular Kiosk' : 'Kiosk Modular K-Belia')}
            onClose={() => setIsMaintenanceModalOpen(false)}
          />
        )}

        {isB2BModalOpen && (
          <YouthB2BNetworkModal
            isOpen={isB2BModalOpen}
            onClose={() => setIsB2BModalOpen(false)}
          />
        )}

        {isEventsModalOpen && (
          <YouthEventsCalendarModal
            isOpen={isEventsModalOpen}
            onClose={() => setIsEventsModalOpen(false)}
          />
        )}
      </Suspense>

      <LoginModal />

    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <TooltipGroupProvider>
        <AuthProvider>
          <LanguageProvider>
            <ConfirmDeleteProvider>
              <AppErrorBoundary>
                <MainApp />
              </AppErrorBoundary>
              <PrintFallbackModal />
              <SessionTimeoutModal />
              <ToastContainer />
            </ConfirmDeleteProvider>
          </LanguageProvider>
        </AuthProvider>
      </TooltipGroupProvider>
    </MotionConfig>
  );
}

export default App;
