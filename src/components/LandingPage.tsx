import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  LogIn,
  Globe,
  Clock,
  MapPin,
  Mail,
  Phone,
  X,
  Sun,
  Moon,
  Compass,
  Video,
  Camera
} from 'lucide-react';
import { UMKTab } from './UMKHeader';
import { CapsuleSlot, BusinessListing, YouthProgram } from '../types';
import { INITIAL_CAPSULE_SLOTS } from '../data/seedData';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import {
  localizeBusinessCategory,
  localizeBusinessDisplay,
  localizeCapsuleSize,
  localizeSlotDisplay,
} from '../utils/i18nHelpers';
import { useScrollReveal } from '../hooks/useMotion';
import { showToast } from './ToastNotification';
import { KBeliaLogo } from './KBeliaLogo';
import { AcronymText, CurlyQuoteText } from './TypographyPrimitives';
import { ElasticCarousel, Tooltip } from './MotionPrimitives';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { HeroLuxuryWaveBackdrop, SectionMotifSvgArtwork } from './PortalSvgArtwork';
import { LivingNumber } from './LivingNumber';
import heroArtisanImg from '../assets/images/kbelia_hero_kiosk_artisan_1795363091257.jpg';
import communityHubImg from '../assets/images/kbelia_community_hub_1795363091755.jpg';
import { DEFAULT_KIOSK_IMAGE, resolveSlotImage } from '../utils/visualAssets';

const RevealBlock: React.FC<{
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}> = ({ children, className = '', delayMs = 0 }) => {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`reveal-section ${isVisible ? 'is-revealed' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

interface LandingPageProps {
  setActiveTab: (tab: UMKTab) => void;
  slots: CapsuleSlot[];
  businesses: BusinessListing[];
  programs: YouthProgram[];
  onSelectSlot: (slot: CapsuleSlot) => void;
  onSelectBusiness: (biz: BusinessListing) => void;
  onOpenNewBooking: () => void;
  onOpenGrantModal?: (title?: string, amount?: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  setActiveTab,
  slots,
  businesses,
  onSelectSlot,
  onSelectBusiness,
}) => {
  const { user } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { isDark: isEditorialDark, toggleTheme: toggleEditorialTone } = useTheme();
  const isBM = language === 'ms';

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [legalModalType, setLegalModalType] = useState<'privacy' | 'terms' | null>(null);
  useModalDismiss(Boolean(legalModalType), () => setLegalModalType(null));
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const markImageFailed = (key: string) => {
    setFailedImages(prev => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  const navigateToPage = (tab: UMKTab) => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    setActiveTab(tab);
  };

  const requireBeliaLogin = (message: string) => {
    showToast({
      type: 'info',
      title: isBM ? 'Akses Komuniti KBelia' : 'KBelia Community Access',
      message,
    });
    navigateToPage('login');
  };

  // Hero visual showcase slides (general, concise, natural formal copy)
  const heroSlides = isBM
    ? [
        {
          id: 'slide-1',
          location: 'Kota Bharu · Kiosk Kraf & Runcit',
          title: 'Kiosk Moden Untuk Usahawan Belia',
          description:
            'Tapak perniagaan sedia guna bagi produk tempatan dan jenama usahawan belia di seluruh Kelantan.',
          imageUrl: heroArtisanImg,
          ctaText: 'Lihat Lokasi Kiosk',
          onAction: () => {
            const el = document.getElementById('kiosk');
            el?.scrollIntoView({ behavior: 'smooth' });
          },
        },
        {
          id: 'slide-2',
          location: 'Kota Bharu · Batik & Fesyen Tempatan',
          title: 'Produk & Kraf Usahawan Belia',
          description:
            'Sertai rangkaian usahawan belia Kelantan memasarkan produk tempatan terus kepada pengguna.',
          imageUrl: '/assets/generated/batik_canting_kelantan.jpg',
          ctaText: 'Lihat Direktori Usahawan',
          onAction: () => {
            const el = document.getElementById('direktori');
            el?.scrollIntoView({ behavior: 'smooth' });
          },
        },
        {
          id: 'slide-3',
          location: 'Bachok · Kopi & Makanan Belia',
          title: 'Kafe Kopi & Sajian Tempatan',
          description:
            'Mulakan operasi perniagaan pertama anda dengan kemudahan asas lengkap serta bimbingan mentor.',
          imageUrl: '/assets/generated/kopi_nissem_melaka.jpg',
          ctaText: 'Daftar Akaun Usahawan',
          onAction: () => navigateToPage('register'),
        },
      ]
    : [
        {
          id: 'slide-1',
          location: 'Kota Bharu · Craft & Retail Kiosks',
          title: 'Modern Kiosks for Youth Entrepreneurs',
          description:
            'Move-in retail kiosks for local products and registered youth brands across Kelantan.',
          imageUrl: heroArtisanImg,
          ctaText: 'View Kiosk Locations',
          onAction: () => {
            const el = document.getElementById('kiosk');
            el?.scrollIntoView({ behavior: 'smooth' });
          },
        },
        {
          id: 'slide-2',
          location: 'Kota Bharu · Local Batik & Fashion',
          title: 'Youth-Made Crafts & Products',
          description:
            'Join registered Kelantan youth entrepreneurs offering authentic local products directly to customers.',
          imageUrl: '/assets/generated/batik_canting_kelantan.jpg',
          ctaText: 'View Entrepreneur Directory',
          onAction: () => {
            const el = document.getElementById('direktori');
            el?.scrollIntoView({ behavior: 'smooth' });
          },
        },
        {
          id: 'slide-3',
          location: 'Bachok · Coffee & Food Enterprises',
          title: 'Youth Coffee & Culinary Ventures',
          description:
            'Launch your first business operations with complete basic facilities and official mentor advisory.',
          imageUrl: '/assets/generated/kopi_nissem_melaka.jpg',
          ctaText: 'Register Entrepreneur Account',
          onAction: () => navigateToPage('register'),
        },
      ];

  useEffect(() => {
    if (isHovered) return;
    const interval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % heroSlides.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isHovered, heroSlides.length]);

  const activeSlide = heroSlides[currentSlide];

  // Editorial community photography ribbon
  const galleryRibbon = [
    {
      id: 'rib-1',
      img: heroArtisanImg,
      title: isBM ? 'Kiosk Kraf & Anyaman' : 'Craft & Weaving Kiosk',
      meta: isBM ? 'Kota Bharu · Kraf' : 'Kota Bharu · Crafts',
      target: 'academic' as UMKTab,
    },
    {
      id: 'rib-2',
      img: '/assets/generated/batik_canting_kelantan.jpg',
      title: isBM ? 'Batik Moden Belia' : 'Modern Youth Batik',
      meta: isBM ? 'Kota Bharu · Fesyen' : 'Kota Bharu · Fashion',
      target: 'hepa' as UMKTab,
    },
    {
      id: 'rib-3',
      img: '/assets/generated/kopi_nissem_melaka.jpg',
      title: isBM ? 'Kafe Kopi & Kuih Tempatan' : 'Local Coffee & Pastry Shop',
      meta: isBM ? 'Bachok · Makanan' : 'Bachok · Food & Beverage',
      target: 'hepa' as UMKTab,
    },
    {
      id: 'rib-4',
      img: communityHubImg,
      title: isBM ? 'Hab Kiosk Usahawan Belia' : 'Youth Entrepreneur Kiosk Hub',
      meta: isBM ? 'Kelantan · Hab Kiosk' : 'Kelantan · Kiosk Hub',
      target: 'academic' as UMKTab,
    },
    {
      id: 'rib-5',
      img: '/assets/generated/akok_kelantan_tradisi.jpg',
      title: isBM ? 'Jualan Kuih Tradisi' : 'Traditional Kuih Business',
      meta: isBM ? 'Pasir Mas · Makanan' : 'Pasir Mas · Food & Beverage',
      target: 'hepa' as UMKTab,
    },
    {
      id: 'rib-6',
      img: DEFAULT_KIOSK_IMAGE,
      title: isBM ? 'Unit Kiosk Sedia Masuk' : 'Move-In Ready Kiosk Units',
      meta: isBM ? 'Bachok · Hab Belia' : 'Bachok · Youth Hub',
      target: 'academic' as UMKTab,
    },
  ];

  // Core benefits (general, concise, natural formal language)
  const storyChapters = isBM
    ? [
        {
          num: '01',
          title: 'Kiosk Belia Bersubsidi',
          body: 'Akses tapak perniagaan moden di lokasi strategik seluruh Negeri Kelantan dengan kadar sewa berpatutan.',
        },
        {
          num: '02',
          title: 'Bimbingan Mentor Rasmi',
          body: 'Tempah sesi bimbingan percuma bersama panel mentor bertauliah bagi perancangan operasi, harga dan pemasaran.',
        },
        {
          num: '03',
          title: 'Profil & Kad Digital Perniagaan',
          body: 'Daftar profil perniagaan secara rasmi dan paparkan produk anda di Direktori Usahawan Negeri.',
        },
        {
          num: '04',
          title: 'Geran Belia & Rekod Jualan',
          body: 'Semak kelayakan geran, kemukakan permohonan pembiayaan dan pantau jualan harian dalam satu portal.',
        },
      ]
    : [
        {
          num: '01',
          title: 'Subsidized Youth Kiosks',
          body: 'Access modern retail spaces at strategic locations across Kelantan with subsidized rental rates.',
        },
        {
          num: '02',
          title: 'Official Mentor Advisory',
          body: 'Schedule complimentary advisory sessions with certified mentors for operations, pricing, and marketing.',
        },
        {
          num: '03',
          title: 'Business Profile & Digital Card',
          body: 'Register your business profile officially and feature your products in the Entrepreneur Directory.',
        },
        {
          num: '04',
          title: 'Youth Grants & Sales Records',
          body: 'Check grant eligibility, submit funding applications, and monitor daily sales in one portal.',
        },
      ];

  // Pick 3 showcase kiosk slots cleanly
  const displaySlots = (() => {
    const av = slots.filter(slot => slot.status === 'available');
    const fallbackAvailable = INITIAL_CAPSULE_SLOTS.filter(s => s.status === 'available');
    const combined = [...av, ...fallbackAvailable.filter(f => !av.some(a => a.id === f.id))];
    return (combined.length >= 3 ? combined : slots).slice(0, 3);
  })();

  const leadSlot = displaySlots[0];
  const secondarySlots = displaySlots.slice(1, 3);

  // Local theme token classes matching Soft Warm Obsidian-Emerald+Gold vs Warm Ivory+Emerald
  const surfaceTextPrimary = isEditorialDark ? 'text-[#F4F1EA]' : 'text-[#16221D]';
  const surfaceTextMuted = isEditorialDark ? 'text-[#B8B4AA]' : 'text-[#4F5A55]';
  const hairlineBorder = isEditorialDark ? 'border-[#E5B85C]/15' : 'border-[#0B6E52]/14';
  const hairlineBorderStrong = isEditorialDark ? 'border-[#E5B85C]/25' : 'border-[#0B6E52]/22';
  const cardSurface = isEditorialDark
    ? 'bg-[#17201D]/85 border border-[#E5B85C]/16 hover:border-emerald-400/45'
    : 'bg-white/90 border border-[#0B6E52]/14 hover:border-[#0B6E52]/40 shadow-[0_6px_24px_-12px_rgba(16,42,33,0.12)]';
  const softAccentWash = isEditorialDark
    ? 'bg-gradient-to-br from-[#162922]/90 via-[#151F1C]/90 to-[#272115]/85'
    : 'bg-gradient-to-br from-[#EDF5F1] via-[#F7F4EC] to-[#F5EBD6]';

  return (
    <div
      id="kbelia-landing-root"
      lang={isBM ? 'ms' : 'en'}
      className={`min-h-screen flex flex-col font-editorial antialiased transition-colors duration-300 ${
        isEditorialDark ? 'kbelia-editorial-dark' : 'kbelia-editorial-light'
      } selection:bg-emerald-600 selection:text-white`}
    >
      {/* ================================================================= */}
      {/* 1. CLEAN 3-ZONE EDITORIAL TOP BAR                                 */}
      {/* ================================================================= */}
      <header
        className={`sticky top-0 z-40 h-16 backdrop-blur-md border-b transition-colors duration-300 ${
          isEditorialDark
            ? 'bg-[#101614]/88 border-[#E5B85C]/15'
            : 'bg-[#F7F5F0]/90 border-[#0B6E52]/15'
        }`}
      >
        <div className="max-w-[1380px] w-full mx-auto px-4 sm:px-8 lg:px-12 h-full grid grid-cols-[1fr_auto] md:grid-cols-[1fr_auto_1fr] items-center gap-4 lg:gap-8">
          {/* Zone 1: Single Official Brand Lockup */}
          <a
            href="#hero"
            className="justify-self-start whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-lg"
            aria-label="KBelia Kelantan"
          >
            <KBeliaLogo size="md" tone={isEditorialDark ? 'onDark' : 'onLight'} />
          </a>

          {/* Zone 2: Centered Horizontal Navigation Links */}
          <nav
            aria-label={isBM ? 'Navigasi utama' : 'Primary navigation'}
            className={`hidden md:flex items-center justify-center justify-self-center gap-7 text-sm font-medium ${surfaceTextMuted}`}
          >
            <a
              href="#hero"
              className={`inline-flex items-center leading-none py-1.5 kbelia-link whitespace-nowrap shrink-0 transition-colors ${
                isEditorialDark ? 'hover:text-[#F4F1EA]' : 'hover:text-[#16221D]'
              }`}
            >
              {isBM ? 'Utama' : 'Home'}
            </a>
            <a
              href="#inisiatif"
              className={`inline-flex items-center leading-none py-1.5 kbelia-link whitespace-nowrap shrink-0 transition-colors ${
                isEditorialDark ? 'hover:text-[#F4F1EA]' : 'hover:text-[#16221D]'
              }`}
            >
              {isBM ? 'Kemudahan' : 'Facilities'}
            </a>
            <a
              href="#kiosk"
              className={`inline-flex items-center leading-none py-1.5 kbelia-link whitespace-nowrap shrink-0 transition-colors ${
                isEditorialDark ? 'hover:text-[#F4F1EA]' : 'hover:text-[#16221D]'
              }`}
            >
              {isBM ? 'Kiosk Belia' : 'Youth Kiosks'}
            </a>
            <a
              href="#direktori"
              className={`inline-flex items-center leading-none py-1.5 kbelia-link whitespace-nowrap shrink-0 transition-colors ${
                isEditorialDark ? 'hover:text-[#F4F1EA]' : 'hover:text-[#16221D]'
              }`}
            >
              {isBM ? 'Direktori Usahawan' : 'Entrepreneur Directory'}
            </a>
          </nav>

          {/* Zone 3: Theme Switcher, Language Switch & Primary Action */}
          <div className="flex items-center justify-self-end gap-2.5 shrink-0">
            <Tooltip
              side="bottom"
              content={
                isEditorialDark
                  ? isBM
                    ? 'Tukar ke Suasana Cerah Hangat'
                    : 'Switch to Warm Ivory'
                  : isBM
                    ? 'Tukar ke Suasana Gelap Lembut'
                    : 'Switch to Soft Charcoal'
              }
            >
              <button
                id="landing-darkmode-toggle"
                type="button"
                onClick={toggleEditorialTone}
                className={`kbelia-hit-target w-10 h-10 rounded-xl flex items-center justify-center border transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  isEditorialDark
                    ? 'bg-[#18221F] border-[#E5B85C]/20 text-[#E5B85C] hover:bg-[#1F2C28]'
                    : 'bg-white border-[#0B6E52]/20 text-[#0B6E52] hover:bg-[#EDF5F1]'
                }`}
                aria-label={isBM ? 'Tukar suasana warna' : 'Switch color mood'}
              >
                {isEditorialDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </Tooltip>

            <div
              className={`flex items-center p-0.5 rounded-xl border text-xs font-semibold shrink-0 ${
                isEditorialDark
                  ? 'bg-[#18221F] border-[#E5B85C]/20'
                  : 'bg-white border-[#0B6E52]/20'
              }`}
            >
              <button
                type="button"
                onClick={() => setLanguage('ms')}
                className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 kbelia-small-caps ${
                  isBM
                    ? 'bg-emerald-700 text-white'
                    : `${surfaceTextMuted} ${isEditorialDark ? 'hover:text-white' : 'hover:text-slate-900'}`
                }`}
              >
                BM
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 kbelia-small-caps ${
                  !isBM
                    ? 'bg-emerald-700 text-white'
                    : `${surfaceTextMuted} ${isEditorialDark ? 'hover:text-white' : 'hover:text-slate-900'}`
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              id="landing-login-btn"
              onClick={() => navigateToPage('login')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                isEditorialDark
                  ? 'bg-emerald-700 hover:bg-emerald-600 text-[#F4F1EA]'
                  : 'bg-[#0B6E52] hover:bg-[#085640] text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{isBM ? 'Log Masuk' : 'Sign In'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* ================================================================= */}
      {/* 2. ASYMMETRICAL EDITORIAL HERO                                    */}
      {/* ================================================================= */}
      <section id="hero" className={`relative overflow-hidden pt-10 pb-14 sm:pt-14 sm:pb-20 border-b ${hairlineBorder}`}>
        <HeroLuxuryWaveBackdrop isDark={isEditorialDark} />
        <div className="relative z-10 max-w-[1380px] w-full mx-auto px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-9 lg:gap-12">
            {/* Top Centered Editorial Narrative */}
            <div className="relative max-w-3xl w-full mx-auto text-center space-y-5 sm:space-y-6 flex flex-col items-center">
              <p className={`text-xs sm:text-sm font-semibold tracking-wide leading-normal ${isEditorialDark ? 'text-[#E5B85C]' : 'text-[#8B5E14]'}`}>
                {isBM
                  ? 'Kerajaan Negeri Kelantan · Portal Rasmi Usahawan Belia'
                  : 'Kelantan State Initiative · Official Youth Entrepreneurship Portal'}
              </p>

              <h1
                className={`font-display text-fluid-hero font-bold tracking-tight text-balance leading-[1.24] ${surfaceTextPrimary}`}
              >
                {isBM
                  ? 'Portal Rasmi Usahawan Belia Kelantan'
                  : 'Official Kelantan Youth Entrepreneurship Portal'}
              </h1>

              <p className={`text-fluid-lead max-w-2xl mx-auto leading-relaxed kbelia-prose ${surfaceTextMuted}`}>
                <AcronymText
                  text={
                    isBM
                      ? 'Permohonan kiosk perniagaan bersubsidi, skim pembiayaan geran belia, dan khidmat bimbingan mentor rasmi dalam satu portal bersepadu.'
                      : 'Apply for subsidized youth kiosks, youth grant schemes, and official mentor advisory services in one integrated portal.'
                  }
                />
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
                <button
                  type="button"
                  id="landing-register-nav-btn"
                  onClick={() => navigateToPage('register')}
                  className={`inline-flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 interactive-press ${
                    isEditorialDark
                      ? 'bg-[#E5B85C] hover:bg-[#EDC878] text-[#111916]'
                      : 'bg-[#0B6E52] hover:bg-[#085640] text-white'
                  }`}
                >
                  <span>{isBM ? 'Daftar Akaun Usahawan' : 'Register Entrepreneur Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Clean Typographic Context Strip (Unboxed) */}
              <div className={`pt-5 border-t ${hairlineBorder} w-full flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:text-sm ${surfaceTextMuted}`}>
                <span>{isBM ? 'Seluruh Negeri Kelantan' : 'Across Kelantan'}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {isBM ? 'Kadar Sewa Kiosk Bersubsidi' : 'Subsidized Kiosk Rentals'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{isBM ? 'Geran Belia & Bimbingan Mentor' : 'Youth Grants & Mentor Advisory'}</span>
              </div>
            </div>

            {/* Bottom Full-Bleed Compact Visual Showcase Carousel + Separate Dual-Theme Caption Bar */}
            <div
              className="w-full"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              <div
                className={`relative rounded-2xl overflow-hidden border transition-colors ${hairlineBorderStrong} shadow-2xl group ${
                  isEditorialDark ? 'bg-[#141D1A]' : 'bg-[#FAF8F3]'
                }`}
              >
                {/* Zone 1: Full Unobstructed Image Carousel Frame */}
                <div
                  className={`relative w-full h-[240px] sm:h-[340px] lg:h-[420px] overflow-hidden ${
                    isEditorialDark ? 'bg-[#15201C]' : 'bg-[#EAE6DC]'
                  }`}
                >
                  <ElasticCarousel
                    currentIndex={currentSlide}
                    totalSlides={heroSlides.length}
                    onIndexChange={setCurrentSlide}
                    className="w-full h-full"
                  >
                    <div
                      className="flex h-full w-full transition-transform duration-500 ease-out will-change-transform"
                      style={{ transform: `translate3d(-${currentSlide * 100}%, 0, 0)` }}
                    >
                      {heroSlides.map((slide, index) => (
                        <div
                          key={slide.id}
                          className="relative w-full h-full shrink-0 overflow-hidden"
                        >
                          {!failedImages[`hero-${slide.id}`] ? (
                            <img
                              src={slide.imageUrl}
                              alt={slide.title}
                              width={1280}
                              height={540}
                              decoding="async"
                              draggable={false}
                              referrerPolicy="no-referrer"
                              onError={() => markImageFailed(`hero-${slide.id}`)}
                              className={`w-full h-full object-cover object-center ${
                                index === currentSlide ? 'animate-hero-ken-burns' : ''
                              }`}
                            />
                          ) : (
                            <div
                              className={`w-full h-full flex items-center justify-center p-8 ${
                                isEditorialDark
                                  ? 'bg-gradient-to-br from-[#14362B] via-[#1C2A24] to-[#3B2E17] text-[#F4F1EA]'
                                  : 'bg-gradient-to-br from-[#E6F2EC] via-[#F7F5F0] to-[#F3E9D2] text-[#16221D]'
                              }`}
                            >
                              <div className="text-center space-y-2">
                                <KBeliaLogo size="xl" tone={isEditorialDark ? 'onDark' : 'onLight'} />
                                <p className={`text-sm ${surfaceTextMuted}`}>{slide.title}</p>
                              </div>
                            </div>
                          )}
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B100E]/18 via-transparent to-transparent" />
                        </div>
                      ))}
                    </div>
                  </ElasticCarousel>

                  {/* Prev / Next Controls centered on the image frame */}
                  <button
                    type="button"
                    onClick={() => setCurrentSlide(prev => (prev - 1 + heroSlides.length) % heroSlides.length)}
                    className="kbelia-hit-target absolute left-3.5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#101614]/78 hover:bg-[#101614] text-[#F4F1EA] flex items-center justify-center border border-white/25 transition-opacity opacity-90 sm:opacity-75 sm:group-hover:opacity-100 cursor-pointer"
                    aria-label={isBM ? 'Gambar sebelumnya' : 'Previous photo'}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentSlide(prev => (prev + 1) % heroSlides.length)}
                    className="kbelia-hit-target absolute right-3.5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#101614]/78 hover:bg-[#101614] text-[#F4F1EA] flex items-center justify-center border border-white/25 transition-opacity opacity-90 sm:opacity-75 sm:group-hover:opacity-100 cursor-pointer"
                    aria-label={isBM ? 'Gambar seterusnya' : 'Next photo'}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                {/* Zone 2: Separate High-Contrast Editorial Caption Bar Below Image */}
                <div
                  className={`relative z-20 p-5 sm:p-7 border-t ${hairlineBorder} flex flex-col md:flex-row md:items-end justify-between gap-5 transition-colors ${
                    isEditorialDark
                      ? 'bg-[#141D1A] text-[#F4F1EA]'
                      : 'bg-[#FAF8F3] text-[#16221D]'
                  }`}
                >
                  <div className="flex flex-col gap-2 max-w-2xl">
                    <p
                      className={`text-xs sm:text-[0.8125rem] font-semibold tracking-wide leading-normal ${
                        isEditorialDark ? 'text-[#E5B85C]' : 'text-[#8B5E14]'
                      }`}
                    >
                      {activeSlide.location}
                    </p>
                    <h2
                      title={activeSlide.title}
                      className={`font-display text-xl sm:text-2xl font-bold leading-snug ${
                        isEditorialDark ? 'text-[#F4F1EA]' : 'text-[#16221D]'
                      }`}
                    >
                      {activeSlide.title}
                    </h2>
                    <p
                      className={`text-sm sm:text-[0.95rem] leading-relaxed kbelia-prose ${
                        isEditorialDark ? 'text-[#C4C0B5]' : 'text-[#3F4D46]'
                      }`}
                    >
                      <AcronymText text={activeSlide.description} />
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-5 shrink-0 pt-1 md:pt-0">
                    <div className="flex items-center gap-2.5">
                      {heroSlides.map((slide, idx) => (
                        <button
                          key={slide.id}
                          type="button"
                          onClick={() => setCurrentSlide(idx)}
                          aria-label={`${idx + 1}: ${slide.title}`}
                          className={`kbelia-hit-target h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                            idx === currentSlide
                              ? isEditorialDark
                                ? 'w-7 bg-[#E5B85C]'
                                : 'w-7 bg-[#0B6E52]'
                              : isEditorialDark
                                ? 'w-2 bg-white/30 hover:bg-white/65'
                                : 'w-2 bg-[#0B6E52]/25 hover:bg-[#0B6E52]/55'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. FLOWING COMMUNITY PHOTOGRAPHY RIBBON                           */}
      {/* ================================================================= */}
      <section className={`py-8 overflow-hidden border-b ${hairlineBorder}`}>
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
            <Camera className={`w-4 h-4 ${isEditorialDark ? 'text-[#E5B85C]' : 'text-[#0B6E52]'}`} />
            <span className={surfaceTextPrimary}>
              {isBM ? 'Aktiviti & Perniagaan Usahawan Belia' : 'Youth Entrepreneurs & Business Highlights'}
            </span>
          </div>
        </div>

        <div className="relative w-full overflow-hidden mask-[linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
          <div className="animate-marquee-left flex gap-5 pr-5 py-1">
            {[...galleryRibbon, ...galleryRibbon].map((item, idx) => (
              <button
                type="button"
                key={`${item.id}-${idx}`}
                onClick={() => {
                  if (!user) {
                    const targetEl = document.getElementById(
                      item.target === 'academic' ? 'kiosk' : 'direktori'
                    );
                    targetEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    return;
                  }
                  navigateToPage(item.target);
                }}
                className="w-64 sm:w-72 shrink-0 text-left group cursor-pointer focus-visible:outline-none"
              >
                <div
                  className={`relative aspect-[16/10] rounded-xl overflow-hidden border ${hairlineBorder} ${
                    isEditorialDark ? 'bg-[#18211E]' : 'bg-[#EAE6DC]'
                  }`}
                >
                  {!failedImages[`rib-${item.id}`] ? (
                    <img
                      src={item.img}
                      alt={item.title}
                      width={480}
                      height={300}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => markImageFailed(`rib-${item.id}`)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                  ) : (
                    <div
                      className={`w-full h-full bg-gradient-to-br ${
                        isEditorialDark ? 'from-emerald-900/60 to-amber-900/40' : 'from-[#DCECE4] to-[#EFE4CC]'
                      }`}
                    />
                  )}
                </div>
                <div className="pt-2.5 px-0.5 space-y-0.5">
                  <div className={`text-xs ${surfaceTextMuted}`}>{item.meta}</div>
                  <div
                    title={item.title}
                    className={`text-sm font-semibold kbelia-clamp-2 ${surfaceTextPrimary} group-hover:underline`}
                  >
                    <CurlyQuoteText text={item.title} />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. ASYMMETRICAL ECOSYSTEM NARRATIVE (REPLACES RIGID BOX GRIDS)     */}
      {/* ================================================================= */}
      <section id="inisiatif" className={`py-16 sm:py-24 border-b ${hairlineBorder}`}>
        <div className="max-w-[1380px] w-full mx-auto px-4 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left Lead Story Column (5 columns) */}
            <RevealBlock className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
              <div className="flex items-center justify-between gap-4">
                <p className={`text-xs sm:text-sm font-semibold ${isEditorialDark ? 'text-[#E5B85C]' : 'text-[#9A6B19]'}`}>
                  {isBM ? 'Kemudahan & Sokongan Portal' : 'Portal Facilities & Support'}
                </p>
                <SectionMotifSvgArtwork variant="batikCanting" className="w-28 h-16 shrink-0 hidden sm:block" />
              </div>

              <h2 className={`font-display text-fluid-title font-bold text-balance kbelia-trim ${surfaceTextPrimary}`}>
                {isBM
                  ? 'Ekosistem Lengkap Keusahawanan Belia'
                  : 'Complete Youth Entrepreneurship Ecosystem'}
              </h2>

              <p className={`text-fluid-lead kbelia-prose ${surfaceTextMuted}`}>
                <AcronymText
                  text={
                    isBM
                      ? 'Mulakan perniagaan secara tersusun. Portal KBelia menghimpunkan permohonan kiosk, pembiayaan geran, dan bimbingan mentor di satu tempat.'
                      : 'Build your business systematically. KBelia brings together kiosk applications, grant funding, and official mentor advisory in one portal.'
                  }
                />
              </p>

              <div
                className={`relative aspect-[16/10] rounded-2xl overflow-hidden border ${hairlineBorderStrong} mt-2 ${
                  isEditorialDark ? 'bg-[#18211E]' : 'bg-[#EAE6DC]'
                }`}
              >
                {!failedImages['story-hub'] ? (
                  <img
                    src={communityHubImg}
                    alt={isBM ? 'Suasana hab kiosk usahawan belia Kelantan' : 'Kelantan youth entrepreneur kiosk hub'}
                    width={800}
                    height={500}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed('story-hub')}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className={`w-full h-full bg-gradient-to-br ${
                      isEditorialDark ? 'from-[#16382C] to-[#322714]' : 'from-[#DCECE4] to-[#EFE4CC]'
                    }`}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B100E]/75 via-transparent to-transparent" />
                <p className="absolute bottom-3.5 left-4 right-4 text-xs sm:text-sm text-[#F4F1EA]/90 font-medium">
                  {isBM
                    ? 'Hab kiosk belia lengkap dengan kawasan jualan, pengunjung dan sesi bimbingan.'
                    : 'Youth kiosk hubs connecting founders, mentors, and local shoppers.'}
                </p>
              </div>
            </RevealBlock>

            {/* Right Flowing Editorial List (7 columns, unboxed with hairline dividers) */}
            <RevealBlock delayMs={80} className="lg:col-span-7">
              <div className={`border-t ${hairlineBorder}`}>
                {storyChapters.map(chapter => (
                  <article
                    key={chapter.num}
                    className={`py-7 sm:py-8 border-b ${hairlineBorder} grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline group`}
                  >
                    <div className="sm:col-span-2">
                      <LivingNumber
                        value={chapter.num}
                        role="belia"
                        revealOnScroll
                        className={`font-display text-2xl sm:text-3xl font-bold ${
                          isEditorialDark ? '!text-[#E5B85C]' : '!text-[#0B6E52]'
                        }`}
                      />
                      <span
                        className={`font-display text-2xl sm:text-3xl font-bold ${
                          isEditorialDark ? 'text-[#E5B85C]' : 'text-[#0B6E52]'
                        }`}
                      >
                        .
                      </span>
                    </div>
                    <div className="sm:col-span-10 space-y-2">
                      <h3 className={`font-display text-fluid-card font-bold kbelia-trim ${surfaceTextPrimary}`}>
                        {chapter.title}
                      </h3>
                      <p className={`text-[0.95rem] sm:text-base leading-relaxed kbelia-prose ${surfaceTextMuted}`}>
                        <AcronymText text={chapter.body} />
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 5. ASYMMETRICAL SPACES SHOWCASE (#kiosk)                          */}
      {/* ================================================================= */}
      <section id="kiosk" className={`py-16 sm:py-24 border-b ${hairlineBorder}`}>
        <div className="max-w-[1380px] w-full mx-auto px-4 sm:px-8 lg:px-12 space-y-10">
          <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex items-center gap-4 max-w-2xl">
              <SectionMotifSvgArtwork variant="gerbangKiosk" className="w-24 h-16 shrink-0 hidden sm:block" />
              <div className="space-y-2">
                <p className={`text-xs sm:text-sm font-semibold ${isEditorialDark ? 'text-[#E5B85C]' : 'text-[#9A6B19]'}`}>
                  {isBM ? 'Rangkaian Hab Jajahan' : 'District Hub Network'}
                </p>
                <h2 className={`font-display text-fluid-title font-bold text-balance kbelia-trim ${surfaceTextPrimary}`}>
                  {isBM ? 'Lokasi Kiosk Belia Kelantan' : 'Kelantan Youth Kiosk Locations'}
                </h2>
              </div>
            </div>
          </RevealBlock>

          {/* Asymmetric 12-Col Layout: 1 Large Feature + 2 Stacked Features */}
          <RevealBlock delayMs={80} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {leadSlot && (() => {
              const dispLead = localizeSlotDisplay(leadSlot, language);
              return (
              <div
                onClick={() => onSelectSlot(leadSlot)}
                className={`lg:col-span-7 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-0.5 cursor-pointer group ${cardSurface}`}
              >
                <div
                  className={`relative aspect-[16/10] w-full overflow-hidden ${
                    isEditorialDark ? 'bg-[#18211E]' : 'bg-[#EAE6DC]'
                  }`}
                >
                  <img
                    src={resolveSlotImage(leadSlot)}
                    alt={dispLead.name}
                    width={800}
                    height={500}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D1311]/70 via-transparent to-transparent" />
                </div>

                <div className="p-6 sm:p-8 space-y-4">
                  <div className={`flex items-center gap-2 text-xs sm:text-sm ${surfaceTextMuted}`}>
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{leadSlot.district}</span>
                    <span aria-hidden="true">·</span>
                    <span>{localizeCapsuleSize(leadSlot.size, language)}</span>
                  </div>

                  <div>
                    <h3
                      title={dispLead.name}
                      className={`font-display text-2xl font-bold leading-snug kbelia-clamp-2 ${surfaceTextPrimary}`}
                    >
                      {dispLead.name}
                    </h3>
                    <p className={`text-sm sm:text-[0.95rem] mt-1.5 leading-relaxed kbelia-prose ${surfaceTextMuted}`}>
                      {dispLead.hubLocation}
                    </p>
                  </div>

                  <div className={`pt-4 border-t ${hairlineBorder} flex items-center justify-between gap-4`}>
                    <div>
                      <span className={`text-xs block ${surfaceTextMuted}`}>
                        {isBM ? 'Kadar sewa bermula' : 'Rent starts at'}
                      </span>
                      <span className={`font-display text-lg font-bold tabular-nums ${surfaceTextPrimary}`}>
                        <LivingNumber
                          value={`RM${leadSlot.dailyRate}`}
                          role="belia"
                          revealOnScroll
                          className={isEditorialDark ? '!text-[#E5B85C]' : '!text-[#0B6E52]'}
                        />{' '}
                        <span className={`text-sm font-normal ${surfaceTextMuted}`}>
                          {isBM ? 'sehari' : 'per day'}
                        </span>
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                        isEditorialDark ? 'text-[#E5B85C]' : 'text-[#0B6E52]'
                      }`}
                    >
                      <span>{isBM ? 'Lihat Kiosk' : 'View Kiosk'}</span>
                      <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </div>
              );
            })()}

            <div className="lg:col-span-5 flex flex-col gap-6">
              {secondarySlots.map(slot => {
                const dispSlot = localizeSlotDisplay(slot, language);
                return (
                <div
                  key={slot.id}
                  onClick={() => onSelectSlot(slot)}
                  className={`flex-1 rounded-2xl overflow-hidden flex flex-col sm:flex-row lg:flex-col xl:flex-row transition-all duration-300 hover:-translate-y-0.5 cursor-pointer group ${cardSurface}`}
                >
                  <div
                    className={`sm:w-44 lg:w-full xl:w-44 h-44 sm:min-h-[176px] sm:h-full lg:h-44 xl:h-full shrink-0 overflow-hidden ${
                      isEditorialDark ? 'bg-[#18211E]' : 'bg-[#EAE6DC]'
                    }`}
                  >
                    <img
                      src={resolveSlotImage(slot)}
                      alt={dispSlot.name}
                      width={320}
                      height={240}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                  </div>

                  <div className="p-5 sm:p-6 flex flex-col justify-between flex-1 gap-3">
                    <div className="space-y-1.5">
                      <div className={`text-xs ${surfaceTextMuted}`}>
                        {slot.district} · {localizeCapsuleSize(slot.size, language)}
                      </div>
                      <h3
                        title={dispSlot.name}
                        className={`font-display text-fluid-card font-bold leading-snug kbelia-clamp-2 ${surfaceTextPrimary}`}
                      >
                        {dispSlot.name}
                      </h3>
                      <p className={`text-sm kbelia-clamp-2 kbelia-prose ${surfaceTextMuted}`}>
                        {dispSlot.hubLocation}
                      </p>
                    </div>

                    <div className={`pt-3 border-t ${hairlineBorder} flex items-center justify-between text-sm`}>
                      <span className={`font-bold tabular-nums ${surfaceTextPrimary}`}>
                        <LivingNumber
                          value={`RM${slot.dailyRate}`}
                          role="belia"
                          revealOnScroll
                          className={isEditorialDark ? '!text-[#34D399]' : '!text-[#0B6E52]'}
                        />
                        <span className={`font-normal text-xs ${surfaceTextMuted}`}>
                          {' '}
                          {isBM ? 'sehari' : 'per day'}
                        </span>
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          isEditorialDark ? 'text-emerald-400' : 'text-[#0B6E52]'
                        }`}
                      >
                        <span>{isBM ? 'Butiran' : 'Details'}</span>
                        <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          </RevealBlock>

          <p className={`text-xs leading-relaxed kbelia-prose ${surfaceTextMuted}`}>
            {isBM
              ? 'Nota: Kadar tertakluk kepada subsidi belia negeri serta kelulusan pendaftaran perniagaan '
              : 'Note: Rates reflect state youth subsidy subject to valid '}
            <span className="kbelia-acro">SSM</span>
            {isBM ? ' yang sah.' : ' business registration.'}
          </p>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 6. CREATOR DIRECTORY SPOTLIGHT (#direktori)                       */}
      {/* ================================================================= */}
      <section id="direktori" className={`py-16 sm:py-24 border-b ${hairlineBorder}`}>
        <div className="max-w-[1380px] w-full mx-auto px-4 sm:px-8 lg:px-12 space-y-10">
          <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className={`text-xs sm:text-sm font-semibold ${isEditorialDark ? 'text-[#E5B85C]' : 'text-[#9A6B19]'}`}>
                {isBM ? 'Direktori Berdaftar' : 'Registered Directory'}
              </p>
              <h2 className={`font-display text-fluid-title font-bold text-balance kbelia-trim ${surfaceTextPrimary}`}>
                {isBM ? 'Direktori Usahawan Belia Kelantan' : 'Kelantan Youth Entrepreneur Directory'}
              </h2>
              <p className={`text-fluid-lead kbelia-prose ${surfaceTextMuted}`}>
                {isBM
                  ? 'Terokai perniagaan berdaftar usahawan belia tempatan, katalog produk, dan saluran perhubungan rasmi.'
                  : 'Explore registered local youth businesses, product catalogs, and official contact channels.'}
              </p>
            </div>
            <SectionMotifSvgArtwork variant="wauBulan" className="w-28 h-20 shrink-0 hidden md:block" />
          </RevealBlock>

          <RevealBlock delayMs={80} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {businesses.slice(0, 3).map((biz, idx) => {
              const dispBiz = localizeBusinessDisplay(biz, language);
              const fallbackPhoto =
                idx === 0
                  ? '/assets/generated/kopi_nissem_melaka.jpg'
                  : idx === 1
                    ? '/assets/generated/batik_canting_kelantan.jpg'
                    : '/assets/generated/akok_kelantan_tradisi.jpg';
              const displayImg =
                biz.logoUrl && !biz.logoUrl.includes('dicebear') ? biz.logoUrl : fallbackPhoto;

              return (
                <article
                  key={biz.id}
                  onClick={() => onSelectBusiness(biz)}
                  className={`rounded-2xl p-6 flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-0.5 cursor-pointer group ${cardSurface}`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={displayImg}
                        alt={dispBiz.businessName}
                        width={96}
                        height={96}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className={`w-20 h-20 sm:w-24 sm:h-24 aspect-square rounded-xl object-cover shrink-0 border ${hairlineBorder} ${
                          isEditorialDark ? 'bg-[#18211E]' : 'bg-[#EAE6DC]'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className={`text-xs truncate ${surfaceTextMuted}`}>
                          <AcronymText text={localizeBusinessCategory(biz.category, language)} /> · {biz.district}
                        </div>
                        <h3
                          title={dispBiz.businessName}
                          className={`font-display text-fluid-card font-bold leading-snug kbelia-clamp-2 ${surfaceTextPrimary}`}
                        >
                          {dispBiz.businessName}
                        </h3>
                      </div>
                    </div>

                    <p className={`text-sm sm:text-[0.9375rem] leading-relaxed kbelia-clamp-2 kbelia-prose ${surfaceTextMuted}`}>
                      <AcronymText text={dispBiz.description || dispBiz.tagline || ''} />
                    </p>
                  </div>

                  <div className={`pt-4 border-t ${hairlineBorder} flex items-center justify-between gap-3 text-sm`}>
                    <span className={`truncate font-medium ${surfaceTextPrimary}`}>{biz.ownerName}</span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold shrink-0 ${
                        isEditorialDark ? 'text-[#E5B85C]' : 'text-[#0B6E52]'
                      }`}
                    >
                      <span>{isBM ? 'Lihat Profil' : 'View Profile'}</span>
                      <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </article>
              );
            })}
          </RevealBlock>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 7. SIMPLE JOURNEY & INVITATION CTA                                */}
      {/* ================================================================= */}
      <section className={`py-16 sm:py-24 border-b ${hairlineBorder}`}>
        <div className="max-w-[1380px] w-full mx-auto px-4 sm:px-8 lg:px-12">
          <RevealBlock className={`rounded-3xl p-8 sm:p-12 lg:p-16 border ${hairlineBorderStrong} ${softAccentWash} space-y-10`}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center gap-2.5">
                  <SectionMotifSvgArtwork variant="bungaTanjung" className="w-10 h-10 shrink-0" />
                  <p className={`text-xs sm:text-sm font-semibold ${isEditorialDark ? 'text-[#E5B85C]' : 'text-[#9A6B19]'}`}>
                    {isBM ? 'Pendaftaran Akaun Portal' : 'Portal Account Registration'}
                  </p>
                </div>
                <h2 className={`font-display text-fluid-title font-bold text-balance kbelia-trim ${surfaceTextPrimary}`}>
                  {isBM
                    ? 'Daftar Akaun Usahawan Belia'
                    : 'Register Youth Entrepreneur Account'}
                </h2>
                <p className={`text-fluid-lead max-w-xl kbelia-prose ${surfaceTextMuted}`}>
                  <AcronymText
                    text={
                      isBM
                        ? 'Buka akaun rasmi untuk memohon sewaan kiosk, menyemak kelayakan geran, dan menyenaraikan produk di direktori.'
                        : 'Open an official account to apply for a kiosk, check grant eligibility, and list your products in the directory.'
                    }
                  />
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
                <button
                  type="button"
                  id="landing-cta-register-btn"
                  onClick={() => navigateToPage('register')}
                  className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 interactive-press ${
                    isEditorialDark
                      ? 'bg-[#E5B85C] hover:bg-[#EDC878] text-[#111916]'
                      : 'bg-[#0B6E52] hover:bg-[#085640] text-white'
                  }`}
                >
                  <span>{isBM ? 'Daftar Akaun' : 'Register Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateToPage('login')}
                  className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isEditorialDark
                      ? 'border-[#E5B85C]/30 text-[#F4F1EA] hover:bg-white/5'
                      : 'border-[#0B6E52]/30 text-[#16221D] hover:bg-white/70'
                  }`}
                >
                  <LogIn className="w-4 h-4" />
                  <span>{isBM ? 'Log Masuk' : 'Sign In'}</span>
                </button>
              </div>
            </div>

            {/* Clean 3-Moment Journey Strip */}
            <div className={`pt-8 border-t ${hairlineBorder} grid grid-cols-1 md:grid-cols-3 gap-6`}>
              <div className="space-y-1.5 kbelia-narrow-col">
                <div className={`text-xs font-semibold ${isEditorialDark ? 'text-emerald-400' : 'text-[#0B6E52]'}`}>
                  01 · {isBM ? 'Pendaftaran Akaun' : 'Account Registration'}
                </div>
                <p className={`text-sm leading-relaxed kbelia-prose ${surfaceTextMuted}`}>
                  {isBM
                    ? 'Lengkapkan maklumat asas pemohon bagi mengaktifkan akses ke portal rasmi.'
                    : 'Complete basic applicant details to activate your official portal access.'}
                </p>
              </div>
              <div className="space-y-1.5 kbelia-narrow-col">
                <div className={`text-xs font-semibold ${isEditorialDark ? 'text-emerald-400' : 'text-[#0B6E52]'}`}>
                  02 · {isBM ? 'Permohonan Kiosk & Profil Perniagaan' : 'Kiosk Application & Business Profile'}
                </div>
                <p className={`text-sm leading-relaxed kbelia-prose ${surfaceTextMuted}`}>
                  {isBM
                    ? 'Pilih unit kiosk yang tersedia dan lengkapkan profil perniagaan anda.'
                    : 'Select an available kiosk unit and complete your official business profile.'}
                </p>
              </div>
              <div className="space-y-1.5 kbelia-narrow-col">
                <div className={`text-xs font-semibold ${isEditorialDark ? 'text-emerald-400' : 'text-[#0B6E52]'}`}>
                  03 · {isBM ? 'Rekod Jualan & Bimbingan Mentor' : 'Sales Records & Mentor Advisory'}
                </div>
                <p className={`text-sm leading-relaxed kbelia-prose ${surfaceTextMuted}`}>
                  {isBM
                    ? 'Rekod jualan harian, kemukakan permohonan geran, dan tempah sesi bimbingan mentor.'
                    : 'Record daily sales, submit grant applications, and schedule mentor advisory sessions.'}
                </p>
              </div>
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 8. QUIET INSTITUTIONAL FOOTER                                     */}
      {/* ================================================================= */}
      <footer className={`text-sm transition-colors ${isEditorialDark ? 'bg-[#0C110F]' : 'bg-[#EFECE4]'}`}>
        <div className="max-w-[1380px] w-full mx-auto px-4 sm:px-8 lg:px-12 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3 kbelia-narrow-col">
            <KBeliaLogo size="md" tone={isEditorialDark ? 'onDark' : 'onLight'} />
            <p className={`text-sm leading-relaxed kbelia-prose ${surfaceTextMuted}`}>
              {isBM
                ? 'Portal tapak kiosk, bantuan modal dan sokongan usahawan belia di seluruh negeri Kelantan.'
                : 'Portal for youth kiosks, startup grants, and business support across Kelantan.'}
            </p>
            <p className={`text-xs kbelia-prose ${surfaceTextMuted}`}>
              Kompleks Kota Darulnaim, 15503 Kota Bharu, Kelantan Darul Naim.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className={`font-semibold text-sm ${surfaceTextPrimary}`}>
              {isBM ? 'Navigasi' : 'Navigation'}
            </h4>
            <ul className={`space-y-2 text-sm ${surfaceTextMuted}`}>
              <li>
                <a
                  href="#hero"
                  className={`kbelia-link transition-colors ${
                    isEditorialDark ? 'hover:text-[#F4F1EA]' : 'hover:text-[#16221D]'
                  }`}
                >
                  {isBM ? 'Utama' : 'Home'}
                </a>
              </li>
              <li>
                <a
                  href="#inisiatif"
                  className={`kbelia-link transition-colors ${
                    isEditorialDark ? 'hover:text-[#F4F1EA]' : 'hover:text-[#16221D]'
                  }`}
                >
                  {isBM ? 'Kemudahan Portal' : 'Portal Facilities'}
                </a>
              </li>
              <li>
                <a
                  href="#kiosk"
                  className={`kbelia-link transition-colors ${
                    isEditorialDark ? 'hover:text-[#F4F1EA]' : 'hover:text-[#16221D]'
                  }`}
                >
                  {isBM ? 'Kiosk Belia' : 'Youth Kiosks'}
                </a>
              </li>
              <li>
                <a
                  href="#direktori"
                  className={`kbelia-link transition-colors ${
                    isEditorialDark ? 'hover:text-[#F4F1EA]' : 'hover:text-[#16221D]'
                  }`}
                >
                  {isBM ? 'Direktori Usahawan' : 'Entrepreneur Directory'}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateToPage('login')}
                  className={`kbelia-link cursor-pointer text-left transition-colors ${
                    isEditorialDark ? 'hover:text-[#F4F1EA]' : 'hover:text-[#16221D]'
                  }`}
                >
                  {isBM ? 'Log Masuk Portal' : 'Portal Sign In'}
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className={`font-semibold text-sm ${surfaceTextPrimary}`}>
              {isBM ? 'Dasar & Garis Panduan' : 'Policies & Guidelines'}
            </h4>
            <ul className={`space-y-2 text-sm ${surfaceTextMuted}`}>
              <li>
                <button
                  type="button"
                  onClick={() => setLegalModalType('privacy')}
                  className={`kbelia-link cursor-pointer text-left transition-colors ${
                    isEditorialDark ? 'hover:text-[#F4F1EA]' : 'hover:text-[#16221D]'
                  }`}
                >
                  {isBM ? 'Dasar Privasi' : 'Privacy Policy'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setLegalModalType('terms')}
                  className={`kbelia-link cursor-pointer text-left transition-colors ${
                    isEditorialDark ? 'hover:text-[#F4F1EA]' : 'hover:text-[#16221D]'
                  }`}
                >
                  {isBM ? 'Terma & Syarat' : 'Terms & Conditions'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setLegalModalType('privacy')}
                  className={`kbelia-link cursor-pointer text-left transition-colors ${
                    isEditorialDark ? 'hover:text-[#F4F1EA]' : 'hover:text-[#16221D]'
                  }`}
                >
                  {isBM ? 'Keselamatan Maklumat' : 'Data Protection'}
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className={`font-semibold text-sm ${surfaceTextPrimary}`}>
              {isBM ? 'Hubungi Urusetia' : 'Secretariat'}
            </h4>
            <div className={`space-y-2 text-sm ${surfaceTextMuted}`}>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 shrink-0" />
                <span>+60 9-748 1000</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>urusetia@kbelia.kelantan.gov.my</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>{isBM ? 'Ahad - Rabu: 8.00 pagi - 5.00 petang' : 'Sun - Wed: 8.00 am - 5.00 pm'}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <a
                href="#kiosk"
                aria-label={isBM ? 'Teroka Lokasi Kiosk' : 'Explore Kiosk Locations'}
                className={`kbelia-hit-target w-9 h-9 rounded-xl border ${hairlineBorder} flex items-center justify-center ${surfaceTextMuted} ${
                  isEditorialDark ? 'hover:text-emerald-400' : 'hover:text-[#0B6E52]'
                } transition-colors`}
              >
                <Globe className="w-4 h-4" />
              </a>
              <a
                href="mailto:urusetia@kbelia.kelantan.gov.my"
                aria-label={isBM ? 'Emel Rasmi Urusetia' : 'Official Secretariat Email'}
                className={`kbelia-hit-target w-9 h-9 rounded-xl border ${hairlineBorder} flex items-center justify-center ${surfaceTextMuted} ${
                  isEditorialDark ? 'hover:text-emerald-400' : 'hover:text-[#0B6E52]'
                } transition-colors`}
              >
                <Mail className="w-4 h-4" />
              </a>
              <a
                href="https://wa.me/601120508890"
                target="_blank"
                rel="noreferrer"
                aria-label={isBM ? 'Talian Bantuan WhatsApp' : 'WhatsApp Helpdesk'}
                className={`kbelia-hit-target w-9 h-9 rounded-xl border ${hairlineBorder} flex items-center justify-center ${surfaceTextMuted} ${
                  isEditorialDark ? 'hover:text-emerald-400' : 'hover:text-[#0B6E52]'
                } transition-colors`}
              >
                <Compass className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className={`border-t ${hairlineBorder} py-5 text-xs ${surfaceTextMuted}`}>
          <div className="max-w-[1380px] w-full mx-auto px-4 sm:px-8 lg:px-12 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p>
              {isBM
                ? `Hak Cipta Terpelihara © ${new Date().getFullYear()} Portal KBelia Kelantan · Inisiatif Pembangunan Ekonomi Belia`
                : `Copyright © ${new Date().getFullYear()} KBelia Kelantan Portal · Youth Economic Initiative`}
            </p>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className={`cursor-pointer transition-colors ${
                isEditorialDark ? 'hover:text-[#F4F1EA]' : 'hover:text-[#16221D]'
              }`}
            >
              {isBM ? 'Kembali ke Atas ↑' : 'Back to Top ↑'}
            </button>
          </div>
        </div>
      </footer>

      {/* ================================================================= */}
      {/* LEGAL & PRIVACY MODAL                                             */}
      {/* ================================================================= */}
      {legalModalType && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setLegalModalType(null)}
        >
          <div
            className={`relative w-full max-w-2xl rounded-2xl shadow-2xl border ${hairlineBorderStrong} overflow-hidden my-8 ${
              isEditorialDark ? 'bg-[#141D1A] text-[#F4F1EA]' : 'bg-[#FBF9F5] text-[#16221D]'
            }`}
            onClick={e => e.stopPropagation()}
          >
            <div className={`p-5 flex items-center justify-between border-b ${hairlineBorder}`}>
              <h3 className="font-display font-bold text-lg">
                {legalModalType === 'privacy'
                  ? isBM
                    ? 'Dasar Privasi & Perlindungan Data'
                    : 'Privacy & Data Protection Policy'
                  : isBM
                    ? 'Terma & Syarat Penggunaan'
                    : 'Terms & Conditions'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModalType(null)}
                className={`kbelia-hit-target w-9 h-9 rounded-xl border ${hairlineBorder} inline-flex items-center justify-center cursor-pointer`}
                aria-label={isBM ? 'Tutup' : 'Close'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`p-6 text-sm space-y-4 max-h-[60vh] overflow-y-auto leading-relaxed kbelia-prose ${surfaceTextMuted}`}>
              {legalModalType === 'privacy' ? (
                isBM ? (
                  <>
                    <p className={`font-semibold ${surfaceTextPrimary}`}>1. Komitmen Privasi</p>
                    <p>
                      Portal KBelia Negeri Kelantan komited untuk melindungi maklumat peribadi pengguna selaras dengan Akta Perlindungan Data Peribadi 2010 (<span className="kbelia-acro">PDPA</span>).
                    </p>
                    <p className={`font-semibold ${surfaceTextPrimary}`}>2. Tujuan Penggunaan Maklumat</p>
                    <p>
                      Maklumat pendaftaran hanya digunakan bagi tujuan pengurusan penyertaan ruang niaga, bimbingan keusahawanan, dan urusan rasmi program belia negeri.
                    </p>
                  </>
                ) : (
                  <>
                    <p className={`font-semibold ${surfaceTextPrimary}`}>1. Privacy Commitment</p>
                    <p>
                      The Kelantan KBelia Portal is committed to protecting users&apos; personal information in compliance with the Personal Data Protection Act 2010 (<span className="kbelia-acro">PDPA</span>).
                    </p>
                    <p className={`font-semibold ${surfaceTextPrimary}`}>2. Purpose of Data Use</p>
                    <p>
                      Registration details are used solely to manage business space participation, entrepreneurship mentoring, and official state youth program administration.
                    </p>
                  </>
                )
              ) : isBM ? (
                <>
                  <p className={`font-semibold ${surfaceTextPrimary}`}>1. Kelayakan Penyertaan</p>
                  <p>
                    Terbuka kepada belia warganegara Malaysia berumur antara 18 hingga 40 tahun yang menetap atau menjalankan usaha niaga di Negeri Kelantan.
                  </p>
                  <p className={`font-semibold ${surfaceTextPrimary}`}>2. Tatasusila Komuniti</p>
                  <p>
                    Setiap peserta bertanggungjawab menjaga kebersihan ruang bersama serta mematuhi garis panduan pengurusan hab dan pihak berkuasa tempatan.
                  </p>
                </>
              ) : (
                <>
                  <p className={`font-semibold ${surfaceTextPrimary}`}>1. Eligibility Criteria</p>
                  <p>
                    Open to Malaysian citizens aged 18 to 40 years residing or operating a business in the State of Kelantan.
                  </p>
                  <p className={`font-semibold ${surfaceTextPrimary}`}>2. Community Conduct</p>
                  <p>
                    Every participant is responsible for keeping shared spaces clean and adhering to hub management and local authority guidelines.
                  </p>
                </>
              )}
            </div>

            <div className={`p-4 border-t ${hairlineBorder} text-right`}>
              <button
                type="button"
                onClick={() => setLegalModalType(null)}
                className="px-5 py-2.5 bg-[#0B6E52] hover:bg-[#085640] text-white font-semibold text-sm rounded-xl transition-colors cursor-pointer"
              >
                {isBM ? 'Tutup' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
