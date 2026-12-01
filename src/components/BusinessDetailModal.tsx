import React from 'react';
import { 
  X, 
  Store, 
  MapPin, 
  Phone, 
  Instagram, 
  Share2, 
  ShieldCheck, 
  Building2, 
  ExternalLink,
  MessageCircle,
  Sparkles,
  ShoppingBag
} from 'lucide-react';
import { BusinessListing, ProductItem } from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { localizeBusinessCategory, localizeBusinessDisplay, localizeDistrict, localizeProductDisplay } from '../utils/i18nHelpers';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { showToast } from './ToastNotification';
import { AcronymText } from './TypographyPrimitives';
import { Tooltip } from './MotionPrimitives';
import { useModalDismiss } from '../hooks/useModalDismiss';

interface BusinessDetailModalProps {
  business: BusinessListing | null;
  products: ProductItem[];
  isOpen: boolean;
  onClose: () => void;
}

export const BusinessDetailModal: React.FC<BusinessDetailModalProps> = ({
  business,
  products = [],
  isOpen,
  onClose
}) => {
  const { isAdmin, isMentor } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const roleTheme = getRoleTheme(getDashboardRole(isAdmin, isMentor));
  const { handleBackdropClick } = useModalDismiss(Boolean(isOpen && business), onClose);

  if (!isOpen || !business) return null;

  const displayBusiness = localizeBusinessDisplay(business, language);
  const safeProducts = products || [];
  const businessProducts = safeProducts
    .filter(p => p && p.businessId === business.id)
    .map(p => localizeProductDisplay(p, language));

  const rawWhatsapp = business.whatsapp || business.ownerPhone || '';
  const cleanWhatsapp = typeof rawWhatsapp === 'string' ? rawWhatsapp.replace(/[^0-9]/g, '') : '';

  const createWhatsAppPeerLink = (productName?: string) => {
    if (!cleanWhatsapp) return '#';
    const text = productName 
      ? (isEn
          ? `Hello ${displayBusiness.businessName}, I am a fellow youth entrepreneur from the KBelia Kelantan Portal and would like to inquire about *${productName}*.`
          : `Assalamualaikum/Hai ${displayBusiness.businessName}, saya rakan usahawan Belia dari Portal KBelia Kelantan dan ingin bertanya atau berhubung mengenai produk *${productName}*.`)
      : (isEn
          ? `Hello ${displayBusiness.businessName}, I am a fellow youth entrepreneur from the KBelia Kelantan Portal and would like to connect regarding your business.`
          : `Assalamualaikum/Hai ${displayBusiness.businessName}, saya rakan usahawan Belia dari Portal KBelia Kelantan dan ingin berhubung mengenai perniagaan anda.`);
    return `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(text)}`;
  };

  const handleMissingWhatsappClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!cleanWhatsapp) {
      e.preventDefault();
      showToast(
        isEn
          ? 'This business has not added a WhatsApp contact number yet.'
          : 'Perniagaan ini belum melengkapkan nombor WhatsApp untuk dihubungi.',
        'warning'
      );
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: displayBusiness.businessName,
        text: isEn
          ? `${displayBusiness.businessName} - ${displayBusiness.tagline} on KBelia Kelantan`
          : `${displayBusiness.businessName} - ${displayBusiness.tagline} di KBelia Kelantan`,
        url: window.location.href,
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast(
        isEn ? 'Business link copied to clipboard!' : 'Pautan perniagaan telah disalin ke papan keratan!',
        'success'
      );
    }
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-3xl bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-300 dark:border-slate-600 overflow-hidden animate-in max-h-[90vh] flex flex-col transition-colors"
      >
        
        {/* Banner with close button */}
        <div className="relative h-40 sm:h-48 bg-slate-100 dark:bg-slate-800 shrink-0 overflow-hidden">
          <img
            src={business.bannerUrl || '/assets/generated/banner_kelantan_landmark_1793924253242.jpg'}
            alt={displayBusiness.businessName}
            width={768}
            height={192}
            decoding="async"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-slate-900/20 to-transparent"></div>
          
          <Tooltip side="bottom" content={isEn ? 'Close' : 'Tutup'} className="absolute top-4 right-4 z-20">
            <button
              type="button"
              onClick={onClose}
              className="kbelia-hit-target p-2 rounded-xl bg-slate-900/70 hover:bg-slate-900 text-white backdrop-blur-sm transition-colors cursor-pointer"
              aria-label={isEn ? 'Close' : 'Tutup'}
            >
              <X className="w-5 h-5" />
            </button>
          </Tooltip>

          {/* District & Category pill */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-20">
            <span className="px-3 py-1 rounded text-sm font-bold bg-amber-100 text-black border border-amber-200 shadow-xs">
              {localizeBusinessCategory(business.category, language)}
            </span>
            <span className="px-3 py-1 rounded text-sm font-semibold bg-white text-black border border-slate-300 shadow-xs">
              {isEn ? `${localizeDistrict(business.district, language)} District` : `Jajahan ${localizeDistrict(business.district, language)}`}
            </span>
          </div>

          {/* Share button */}
          <button
            type="button"
            onClick={handleShare}
            className="absolute bottom-3 right-4 p-2 rounded-xl bg-white hover:bg-white text-black border border-slate-300 shadow-xs transition-colors flex items-center gap-1.5 text-sm font-semibold z-20 cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-black dark:text-white" />
            <span>{isEn ? 'Share' : 'Kongsi'}</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Header info with logo - Clean non-overlapping layout */}
          <div className="relative pb-5 border-b border-slate-300 dark:border-slate-600 space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <img
                  src={business.logoUrl || '/assets/generated/product_kelantan_delights_1793924253401.jpg'}
                  alt={displayBusiness.businessName}
                  width={112}
                  height={112}
                  decoding="async"
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border border-slate-300 dark:border-slate-600 shadow-xs object-cover bg-white dark:bg-slate-900 shrink-0"
                />
                <div>
                  <h2 className="font-display text-fluid-title font-black text-black dark:text-white tracking-tight leading-tight kbelia-trim">
                    {displayBusiness.businessName}
                  </h2>
                  <p className="text-[0.9375rem] font-medium text-black dark:text-white leading-relaxed mt-0.5 kbelia-prose">
                    <AcronymText text={displayBusiness.tagline} />
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0 self-start sm:self-center">
                {business.ssmNumber && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[0.8125rem] font-bold bg-emerald-50 dark:bg-emerald-950/80 text-black dark:text-white border border-emerald-200 dark:border-emerald-800">
                    <ShieldCheck className="w-3.5 h-3.5 text-black dark:text-white/75" />
                    <span><span className="kbelia-acro">SSM</span> {isEn ? 'Registered' : 'Berdaftar'}</span>
                  </span>
                )}
                {business.isFeatured && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[0.8125rem] font-bold bg-amber-50 dark:bg-amber-950/80 text-black dark:text-white border border-amber-200 dark:border-amber-800">
                    {isEn ? 'Featured Pick' : 'Pilihan Utama'}
                  </span>
                )}
              </div>
            </div>

            {/* Title and metadata details */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-black/70 dark:text-white/75 pt-1">
              <div className="flex items-center gap-1 text-black dark:text-white font-medium">
                <MapPin className="w-3.5 h-3.5 text-black dark:text-white/75" />
                <span>{localizeDistrict(business.district, language)}, Kelantan</span>
              </div>
              <div className="text-black/70 dark:text-white/75">
                {isEn ? 'Founder:' : 'Pengasas:'}{' '}
                <span className="text-black dark:text-white font-semibold">{business.ownerName}</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="text-sm text-black dark:text-white kbelia-small-caps mb-2">
              {isEn ? 'About Business & Products:' : 'Tentang Perniagaan & Produk:'}
            </h4>
            <p className="text-[0.9375rem] text-black dark:text-white leading-relaxed bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-300 dark:border-slate-600 kbelia-prose">
              <AcronymText text={displayBusiness.description} />
            </p>
          </div>

          {/* Social and Contact Links */}
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={createWhatsAppPeerLink()}
              target={cleanWhatsapp ? '_blank' : undefined}
              rel={cleanWhatsapp ? 'noopener noreferrer' : undefined}
              onClick={handleMissingWhatsappClick}
              className={`flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 py-3 px-4 text-sm shadow-sm ${roleTheme.primaryButtonClass}`}
            >
              <MessageCircle className="w-4 h-4" />
              <span>{isEn ? 'Contact via WhatsApp' : 'Hubungi WhatsApp'}</span>
            </a>

            {business.instagram && (
              <a
                href={`https://instagram.com/${business.instagram.replace('@', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 py-3 px-4 rounded-xl bg-slate-50 dark:bg-slate-900 hover:bg-amber-50 dark:hover:bg-slate-700 text-black dark:text-white text-sm font-semibold transition-colors border border-slate-300 dark:border-slate-600"
              >
                <Instagram className="w-4 h-4 text-black dark:text-white/75" />
                <span>{business.instagram}</span>
              </a>
            )}

            {business.tiktok && (
              <a
                href={`https://tiktok.com/@${business.tiktok.replace('@', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 py-3 px-4 rounded-xl bg-slate-50 dark:bg-slate-900 hover:bg-amber-50 dark:hover:bg-slate-700 text-black dark:text-white text-sm font-semibold transition-colors border border-slate-300 dark:border-slate-600"
              >
                <span>TikTok: {business.tiktok}</span>
              </a>
            )}
          </div>

          {/* Products & Menu Catalogue */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-black dark:text-white flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-black dark:text-white/75" />
                <span>
                  {isEn
                    ? `Products & Services Catalog (${businessProducts.length})`
                    : `Katalog Produk & Servis (${businessProducts.length})`}
                </span>
              </h4>
            </div>

            {businessProducts.length === 0 ? (
              <div className="p-6 text-center bg-slate-50 dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-600 text-sm text-black/70 dark:text-white/75">
                {isEn
                  ? 'This entrepreneur has not listed individual products yet. You can reach out directly via WhatsApp above.'
                  : 'Usahawan belum menyenaraikan item produk berasingan. Anda boleh terus hubungi via WhatsApp di atas.'}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                {businessProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="p-3 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl shadow-2xs hover:border-blue-400/70 dark:hover:border-blue-400/70 transition-all flex gap-3"
                  >
                    <img
                      src={prod.imageUrl}
                      alt={prod.name}
                      width={80}
                      height={80}
                      decoding="async"
                      className="w-20 h-20 rounded-lg object-cover bg-slate-100 dark:bg-slate-800 shrink-0"
                    />
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h5 className="font-bold text-sm text-black dark:text-white line-clamp-1">{prod.name}</h5>
                        <p className="text-[0.875rem] text-black/70 dark:text-white/75 line-clamp-2 mt-0.5">{prod.description}</p>
                      </div>
                      <div className="flex items-center justify-between pt-2">
                        <span className="text-sm font-extrabold text-black dark:text-white/75">
                          RM{prod.price.toFixed(2)}
                        </span>
                        <a
                          href={createWhatsAppPeerLink(prod.name)}
                          target={cleanWhatsapp ? '_blank' : undefined}
                          rel={cleanWhatsapp ? 'noopener noreferrer' : undefined}
                          onClick={handleMissingWhatsappClick}
                          className={roleTheme.compactSecondaryButtonClass}
                        >
                          <MessageCircle className="w-3 h-3 shrink-0" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
