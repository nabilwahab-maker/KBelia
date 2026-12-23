import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  LogIn,
  Globe,
  Clock,
  Mail,
  Phone,
  X,
  Sun,
  Moon,
  Compass,
  Camera
} from 'lucide-react';
import { UMKTab } from './UMKHeader';
import { CapsuleSlot, BusinessListing, YouthProgram } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { usePrefersReducedMotion, useScrollReveal } from '../hooks/useMotion';
import { KBeliaLogo } from './KBeliaLogo';
import { AcronymText, CurlyQuoteText } from './TypographyPrimitives';
import { ElasticCarousel, Tooltip } from './MotionPrimitives';
import { useModalDismiss } from '../hooks/useModalDismiss';
import { HeroLuxuryWaveBackdrop, SectionMotifSvgArtwork } from './PortalSvgArtwork';
import {
  cleanBatikCantingImg,
  cleanBazarKomunitiImg,
  cleanKopiNissemImg,
  cleanKrafArtisanImg,
  cleanMaduKelulutImg,
  DEFAULT_KIOSK_IMAGE
} from '../utils/visualAssets';
import cleanRuncitGayaHidupImg from '../assets/images/clean_runcit_gaya_hidup_1797764984196.jpg';
const heroArtisanImg = cleanKrafArtisanImg;
const communityHubImg = cleanBazarKomunitiImg;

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
}) => {
  const { language, setLanguage } = useLanguage();
  const { isDark: isEditorialDark, toggleTheme: toggleEditorialTone } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const isBM = language === 'ms';

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [legalModalType, setLegalModalType] = useState<'privacy' | 'terms' | null>(null);
  useModalDismiss(Boolean(legalModalType), () => setLegalModalType(null));
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Smooth GPU-composited 3D cursor parallax for Hero without React re-renders
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const parallaxTargetRef = useRef({ rx: 0, ry: 0, tx: 0, ty: 0 });
  const parallaxCurrentRef = useRef({ rx: 0, ry: 0, tx: 0, ty: 0 });
  const parallaxRafRef = useRef<number | null>(null);

  const stepHeroParallax = useCallback(() => {
    const el = heroSectionRef.current;
    if (!el) {
      parallaxRafRef.current = null;
      return;
    }

    const cur = parallaxCurrentRef.current;
    const tgt = parallaxTargetRef.current;
    const ease = 0.11;

    cur.rx += (tgt.rx - cur.rx) * ease;
    cur.ry += (tgt.ry - cur.ry) * ease;
    cur.tx += (tgt.tx - cur.tx) * ease;
    cur.ty += (tgt.ty - cur.ty) * ease;

    el.style.setProperty('--hero-rx', `${cur.rx.toFixed(3)}deg`);
    el.style.setProperty('--hero-ry', `${cur.ry.toFixed(3)}deg`);
    el.style.setProperty('--hero-tx', `${cur.tx.toFixed(2)}px`);
    el.style.setProperty('--hero-ty', `${cur.ty.toFixed(2)}px`);

    const settled =
      Math.abs(tgt.rx - cur.rx) < 0.008 &&
      Math.abs(tgt.ry - cur.ry) < 0.008 &&
      Math.abs(tgt.tx - cur.tx) < 0.04 &&
      Math.abs(tgt.ty - cur.ty) < 0.04;

    if (!settled) {
      parallaxRafRef.current = window.requestAnimationFrame(stepHeroParallax);
    } else {
      parallaxRafRef.current = null;
    }
  }, []);

  const handleHeroPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (prefersReducedMotion || e.pointerType === 'touch') return;
      const el = heroSectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;

      parallaxTargetRef.current = {
        rx: -ny * 2.1,
        ry: nx * 2.5,
        tx: nx * 8,
        ty: ny * 6,
      };

      if (parallaxRafRef.current === null) {
        parallaxRafRef.current = window.requestAnimationFrame(stepHeroParallax);
      }
    },
    [prefersReducedMotion, stepHeroParallax]
  );

  const handleHeroPointerLeave = useCallback(() => {
    parallaxTargetRef.current = { rx: 0, ry: 0, tx: 0, ty: 0 };
    if (parallaxRafRef.current === null) {
      parallaxRafRef.current = window.requestAnimationFrame(stepHeroParallax);
    }
  }, [stepHeroParallax]);

  useEffect(() => {
    return () => {
      if (parallaxRafRef.current !== null) {
        window.cancelAnimationFrame(parallaxRafRef.current);
      }
    };
  }, []);

  const markImageFailed = (key: string) => {
    setFailedImages(prev => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  const navigateToPage = (tab: UMKTab) => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    setActiveTab(tab);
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
          ctaText: 'Kemudahan',
          onAction: () => {
            const el = document.getElementById('inisiatif');
            el?.scrollIntoView({ behavior: 'smooth' });
          },
        },
        {
          id: 'slide-2',
          location: 'Kota Bharu · Batik & Produk Tempatan',
          title: 'Sektor Perniagaan & Produk Tempatan',
          description:
            'Terokai kepelbagaian produk keluaran belia Kelantan merentas sektor makanan, batik, agrotek, dan servis kreatif.',
          imageUrl: cleanBatikCantingImg,
          ctaText: 'Sektor & Produk',
          onAction: () => {
            const el = document.getElementById('sektor');
            el?.scrollIntoView({ behavior: 'smooth' });
          },
        },
        {
          id: 'slide-3',
          location: 'Bachok · Kopi & Makanan Belia',
          title: 'Kafe Kopi & Sajian Tempatan',
          description:
            'Mulakan operasi perniagaan pertama anda dengan kemudahan asas lengkap serta bimbingan mentor.',
          imageUrl: cleanKopiNissemImg,
          ctaText: 'Daftar',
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
          ctaText: 'Facilities',
          onAction: () => {
            const el = document.getElementById('inisiatif');
            el?.scrollIntoView({ behavior: 'smooth' });
          },
        },
        {
          id: 'slide-2',
          location: 'Kota Bharu · Local Batik & Products',
          title: 'Business Sectors & Local Products',
          description:
            'Explore diverse local youth products across Kelantan spanning culinary, batik crafts, agrotech, and creative services.',
          imageUrl: cleanBatikCantingImg,
          ctaText: 'Sectors & Products',
          onAction: () => {
            const el = document.getElementById('sektor');
            el?.scrollIntoView({ behavior: 'smooth' });
          },
        },
        {
          id: 'slide-3',
          location: 'Bachok · Coffee & Food Enterprises',
          title: 'Youth Coffee & Culinary Ventures',
          description:
            'Launch your first business operations with complete basic facilities and official mentor advisory.',
          imageUrl: cleanKopiNissemImg,
          ctaText: 'Register',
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

  // Editorial community photography ribbon (purely informational display)
  const galleryRibbon = [
    {
      id: 'rib-1',
      img: heroArtisanImg,
      title: isBM ? 'Kiosk Kraf & Anyaman' : 'Craft & Weaving Kiosk',
      meta: isBM ? 'Kota Bharu · Kraf' : 'Kota Bharu · Crafts',
    },
    {
      id: 'rib-2',
      img: cleanBatikCantingImg,
      title: isBM ? 'Batik Moden Belia' : 'Modern Youth Batik',
      meta: isBM ? 'Kota Bharu · Fesyen' : 'Kota Bharu · Fashion',
    },
    {
      id: 'rib-3',
      img: cleanKopiNissemImg,
      title: isBM ? 'Kafe Kopi & Kuih Tempatan' : 'Local Coffee & Pastry Shop',
      meta: isBM ? 'Bachok · Makanan' : 'Bachok · Food & Beverage',
    },
    {
      id: 'rib-4',
      img: communityHubImg,
      title: isBM ? 'Hab Kiosk Usahawan Belia' : 'Youth Entrepreneur Kiosk Hub',
      meta: isBM ? 'Kelantan · Hab Kiosk' : 'Kelantan · Kiosk Hub',
    },
    {
      id: 'rib-5',
      img: '/assets/generated/akok_kelantan_tradisi.jpg',
      title: isBM ? 'Jualan Kuih Tradisi' : 'Traditional Kuih Business',
      meta: isBM ? 'Pasir Mas · Makanan' : 'Pasir Mas · Food & Beverage',
    },
    {
      id: 'rib-6',
      img: DEFAULT_KIOSK_IMAGE,
      title: isBM ? 'Unit Kiosk Sedia Masuk' : 'Move-In Ready Kiosk Units',
      meta: isBM ? 'Bachok · Hab Belia' : 'Bachok · Youth Hub',
    },
  ];

  // Curated public business sectors & local Kelantan product showcase (general, zero member listings)
  const businessSectors = isBM
    ? [
        {
          id: 'sec-fnb',
          category: 'Kulinari & Sajian Warisan',
          title: 'Makanan & Minuman Tempatan',
          description:
            'Kopi artisan bancuhan tempatan, minuman sejuk, kuih tradisi Kelantan seperti akok dan nekbat, serta produk makanan siap pek.',
          img: cleanKopiNissemImg,
        },
        {
          id: 'sec-batik',
          category: 'Tekstil, Busana & Seni Kraf',
          title: 'Batik, Fesyen & Kraf Warisan',
          description:
            'Batik canting lukis tangan bercorak moden, busana kontemporari belia, anyaman mengkuang, serta cenderamata kraf identiti negeri.',
          img: cleanBatikCantingImg,
        },
        {
          id: 'sec-agro',
          category: 'Pertanian Moden & Hasil Tani',
          title: 'Agrotek & Hasil Semula Jadi',
          description:
            'Madu kelulut tulen ternakan tempatan, sambal dan pes masakan tradisi, tanaman fertigasi segar, serta produk herba semula jadi.',
          img: cleanMaduKelulutImg,
        },
        {
          id: 'sec-runcit',
          category: 'Runcit Harian, Hadiah & Gaya Hidup',
          title: 'Runcit & Gaya Hidup Belia',
          description:
            'Kedai serbaneka belia, set hadiah dan bunga, aksesori harian minimalis, alat tulis serta barangan keperluan komuniti tempatan.',
          img: cleanRuncitGayaHidupImg,
        },
      ]
    : [
        {
          id: 'sec-fnb',
          category: 'Culinary & Heritage Flavors',
          title: 'Local Food & Beverages',
          description:
            'Artisan locally brewed coffee, chilled craft drinks, traditional Kelantan kuih such as akok, and packaged ready-to-eat foods.',
          img: cleanKopiNissemImg,
        },
        {
          id: 'sec-batik',
          category: 'Textiles, Apparel & Craftsmanship',
          title: 'Batik, Fashion & Heritage Crafts',
          description:
            'Modern hand-drawn batik canting, contemporary youth modest wear, woven craftworks, and authentic Kelantan artisan souvenirs.',
          img: cleanBatikCantingImg,
        },
        {
          id: 'sec-agro',
          category: 'Modern Agriculture & Farm Goods',
          title: 'Agrotech & Natural Produce',
          description:
            'Pure locally harvested kelulut honey, heritage cooking pastes and sambals, modern fertigation greens, and natural herbal goods.',
          img: cleanMaduKelulutImg,
        },
        {
          id: 'sec-runcit',
          category: 'Daily Retail, Gifts & Lifestyle',
          title: 'Youth Retail & Lifestyle',
          description:
            'Local youth convenience shops, curated gift bouquets, minimalist daily accessories, stationery, and neighborhood essentials.',
          img: cleanRuncitGayaHidupImg,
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
          body: 'Daftar profil perniagaan secara rasmi serta urus maklumat produk, jualan, dan tempahan secara dalam talian.',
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
          body: 'Register your official business profile and manage your products, sales, and bookings seamlessly online.',
        },
        {
          num: '04',
          title: 'Youth Grants & Sales Records',
          body: 'Check grant eligibility, submit funding applications, and monitor daily sales in one portal.',
        },
      ];

  // Local theme token classes matching Soft Warm Obsidian-Emerald+Gold vs Warm Ivory+Emerald
  const surfaceTextPrimary = isEditorialDark ? 'text-[#F4F1EA]' : 'text-[#16221D]';
  const surfaceTextMuted = isEditorialDark ? 'text-[#C2BEB4]' : 'text-[#44524B]';
  const hairlineBorder = isEditorialDark ? 'border-[#E5B85C]/14' : 'border-[#0B6E52]/12';
  const hairlineBorderStrong = isEditorialDark ? 'border-[#E5B85C]/22' : 'border-[#0B6E52]/18';
  const cardSurface = isEditorialDark
    ? 'bg-[#17211E]/78 shadow-[0_18px_48px_-24px_rgba(0,0,0,0.75)]'
    : 'bg-white/88 shadow-[0_14px_40px_-20px_rgba(16,42,33,0.13)]';
  const softAccentWash = isEditorialDark
    ? 'bg-gradient-to-br from-[#162821]/85 via-[#141E1B]/88 to-[#251F14]/82 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65)]'
    : 'bg-gradient-to-br from-[#EDF5F1] via-[#F7F4EC] to-[#F4EAD3] shadow-[0_18px_50px_-26px_rgba(16,42,33,0.14)]';

  return (
    <div
      id="kbelia-landing-root"
      lang={isBM ? 'ms' : 'en'}
      className={`relative min-h-screen flex flex-col font-editorial antialiased transition-colors duration-300 ${
        isEditorialDark ? 'kbelia-editorial-dark' : 'kbelia-editorial-light'
      } selection:bg-emerald-600 selection:text-white`}
    >
      {/* Subtle Editorial Paper Grain Texture */}
      <div className="kbelia-editorial-grain" aria-hidden="true" />

      {/* ================================================================= */}
      {/* 1. CLEAN 3-ZONE EDITORIAL TOP BAR                                 */}
      {/* ================================================================= */}
      <header
        className={`sticky top-0 z-40 h-16 backdrop-blur-md transition-colors duration-300 ${
          isEditorialDark
            ? 'bg-[#101614]/86 shadow-[0_1px_0_rgba(229,184,92,0.09)]'
            : 'bg-[#F7F5F0]/88 shadow-[0_1px_0_rgba(11,110,82,0.08)]'
        }`}
      >
        <div className="max-w-[1380px] w-full mx-auto px-4 sm:px-8 lg:px-12 h-full grid grid-cols-[1fr_auto] md:grid-cols-[1fr_auto_1fr] items-center gap-4 lg:gap-8">
          {/* Zone 1: Single Official Brand Lockup */}
          <a
            href="#hero"
            className="justify-self-start whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-lg"
            aria-label="K-Belia Kelantan"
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
              className={`inline-flex items-center leading-snug py-1.5 kbelia-link whitespace-nowrap shrink-0 transition-colors ${
                isEditorialDark ? 'hover:text-[#F4F1EA]' : 'hover:text-[#16221D]'
              }`}
            >
              {isBM ? 'Utama' : 'Home'}
            </a>
            <a
              href="#inisiatif"
              className={`inline-flex items-center leading-snug py-1.5 kbelia-link whitespace-nowrap shrink-0 transition-colors ${
                isEditorialDark ? 'hover:text-[#F4F1EA]' : 'hover:text-[#16221D]'
              }`}
            >
              {isBM ? 'Kemudahan' : 'Facilities'}
            </a>
            <a
              href="#sektor"
              className={`inline-flex items-center leading-snug py-1.5 kbelia-link whitespace-nowrap shrink-0 transition-colors ${
                isEditorialDark ? 'hover:text-[#F4F1EA]' : 'hover:text-[#16221D]'
              }`}
            >
              {isBM ? 'Sektor & Produk' : 'Sectors & Products'}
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
      {/* 2. ASYMMETRICAL EDITORIAL HERO (STAGGER + HEADLINE STALL + 3D)    */}
      {/* ================================================================= */}
      <section
        id="hero"
        ref={heroSectionRef}
        onPointerMove={handleHeroPointerMove}
        onPointerLeave={handleHeroPointerLeave}
        className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28 lg:pb-32"
      >
        <div className="hero-parallax-backdrop pointer-events-none absolute inset-0" aria-hidden="true">
          <HeroLuxuryWaveBackdrop isDark={isEditorialDark} />
        </div>

        <div className="relative z-10 max-w-[1380px] w-full mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-12 lg:gap-16">
            {/* Top Centered Editorial Narrative (Preserved 100%) + Wide-Screen Flanking Editorial Wings */}
            <div className="relative w-full flex items-center justify-center">
              {/* Left Editorial Wing (Visible only on wide screens xl+) */}
              <aside
                aria-label={isBM ? 'Fokus hab keusahawanan belia' : 'Youth business hub focus'}
                className="hidden xl:flex flex-col items-start text-left gap-3 w-[196px] 2xl:w-[232px] absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none select-none"
              >
                <SectionMotifSvgArtwork variant="wauBulan" className="w-16 h-11 opacity-85" />
                <div className="space-y-1.5">
                  <p
                    className={`text-xs font-semibold tracking-wide leading-snug ${
                      isEditorialDark ? 'text-[#E5B85C]' : 'text-[#8B5E14]'
                    }`}
                  >
                    {isBM ? 'Hab Keusahawanan Belia' : 'Youth Business Hub'}
                  </p>
                  <p className={`text-[0.8125rem] leading-[1.65] kbelia-prose ${surfaceTextMuted}`}>
                    {isBM
                      ? 'Peluang perniagaan setempat merentas sektor kulinari, kraf dan digital.'
                      : 'Local business opportunities across culinary, craft and digital sectors.'}
                  </p>
                </div>
              </aside>

              {/* Top Centered Editorial Narrative (Duplicate Eyebrow Removed, Stalled Headline Lead) */}
              <div className="relative max-w-3xl w-full mx-auto text-center space-y-6 sm:space-y-8 flex flex-col items-center">
              <h1
                className={`landing-stagger-headline font-display text-[clamp(2.35rem,1.4rem+4.1vw,4.25rem)] font-bold tracking-tight text-balance leading-[1.15] ${surfaceTextPrimary}`}
              >
                {isBM
                  ? 'Portal Rasmi Usahawan Belia Kelantan'
                  : 'Official Kelantan Youth Entrepreneurship Portal'}
              </h1>

              <p
                className={`landing-stagger-sub text-fluid-lead max-w-2xl mx-auto leading-[1.75] kbelia-prose ${
                  isEditorialDark ? 'tracking-[0.008em]' : ''
                } ${surfaceTextMuted}`}
              >
                <AcronymText
                  text={
                    isBM
                      ? 'Permohonan kiosk perniagaan bersubsidi, skim pembiayaan geran belia, dan khidmat bimbingan mentor rasmi dalam satu portal bersepadu.'
                      : 'Apply for subsidized youth kiosks, youth grant schemes, and official mentor advisory services in one integrated portal.'
                  }
                />
              </p>

              <div className="landing-stagger-cta flex flex-wrap items-center justify-center gap-4 pt-2">
                <button
                  type="button"
                  id="landing-register-nav-btn"
                  onClick={() => navigateToPage('register')}
                  className={`inline-flex items-center gap-3 px-8 py-4 sm:px-10 sm:py-[1.125rem] rounded-2xl text-base sm:text-[1.0625rem] font-bold tracking-tight transition-all cursor-pointer whitespace-nowrap shrink-0 interactive-press ${
                    isEditorialDark
                      ? 'bg-[#E5B85C] hover:bg-[#F0CA7A] text-[#111916] shadow-[0_18px_40px_-14px_rgba(229,184,92,0.52)]'
                      : 'bg-[#0B6E52] hover:bg-[#085640] text-white shadow-[0_18px_40px_-14px_rgba(11,110,82,0.4)]'
                  }`}
                >
                  <span>{isBM ? 'Daftar Akaun Usahawan' : 'Register Entrepreneur Account'}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>

              {/* Clean Typographic Context Strip (Unboxed, No Hairline Border) */}
              <div className={`landing-stagger-meta pt-2 w-full flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm leading-relaxed ${surfaceTextMuted}`}>
                <span>{isBM ? 'Seluruh Negeri Kelantan' : 'Across Kelantan'}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {isBM ? 'Kadar Sewa Kiosk Bersubsidi' : 'Subsidized Kiosk Rentals'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{isBM ? 'Geran Belia & Bimbingan Mentor' : 'Youth Grants & Mentor Advisory'}</span>
              </div>
              </div>

              {/* Right Editorial Wing (Visible only on wide screens xl+) */}
              <aside
                aria-label={isBM ? 'Sokongan bersepadu portal' : 'Integrated portal support'}
                className="hidden xl:flex flex-col items-end text-right gap-3 w-[196px] 2xl:w-[232px] absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none select-none"
              >
                <SectionMotifSvgArtwork variant="batikCanting" className="w-16 h-11 opacity-85" />
                <div className="space-y-1.5">
                  <p
                    className={`text-xs font-semibold tracking-wide leading-snug ${
                      isEditorialDark ? 'text-emerald-400' : 'text-[#0B6E52]'
                    }`}
                  >
                    {isBM ? 'Sokongan Bersepadu' : 'Integrated Support'}
                  </p>
                  <p className={`text-[0.8125rem] leading-[1.65] kbelia-prose ${surfaceTextMuted}`}>
                    {isBM
                      ? 'Panduan tersusun dari pendaftaran hingga bimbingan mentor negeri.'
                      : 'Structured guidance from registration through state mentor advisory.'}
                  </p>
                </div>
              </aside>
            </div>

            {/* Bottom Full-Bleed Visual Showcase Carousel with Smooth 3D Cursor Parallax */}
            <div
              className="landing-stagger-showcase hero-parallax-stage w-full"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              <div
                className={`hero-parallax-card relative rounded-2xl overflow-hidden transition-colors group ${
                  isEditorialDark
                    ? 'bg-[#141D1A] shadow-[0_28px_72px_-20px_rgba(0,0,0,0.68)]'
                    : 'bg-[#FAF8F3] shadow-[0_24px_64px_-22px_rgba(16,42,33,0.18)]'
                }`}
              >
                {/* Zone 1: Full Unobstructed Image Carousel Frame (Original Ken Burns + ElasticCarousel Preserved) */}
                <div
                  className={`relative w-full h-[250px] sm:h-[360px] lg:h-[440px] overflow-hidden ${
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
                    className="kbelia-hit-target absolute left-3.5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#101614]/78 hover:bg-[#101614] text-[#F4F1EA] flex items-center justify-center transition-opacity opacity-90 sm:opacity-75 sm:group-hover:opacity-100 cursor-pointer"
                    aria-label={isBM ? 'Gambar sebelumnya' : 'Previous photo'}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentSlide(prev => (prev + 1) % heroSlides.length)}
                    className="kbelia-hit-target absolute right-3.5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#101614]/78 hover:bg-[#101614] text-[#F4F1EA] flex items-center justify-center transition-opacity opacity-90 sm:opacity-75 sm:group-hover:opacity-100 cursor-pointer"
                    aria-label={isBM ? 'Gambar seterusnya' : 'Next photo'}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                {/* Zone 2: Separate High-Contrast Editorial Caption Bar Below Image (Second Parallax Plane) */}
                <div
                  className={`hero-parallax-layer-front relative z-20 p-6 sm:p-8 lg:px-10 flex flex-col md:flex-row md:items-end justify-between gap-6 transition-colors ${
                    isEditorialDark
                      ? 'bg-[#141D1A] text-[#F4F1EA]'
                      : 'bg-[#FAF8F3] text-[#16221D]'
                  }`}
                >
                  <div className="flex flex-col gap-2.5 max-w-2xl">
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
                      className={`text-sm sm:text-[0.95rem] leading-[1.72] kbelia-prose ${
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

            {/* Full-Width General Pathway Strip (Hairline-Divided, Zero Numbers, Interactive Anchors) */}
            <div
              className={`w-full rounded-2xl border overflow-hidden transition-colors ${
                isEditorialDark
                  ? 'border-[#E5B85C]/16 bg-[#131C19]/72'
                  : 'border-[#0B6E52]/14 bg-[#FAF8F3]/85'
              }`}
            >
              <div
                className={`grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x ${
                  isEditorialDark ? 'divide-white/10' : 'divide-[#0B6E52]/12'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    document.getElementById('inisiatif')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className={`group text-left p-6 sm:p-7 flex items-start justify-between gap-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset ${
                    isEditorialDark
                      ? 'hover:bg-white/[0.04] focus-visible:ring-[#E5B85C]/50'
                      : 'hover:bg-[#0B6E52]/[0.04] focus-visible:ring-[#0B6E52]/40'
                  }`}
                >
                  <div className="space-y-1.5 min-w-0">
                    <h3 className={`font-display text-base font-bold leading-snug ${surfaceTextPrimary}`}>
                      {isBM ? 'Kiosk Perniagaan Belia' : 'Youth Business Kiosks'}
                    </h3>
                    <p className={`text-[0.84rem] leading-[1.65] kbelia-prose ${surfaceTextMuted}`}>
                      {isBM
                        ? 'Ruang niaga fizikal bersubsidi yang strategik bagi memulakan operasi setempat.'
                        : 'Subsidized physical business spaces for launching local operations.'}
                    </p>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 mt-1 transition-transform duration-200 group-hover:translate-x-1 ${
                      isEditorialDark ? 'text-[#E5B85C]' : 'text-[#0B6E52]'
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => navigateToPage('register')}
                  className={`group text-left p-6 sm:p-7 flex items-start justify-between gap-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset ${
                    isEditorialDark
                      ? 'hover:bg-white/[0.04] focus-visible:ring-[#E5B85C]/50'
                      : 'hover:bg-[#0B6E52]/[0.04] focus-visible:ring-[#0B6E52]/40'
                  }`}
                >
                  <div className="space-y-1.5 min-w-0">
                    <h3 className={`font-display text-base font-bold leading-snug ${surfaceTextPrimary}`}>
                      {isBM ? 'Skim Geran & Pembiayaan' : 'Grant & Funding Schemes'}
                    </h3>
                    <p className={`text-[0.84rem] leading-[1.65] kbelia-prose ${surfaceTextMuted}`}>
                      {isBM
                        ? 'Laluan permohonan geran modal perniagaan yang tersusun serta telus.'
                        : 'Structured and transparent pathways for youth business capital grants.'}
                    </p>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 mt-1 transition-transform duration-200 group-hover:translate-x-1 ${
                      isEditorialDark ? 'text-[#E5B85C]' : 'text-[#0B6E52]'
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    document.getElementById('sektor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className={`group text-left p-6 sm:p-7 flex items-start justify-between gap-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset ${
                    isEditorialDark
                      ? 'hover:bg-white/[0.04] focus-visible:ring-[#E5B85C]/50'
                      : 'hover:bg-[#0B6E52]/[0.04] focus-visible:ring-[#0B6E52]/40'
                  }`}
                >
                  <div className="space-y-1.5 min-w-0">
                    <h3 className={`font-display text-base font-bold leading-snug ${surfaceTextPrimary}`}>
                      {isBM ? 'Bimbingan Mentor Industri' : 'Industry Mentor Advisory'}
                    </h3>
                    <p className={`text-[0.84rem] leading-[1.65] kbelia-prose ${surfaceTextMuted}`}>
                      {isBM
                        ? 'Sesi tunjuk ajar praktikal bersama barisan mentor berpengalaman negeri.'
                        : 'Practical coaching sessions with experienced state industry mentors.'}
                    </p>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 mt-1 transition-transform duration-200 group-hover:translate-x-1 ${
                      isEditorialDark ? 'text-[#E5B85C]' : 'text-[#0B6E52]'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. FLOWING COMMUNITY PHOTOGRAPHY RIBBON (MARQUEE PRESERVED)       */}
      {/* ================================================================= */}
      <section className="py-12 sm:py-16 overflow-hidden">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-12 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
            <Camera className={`w-4 h-4 ${isEditorialDark ? 'text-[#E5B85C]' : 'text-[#0B6E52]'}`} />
            <span className={surfaceTextPrimary}>
              {isBM ? 'Aktiviti & Perniagaan Usahawan Belia' : 'Youth Entrepreneurs & Business Highlights'}
            </span>
          </div>
        </div>

        <div className="relative w-full overflow-hidden mask-[linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
          <div className="animate-marquee-left flex gap-6 pr-6 py-2">
            {[...galleryRibbon, ...galleryRibbon].map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
                className="w-64 sm:w-72 shrink-0 text-left"
              >
                <div
                  className={`relative aspect-[16/10] rounded-xl overflow-hidden shadow-md ${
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
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      className={`w-full h-full bg-gradient-to-br ${
                        isEditorialDark ? 'from-emerald-900/60 to-amber-900/40' : 'from-[#DCECE4] to-[#EFE4CC]'
                      }`}
                    />
                  )}
                </div>
                <div className="pt-2.5 px-0.5 space-y-1">
                  <div className={`text-xs ${surfaceTextMuted}`}>{item.meta}</div>
                  <div
                    title={item.title}
                    className={`text-sm font-semibold kbelia-clamp-2 ${surfaceTextPrimary}`}
                  >
                    <CurlyQuoteText text={item.title} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4. ASYMMETRICAL ECOSYSTEM NARRATIVE (PURE INFO, OPEN BREATHING)   */}
      {/* ================================================================= */}
      <section id="inisiatif" className="py-20 sm:py-28 lg:py-32">
        <div className="max-w-[1380px] w-full mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20 items-start">
            {/* Left Lead Story Column (5 columns) */}
            <RevealBlock className="lg:col-span-5 space-y-7 lg:sticky lg:top-24">
              <div className="flex items-center justify-between gap-4">
                <p className={`text-xs sm:text-sm font-semibold ${isEditorialDark ? 'text-[#E5B85C]' : 'text-[#9A6B19]'}`}>
                  {isBM ? 'Kemudahan & Sokongan Portal' : 'Portal Facilities & Support'}
                </p>
                <SectionMotifSvgArtwork variant="batikCanting" className="w-28 h-16 shrink-0 hidden sm:block" />
              </div>

              <h2 className={`font-display text-fluid-title font-bold leading-[1.2] text-balance ${surfaceTextPrimary}`}>
                {isBM
                  ? 'Ekosistem Lengkap Keusahawanan Belia'
                  : 'Complete Youth Entrepreneurship Ecosystem'}
              </h2>

              <p className={`text-fluid-lead leading-[1.75] kbelia-prose ${surfaceTextMuted}`}>
                <AcronymText
                  text={
                    isBM
                      ? 'Mulakan perniagaan secara tersusun. Portal K-Belia menghimpunkan permohonan kiosk, pembiayaan geran, dan bimbingan mentor di satu tempat.'
                      : 'Build your business systematically. K-Belia brings together kiosk applications, grant funding, and official mentor advisory in one portal.'
                  }
                />
              </p>

              <div
                className={`relative aspect-[16/10] rounded-2xl overflow-hidden shadow-xl mt-2 ${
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
              </div>
            </RevealBlock>

            {/* Right Flowing Editorial List (7 columns, unboxed & purely informational) */}
            <RevealBlock delayMs={80} className="lg:col-span-7">
              <div className="space-y-4">
                {storyChapters.map(chapter => (
                  <article
                    key={chapter.num}
                    className={`py-7 sm:py-8 px-5 sm:px-7 rounded-2xl transition-colors duration-200 space-y-2.5 ${
                      isEditorialDark
                        ? 'bg-[#151F1C]/48 hover:bg-[#192521]/78'
                        : 'bg-[#FAF8F3]/75 hover:bg-white/95 shadow-[0_6px_26px_-18px_rgba(16,42,33,0.12)]'
                    }`}
                  >
                    <h3 className={`font-display text-fluid-card font-bold leading-snug ${surfaceTextPrimary}`}>
                      {chapter.title}
                    </h3>
                    <p className={`text-[0.95rem] sm:text-base leading-[1.75] kbelia-prose ${surfaceTextMuted}`}>
                      <AcronymText text={chapter.body} />
                    </p>
                  </article>
                ))}
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>


      {/* ================================================================= */}
      {/* 6. LOCAL BUSINESS SECTORS & PRODUCTS GALLERY (#sektor)            */}
      {/* ================================================================= */}
      <section id="sektor" className="py-20 sm:py-28 lg:py-32">
        <div className="max-w-[1380px] w-full mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
          <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-3 max-w-2xl">
              <p className={`text-xs sm:text-sm font-semibold ${isEditorialDark ? 'text-[#E5B85C]' : 'text-[#9A6B19]'}`}>
                {isBM ? 'Sektor Ekonomi Belia Negeri' : 'State Youth Business Ecosystem'}
              </p>
              <h2 className={`font-display text-fluid-title font-bold leading-[1.2] text-balance ${surfaceTextPrimary}`}>
                {isBM
                  ? 'Galeri Sektor Perniagaan & Produk Tempatan'
                  : 'Business Sectors & Local Products Gallery'}
              </h2>
              <p className={`text-fluid-lead leading-[1.75] kbelia-prose ${surfaceTextMuted}`}>
                {isBM
                  ? 'Gambaran umum bidang perniagaan belia Kelantan serta kepelbagaian produk dan perkhidmatan tempatan yang ditawarkan melalui hab niaga negeri.'
                  : 'A public overview of Kelantan youth business sectors and the variety of local products and services offered across state business hubs.'}
              </p>
            </div>
            <SectionMotifSvgArtwork variant="wauBulan" className="w-28 h-20 shrink-0 hidden md:block" />
          </RevealBlock>

          <RevealBlock delayMs={80} className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {businessSectors.map(sector => (
              <article
                key={sector.id}
                className={`rounded-2xl overflow-hidden flex flex-col ${cardSurface}`}
              >
                <div
                  className={`aspect-[16/10] w-full overflow-hidden ${
                    isEditorialDark ? 'bg-[#18211E]' : 'bg-[#EAE6DC]'
                  }`}
                >
                  <img
                    src={sector.img}
                    alt={sector.title}
                    width={640}
                    height={400}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-7 sm:p-8 space-y-2.5">
                  <div className={`text-xs font-semibold ${isEditorialDark ? 'text-[#E5B85C]' : 'text-[#8B5E14]'}`}>
                    {sector.category}
                  </div>
                  <h3 className={`font-display text-xl sm:text-2xl font-bold leading-snug ${surfaceTextPrimary}`}>
                    {sector.title}
                  </h3>
                  <p className={`text-sm sm:text-[0.95rem] leading-[1.72] kbelia-prose ${surfaceTextMuted}`}>
                    {sector.description}
                  </p>
                </div>
              </article>
            ))}
          </RevealBlock>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 7. SIMPLE JOURNEY & INVITATION CTA                                */}
      {/* ================================================================= */}
      <section className="py-20 sm:py-28 lg:py-32">
        <div className="max-w-[1380px] w-full mx-auto px-5 sm:px-8 lg:px-12">
          <RevealBlock className={`rounded-3xl p-8 sm:p-14 lg:p-16 ${softAccentWash} space-y-12`}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-3">
                  <SectionMotifSvgArtwork variant="bungaTanjung" className="w-11 h-11 shrink-0" />
                  <h2 className={`font-display text-fluid-title font-bold leading-[1.2] text-balance ${surfaceTextPrimary}`}>
                    {isBM
                      ? 'Daftar Akaun Usahawan Belia'
                      : 'Register Youth Entrepreneur Account'}
                  </h2>
                </div>
                <p className={`text-fluid-lead max-w-xl leading-[1.75] kbelia-prose ${surfaceTextMuted}`}>
                  <AcronymText
                    text={
                      isBM
                        ? 'Buka akaun rasmi untuk memohon sewaan kiosk, menyemak kelayakan geran, dan mengurus operasi perniagaan belia.'
                        : 'Open an official account to apply for a kiosk, check grant eligibility, and manage your youth business operations.'
                    }
                  />
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3.5">
                <button
                  type="button"
                  id="landing-cta-register-btn"
                  onClick={() => navigateToPage('register')}
                  className={`inline-flex items-center gap-2.5 px-8 py-4 rounded-xl text-[0.95rem] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 interactive-press ${
                    isEditorialDark
                      ? 'bg-[#E5B85C] hover:bg-[#F0CA7A] text-[#111916]'
                      : 'bg-[#0B6E52] hover:bg-[#085640] text-white'
                  }`}
                >
                  <span>{isBM ? 'Daftar Akaun' : 'Register Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateToPage('login')}
                  className={`inline-flex items-center gap-2 px-6 py-4 rounded-xl text-[0.95rem] font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isEditorialDark
                      ? 'border-[#E5B85C]/25 text-[#F4F1EA] hover:bg-white/5'
                      : 'border-[#0B6E52]/25 text-[#16221D] hover:bg-white/70'
                  }`}
                >
                  <LogIn className="w-4 h-4" />
                  <span>{isBM ? 'Log Masuk' : 'Sign In'}</span>
                </button>
              </div>
            </div>

            {/* Clean 3-Moment Journey Strip (Unboxed Info Only, No Numbers) */}
            <div className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-2 kbelia-narrow-col">
                <div className={`text-sm font-semibold ${isEditorialDark ? 'text-emerald-400' : 'text-[#0B6E52]'}`}>
                  {isBM ? 'Pendaftaran Akaun' : 'Account Registration'}
                </div>
                <p className={`text-sm leading-[1.72] kbelia-prose ${surfaceTextMuted}`}>
                  {isBM
                    ? 'Lengkapkan maklumat asas pemohon bagi mengaktifkan akses ke portal rasmi.'
                    : 'Complete basic applicant details to activate your official portal access.'}
                </p>
              </div>
              <div className="space-y-2 kbelia-narrow-col">
                <div className={`text-sm font-semibold ${isEditorialDark ? 'text-emerald-400' : 'text-[#0B6E52]'}`}>
                  {isBM ? 'Permohonan Kiosk & Profil Perniagaan' : 'Kiosk Application & Business Profile'}
                </div>
                <p className={`text-sm leading-[1.72] kbelia-prose ${surfaceTextMuted}`}>
                  {isBM
                    ? 'Pilih unit kiosk yang tersedia dan lengkapkan profil perniagaan anda.'
                    : 'Select an available kiosk unit and complete your official business profile.'}
                </p>
              </div>
              <div className="space-y-2 kbelia-narrow-col">
                <div className={`text-sm font-semibold ${isEditorialDark ? 'text-emerald-400' : 'text-[#0B6E52]'}`}>
                  {isBM ? 'Rekod Jualan & Bimbingan Mentor' : 'Sales Records & Mentor Advisory'}
                </div>
                <p className={`text-sm leading-[1.72] kbelia-prose ${surfaceTextMuted}`}>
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
                  href="#sektor"
                  className={`kbelia-link transition-colors ${
                    isEditorialDark ? 'hover:text-[#F4F1EA]' : 'hover:text-[#16221D]'
                  }`}
                >
                  {isBM ? 'Sektor & Produk' : 'Sectors & Products'}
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
                href="#sektor"
                aria-label={isBM ? 'Teroka Sektor & Produk' : 'Explore Sectors & Products'}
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
                ? `Hak Cipta Terpelihara © ${new Date().getFullYear()} Portal K-Belia Kelantan · Inisiatif Pembangunan Ekonomi Belia`
                : `Copyright © ${new Date().getFullYear()} K-Belia Kelantan Portal · Youth Economic Initiative`}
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
                      Portal K-Belia Negeri Kelantan komited untuk melindungi maklumat peribadi pengguna selaras dengan Akta Perlindungan Data Peribadi 2010 (<span className="kbelia-acro">PDPA</span>).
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
                      The Kelantan K-Belia Portal is committed to protecting users&apos; personal information in compliance with the Personal Data Protection Act 2010 (<span className="kbelia-acro">PDPA</span>).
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
