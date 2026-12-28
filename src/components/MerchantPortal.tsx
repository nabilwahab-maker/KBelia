import React, { useState } from 'react';
import { 
  Store, 
  Building2, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ShoppingBag, 
  Share2, 
  ExternalLink,
  MessageCircle,
  Save,
  Sparkles,
  QrCode,
  LogIn,
  Settings,
  User,
  ShieldCheck,
  FileText,
  Phone,
  Mail,
  MapPin,
  Check,
  Briefcase,
  Download,
  XCircle,
  X,
  TrendingUp,
  BarChart3,
  Calendar,
  ArrowUpRight,
  FileCheck,
  Activity,
  ChevronRight,
  Loader2,
  Search,
  Plus,
  Wallet,
  Printer,
  Copy,
  Award,
  PenTool,
  Trash2
} from 'lucide-react';
import { 
  BusinessListing, 
  ProductItem, 
  CapsuleBooking, 
  CapsuleSlot,
  BusinessCategory, 
  KelantanDistrict,
  GrantApplication,
  GrantEndorsement,
  KioskDailySale,
  MaintenanceTicket,
  MentorshipRegistration,
  MerchantSubTab
} from '../types';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { PortalMilestoneStepper } from './PortalProgressBar';
import {
  localizeBusinessCategory,
  localizeMentorshipMode,
  localizeProductDisplay,
  localizeProgramDisplay,
  localizeSlotDisplay
} from '../utils/i18nHelpers';
import { 
  saveBusinessListing, 
  saveProduct, 
  deleteProduct
} from '../services/dataService';
import { KioskCashflowTracker } from './KioskCashflowTracker';
import { UserDocumentsVault } from './UserDocumentsVault';
import { ImageDropzone } from './ImageDropzone';
import { BusinessMediaProfileHeader } from './BusinessMediaProfileHeader';
import { EditProductModal } from './EditProductModal';
import { showToast } from './ToastNotification';
import { PortalImage } from './PortalImage';
import { PaginationBar, usePagination } from './PaginationBar';
import { ActionButtonGroup, ReferenceTableToolbar, getSearchInputWidth } from './ReferenceTableKit';
import { EditorialMetricStrip } from './EditorialMetricStrip';
import { RoleDonutCard } from './RoleDonutCard';
import { EmptyStateSvgArtwork, CardHeaderSvgEmblem } from './PortalSvgArtwork';
import { KelantanWeatherOpsWidget } from './DashboardLiveHeaderBar';
import { DashboardHeroBanner } from './DashboardHeroBanner';
import { LivingNumber } from './LivingNumber';
import { getRoleTheme } from '../utils/roleTheme';
import { getMerchantHeaderParts } from '../utils/portalLabels';
import { AnimatedShimmerBar, AnimatedShimmerBarProps } from './AnimatedShimmerBar';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  LabelList
} from 'recharts';
import {
  calculateOperationEndDate,
  formatDisplayDate,
  openAndPrintDocument,
  escapeHtml,
  buildKbeliaCrestSvg,
  buildDigitalSealHtml
} from '../utils/printUtils';
import { useConfirmDelete } from '../context/ConfirmDeleteContext';
import { exportProductsToExcel } from '../utils/excelExport';
import { DEFAULT_SORT_VALUE, buildStandardSortOptions, sortRecords } from '../utils/sortUtils';
import { usePrefersReducedMotion } from '../hooks/useMotion';
import { useLongPressSelection } from '../hooks/useLongPressSelection';
import confetti from 'canvas-confetti';
import { AcronymText, MiddleTruncate } from './TypographyPrimitives';
import { QrCodeGraphic } from './QrCodeGraphic';
import { buildBusinessQrPayload, computeIntegrityChecksum, generateQrSvgString } from '../utils/qrUtils';
import {
  GoogleWorkspaceSplitPane,
  SidePreviewEmptyState,
  SidePreviewHeader,
  SidePreviewMetricsStrip,
  WorkspaceHeaderCard,
  getWorkspaceActiveRowClass
} from './GoogleWorkspaceSplitPane';
import { getUniqueDemoAvatarUrl, isLegacyAvatarUrl, resolveMediaUrl } from '../utils/visualAssets';
import {
  BulkActionBar,
  CompactColumn,
  CompactDataTable,
  ListViewModeToggle,
  SideDetailDrawer,
  exportRowsToCsv,
  runBulkChunked,
  useBulkSelection,
  useListViewMode
} from './ScalableListKit';

const DEFAULT_PRODUCT_IMAGE = '/assets/generated/product_kelantan_delights_1793924253401.jpg';

const ProductRowThumbnail: React.FC<{ src?: string; alt: string; compact?: boolean }> = ({
  src,
  alt,
  compact = false
}) => {
  const [failedStage, setFailedStage] = useState<0 | 1 | 2>(0);

  React.useEffect(() => {
    setFailedStage(0);
  }, [src]);

  const primarySrc = src ? resolveMediaUrl(src) : '';
  const fallbackSrc = resolveMediaUrl(DEFAULT_PRODUCT_IMAGE);
  const resolvedSrc = failedStage === 0 && primarySrc ? primarySrc : fallbackSrc;
  const sizeClass = compact ? 'w-20 h-20 rounded-xl' : 'w-24 h-24 rounded-xl';

  if (!resolvedSrc || failedStage >= 2) {
    return (
      <div className={`${sizeClass} bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 flex items-center justify-center shrink-0 text-black/40 dark:text-white/40`}>
        <ShoppingBag className={compact ? 'w-4 h-4' : 'w-6 h-6'} />
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      width={compact ? 80 : 96}
      height={compact ? 80 : 96}
      loading="eager"
      decoding="sync"
      referrerPolicy="no-referrer"
      onError={() => setFailedStage((prev) => (prev === 0 && primarySrc && primarySrc !== fallbackSrc ? 1 : 2))}
      className={`${sizeClass} object-cover bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 shrink-0`}
    />
  );
};

interface MerchantPortalProps {
  myBusiness: BusinessListing | null;
  myProducts?: ProductItem[];
  myBookings?: CapsuleBooking[];
  slots?: CapsuleSlot[];
  grantApplications?: GrantApplication[];
  grantEndorsements?: GrantEndorsement[];
  cashflowRecords?: KioskDailySale[];
  maintenanceTickets?: MaintenanceTicket[];
  mentorshipRegistrations?: MentorshipRegistration[];
  onViewOfferLetter?: (booking: CapsuleBooking) => void;
  onOpenTenancyAgreement?: (booking: CapsuleBooking) => void;
  onOpenVerification?: (refCode?: string) => void;
  onOpenBookingTab?: (targetView?: 'browse' | 'book' | 'manage') => void;
  onOpenBookingModal?: () => void;
  onOpenSettingsTab?: () => void;
  onOpenMentorshipClinic?: () => void;
  onOpenMaintenanceModal?: () => void;
  onRefresh: () => void;
  activeSubTab?: MerchantSubTab;
  onSelectSubTab?: (subTab: MerchantSubTab) => void;
}

const CATEGORIES: BusinessCategory[] = [
  'Makanan & Minuman (F&B)',
  'Fesyen, Batik & Kraf Kelantan',
  'Teknologi & Servis Digital',
  'Kecantikan & Kesihatan',
  'Pertanian & Agrotek',
  'Runcit & Gaya Hidup'
];

const DISTRICTS: KelantanDistrict[] = [
  'Kota Bharu',
  'Bachok',
  'Pasir Mas',
  'Tumpat',
  'Tanah Merah',
  'Machang',
  'Pasir Puteh',
  'Kuala Krai',
  'Gua Musang',
  'Jeli'
];

export const MerchantPortal: React.FC<MerchantPortalProps> = ({
  myBusiness,
  myProducts = [],
  myBookings = [],
  slots = [],
  grantApplications = [],
  grantEndorsements = [],
  cashflowRecords = [],
  maintenanceTickets = [],
  mentorshipRegistrations = [],
  onViewOfferLetter,
  onOpenTenancyAgreement,
  onOpenVerification,
  onOpenBookingTab,
  onOpenBookingModal,
  onOpenSettingsTab,
  onOpenMentorshipClinic,
  onOpenMaintenanceModal,
  onRefresh,
  activeSubTab = 'overview',
  onSelectSubTab
}) => {
  const { user, userProfile, updateProfileData, openLoginModal } = useAuth();
  const beliaTheme = getRoleTheme('belia');
  const { language } = useLanguage();
  const isMs = language === 'ms';
  const prefersReducedMotion = usePrefersReducedMotion();
  const { confirmDelete } = useConfirmDelete();
  const safeProducts = myProducts || [];
  const safeBookings = myBookings || [];
  const safeSlots = slots || [];
  const safeCashflow = cashflowRecords || [];
  const safeTickets = (maintenanceTickets || []).filter(
    (t) => Boolean(user?.uid && t.ownerId === user.uid)
  );
  const safeMentorships = mentorshipRegistrations || [];

  const [internalTab, setInternalTab] = useState<MerchantSubTab>('overview');

  // Synchronize internal tab state with external activeSubTab prop
  React.useEffect(() => {
    if (activeSubTab) {
      setInternalTab(activeSubTab);
    }
  }, [activeSubTab]);

  const activeTab: MerchantSubTab = activeSubTab || internalTab;
  const setActiveTab = (tab: MerchantSubTab) => {
    setInternalTab(tab);
    if (onSelectSubTab) {
      onSelectSubTab(tab);
    }
  };

  const [salesPeriod, setSalesPeriod] = useState<'weekly' | 'monthly' | 'quarterly'>('weekly');
  const [chartMode, setChartMode] = useState<'area' | 'bar'>('bar');
  const [selectedStepperIndex, setSelectedStepperIndex] = useState<number>(0);

  // Business Form State
  const [businessName, setBusinessName] = useState(myBusiness?.businessName || '');
  const [tagline, setTagline] = useState(myBusiness?.tagline || '');
  const [category, setCategory] = useState<BusinessCategory>(myBusiness?.category || 'Makanan & Minuman (F&B)');
  const [district, setDistrict] = useState<KelantanDistrict>(myBusiness?.district || 'Kota Bharu');
  const [description, setDescription] = useState(myBusiness?.description || '');
  const [ssmNumber, setSsmNumber] = useState(myBusiness?.ssmNumber || '');
  const [whatsapp, setWhatsapp] = useState(myBusiness?.whatsapp || userProfile?.phone || '');
  const [instagram, setInstagram] = useState(myBusiness?.instagram || '');
  const [tiktok, setTiktok] = useState(myBusiness?.tiktok || '');
  const [logoUrl, setLogoUrl] = useState(
    myBusiness?.logoUrl && !isLegacyAvatarUrl(myBusiness.logoUrl)
      ? myBusiness.logoUrl
      : getUniqueDemoAvatarUrl({
          id: user?.uid || myBusiness?.ownerId || 'merchant',
          fullName: userProfile?.fullName || myBusiness?.ownerName || 'Usahawan Belia',
          role: 'user'
        })
  );
  const [bannerUrl, setBannerUrl] = useState(myBusiness?.bannerUrl ?? userProfile?.bannerUrl ?? '');

  // Sync state if myBusiness changes
  React.useEffect(() => {
    if (myBusiness) {
      setBusinessName(myBusiness.businessName);
      setTagline(myBusiness.tagline);
      setCategory(myBusiness.category);
      setDistrict(myBusiness.district);
      setDescription(myBusiness.description);
      setSsmNumber(myBusiness.ssmNumber || '');
      setWhatsapp(myBusiness.whatsapp || '');
      setInstagram(myBusiness.instagram || '');
      setTiktok(myBusiness.tiktok || '');
      setLogoUrl(
        myBusiness.logoUrl && !isLegacyAvatarUrl(myBusiness.logoUrl)
          ? myBusiness.logoUrl
          : getUniqueDemoAvatarUrl({
              id: user?.uid || myBusiness.ownerId || myBusiness.id,
              fullName: myBusiness.ownerName || userProfile?.fullName || myBusiness.businessName,
              role: 'user'
            })
      );
      setBannerUrl(myBusiness.bannerUrl ?? '');
    } else if (userProfile?.bannerUrl !== undefined) {
      setBannerUrl(userProfile.bannerUrl || '');
    }
  }, [myBusiness, userProfile?.bannerUrl]);

  // Product Form State
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodCategory, setProdCategory] = useState(isMs ? 'Menu Utama' : 'Main Menu');
  const [prodImageUrl, setProdImageUrl] = useState(DEFAULT_PRODUCT_IMAGE);
  const [prodInStock, setProdInStock] = useState(true);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [togglingStockId, setTogglingStockId] = useState<string | null>(null);
  const [duplicatingProdId, setDuplicatingProdId] = useState<string | null>(null);

  // Products Catalog Search, Filter, Sort, Selection & Row Menu State
  const [prodSearch, setProdSearch] = useState('');
  const [prodCategoryFilter, setProdCategoryFilter] = useState<string>('Semua');
  const [prodStockFilter, setProdStockFilter] = useState<'all' | 'in_stock' | 'out_of_stock'>('all');
  const [prodPriceFilter, setProdPriceFilter] = useState<'all' | 'under_10' | '10_30' | 'over_30'>('all');
  const [prodSortBy, setProdSortBy] = useState<string>(DEFAULT_SORT_VALUE);
  const [prodSort, setProdSort] = useState<{
    key: 'name' | 'category' | 'price' | 'inStock' | 'createdAt';
    dir: 'asc' | 'desc';
  }>({ key: 'createdAt', dir: 'desc' });
  const validProductIds = React.useMemo(
    () => (myProducts || []).map((p) => p.id),
    [myProducts]
  );
  const {
    isSelectionMode: isProductSelectionMode,
    selectedIds: selectedProductIds,
    exitSelectionMode: exitProductSelectionMode,
    toggleRow: toggleSelectProductRow,
    removeId: removeProductId,
    togglePage: toggleSelectProductPage,
    getRowHandlers: getProductRowHandlers
  } = useLongPressSelection({
    scopeId: 'merchant-products',
    validIds: validProductIds
  });
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [mobileProductPreviewOpen, setMobileProductPreviewOpen] = useState(false);
  const [productDrawerOpen, setProductDrawerOpen] = useState(false);
  const [isProductBulkProcessing, setIsProductBulkProcessing] = useState(false);
  const [productViewMode, setProductViewMode] = useListViewMode('belia_products', 'split');

  React.useEffect(() => {
    if (activeTab !== 'products' && isProductSelectionMode) {
      exitProductSelectionMode();
    }
  }, [activeTab, isProductSelectionMode, exitProductSelectionMode]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const productSortOptions = React.useMemo(
    () =>
      buildStandardSortOptions(
        [
          { value: 'price_asc', label: isMs ? 'Harga Produk (Terendah)' : 'Product Price (Lowest)' },
          { value: 'price_desc', label: isMs ? 'Harga Produk (Tertinggi)' : 'Product Price (Highest)' },
          { value: 'stock_first', label: isMs ? 'Status Stok (Tersedia Dahulu)' : 'Stock Status (In Stock First)' }
        ],
        !isMs,
        {
          asc: isMs ? 'Nama Produk (A - Z)' : 'Product Name (A - Z)',
          desc: isMs ? 'Nama Produk (Z - A)' : 'Product Name (Z - A)'
        }
      ),
    [isMs]
  );

  const productCategories = React.useMemo(() => {
    const set = new Set<string>();
    safeProducts.forEach((p) => {
      const dispProd = localizeProductDisplay(p, language);
      const cat = (dispProd.category || (isMs ? 'Umum' : 'General')).trim();
      if (cat) set.add(cat);
    });
    return ['Semua', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [safeProducts, language, isMs]);

  const filteredSortedProducts = React.useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    const filtered = safeProducts.filter((p) => {
      const dispProd = localizeProductDisplay(p, language);
      const dispCat = (dispProd.category || (isMs ? 'Umum' : 'General')).trim();
      const rawCat = (p.category || 'Umum').trim();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        dispProd.name.toLowerCase().includes(q) ||
        rawCat.toLowerCase().includes(q) ||
        dispCat.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (dispProd.description || '').toLowerCase().includes(q);
      const matchCategory = prodCategoryFilter === 'Semua' || dispCat === prodCategoryFilter || rawCat === prodCategoryFilter;
      const isAvail = p.inStock !== false;
      const matchStock =
        prodStockFilter === 'all' ||
        (prodStockFilter === 'in_stock' && isAvail) ||
        (prodStockFilter === 'out_of_stock' && !isAvail);
      const priceVal = Number(p.price) || 0;
      const matchPrice =
        prodPriceFilter === 'all' ||
        (prodPriceFilter === 'under_10' && priceVal < 10) ||
        (prodPriceFilter === '10_30' && priceVal >= 10 && priceVal <= 30) ||
        (prodPriceFilter === 'over_30' && priceVal > 30);
      return matchSearch && matchCategory && matchStock && matchPrice;
    });

    if (prodSortBy === 'table_column') {
      return [...filtered].sort((a, b) => {
        const dirMult = prodSort.dir === 'asc' ? 1 : -1;
        switch (prodSort.key) {
          case 'name':
            return a.name.localeCompare(b.name) * dirMult;
          case 'category':
            return (a.category || 'Umum').localeCompare(b.category || 'Umum') * dirMult;
          case 'price':
            return ((Number(a.price) || 0) - (Number(b.price) || 0)) * dirMult;
          case 'inStock': {
            const aVal = a.inStock !== false ? 1 : 0;
            const bVal = b.inStock !== false ? 1 : 0;
            return (aVal - bVal) * dirMult;
          }
          case 'createdAt':
          default: {
            const aTime = new Date(a.updatedAt || a.createdAt || 0).getTime() || 0;
            const bTime = new Date(b.updatedAt || b.createdAt || 0).getTime() || 0;
            return (aTime - bTime) * dirMult;
          }
        }
      });
    }

    return sortRecords(filtered, {
      sortBy: prodSortBy,
      getName: (p) => p.name || '',
      customCompare: (a, b, mode) => {
        if (mode === 'price_asc') return (Number(a.price) || 0) - (Number(b.price) || 0);
        if (mode === 'price_desc') return (Number(b.price) || 0) - (Number(a.price) || 0);
        if (mode === 'stock_first') {
          return (b.inStock !== false ? 1 : 0) - (a.inStock !== false ? 1 : 0);
        }
        return null;
      }
    });
  }, [safeProducts, prodSearch, prodCategoryFilter, prodStockFilter, prodPriceFilter, prodSortBy, prodSort, language]);

  const productsPagination = usePagination(
    filteredSortedProducts,
    7,
    [
      prodSearch,
      prodCategoryFilter,
      prodStockFilter,
      prodPriceFilter,
      prodSortBy,
      prodSort.key,
      prodSort.dir,
      filteredSortedProducts.length
    ],
    'belia_products'
  );

  const productsBulk = useBulkSelection(
    filteredSortedProducts,
    productsPagination.paginatedItems,
    (p) => p.id,
    [prodSearch, prodCategoryFilter, prodStockFilter, prodPriceFilter, prodSortBy]
  );

  if (!user) {
    return (
      <div className="w-full px-4 py-16 text-center">
        <div className={`p-8 rounded-2xl border max-w-md mx-auto space-y-4 ${beliaTheme.surfaceClass}`}>
          <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center mx-auto ${beliaTheme.surfaceMutedClass} ${beliaTheme.dividerClass} ${beliaTheme.accentTextClass}`}>
            <Store className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-[#F4F1EA]">
            {isMs ? 'Portal Usahawan Belia' : 'Youth Entrepreneur Portal'}
          </h3>
          <p className="text-[0.9375rem] text-slate-600 dark:text-stone-300 leading-relaxed">
            {isMs
              ? 'Sila log masuk untuk mengurus profil perniagaan, katalog produk, dan ruang niaga anda.'
              : 'Please sign in to manage your business profile, product catalog, and kiosk space.'}
          </p>
          <button
            type="button"
            onClick={() => openLoginModal()}
            className={`w-full py-2.5 px-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 ${beliaTheme.primaryButtonClass}`}
          >
            <LogIn className="w-4 h-4" />
            <span>{isMs ? 'Log Masuk' : 'Sign In'}</span>
          </button>
        </div>
      </div>
    );
  }

  const handleSaveBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim()) {
      setMessage({ type: 'error', text: isMs ? 'Sila masukkan nama perniagaan.' : 'Please enter your business name.' });
      return;
    }

    try {
      setLoading(true);
      setMessage(null);

      await saveBusinessListing({
        id: myBusiness?.id,
        ownerId: user.uid,
        ownerName: userProfile?.fullName || user.displayName || 'Usahawan Belia',
        ownerEmail: user.email || '',
        ownerPhone: whatsapp,
        businessName,
        tagline,
        category,
        district,
        description,
        ssmNumber,
        whatsapp,
        instagram,
        tiktok,
        logoUrl,
        bannerUrl,
        isApproved: myBusiness ? myBusiness.isApproved : false,
        isFeatured: myBusiness?.isFeatured ?? false,
      });

      await updateProfileData({ bannerUrl });

      confetti({ particleCount: 50, spread: 50 });
      setMessage({
        type: 'success',
        text: myBusiness
          ? isMs
            ? 'Maklumat perniagaan anda berjaya dikemaskini!'
            : 'Your business details have been updated!'
          : isMs
          ? 'Profil perniagaan berjaya didaftarkan dan menunggu pengesahan Pentadbir.'
          : 'Business profile registered and awaiting Admin verification.'
      });
      onRefresh();
    } catch (err) {
      console.error(err);
      setMessage({
        type: 'error',
        text: isMs ? 'Gagal menyimpan maklumat perniagaan.' : 'Failed to save business details.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!myBusiness) {
      setMessage({
        type: 'error',
        text: isMs
          ? 'Sila daftar profil perniagaan anda terlebih dahulu sebelum menambah produk.'
          : 'Please register your business profile first before adding products.'
      });
      return;
    }
    const parsedPrice = parseFloat(prodPrice);
    if (!prodName.trim() || !prodPrice || isNaN(parsedPrice) || parsedPrice < 0) {
      setMessage({
        type: 'error',
        text: isMs
          ? 'Sila isi nama dan harga jualan yang sah (RM0.00 atau lebih).'
          : 'Please enter a valid product name and selling price (RM0.00 or higher).'
      });
      return;
    }

    try {
      setLoading(true);
      await saveProduct({
        businessId: myBusiness.id,
        ownerId: user.uid,
        name: prodName.trim(),
        price: parsedPrice,
        description: prodDesc.trim(),
        category: prodCategory.trim() || 'Umum',
        imageUrl: prodImageUrl || DEFAULT_PRODUCT_IMAGE,
        inStock: prodInStock
      });

      setProdName('');
      setProdPrice('');
      setProdDesc('');
      setProdCategory('Menu Utama');
      setProdImageUrl(DEFAULT_PRODUCT_IMAGE);
      setProdInStock(true);
      setShowAddProduct(false);
      const successText = isMs ? 'Produk baharu berjaya ditambah ke katalog!' : 'New product added to your catalog!';
      setMessage({ type: 'success', text: successText });
      showToast(successText, 'success');
      onRefresh();
    } catch (err) {
      console.error(err);
      const errText = isMs ? 'Gagal menambah produk.' : 'Failed to add product.';
      setMessage({ type: 'error', text: errText });
      showToast(errText, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProd = async (id: string) => {
    try {
      await deleteProduct(id);
      removeProductId(id);
      const successText = isMs ? 'Produk telah dipadam dari katalog.' : 'Product removed from catalog.';
      setMessage({ type: 'success', text: successText });
      showToast(successText, 'success');
      onRefresh();
    } catch (err) {
      console.error(err);
      const errText = isMs ? 'Gagal memadam produk. Sila cuba lagi.' : 'Failed to delete product. Please try again.';
      setMessage({ type: 'error', text: errText });
      showToast(errText, 'error');
    }
  };

  const handleToggleProductStock = async (prod: ProductItem) => {
    const nextInStock = prod.inStock === false;
    const dispName = localizeProductDisplay(prod, language).name;
    try {
      setTogglingStockId(prod.id);
      await saveProduct({
        id: prod.id,
        businessId: prod.businessId,
        ownerId: prod.ownerId,
        createdAt: prod.createdAt,
        name: prod.name,
        price: prod.price,
        category: prod.category,
        description: prod.description,
        imageUrl: prod.imageUrl,
        inStock: nextInStock
      });
      showToast(
        nextInStock
          ? isMs
            ? `${dispName} ditanda sebagai stok tersedia.`
            : `${dispName} marked as in stock.`
          : isMs
            ? `${dispName} ditanda sebagai habis stok.`
            : `${dispName} marked as out of stock.`,
        'success'
      );
      onRefresh();
    } catch (err) {
      console.error(err);
      showToast(isMs ? 'Gagal menukar status stok produk.' : 'Failed to update product stock status.', 'error');
    } finally {
      setTogglingStockId(null);
    }
  };

  const handleBulkSetProductStock = async (inStock: boolean) => {
    const targets = productsBulk.selectedItems.filter((p) => (p.inStock !== false) !== inStock);
    if (targets.length === 0) return;
    setIsProductBulkProcessing(true);
    try {
      const { succeeded, failed } = await runBulkChunked(targets, async (prod) => {
        await saveProduct({
          id: prod.id,
          businessId: prod.businessId,
          ownerId: prod.ownerId,
          createdAt: prod.createdAt,
          name: prod.name,
          price: prod.price,
          category: prod.category,
          description: prod.description,
          imageUrl: prod.imageUrl,
          inStock
        });
      });
      productsBulk.clearSelection();
      onRefresh();
      showToast(
        isMs
          ? `${succeeded} produk dikemas kini kepada ${inStock ? 'Tersedia' : 'Habis Stok'}${failed > 0 ? `, ${failed} gagal` : ''}.`
          : `${succeeded} product(s) marked ${inStock ? 'In Stock' : 'Out of Stock'}${failed > 0 ? `, ${failed} failed` : ''}.`,
        failed > 0 ? 'warning' : 'success'
      );
    } finally {
      setIsProductBulkProcessing(false);
    }
  };

  const handleBulkExportProductsCsv = () => {
    const rows = productsBulk.selectedItems.map((p) => {
      const disp = localizeProductDisplay(p, language);
      return [
        disp.name,
        disp.category || '',
        Number(p.price || 0).toFixed(2),
        p.inStock !== false ? 'Tersedia' : 'Habis Stok',
        (p.updatedAt || p.createdAt || '').slice(0, 10)
      ];
    });
    exportRowsToCsv(
      `produk_belia_${new Date().toISOString().slice(0, 10)}.csv`,
      ['Nama Produk', 'Kategori', 'Harga (RM)', 'Status Stok', 'Tarikh Kemas Kini'],
      rows
    );
    showToast(
      isMs ? `${rows.length} produk dieksport ke CSV.` : `Exported ${rows.length} product(s) to CSV.`,
      'success'
    );
  };

  const handleBulkExportProductsExcel = () => {
    const targets = productsBulk.selectedItems;
    if (targets.length === 0) return;
    exportProductsToExcel(targets, myBusiness?.businessName || 'K-Belia');
    showToast(
      isMs ? `${targets.length} produk dimuat turun sebagai Excel.` : `${targets.length} product(s) exported as Excel.`,
      'success'
    );
  };

  const handleBulkDeleteProducts = () => {
    const targets = productsBulk.selectedItems;
    if (targets.length === 0) return;
    confirmDelete({
      itemName: isMs ? `${targets.length} produk dipilih` : `${targets.length} selected products`,
      itemType: isMs ? 'Produk Katalog' : 'Catalog Products',
      onConfirm: async () => {
        setIsProductBulkProcessing(true);
        try {
          const { succeeded, failed } = await runBulkChunked(targets, async (p) => {
            await deleteProduct(p.id);
            removeProductId(p.id);
          });
          productsBulk.clearSelection();
          onRefresh();
          showToast(
            isMs
              ? `${succeeded} produk dipadam${failed > 0 ? `, ${failed} gagal` : ''}.`
              : `${succeeded} product(s) deleted${failed > 0 ? `, ${failed} failed` : ''}.`,
            failed > 0 ? 'warning' : 'info'
          );
        } finally {
          setIsProductBulkProcessing(false);
        }
      }
    });
  };

  const handleDuplicateProduct = async (prod: ProductItem) => {
    if (!myBusiness) return;
    const dispName = localizeProductDisplay(prod, language).name;
    try {
      setDuplicatingProdId(prod.id);
      await saveProduct({
        businessId: prod.businessId || myBusiness.id,
        ownerId: user.uid,
        name: `${prod.name} (${isMs ? 'Salinan' : 'Copy'})`,
        price: Number(prod.price) || 0,
        category: prod.category || 'Umum',
        description: prod.description || '',
        imageUrl: prod.imageUrl || DEFAULT_PRODUCT_IMAGE,
        inStock: prod.inStock !== false
      });
      showToast(
        isMs ? `“${dispName}” berjaya diduplikasi.` : `“${dispName}” duplicated successfully.`,
        'success'
      );
      onRefresh();
    } catch (err) {
      console.error(err);
      showToast(isMs ? 'Gagal menduplikasi produk.' : 'Failed to duplicate product.', 'error');
    } finally {
      setDuplicatingProdId(null);
    }
  };

  const handleExportProducts = () => {
    const targetList =
      selectedProductIds.length > 0
        ? filteredSortedProducts.filter((p) => selectedProductIds.includes(p.id))
        : filteredSortedProducts;
    if (targetList.length === 0) {
      showToast(isMs ? 'Tiada produk untuk dieksport ke Excel.' : 'No products to export to Excel.', 'info');
      return;
    }
    exportProductsToExcel(targetList, myBusiness?.businessName);
    showToast(
      isMs
        ? `${targetList.length} rekod produk dieksport ke fail Excel (.xlsx).`
        : `${targetList.length} product records exported to Excel (.xlsx).`,
      'success'
    );
  };

  const toggleProductSort = (key: 'name' | 'category' | 'price' | 'inStock' | 'createdAt') => {
    setProdSortBy('table_column');
    setProdSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: key === 'createdAt' ? 'desc' : 'asc' }
    );
  };

  return (
    <div className="w-full space-y-5">
      
      {/* Editorial Hero: Zamrud & Emas Songket */}
      {(() => {
        const merchantDisplayName = userProfile?.fullName || user.displayName || (isMs ? 'Usahawan Belia' : 'Youth Entrepreneur');
        const bizLabel = myBusiness?.businessName || userProfile?.businessName || (isMs ? 'Usaha Niaga Belia' : 'Youth Business');
        const districtLabel = myBusiness?.district || userProfile?.district || 'Kelantan';
        const currentHeader = getMerchantHeaderParts(activeTab, isMs);

        const savedHeaderBannerUrl = myBusiness
          ? (myBusiness.bannerUrl ?? '')
          : (userProfile?.bannerUrl ?? '');

        return (
          <DashboardHeroBanner
            id="merchant-portal-header"
            role="belia"
            bannerUrl={savedHeaderBannerUrl}
            kicker={
              <>
                <span className="truncate">{bizLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="shrink-0">{districtLabel}</span>
              </>
            }
            titlePrefix={currentHeader.prefix}
            titleAccent={currentHeader.accent}
            greetingName={merchantDisplayName}
          />
        );
      })()}

      {/* Alert Messages */}
      {message && (
        <div className={`p-3.5 rounded-xl text-sm font-medium flex items-center justify-between ${
          message.type === 'success' 
            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-black dark:text-white border border-emerald-200 dark:border-emerald-800' 
            : 'bg-rose-50 dark:bg-rose-950/60 text-black dark:text-white border border-rose-200 dark:border-rose-800'
        }`}>
          <span>{message.text}</span>
          <button type="button" onClick={() => setMessage(null)} className="text-sm opacity-60 hover:opacity-100 font-bold cursor-pointer">×</button>
        </div>
      )}

      {/* Tab 0: Executive Overview Hub */}
      {activeTab === 'overview' && (() => {
        // Real Cashflow Computation
        const totalSalesAll = safeCashflow.reduce((sum, r) => sum + (Number(r.cashSales) || 0) + (Number(r.qrSales) || 0), 0);
        const avgDailySales = safeCashflow.length > 0 ? Math.round(totalSalesAll / safeCashflow.length) : 0;

        // Real Kiosk Status
        const approvedBooking = safeBookings.find(b => b.status === 'approved') || null;
        const pendingBooking = safeBookings.find(b => b.status === 'pending') || null;
        const primaryBooking = approvedBooking || pendingBooking || null;
        const activeSlotInfo = primaryBooking ? safeSlots.find(s => s.id === primaryBooking.slotId || s.code === primaryBooking.slotCode) : null;

        const resolveHubLocation = (b?: CapsuleBooking | null) => {
          if (!b) return '';
          const matchedSlot = safeSlots.find((s) => s.id === b.slotId || s.code === b.slotCode);
          if (matchedSlot) return localizeSlotDisplay(matchedSlot, language).hubLocation;
          return isMs
            ? b.hubLocation
            : b.hubLocation
                .replace(/Hab Usahawan/gi, 'Entrepreneur Hub')
                .replace(/Hub Niaga Belia/gi, 'Youth Business Hub')
                .replace(/Pusat Transformasi Belia/gi, 'Youth Transformation Center');
        };

        const resolveGrantTitle = (g: GrantApplication) => {
          if (isMs || !g.programId) return g.programTitle;
          return localizeProgramDisplay(
            {
              id: g.programId,
              title: g.programTitle,
              category: 'Geran & Dana',
              date: '',
              location: '',
              description: '',
              organizer: '',
              createdAt: ''
            },
            language
          ).title;
        };

        const translateTicketCategory = (cat: string) => {
          if (isMs) return cat;
          switch (cat) {
            case 'Elektrik & Suis':
              return 'Electrical & Switches';
            case 'Pintu & Kunci':
              return 'Doors & Locks';
            case 'Paip & Air':
              return 'Plumbing & Water';
            case 'Lain-lain':
              return 'Others';
            default:
              return cat;
          }
        };

        // Real Grant Computation
        const activeGrants = grantApplications.filter(g => g.status !== 'cancelled');
        const latestGrant = activeGrants[0] || null;
        const approvedGrants = activeGrants.filter(g => g.status === 'approved');
        const parseAmount = (amt?: string) => {
          const num = Number((amt || '0').replace(/[^0-9.]/g, ''));
          return isNaN(num) ? 0 : num;
        };
        const totalGrantValue = (approvedGrants.length > 0 ? approvedGrants : activeGrants)
          .reduce((sum, g) => sum + parseAmount(g.grantAmount || g.amount), 0);

        // Real Mentorship Computation
        const upcomingMentor = safeMentorships.find(m => m.status === 'confirmed' || m.status === 'pending') || safeMentorships[0] || null;

        // Build Chart Bars strictly from real cashflowRecords with auto-anchor to latest record range
        const now = new Date();
        const pad2 = (n: number) => String(n).padStart(2, '0');
        const toLocalIso = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
        const parseLocalDate = (raw?: string): Date | null => {
          if (!raw) return null;
          const m = raw.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
          if (m) {
            return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
          }
          const dt = new Date(raw);
          return Number.isNaN(dt.getTime()) ? null : new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
        };
        const months = isMs
          ? ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis']
          : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const days = isMs
          ? ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab']
          : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

        const datedCashflow = safeCashflow
          .map((r) => ({ record: r, parsedDate: parseLocalDate(r.date) }))
          .filter((item): item is { record: KioskDailySale; parsedDate: Date } => item.parsedDate !== null);

        const latestRecordDate = datedCashflow.reduce<Date | null>(
          (latest, item) => (!latest || item.parsedDate.getTime() > latest.getTime() ? item.parsedDate : latest),
          null
        );

        const formatShortDate = (d: Date) => `${d.getDate()} ${months[d.getMonth()]}`;

        let chartRangeLabel = '';

        const chartBars = (() => {
          if (salesPeriod === 'weekly') {
            const buildWeekly = (anchor: Date, includeDateLabel: boolean) =>
              Array.from({ length: 7 }, (_, i) => {
                const d = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() - (6 - i));
                const iso = toLocalIso(d);
                const dayRecs = datedCashflow
                  .filter((item) => toLocalIso(item.parsedDate) === iso)
                  .map((item) => item.record);
                const cash = dayRecs.reduce((s, r) => s + (Number(r.cashSales) || 0), 0);
                const qr = dayRecs.reduce((s, r) => s + (Number(r.qrSales) || 0), 0);
                const expenses = dayRecs.reduce((s, r) => s + (Number(r.expenses) || 0), 0);
                const value = cash + qr;
                return {
                  label: includeDateLabel ? `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}` : days[d.getDay()],
                  fullDate: `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`,
                  value,
                  cashSales: cash,
                  qrSales: qr,
                  expenses,
                  tx: dayRecs.length,
                  qr: value > 0 ? Math.round((qr / value) * 100) : 0
                };
              });

            const currentWeekBars = buildWeekly(now, false);
            const currentWeekHasRecords = currentWeekBars.some((b) => b.tx > 0);
            if (!currentWeekHasRecords && latestRecordDate) {
              const startD = new Date(
                latestRecordDate.getFullYear(),
                latestRecordDate.getMonth(),
                latestRecordDate.getDate() - 6
              );
              chartRangeLabel = `${formatShortDate(startD)} – ${formatShortDate(latestRecordDate)} ${latestRecordDate.getFullYear()}`;
              return buildWeekly(latestRecordDate, true);
            }
            const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
            chartRangeLabel = `${formatShortDate(weekStart)} – ${formatShortDate(now)} ${now.getFullYear()}`;
            return currentWeekBars;
          }

          if (salesPeriod === 'monthly') {
            const buildMonthly = (anchor: Date, includeYear: boolean) =>
              Array.from({ length: 6 }, (_, i) => {
                const d = new Date(anchor.getFullYear(), anchor.getMonth() - (5 - i), 1);
                const ym = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
                const recs = datedCashflow
                  .filter((item) => {
                    const itemYm = `${item.parsedDate.getFullYear()}-${pad2(item.parsedDate.getMonth() + 1)}`;
                    return itemYm === ym;
                  })
                  .map((item) => item.record);
                const cash = recs.reduce((s, r) => s + (Number(r.cashSales) || 0), 0);
                const qr = recs.reduce((s, r) => s + (Number(r.qrSales) || 0), 0);
                const expenses = recs.reduce((s, r) => s + (Number(r.expenses) || 0), 0);
                const value = cash + qr;
                const shortYear = String(d.getFullYear()).slice(-2);
                return {
                  label: includeYear ? `${months[d.getMonth()]} '${shortYear}` : months[d.getMonth()],
                  fullDate: `${months[d.getMonth()]} ${d.getFullYear()}`,
                  value,
                  cashSales: cash,
                  qrSales: qr,
                  expenses,
                  tx: recs.length,
                  qr: value > 0 ? Math.round((qr / value) * 100) : 0
                };
              });

            const currentMonthBars = buildMonthly(now, false);
            const currentMonthHasRecords = currentMonthBars.some((b) => b.tx > 0);
            if (!currentMonthHasRecords && latestRecordDate) {
              const startM = new Date(latestRecordDate.getFullYear(), latestRecordDate.getMonth() - 5, 1);
              chartRangeLabel = `${months[startM.getMonth()]} ${startM.getFullYear()} – ${months[latestRecordDate.getMonth()]} ${latestRecordDate.getFullYear()}`;
              return buildMonthly(latestRecordDate, startM.getFullYear() !== latestRecordDate.getFullYear());
            }
            const startCurrentM = new Date(now.getFullYear(), now.getMonth() - 5, 1);
            chartRangeLabel = `${months[startCurrentM.getMonth()]} – ${months[now.getMonth()]} ${now.getFullYear()}`;
            return currentMonthBars;
          }

          const buildQuarterly = (targetYear: number) =>
            [0, 1, 2, 3].map((qIdx) => {
              const qLabel = isMs ? `S${qIdx + 1}` : `Q${qIdx + 1}`;
              const startMonth = qIdx * 3;
              const recs = datedCashflow
                .filter((item) => {
                  const dt = item.parsedDate;
                  return dt.getFullYear() === targetYear && dt.getMonth() >= startMonth && dt.getMonth() <= startMonth + 2;
                })
                .map((item) => item.record);
              const cash = recs.reduce((s, r) => s + (Number(r.cashSales) || 0), 0);
              const qr = recs.reduce((s, r) => s + (Number(r.qrSales) || 0), 0);
              const expenses = recs.reduce((s, r) => s + (Number(r.expenses) || 0), 0);
              const value = cash + qr;
              return {
                label: qLabel,
                fullDate: isMs ? `Suku ${qIdx + 1} ${targetYear}` : `Quarter ${qIdx + 1} ${targetYear}`,
                value,
                cashSales: cash,
                qrSales: qr,
                expenses,
                tx: recs.length,
                qr: value > 0 ? Math.round((qr / value) * 100) : 0
              };
            });

          const currentQuarterBars = buildQuarterly(now.getFullYear());
          if (!currentQuarterBars.some((b) => b.tx > 0) && latestRecordDate) {
            chartRangeLabel = isMs ? `Tahun ${latestRecordDate.getFullYear()}` : `Year ${latestRecordDate.getFullYear()}`;
            return buildQuarterly(latestRecordDate.getFullYear());
          }
          chartRangeLabel = isMs ? `Tahun ${now.getFullYear()}` : `Year ${now.getFullYear()}`;
          return currentQuarterBars;
        })();

        const periodTotal = chartBars.reduce((s, b) => s + b.value, 0);

        // Current / active month sales for monthly finance summary
        const targetRefDate = latestRecordDate && datedCashflow.every((d) =>
          d.parsedDate.getMonth() !== now.getMonth() || d.parsedDate.getFullYear() !== now.getFullYear()
        )
          ? latestRecordDate
          : now;
        const currentMonthSalesTotal = datedCashflow
          .filter(
            (item) =>
              item.parsedDate.getMonth() === targetRefDate.getMonth() &&
              item.parsedDate.getFullYear() === targetRefDate.getFullYear()
          )
          .reduce((sum, item) => sum + (Number(item.record.cashSales) || 0) + (Number(item.record.qrSales) || 0), 0);

        // Payment Mix (Tunai vs Pembayaran QR) synced with salesPeriod
        const periodCashTotal = chartBars.reduce((s, b) => s + b.cashSales, 0);
        const periodQrTotal = chartBars.reduce((s, b) => s + b.qrSales, 0);

        // Monthly Net Profit (Last 4 Months anchored to latest active month)
        const monthlyProfitBars = Array.from({ length: 4 }, (_, i) => {
          const d = new Date(targetRefDate.getFullYear(), targetRefDate.getMonth() - (3 - i), 1);
          const ym = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`;
          const recs = datedCashflow
            .filter((item) => `${item.parsedDate.getFullYear()}-${pad2(item.parsedDate.getMonth() + 1)}` === ym)
            .map((item) => item.record);
          const sales = recs.reduce((s, r) => s + (Number(r.cashSales) || 0) + (Number(r.qrSales) || 0), 0);
          const expenses = recs.reduce((s, r) => s + (Number(r.expenses) || 0), 0);
          const net = sales - expenses;
          return {
            label: months[d.getMonth()],
            fullMonth: `${months[d.getMonth()]} ${d.getFullYear()}`,
            sales,
            expenses,
            net,
            tx: recs.length
          };
        });
        const hasMonthlyProfitRecords = monthlyProfitBars.some((m) => m.tx > 0);
        const activeMonthLabel = `${months[targetRefDate.getMonth()]} ${targetRefDate.getFullYear()}`;
        const currentMonthRecs = datedCashflow
          .filter(
            (item) =>
              item.parsedDate.getMonth() === targetRefDate.getMonth() &&
              item.parsedDate.getFullYear() === targetRefDate.getFullYear()
          )
          .map((item) => item.record);
        const currentMonthExpensesTotal = currentMonthRecs.reduce((sum, r) => sum + (Number(r.expenses) || 0), 0);
        const currentMonthNetProfit = currentMonthSalesTotal - currentMonthExpensesTotal;
        const currentMonthFinanceBars = [
          {
            key: 'sales',
            label: isMs ? 'Jumlah Jualan' : 'Total Sales',
            rawValue: currentMonthSalesTotal,
            barValue: Math.max(0, currentMonthSalesTotal),
            displayValue: `RM ${currentMonthSalesTotal.toLocaleString(isMs ? 'ms-MY' : 'en-MY')}`,
            color: beliaTheme.chartPrimary
          },
          {
            key: 'expenses',
            label: isMs ? 'Jumlah Belanja' : 'Total Expenses',
            rawValue: currentMonthExpensesTotal,
            barValue: Math.max(0, currentMonthExpensesTotal),
            displayValue: `RM ${currentMonthExpensesTotal.toLocaleString(isMs ? 'ms-MY' : 'en-MY')}`,
            color: beliaTheme.chartSecondary
          },
          {
            key: 'profit',
            label: isMs ? 'Untung Bersih' : 'Net Profit',
            rawValue: currentMonthNetProfit,
            barValue: Math.max(0, currentMonthNetProfit),
            displayValue: `${currentMonthNetProfit < 0 ? '-' : ''}RM ${Math.abs(currentMonthNetProfit).toLocaleString(isMs ? 'ms-MY' : 'en-MY')}`,
            color: currentMonthNetProfit >= 0 ? '#0B6E52' : '#F43F5E'
          }
        ];
        const hasCurrentMonthFinanceData = currentMonthRecs.length > 0;

        // Kiosk Rent, Lease Balance & Document Readiness
        const activeKioskBooking = approvedBooking || primaryBooking;
        const activeMonthlyRate = Number(
          activeKioskBooking?.monthlyRate ?? activeSlotInfo?.monthlyRate ?? 150
        );
        const leaseRemainingDays = (() => {
          if (!activeKioskBooking?.startDate) return null;
          const st = new Date(activeKioskBooking.startDate);
          if (Number.isNaN(st.getTime())) return null;
          const end = new Date(st);
          end.setMonth(end.getMonth() + (activeKioskBooking.durationMonths || 6));
          return Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        })();
        const readyDocsCount =
          safeBookings.filter((b) => b.status === 'approved').length * 2 +
          approvedGrants.length;

        // 4-Criteria Youth Grant Eligibility Readiness
        const hasBankInfo = Boolean(
          (myBusiness?.bankName || userProfile?.bankName) &&
          (myBusiness?.bankAccountNumber || userProfile?.bankAccountNumber)
        );
        const hasSalesRecord = safeCashflow.length > 0;
        const hasMentorSession = safeMentorships.some((m) => m.status === 'confirmed' || m.status === 'completed');

        // Product Stock & Price Analytics
        const inStockProducts = safeProducts.filter((p) => p.inStock !== false);
        const outOfStockProducts = safeProducts.filter((p) => p.inStock === false);
        const productPrices = safeProducts.map((p) => Number(p.price) || 0).filter((p) => p >= 0);
        const minProductPrice = productPrices.length > 0 ? Math.min(...productPrices) : 0;
        const maxProductPrice = productPrices.length > 0 ? Math.max(...productPrices) : 0;

        const paymentMixSegments = [
          { name: isMs ? 'Bayaran QR' : 'QR Payments', value: periodQrTotal, color: beliaTheme.chartSecondary },
          { name: isMs ? 'Jualan Tunai' : 'Cash Sales', value: periodCashTotal, color: beliaTheme.chartPrimary }
        ];
        const periodShortBadge =
          salesPeriod === 'weekly'
            ? (isMs ? 'Mingguan' : 'Weekly')
            : salesPeriod === 'monthly'
              ? (isMs ? 'Bulanan' : 'Monthly')
              : (isMs ? 'Suku' : 'Quarterly');

        // Dynamic journey steps expressed in warm general language
        const hasBusiness = Boolean(myBusiness || userProfile?.businessName);
        const hasSsm = Boolean(myBusiness?.ssmNumber || userProfile?.ssmNumber);
        const hasBooking = Boolean(primaryBooking);
        const isBookingApproved = Boolean(approvedBooking);
        const isTenancySigned = Boolean(approvedBooking?.tenancySigned);

        const stepperItems = [
          {
            step: 1,
            title: isMs ? 'Daftar Profil Perniagaan' : 'Register Business Profile',
            date: myBusiness?.createdAt ? formatDisplayDate(myBusiness.createdAt.split('T')[0], language) : (isMs ? 'Langkah 1' : 'Step 1'),
            officer: isMs ? 'Profil' : 'Profile',
            status: hasBusiness ? 'completed' : 'current',
            desc: hasBusiness
              ? isMs
                ? `Perniagaan “${myBusiness?.businessName || userProfile?.businessName}” telah tersenarai dalam direktori.`
                : `Business “${myBusiness?.businessName || userProfile?.businessName}” is listed in the directory.`
              : isMs
                ? 'Lengkapkan nama perniagaan dan maklumat asas syarikat anda.'
                : 'Complete your business name and basic company details.'
          },
          {
            step: 2,
            title: isMs ? 'Isi Maklumat SSM' : 'Enter SSM Details',
            date: hasSsm ? (isMs ? 'Sudah Lengkap' : 'Completed') : (isMs ? 'Belum Lengkap' : 'Incomplete'),
            officer: 'SSM',
            status: hasSsm ? 'completed' : hasBusiness ? 'current' : 'upcoming',
            desc: hasSsm
              ? isMs
                ? 'Nombor pendaftaran SSM anda telah disimpan.'
                : 'Your SSM registration number has been saved.'
              : isMs
                ? 'Masukkan nombor pendaftaran SSM anda apabila sudah ada.'
                : 'Enter your SSM registration number once available.'
          },
          {
            step: 3,
            title: isMs ? 'Mohon Sewa Kiosk' : 'Apply for Kiosk Rental',
            date: primaryBooking ? formatDisplayDate(primaryBooking.createdAt?.split('T')[0], language) : (isMs ? 'Belum Mohon' : 'Not Applied'),
            officer: 'Kiosk',
            status: isBookingApproved ? 'completed' : hasBooking ? 'current' : 'upcoming',
            desc: primaryBooking
              ? isMs
                ? `Permohonan kiosk di ${resolveHubLocation(primaryBooking)} kini berstatus: ${primaryBooking.status === 'approved' ? 'Diluluskan' : primaryBooking.status === 'rejected' ? 'Ditolak' : 'Dalam Semakan'}.`
                : `Kiosk application at ${resolveHubLocation(primaryBooking)} status: ${primaryBooking.status === 'approved' ? 'Approved' : primaryBooking.status === 'rejected' ? 'Rejected' : 'Under Review'}.`
              : isMs
                ? 'Pilih lokasi kiosk yang masih kosong untuk mula berniaga.'
                : 'Pick an available kiosk location to start selling.'
          },
          {
            step: 4,
            title: isMs ? 'Sahkan Perjanjian Kiosk' : 'Confirm Kiosk Agreement',
            date: isBookingApproved
              ? isTenancySigned
                ? (isMs ? 'Disahkan' : 'Verified')
                : (isMs ? 'Perlu Disahkan' : 'Action Required')
              : (isMs ? 'Seterusnya' : 'Next'),
            officer: isMs ? 'Perjanjian' : 'Agreement',
            status: isTenancySigned ? 'completed' : isBookingApproved ? 'current' : 'upcoming',
            desc: isTenancySigned
              ? isMs
                ? 'Perjanjian sewa kiosk anda telah lengkap disahkan.'
                : 'Your kiosk rental agreement has been signed and verified.'
              : isBookingApproved
                ? isMs
                  ? 'Surat perjanjian sedia untuk anda semak dan sahkan.'
                  : 'Your tenancy agreement is ready for review and confirmation.'
                : isMs
                  ? 'Langkah ini akan dibuka selepas permohonan kiosk diluluskan.'
                  : 'This step unlocks after your kiosk application is approved.'
          },
          {
            step: 5,
            title: isMs ? 'Mula Berniaga & Rekod Jualan' : 'Start Operating & Log Sales',
            date: isTenancySigned ? (isMs ? 'Aktif' : 'Active') : (isMs ? 'Sedia Bermula' : 'Ready to Start'),
            officer: isMs ? 'Jualan' : 'Sales',
            status: isTenancySigned && safeCashflow.length > 0 ? 'completed' : isTenancySigned ? 'current' : 'upcoming',
            desc: safeCashflow.length > 0
              ? isMs
                ? `${safeCashflow.length} rekod jualan harian telah disimpan.`
                : `${safeCashflow.length} daily sales entries recorded.`
              : isMs
                ? 'Rekodkan jualan tunai dan QR setiap hari bagi memantau prestasi perniagaan.'
                : 'Record daily cash and QR sales to monitor business performance.'
          }
        ];

        // Aggregate open pending items clearly
        const pendingApprovalItems: {
          id: string;
          category: string;
          title: string;
          subtitle: string;
          statusLabel: string;
          dateLabel: string;
          createdAt: string;
          actionLabel: string;
          onAction?: () => void;
        }[] = [
          ...safeBookings
            .filter((b) => b.status === 'pending')
            .map((b) => ({
              id: `booking-${b.id}`,
              category: isMs ? 'Sewa Kiosk' : 'Kiosk Rental',
              title: resolveHubLocation(b),
              subtitle: isMs
                ? `${b.businessName} · Tempoh ${b.durationMonths} bulan`
                : `${b.businessName} · ${b.durationMonths}-month term`,
              statusLabel: isMs ? 'Menunggu Semakan' : 'Pending Review',
              dateLabel: b.createdAt ? formatDisplayDate(b.createdAt.split('T')[0], language) : (isMs ? 'Baharu' : 'New'),
              createdAt: b.createdAt || '',
              actionLabel: isMs ? 'Lihat' : 'View',
              onAction: () => onOpenBookingTab?.('manage')
            })),
          ...grantApplications
            .filter((g) => g.status === 'pending')
            .map((g) => ({
              id: `grant-${g.id}`,
              category: isMs ? 'Geran Belia' : 'Youth Grant',
              title: resolveGrantTitle(g),
              subtitle: `${g.businessName} · ${g.grantAmount || g.amount || (isMs ? 'Dalam Semakan' : 'Under Review')}`,
              statusLabel: g.mentorEndorsed
                ? (isMs ? 'Disokong Mentor · Menunggu Admin' : 'Mentor Endorsed · Pending Admin')
                : (isMs ? 'Menunggu Sokongan Mentor' : 'Pending Mentor Endorsement'),
              dateLabel: g.createdAt ? formatDisplayDate(g.createdAt.split('T')[0], language) : (isMs ? 'Baharu' : 'New'),
              createdAt: g.createdAt || '',
              actionLabel: isMs ? 'Lihat' : 'View',
              onAction: () => setActiveTab('vault')
            })),
          ...safeMentorships
            .filter((m) => m.status === 'pending')
            .map((m) => ({
              id: `mentor-${m.id}`,
              category: isMs ? 'Sesi Mentor' : 'Mentor Session',
              title: m.topic,
              subtitle: `${m.mentorName} · ${m.preferredDate} (${m.preferredTime})`,
              statusLabel: isMs ? 'Menunggu Pengesahan' : 'Pending Confirmation',
              dateLabel: m.createdAt ? formatDisplayDate(m.createdAt.split('T')[0], language) : m.preferredDate || (isMs ? 'Dijadualkan' : 'Scheduled'),
              createdAt: m.createdAt || '',
              actionLabel: isMs ? 'Buka' : 'Open',
              onAction: onOpenMentorshipClinic
            })),
          ...safeTickets
            .filter((t) => t.status === 'received' || t.status === 'in_progress')
            .map((t) => ({
              id: `ticket-${t.id}`,
              category: isMs ? 'Aduan Kiosk' : 'Kiosk Support',
              title: translateTicketCategory(t.issueCategory),
              subtitle: `${t.kioskName} · ${t.description}`,
              statusLabel: t.status === 'in_progress' ? (isMs ? 'Sedang Diurus' : 'In Progress') : (isMs ? 'Diterima' : 'Received'),
              dateLabel: t.createdAt ? formatDisplayDate(t.createdAt.split('T')[0], language) : (isMs ? 'Baharu' : 'New'),
              createdAt: t.createdAt || '',
              actionLabel: isMs ? 'Semak' : 'Review',
              onAction: () => onOpenBookingTab?.('manage')
            }))
        ].sort((a, b) => {
          const tsA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const tsB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return (Number.isNaN(tsB) ? 0 : tsB) - (Number.isNaN(tsA) ? 0 : tsA);
        });

        const topPendingApprovals = pendingApprovalItems.slice(0, 3);

        return (
        <div className="space-y-5">
          <KelantanWeatherOpsWidget
            role="belia"
            defaultDistrict={myBusiness?.district || userProfile?.district}
            customOperatingHours={myBusiness?.businessHours || userProfile?.businessHours}
            isTemporarilyClosed={userProfile?.businessStatus === 'temporary_closed'}
            onOpenSettings={onOpenSettingsTab}
          />
          {/* Open-Editorial 4-Column Metric Strip */}
          <EditorialMetricStrip
            role="belia"
            items={[
              {
                id: 'sales',
                label: isMs ? 'Jumlah Jualan' : 'Total Sales',
                value: `RM ${totalSalesAll.toLocaleString(isMs ? 'ms-MY' : 'en-MY', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`,
                summary:
                  safeCashflow.length > 0
                    ? isMs
                      ? `Purata harian RM ${avgDailySales.toLocaleString()}`
                      : `Daily avg RM ${avgDailySales.toLocaleString()}`
                    : undefined,
                highlightTone: 'primary',
                visualKind: 'sales',
                onClick: () => setActiveTab('cashflow')
              },
              {
                id: 'space',
                label: isMs ? 'Kiosk Belia' : 'Youth Kiosks',
                value: primaryBooking ? primaryBooking.slotCode : (isMs ? 'Belum Mohon' : 'Not Applied'),
                summary: primaryBooking
                  ? isMs
                    ? `${resolveHubLocation(primaryBooking)} · ${primaryBooking.durationMonths} bulan`
                    : `${resolveHubLocation(primaryBooking)} · ${primaryBooking.durationMonths} mo`
                  : undefined,
                highlightTone: 'secondary',
                visualKind: 'kiosk',
                onClick: () =>
                  onOpenBookingTab?.(primaryBooking || safeTickets.length > 0 ? 'manage' : 'browse')
              },
              {
                id: 'support',
                label: isMs ? 'Geran Belia' : 'Youth Grants',
                value: `RM ${totalGrantValue.toLocaleString(isMs ? 'ms-MY' : 'en-MY')}`,
                summary: latestGrant ? resolveGrantTitle(latestGrant) : undefined,
                highlightTone: 'neutral',
                visualKind: 'grant',
                onClick: () => setActiveTab('vault')
              },
              {
                id: 'mentoring',
                label: isMs ? 'Sesi Mentor' : 'Mentor Sessions',
                value: upcomingMentor ? upcomingMentor.preferredDate : (isMs ? 'Belum Tempah' : 'Not Booked'),
                summary: upcomingMentor
                  ? `${upcomingMentor.mentorName} · ${upcomingMentor.preferredTime}`
                  : undefined,
                highlightTone: 'neutral',
                visualKind: 'mentor',
                onClick: onOpenMentorshipClinic
              }
            ]}
          />

          {/* [2] Seksyen Analitik 2:1 — Graf Jualan Harian + Ringkasan Tunai */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
            <div
              style={{ '--stagger': 4 } as React.CSSProperties}
              className={`animate-dashboard-card lg:col-span-2 h-full w-full rounded-2xl border backdrop-blur-xs overflow-hidden transition-all duration-200 flex flex-col justify-between min-w-0 ${beliaTheme.surfaceClass}`}
            >
              {/* Card Header */}
              <div className={`border-b py-3.5 px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${beliaTheme.dividerClass}`}>
                <div className="flex items-center gap-2.5 min-w-0">
                  <CardHeaderSvgEmblem kind="salesChart" role="belia" className="w-8 h-8 shrink-0" />
                  <div>
                    <h4 className="font-display text-base sm:text-[1.0625rem] font-bold text-slate-900 dark:text-[#F4F1EA] tracking-tight">
                      {isMs ? 'Graf Jualan Harian' : 'Daily Sales Chart'}
                    </h4>
                    {chartRangeLabel && (
                      <p className="text-xs text-slate-500 dark:text-stone-400">
                        {chartRangeLabel}
                      </p>
                    )}
                  </div>
                </div>

                {/* Chart Mode + Period Selector Tabs */}
                <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                  <div className={`flex items-center gap-1 p-1 rounded-xl border ${beliaTheme.surfaceMutedClass} ${beliaTheme.dividerClass}`}>
                    <button
                      type="button"
                      onClick={() => setChartMode('bar')}
                      className={`px-2.5 py-1 rounded-lg text-[0.8125rem] transition-all cursor-pointer ${
                        chartMode === 'bar'
                          ? beliaTheme.segmentedActiveClass
                          : 'text-slate-600 dark:text-stone-300 hover:text-slate-950 dark:hover:text-white'
                      }`}
                    >
                      {isMs ? 'Lajur' : 'Bar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setChartMode('area')}
                      className={`px-2.5 py-1 rounded-lg text-[0.8125rem] transition-all cursor-pointer ${
                        chartMode === 'area'
                          ? beliaTheme.segmentedActiveClass
                          : 'text-slate-600 dark:text-stone-300 hover:text-slate-950 dark:hover:text-white'
                      }`}
                    >
                      {isMs ? 'Lengkung' : 'Area'}
                    </button>
                  </div>

                  <div className={`flex items-center gap-1 p-1 rounded-xl border ${beliaTheme.surfaceMutedClass} ${beliaTheme.dividerClass}`}>
                    <button
                      type="button"
                      onClick={() => setSalesPeriod('weekly')}
                      className={`px-2.5 py-1 rounded-lg text-[0.8125rem] transition-all cursor-pointer ${
                        salesPeriod === 'weekly'
                          ? beliaTheme.segmentedActiveClass
                          : 'text-slate-600 dark:text-stone-300 hover:text-slate-950 dark:hover:text-white'
                      }`}
                    >
                      {isMs ? 'Mingguan' : 'Weekly'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSalesPeriod('monthly')}
                      className={`px-2.5 py-1 rounded-lg text-[0.8125rem] transition-all cursor-pointer ${
                        salesPeriod === 'monthly'
                          ? beliaTheme.segmentedActiveClass
                          : 'text-slate-600 dark:text-stone-300 hover:text-slate-950 dark:hover:text-white'
                      }`}
                    >
                      {isMs ? 'Bulanan' : 'Monthly'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSalesPeriod('quarterly')}
                      className={`px-2.5 py-1 rounded-lg text-[0.8125rem] transition-all cursor-pointer ${
                        salesPeriod === 'quarterly'
                          ? beliaTheme.segmentedActiveClass
                          : 'text-slate-600 dark:text-stone-300 hover:text-slate-950 dark:hover:text-white'
                      }`}
                    >
                      {isMs ? 'Suku' : 'Quarterly'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Chart Content Area: Standardized 272px Canvas */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-center min-w-0">
                <div className="relative h-[272px] w-full min-w-0 overflow-hidden [&_.recharts-cartesian-axis-tick_text]:fill-slate-600 dark:[&_.recharts-cartesian-axis-tick_text]:fill-stone-300">
                  <div className="absolute inset-0">
                    <ResponsiveContainer width="100%" height={272} minWidth={0} initialDimension={{ width: 640, height: 272 }}>
                      {chartMode === 'area' ? (
                        <AreaChart
                          key={`belia-area-${salesPeriod}`}
                          data={chartBars}
                          margin={{ top: 24, right: 14, left: 0, bottom: 4 }}
                        >
                          <defs>
                            <linearGradient id="beliaSalesGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor={beliaTheme.chartPrimary} stopOpacity={0.48} />
                              <stop offset="52%" stopColor={beliaTheme.chartSecondary} stopOpacity={0.18} />
                              <stop offset="100%" stopColor={beliaTheme.chartSecondary} stopOpacity={0.02} />
                            </linearGradient>
                            <linearGradient id="beliaSalesStroke3D" x1="0" y1="0" x2="1" y2="0">
                              <stop offset="0%" stopColor={beliaTheme.chartPrimary} />
                              <stop offset="55%" stopColor="#10B981" />
                              <stop offset="100%" stopColor={beliaTheme.chartSecondary} />
                            </linearGradient>
                            <filter id="beliaArea3DShadow" x="-10%" y="-18%" width="120%" height="150%">
                              <feGaussianBlur in="SourceAlpha" stdDeviation="3.2" result="blur" />
                              <feOffset in="blur" dx="0" dy="6" result="offsetBlur" />
                              <feComponentTransfer in="offsetBlur" result="softShadow">
                                <feFuncA type="linear" slope="0.28" />
                              </feComponentTransfer>
                              <feMerge>
                                <feMergeNode in="softShadow" />
                                <feMergeNode in="SourceGraphic" />
                              </feMerge>
                            </filter>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.16)" />
                          <XAxis
                            dataKey="label"
                            height={26}
                            tickMargin={6}
                            tick={{ fontSize: 12, fontWeight: 500 }}
                            interval={0}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            width={48}
                            tickMargin={2}
                            domain={[0, (dataMax: number) => Math.max(dataMax, 100)]}
                            allowDecimals={false}
                            tick={{ fontSize: 12, fontWeight: 500 }}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(val) => `RM${val}`}
                          />
                          <Area
                            type="monotone"
                            dataKey="value"
                            stroke="url(#beliaSalesStroke3D)"
                            strokeWidth={3}
                            fill="url(#beliaSalesGradient)"
                            filter="url(#beliaArea3DShadow)"
                            isAnimationActive={!prefersReducedMotion}
                            animationDuration={720}
                            animationEasing="ease-out"
                            dot={(dotProps: { cx?: number; cy?: number; index?: number; value?: number }) => {
                              const { cx, cy, index = 0, value = 0 } = dotProps;
                              if (typeof cx !== 'number' || typeof cy !== 'number') return <g key={`empty-${index}`} />;
                              const isLast = index === chartBars.length - 1;
                              return (
                                <g key={`node-${index}`}>
                                  {isLast && !prefersReducedMotion && value > 0 && (
                                    <circle
                                      cx={cx}
                                      cy={cy}
                                      r={7}
                                      fill={beliaTheme.chartPrimary}
                                      className="kbelia-chart-node-pulse"
                                    />
                                  )}
                                  <circle
                                    cx={cx}
                                    cy={cy}
                                    r={isLast ? 5 : 4.2}
                                    fill={isLast ? beliaTheme.chartPrimary : beliaTheme.chartSecondary}
                                    stroke="#FFFFFF"
                                    strokeWidth={2}
                                  />
                                </g>
                              );
                            }}
                            activeDot={{ r: 6, fill: beliaTheme.chartPrimary, stroke: '#FFFFFF', strokeWidth: 2.5 }}
                          >
                            <LabelList
                              dataKey="value"
                              position="top"
                              offset={10}
                              formatter={(val: unknown) => {
                                const num = Number(val);
                                return num > 0 ? `RM${num.toLocaleString()}` : '';
                              }}
                              className="fill-slate-800 dark:fill-stone-200 font-mono"
                              style={{ fontSize: 11, fontWeight: 700 }}
                            />
                          </Area>
                        </AreaChart>
                      ) : (
                        <BarChart
                          key={`belia-bar-${salesPeriod}`}
                          data={chartBars}
                          barCategoryGap="20%"
                          margin={{ top: 22, right: 12, left: 0, bottom: 4 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.16)" />
                          <XAxis
                            dataKey="label"
                            height={26}
                            tickMargin={6}
                            tick={{ fontSize: 12, fontWeight: 500 }}
                            interval={0}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            width={48}
                            tickMargin={2}
                            domain={[0, (dataMax: number) => Math.max(dataMax, 100)]}
                            allowDecimals={false}
                            tick={{ fontSize: 12, fontWeight: 500 }}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(val) => `RM${val}`}
                          />
                          <Bar
                            dataKey="value"
                            fill={beliaTheme.chartPrimary}
                            radius={[6, 6, 0, 0]}
                            maxBarSize={52}
                            minPointSize={(val) => (Number(val) > 0 ? 6 : 0)}
                            isAnimationActive={!prefersReducedMotion}
                            animationDuration={680}
                            animationEasing="ease-out"
                            shape={(barProps: unknown) => (
                              <AnimatedShimmerBar
                                {...(barProps as AnimatedShimmerBarProps)}
                                radius={6}
                                reducedMotion={prefersReducedMotion}
                              />
                            )}
                          >
                            <LabelList
                              dataKey="value"
                              position="top"
                              formatter={(val: unknown) => {
                                const num = Number(val);
                                return num > 0 ? `RM${num.toLocaleString()}` : '';
                              }}
                              className="fill-slate-800 dark:fill-stone-200 font-mono"
                              style={{ fontSize: 11.5, fontWeight: 700 }}
                            />
                          </Bar>
                        </BarChart>
                      )}
                    </ResponsiveContainer>

                    {/* Continuous luminous beam sweep across 3D area canvas */}
                    {chartMode === 'area' && !prefersReducedMotion && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-4 left-[48px] right-3 overflow-hidden"
                      >
                        <div className="kbelia-area-beam h-full w-28 bg-gradient-to-r from-transparent via-emerald-300/20 dark:via-emerald-200/15 to-transparent" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <RoleDonutCard
              role="belia"
              className="lg:col-span-1 h-full"
              title={isMs ? 'Pecahan Cara Bayaran' : 'Payment Breakdown'}
              icon={Wallet}
              headerRight={
                <span className="text-[0.8125rem] font-medium text-slate-500 dark:text-stone-400">
                  {periodShortBadge}
                </span>
              }
              segments={paymentMixSegments}
              centerValue={`RM ${periodTotal.toLocaleString('ms-MY')}`}
              centerLabel={isMs ? 'Jumlah Jualan' : 'Total Sales'}
              valueUnit="RM"
              emptyState={{
                title: isMs ? 'Belum Ada Rekod Jualan' : 'No Sales Entries Yet',
                description: isMs
                  ? 'Rekodkan jualan harian serta perbelanjaan perniagaan anda untuk memantau keuntungan bersih.'
                  : 'Record daily sales and business expenses to monitor net profit.',
                actionLabel: isMs ? 'Catat Jualan' : 'Log Sales',
                onAction: () => setActiveTab('cashflow')
              }}
              staggerIndex={5}
            />
          </div>

          {/* [2B] Baris Baharu Dua Lajur Seimbang: Untung Bersih Bulanan (4 Bar) + Ringkasan Kewangan Bulan Ini (3 Bar) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
            {/* Graf Baharu 1: Untung Bersih Bulanan (4 Bulan Terkini) */}
            <div
              style={{ '--stagger': 5 } as React.CSSProperties}
              className={`animate-dashboard-card min-w-0 rounded-2xl border backdrop-blur-xs overflow-hidden flex flex-col justify-between ${beliaTheme.surfaceClass}`}
            >
              <div className={`border-b py-3.5 px-5 flex flex-wrap items-center justify-between gap-2 ${beliaTheme.dividerClass}`}>
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <CardHeaderSvgEmblem kind="netProfit" role="belia" className="w-8 h-8 shrink-0" />
                    <h4 className="font-display text-base sm:text-[1.0625rem] font-bold text-slate-900 dark:text-[#F4F1EA] tracking-tight truncate">
                      {isMs ? 'Untung Bersih Bulanan (RM)' : 'Monthly Net Profit (RM)'}
                    </h4>
                  </div>
                  <p className="text-[0.8125rem] text-slate-500 dark:text-stone-400 mt-0.5">
                    {isMs ? '4 bulan terkini' : 'Last 4 months'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('cashflow')}
                  className={`text-xs font-semibold hover:underline cursor-pointer ${beliaTheme.accentTextClass}`}
                >
                  {isMs ? 'Buka Aliran Tunai' : 'Open Cashflow'}
                </button>
              </div>

              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-center">
                {!hasMonthlyProfitRecords ? (
                  <div className="min-h-[220px] flex flex-col items-center justify-center py-4 text-center space-y-2.5">
                    <EmptyStateSvgArtwork variant="ledger" role="belia" />
                    <p className="text-sm font-bold text-slate-900 dark:text-[#F4F1EA]">
                      {isMs ? 'Belum Ada Rekod Bulanan' : 'No Monthly Records Yet'}
                    </p>
                    <p className="text-[0.8125rem] text-slate-600 dark:text-stone-400 max-w-xs mx-auto">
                      {isMs
                        ? 'Rekodkan jualan dan belanja harian untuk melihat untung bersih 4 bulan terkini.'
                        : 'Log daily sales and expenses to track net profit over the last 4 months.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('cashflow')}
                      className={`mt-1 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${beliaTheme.primaryButtonClass}`}
                    >
                      {isMs ? 'Catat Jualan Pertama' : 'Log First Sale'}
                    </button>
                  </div>
                ) : (
                  <div className="relative h-[220px] w-full min-w-0 [&_.recharts-cartesian-axis-tick_text]:fill-slate-600 dark:[&_.recharts-cartesian-axis-tick_text]:fill-stone-300">
                    <ResponsiveContainer width="100%" height={220} minWidth={0} initialDimension={{ width: 460, height: 220 }}>
                      <BarChart
                        data={monthlyProfitBars}
                        barCategoryGap="24%"
                        margin={{ top: 24, right: 12, left: 0, bottom: 4 }}
                        onClick={() => setActiveTab('cashflow')}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148, 163, 184, 0.18)" />
                        <XAxis
                          dataKey="label"
                          tick={{ fontSize: 12.5, fontWeight: 600 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          width={54}
                          domain={[(dataMin: number) => Math.min(0, dataMin), (dataMax: number) => Math.max(dataMax, 100)]}
                          allowDecimals={false}
                          tick={{ fontSize: 11.5, fontWeight: 500 }}
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={(val) => `RM${val}`}
                        />
                        <Bar
                          dataKey="net"
                          radius={[8, 8, 0, 0]}
                          maxBarSize={56}
                          minPointSize={6}
                          className="cursor-pointer"
                          isAnimationActive={!prefersReducedMotion}
                          animationDuration={650}
                          animationEasing="ease-out"
                          shape={(barProps: unknown) => (
                            <AnimatedShimmerBar
                              {...(barProps as AnimatedShimmerBarProps)}
                              radius={8}
                              reducedMotion={prefersReducedMotion}
                            />
                          )}
                        >
                          {monthlyProfitBars.map((entry) => (
                            <Cell
                              key={entry.label}
                              fill={entry.net >= 0 ? beliaTheme.chartPrimary : '#F43F5E'}
                            />
                          ))}
                          <LabelList
                            dataKey="net"
                            position="top"
                            formatter={(val: unknown) => {
                              const num = Number(val);
                              if (!Number.isFinite(num)) return '';
                              return `${num < 0 ? '-' : ''}RM ${Math.abs(num).toLocaleString()}`;
                            }}
                            className="fill-slate-800 dark:fill-stone-200 font-mono"
                            style={{ fontSize: 11.5, fontWeight: 700 }}
                          />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>

            {/* Graf Baharu 2: Ringkasan Kewangan Bulan Ini (3 Bar Mendatar) */}
            <div
              style={{ '--stagger': 6 } as React.CSSProperties}
              className={`animate-dashboard-card min-w-0 rounded-2xl border backdrop-blur-xs overflow-hidden flex flex-col justify-between ${beliaTheme.surfaceClass}`}
            >
              <div className={`border-b py-3.5 px-5 flex flex-wrap items-center justify-between gap-2 ${beliaTheme.dividerClass}`}>
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <CardHeaderSvgEmblem kind="cashSummary" role="belia" className="w-8 h-8 shrink-0" />
                    <h4 className="font-display text-base sm:text-[1.0625rem] font-bold text-slate-900 dark:text-[#F4F1EA] tracking-tight truncate">
                      {isMs ? 'Ringkasan Kewangan Bulan Ini' : 'This Month Finance Summary'}
                    </h4>
                  </div>
                  <p className="text-[0.8125rem] text-slate-500 dark:text-stone-400 mt-0.5">
                    {activeMonthLabel}
                  </p>
                </div>
              </div>

              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-center">
                {!hasCurrentMonthFinanceData ? (
                  <div className="min-h-[220px] flex flex-col items-center justify-center py-4 text-center space-y-2.5">
                    <EmptyStateSvgArtwork variant="ledger" role="belia" />
                    <p className="text-sm font-bold text-slate-900 dark:text-[#F4F1EA]">
                      {isMs ? 'Tiada Catatan Bulan Ini' : 'No Entries This Month'}
                    </p>
                    <p className="text-[0.8125rem] text-slate-600 dark:text-stone-400 max-w-xs mx-auto">
                      {isMs
                        ? 'Tambah jualan dan belanja bulan semasa untuk membandingkan baki untung bersih.'
                        : 'Add sales and expenses for this month to compare net profit.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('cashflow')}
                      className={`mt-1 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer ${beliaTheme.primaryButtonClass}`}
                    >
                      {isMs ? 'Tambah Catatan' : 'Add Entry'}
                    </button>
                  </div>
                ) : (
                  <div className="relative h-[220px] w-full min-w-0 [&_.recharts-cartesian-axis-tick_text]:fill-slate-700 dark:[&_.recharts-cartesian-axis-tick_text]:fill-stone-200">
                    <ResponsiveContainer width="100%" height={220} minWidth={0} initialDimension={{ width: 460, height: 220 }}>
                      <BarChart
                        layout="vertical"
                        data={currentMonthFinanceBars}
                        margin={{ top: 10, right: 86, left: 4, bottom: 10 }}
                        onClick={() => setActiveTab('cashflow')}
                      >
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(148, 163, 184, 0.18)" />
                        <XAxis
                          type="number"
                          hide
                          domain={[0, (dataMax: number) => Math.max(dataMax, 100)]}
                        />
                        <YAxis
                          type="category"
                          dataKey="label"
                          width={116}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 12.5, fontWeight: 600 }}
                        />
                        <Bar
                          dataKey="barValue"
                          barSize={24}
                          radius={[0, 8, 8, 0]}
                          minPointSize={8}
                          className="cursor-pointer"
                          isAnimationActive={!prefersReducedMotion}
                          animationDuration={650}
                          animationEasing="ease-out"
                          shape={(barProps: unknown) => (
                            <AnimatedShimmerBar
                              {...(barProps as AnimatedShimmerBarProps)}
                              radius={8}
                              orientation="horizontal"
                              reducedMotion={prefersReducedMotion}
                            />
                          )}
                        >
                          {currentMonthFinanceBars.map((entry) => (
                            <Cell key={entry.key} fill={entry.color} />
                          ))}
                          <LabelList
                            dataKey="displayValue"
                            position="right"
                            className="fill-slate-900 dark:fill-[#F4F1EA] font-mono"
                            style={{ fontSize: 12.5, fontWeight: 700 }}
                          />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* [3] Dua Lajur Operasi: Kiri (Sewa Kiosk & Permohonan) + Kanan (Kelayakan Geran, Roadmap & Produk) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            {/* LAJUR KIRI */}
            <div className="space-y-4 min-w-0">
              {/* Kad 1 Kiri: Sewa Kiosk, Bil & Kesiapsiagaan Dokumen */}
              <div
                style={{ '--stagger': 5 } as React.CSSProperties}
                className={`animate-dashboard-card min-w-0 rounded-2xl border backdrop-blur-xs overflow-hidden transition-all duration-200 flex flex-col ${beliaTheme.surfaceClass}`}
              >
                <div className={`border-b py-3.5 px-5 flex items-center justify-between gap-2 ${beliaTheme.dividerClass}`}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CardHeaderSvgEmblem kind="kioskStatus" role="belia" className="w-8 h-8 shrink-0" />
                    <h4 className="font-display text-base sm:text-[1.0625rem] font-bold text-slate-900 dark:text-[#F4F1EA] tracking-tight truncate">
                      {isMs ? 'Sewa Kiosk, Bil & Dokumen' : 'Kiosk Rent, Billing & Docs'}
                    </h4>
                  </div>
                  {activeKioskBooking && (
                    <span
                      className={`text-xs font-mono font-bold tabular-nums shrink-0 ${
                        activeKioskBooking.paymentStatus === 'paid'
                          ? beliaTheme.accentTextClass
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {activeKioskBooking.slotCode}
                    </span>
                  )}
                </div>

                {!activeKioskBooking ? (
                  <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-[#F4F1EA]">
                        {isMs ? 'Belum Ada Kiosk Aktif' : 'No Active Kiosk Yet'}
                      </p>
                      <p className="text-[0.8125rem] text-slate-600 dark:text-stone-400 leading-relaxed">
                        {isMs
                          ? 'Mohon unit kiosk modular bersubsidi di daerah pilihan anda untuk mula berniaga.'
                          : 'Apply for a subsidized modular kiosk in your preferred Kelantan district.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => (onOpenBookingTab ? onOpenBookingTab('browse') : onOpenBookingModal?.())}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${beliaTheme.primaryButtonClass}`}
                    >
                      {isMs ? 'Mohon Kiosk' : 'Apply Kiosk'}
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col">
                    <div className={`grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x border-b text-center ${beliaTheme.dividerClass}`}>
                      <div className="px-4 py-4 flex flex-col items-center gap-1.5 min-w-0">
                        <span className="text-xs text-slate-500 dark:text-stone-400 leading-snug">
                          {isMs ? 'Sewa Bulanan' : 'Monthly Rent'}
                        </span>
                        <span className="font-mono tabular-nums text-sm sm:text-base font-bold leading-snug">
                          <LivingNumber value={`RM ${activeMonthlyRate.toLocaleString()}`} role="belia" durationMs={520} />
                        </span>
                        <span
                          className={`text-xs font-semibold leading-snug ${
                            activeKioskBooking.paymentStatus === 'paid'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {activeKioskBooking.paymentStatus === 'paid'
                            ? isMs
                              ? 'Lunas'
                              : 'Paid'
                            : isMs
                              ? 'Perlu Bayar'
                              : 'Payment Due'}
                        </span>
                      </div>

                      <div className="px-4 py-4 flex flex-col items-center gap-1.5 min-w-0">
                        <span className="text-xs text-slate-500 dark:text-stone-400 leading-snug">
                          {isMs ? 'Baki Tempoh' : 'Lease Balance'}
                        </span>
                        <span className="font-mono tabular-nums text-sm sm:text-base font-bold text-slate-900 dark:text-[#F4F1EA] leading-snug">
                          {leaseRemainingDays !== null
                            ? leaseRemainingDays > 0
                              ? <LivingNumber value={`${leaseRemainingDays} ${isMs ? 'hari' : 'days'}`} role="belia" highlight="secondary" durationMs={520} />
                              : isMs
                                ? 'Tamat'
                                : 'Ended'
                            : <LivingNumber value={`${activeKioskBooking.durationMonths} ${isMs ? 'bln' : 'mo'}`} role="belia" highlight="secondary" durationMs={520} />}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-stone-400 max-w-full truncate leading-snug">
                          {calculateOperationEndDate(
                            activeKioskBooking.startDate,
                            activeKioskBooking.durationMonths,
                            language
                          )}
                        </span>
                      </div>

                      <div className="px-4 py-4 flex flex-col items-center gap-1.5 min-w-0">
                        <span className="text-xs text-slate-500 dark:text-stone-400 leading-snug">
                          {isMs ? 'Jualan Bulan Ini' : 'This Month Sales'}
                        </span>
                        <span className="font-mono tabular-nums text-sm sm:text-base font-bold leading-snug">
                          <LivingNumber value={`RM ${currentMonthSalesTotal.toLocaleString()}`} role="belia" highlight="primary" durationMs={540} />
                        </span>
                        <span className="text-xs text-slate-500 dark:text-stone-400 tabular-nums leading-snug">
                          <LivingNumber value={readyDocsCount} role="belia" durationMs={480} /> {isMs ? 'dokumen siap' : 'docs ready'}
                        </span>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2.5">
                      <div className="text-[0.8125rem] text-slate-600 dark:text-stone-300 min-w-0">
                        <span className="font-semibold text-slate-900 dark:text-[#F4F1EA]">{resolveHubLocation(activeKioskBooking)}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>
                          {activeKioskBooking.tenancySigned
                            ? isMs
                              ? 'Perjanjian Dimeterai'
                              : 'Agreement Signed'
                            : isMs
                              ? 'Perjanjian Menunggu Tandatangan'
                              : 'Agreement Needs Signature'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {approvedBooking && !approvedBooking.tenancySigned && onOpenTenancyAgreement ? (
                          <button
                            type="button"
                            onClick={() => onOpenTenancyAgreement(approvedBooking)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${beliaTheme.primaryButtonClass}`}
                          >
                            {isMs ? 'Sahkan Perjanjian' : 'Sign Agreement'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onOpenBookingTab?.('manage')}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${beliaTheme.primaryButtonClass}`}
                          >
                            {activeKioskBooking.paymentStatus === 'paid'
                              ? isMs
                                ? 'Urus Kiosk'
                                : 'Manage Kiosk'
                              : isMs
                                ? 'Bayar Sewa'
                                : 'Pay Rent'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setActiveTab('vault')}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${beliaTheme.secondaryButtonClass}`}
                        >
                          {isMs ? 'Dokumen' : 'Documents'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Kad 2 Kiri: Permohonan & Status Semasa */}
              <div
                style={{ '--stagger': 6 } as React.CSSProperties}
                className={`animate-dashboard-card min-w-0 rounded-2xl border backdrop-blur-xs overflow-hidden transition-all duration-200 flex flex-col ${beliaTheme.surfaceClass}`}
              >
                <div className={`border-b py-3.5 px-5 flex items-center justify-between gap-2 ${beliaTheme.dividerClass}`}>
                  <div className="flex items-center gap-2.5">
                    <CardHeaderSvgEmblem kind="inboxAction" role="belia" className="w-8 h-8 shrink-0" />
                    <h4 className="font-display text-base sm:text-[1.0625rem] font-bold text-slate-900 dark:text-[#F4F1EA] tracking-tight">
                      {isMs ? 'Permohonan & Status Semasa' : 'Applications & Current Status'}
                    </h4>
                  </div>
                  <span className="text-xs font-mono font-semibold tabular-nums">
                    <LivingNumber value={pendingApprovalItems.length} role="belia" highlight="secondary" durationMs={480} />
                  </span>
                </div>

                <div className="flex flex-col">
                  {topPendingApprovals.length === 0 ? (
                    <div className="p-5 text-center flex flex-col items-center justify-center gap-2.5">
                      <CheckCircle2 className={`w-6 h-6 ${beliaTheme.accentTextClass}`} />
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-[#F4F1EA]">
                          {isMs ? 'Tiada Permohonan Tertangguh' : 'No Pending Applications'}
                        </p>
                        <p className="text-[0.8125rem] text-slate-600 dark:text-stone-400 mt-0.5 max-w-md leading-relaxed">
                          {isMs
                            ? 'Semua permohonan anda telah disemak. Anda boleh mohon kiosk baharu atau semak dokumen rasmi.'
                            : 'All your applications have been reviewed. Apply for a kiosk or view your official letters.'}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className={`divide-y ${beliaTheme.dividerClass}`}>
                      {topPendingApprovals.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={item.onAction}
                          disabled={!item.onAction}
                          className={`w-full text-left px-5 py-3.5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                            item.onAction
                              ? 'cursor-pointer hover:bg-black/[0.025] dark:hover:bg-white/[0.03]'
                              : 'cursor-default'
                          }`}
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-stone-400">
                              <span className={`font-semibold ${beliaTheme.accentTextClass}`}>
                                {item.category}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{item.dateLabel}</span>
                              <span aria-hidden="true">·</span>
                              <span className={`font-medium ${beliaTheme.accentStrongTextClass}`}>
                                {item.statusLabel}
                              </span>
                            </div>
                            <h5 className="text-sm font-semibold text-slate-900 dark:text-[#F4F1EA] leading-snug truncate">
                              {item.title}
                            </h5>
                            <p className="text-[0.8125rem] text-slate-600 dark:text-stone-400 truncate">
                              {item.subtitle}
                            </p>
                          </div>

                          {item.onAction && (
                            <span className={`inline-flex items-center gap-1 text-[0.8125rem] font-semibold shrink-0 self-start sm:self-center ${beliaTheme.accentTextClass}`}>
                              <span>{item.actionLabel}</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* LAJUR KANAN */}
            <div className="space-y-4 min-w-0">
              {/* Kad 1 Kanan: Ringkasan Produk Aktif & Stok */}
              <div
                style={{ '--stagger': 5 } as React.CSSProperties}
                className={`animate-dashboard-card min-w-0 rounded-2xl border backdrop-blur-xs overflow-hidden transition-all duration-200 flex flex-col ${beliaTheme.surfaceClass}`}
              >
                <div className={`border-b py-3.5 px-5 flex items-center justify-between gap-2 ${beliaTheme.dividerClass}`}>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CardHeaderSvgEmblem kind="productCatalog" role="belia" className="w-8 h-8 shrink-0" />
                    <h4 className="font-display text-base sm:text-[1.0625rem] font-bold text-slate-900 dark:text-[#F4F1EA] tracking-tight truncate">
                      {isMs ? 'Produk Aktif & Status Stok' : 'Active Products & Stock'}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className={`text-xs font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0 ${beliaTheme.accentTextClass}`}
                  >
                    <span>{isMs ? 'Urus Produk' : 'Manage'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {safeProducts.length === 0 ? (
                  <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-[#F4F1EA]">
                        {isMs ? 'Katalog Produk Masih Kosong' : 'Product Catalog Is Empty'}
                      </p>
                      <p className="text-[0.8125rem] text-slate-600 dark:text-stone-400">
                        {isMs
                          ? 'Tambah produk jualan anda supaya dipaparkan pada direktori usahawan belia.'
                          : 'Add your products so customers can discover your business in the directory.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('products');
                        setShowAddProduct(true);
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${beliaTheme.primaryButtonClass}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isMs ? 'Tambah Produk' : 'Add Product'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col">
                    <div className={`grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x border-b text-center text-xs ${beliaTheme.dividerClass}`}>
                      <div className="py-3.5 px-4 flex flex-col items-center gap-1.5 min-w-0">
                        <span className="text-slate-500 dark:text-stone-400 leading-snug">
                          {isMs ? 'Stok Tersedia' : 'In Stock'}
                        </span>
                        <span className="font-mono font-bold text-sm text-slate-900 dark:text-[#F4F1EA] tabular-nums leading-snug">
                          <LivingNumber value={inStockProducts.length} role="belia" highlight="primary" durationMs={480} />{' '}
                          {isMs ? 'item tersedia' : 'items available'}
                        </span>
                      </div>
                      <div className="py-3.5 px-4 flex flex-col items-center gap-1.5 min-w-0">
                        <span className="text-slate-500 dark:text-stone-400 leading-snug">
                          {isMs ? 'Habis Stok' : 'Out of Stock'}
                        </span>
                        <span
                          className={`font-mono font-bold text-sm tabular-nums leading-snug ${
                            outOfStockProducts.length > 0
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          <LivingNumber value={outOfStockProducts.length} tone={outOfStockProducts.length > 0 ? 'amber' : 'belia'} durationMs={480} />
                        </span>
                      </div>
                      <div className="py-3.5 px-4 flex flex-col items-center gap-1.5 min-w-0">
                        <span className="text-slate-500 dark:text-stone-400 leading-snug">
                          {isMs ? 'Julat Harga' : 'Price Range'}
                        </span>
                        <span className="font-mono font-bold text-sm text-slate-900 dark:text-[#F4F1EA] tabular-nums leading-snug">
                          RM {minProductPrice.toFixed(0)}–{maxProductPrice.toFixed(0)}
                        </span>
                      </div>
                    </div>

                    <div className={`divide-y ${beliaTheme.dividerClass}`}>
                      {safeProducts.slice(0, 3).map((prod) => {
                        const dispProd = localizeProductDisplay(prod, language);
                        const inStock = prod.inStock !== false;
                        return (
                          <div
                            key={prod.id}
                            className="px-5 py-3.5 flex items-center justify-between gap-4"
                          >
                            <div className="min-w-0 flex-1 space-y-1">
                              <h5 className="text-sm font-semibold text-slate-900 dark:text-[#F4F1EA] truncate leading-snug">
                                {dispProd.name}
                              </h5>
                              <p className="text-xs text-slate-500 dark:text-stone-400 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono tabular-nums leading-snug">
                                <span>RM {Number(prod.price || 0).toFixed(2)}</span>
                                <span aria-hidden="true">·</span>
                                <span className={inStock ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
                                  {inStock ? (isMs ? 'Tersedia' : 'In Stock') : isMs ? 'Habis Stok' : 'Out of Stock'}
                                </span>
                              </p>
                            </div>
                            <button
                              type="button"
                              disabled={togglingStockId === prod.id}
                              onClick={() => handleToggleProductStock(prod)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-semibold shrink-0 cursor-pointer ${beliaTheme.secondaryButtonClass}`}
                            >
                              {inStock
                                ? isMs
                                  ? 'Tanda Habis'
                                  : 'Mark Out'
                                : isMs
                                  ? 'Ada Stok'
                                  : 'Restock'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Kad 2 Kanan: Skor Kelayakan Geran (0–4) & Langkah Mula Berniaga */}
              <div
                style={{ '--stagger': 6 } as React.CSSProperties}
                className={`animate-dashboard-card min-w-0 rounded-2xl border backdrop-blur-xs overflow-hidden transition-all duration-200 flex flex-col ${beliaTheme.surfaceClass}`}
              >
                <div className={`border-b py-3.5 px-5 flex items-center justify-between gap-2 ${beliaTheme.dividerClass}`}>
                  <div className="flex items-center gap-2.5">
                    <CardHeaderSvgEmblem kind="grantSupport" role="belia" className="w-8 h-8 shrink-0" />
                    <h4 className="font-display text-base sm:text-[1.0625rem] font-bold text-slate-900 dark:text-[#F4F1EA] tracking-tight">
                      {isMs ? 'Kelayakan Geran & Langkah Mula' : 'Grant Readiness & Startup Steps'}
                    </h4>
                  </div>
                  <span className="font-mono text-xs font-bold tabular-nums">
                    <LivingNumber
                      value={[hasSsm, hasBankInfo, hasSalesRecord, hasMentorSession].filter(Boolean).length}
                      role="belia"
                      highlight="secondary"
                      durationMs={460}
                    />/4
                  </span>
                </div>

                <div className="p-5 flex flex-col justify-start gap-4">
                  {/* 4-Criteria Grant Readiness Checklist */}
                  <div className={`grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 pb-4 border-b ${beliaTheme.dividerClass}`}>
                    {[
                      {
                        label: 'SSM',
                        done: hasSsm,
                        action: () => setActiveTab('profile')
                      },
                      {
                        label: isMs ? 'Akaun Bank' : 'Bank Info',
                        done: hasBankInfo,
                        action: () => (onOpenSettingsTab ? onOpenSettingsTab() : setActiveTab('profile'))
                      },
                      {
                        label: isMs ? 'Rekod Jualan' : 'Sales Log',
                        done: hasSalesRecord,
                        action: () => setActiveTab('cashflow')
                      },
                      {
                        label: isMs ? 'Sesi Mentor' : 'Mentoring',
                        done: hasMentorSession,
                        action: () => onOpenMentorshipClinic?.()
                      }
                    ].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={item.action}
                        className={`px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer flex flex-col gap-1.5 ${beliaTheme.surfaceMutedClass} ${beliaTheme.dividerClass}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-800 dark:text-[#F4F1EA] truncate leading-snug">
                            {item.label}
                          </span>
                          <span className={`text-xs font-bold shrink-0 ${item.done ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                            {item.done ? '✓' : '!'}
                          </span>
                        </div>
                        <span className="text-xs text-slate-500 dark:text-stone-400 leading-snug">
                          {item.done ? (isMs ? 'Lengkap' : 'Ready') : isMs ? 'Perlu isi' : 'Missing'}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="pt-1 pb-1">
                    <PortalMilestoneStepper
                      role="belia"
                      size="sm"
                      selectedIndex={selectedStepperIndex}
                      onStepClick={setSelectedStepperIndex}
                      steps={stepperItems.map((stepItem) => ({
                        id: stepItem.step,
                        label: stepItem.officer,
                        status: stepItem.status as 'completed' | 'current' | 'upcoming'
                      }))}
                    />
                  </div>

                  <div className={`divide-y ${beliaTheme.dividerClass}`}>
                    {stepperItems.map((stepItem, idx) => {
                      const isCompleted = stepItem.status === 'completed';
                      const isCurrent = stepItem.status === 'current';
                      const isSelected = selectedStepperIndex === idx;

                      return (
                        <div
                          key={stepItem.step}
                          onClick={() => setSelectedStepperIndex(idx)}
                          className="py-3.5 first:pt-1.5 last:pb-1.5 transition-colors cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02] rounded-lg px-2.5 -mx-2.5"
                        >
                          <div className="flex items-start gap-3.5">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[0.78rem] font-bold ${
                              isCompleted
                                ? 'bg-[#0B6E52] dark:bg-[#10B981] text-white dark:text-[#07130F]'
                                : isCurrent
                                ? 'bg-[#E5B85C] text-[#101614]'
                                : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-stone-400'
                            }`}>
                              {isCompleted ? <Check className="w-3.5 h-3.5" /> : stepItem.step}
                            </div>

                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                                <h5 className="text-sm font-semibold text-slate-900 dark:text-[#F4F1EA] leading-snug break-words">
                                  {stepItem.title}
                                </h5>
                                <span className={`text-xs font-medium shrink-0 ${
                                  isCompleted
                                    ? beliaTheme.accentTextClass
                                    : isCurrent
                                    ? beliaTheme.accentStrongTextClass
                                    : 'text-slate-500 dark:text-stone-400'
                                }`}>
                                  {isCompleted
                                    ? (isMs ? 'Selesai' : 'Done')
                                    : isCurrent
                                      ? (isMs ? 'Sedang Diurus' : 'In Progress')
                                      : (isMs ? 'Menunggu' : 'Upcoming')}
                                </span>
                              </div>

                              <div className="text-xs text-slate-500 dark:text-stone-400 mt-0.5 flex flex-wrap items-center gap-x-1.5">
                                <span className="font-mono">{stepItem.date}</span>
                                <span>·</span>
                                <span>{stepItem.officer}</span>
                              </div>

                              {isSelected && (
                                <p className="mt-2 text-[0.8125rem] text-slate-700 dark:text-stone-300 leading-relaxed animate-in fade-in duration-150">
                                  {stepItem.desc}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
        );
      })()}

      {/* Tab 1: Profile Form */}
      {activeTab === 'profile' && (
        <div key="profile" className={`mt-4 relative rounded-2xl border overflow-hidden w-full transition-colors animate-dashboard-tab ${beliaTheme.surfaceClass}`}>
          <div className={`border-b py-4 px-5 flex items-center justify-between ${beliaTheme.dividerClass}`}>
            <div className="flex items-center gap-3">
              <CardHeaderSvgEmblem kind="businessProfile" role="belia" className="w-9 h-9 shrink-0" />
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-[#F4F1EA] tracking-tight">
                  {isMs ? 'Profil Perniagaan' : 'Business Profile'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-stone-400">
                  {isMs
                    ? 'Maklumat asas dan saluran rasmi perniagaan untuk paparan direktori.'
                    : 'Core business information and official channels displayed in the directory.'}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSaveBusiness} className="p-4 sm:p-5 space-y-4">
            {/* Top Profile Media Header: Full-width Banner + Overlapping 1:1 Logo */}
            <BusinessMediaProfileHeader
              logoUrl={logoUrl}
              onLogoChange={(val) => setLogoUrl(val)}
              bannerUrl={bannerUrl}
              onBannerChange={(val) => setBannerUrl(val)}
              dividerClass={beliaTheme.dividerClass}
            />

            {/* 2-Column Row 1: Nama Perniagaan + Slogan */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-800 dark:text-[#F4F1EA] mb-1.5">
                  {isMs ? 'Nama Perniagaan *' : 'Business Name *'}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isMs ? 'Masukkan nama perniagaan' : 'Enter business name'}
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none transition-all font-medium ${beliaTheme.inputClass}`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-800 dark:text-[#F4F1EA] mb-1.5">
                  {isMs ? 'Slogan Perniagaan' : 'Business Tagline'}
                </label>
                <input
                  type="text"
                  placeholder={isMs ? 'Masukkan slogan ringkas' : 'Enter a short tagline'}
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none transition-all ${beliaTheme.inputClass}`}
                />
              </div>
            </div>

            {/* 2-Column Row 2: Kategori + Lokasi */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-800 dark:text-[#F4F1EA] mb-1.5">
                  {isMs ? 'Kategori Perniagaan *' : 'Business Category *'}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as BusinessCategory)}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm font-medium focus:outline-none transition-all cursor-pointer ${beliaTheme.inputClass}`}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c} className="dark:bg-[#141D1A]">
                      {localizeBusinessCategory(c, language)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-800 dark:text-[#F4F1EA] mb-1.5">
                  {isMs ? 'Lokasi Operasi *' : 'Operating District *'}
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value as KelantanDistrict)}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm font-medium focus:outline-none transition-all cursor-pointer ${beliaTheme.inputClass}`}
                >
                  {DISTRICTS.map((d) => (
                    <option key={d} value={d} className="dark:bg-[#141D1A]">{d}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 2-Column Row 3: Nombor Pendaftaran SSM + Nombor WhatsApp */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-800 dark:text-[#F4F1EA] mb-1.5">
                  {isMs ? 'Nombor Pendaftaran SSM' : 'SSM Registration Number'}
                </label>
                <input
                  type="text"
                  placeholder={isMs ? 'Masukkan nombor pendaftaran SSM' : 'Enter SSM registration number'}
                  value={ssmNumber}
                  onChange={(e) => setSsmNumber(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm font-mono focus:outline-none transition-all ${beliaTheme.inputClass}`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-800 dark:text-[#F4F1EA] mb-1.5">
                  {isMs ? 'Nombor WhatsApp *' : 'WhatsApp Number *'}
                </label>
                <input
                  type="tel"
                  required
                  placeholder={isMs ? 'Masukkan nombor telefon' : 'Enter phone number'}
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm font-mono focus:outline-none transition-all ${beliaTheme.inputClass}`}
                />
              </div>
            </div>

            {/* Penerangan Perniagaan */}
            <div>
              <label className="block text-sm font-medium text-slate-800 dark:text-[#F4F1EA] mb-1.5">
                {isMs ? 'Penerangan Perniagaan' : 'Business Description'}
              </label>
              <textarea
                rows={3}
                placeholder={
                  isMs
                    ? 'Ceritakan sedikit tentang produk atau perkhidmatan anda'
                    : 'Tell the community about your products or services'
                }
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none transition-all ${beliaTheme.inputClass}`}
              />
            </div>

            {/* 2-Column Row 4: Instagram + TikTok */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-800 dark:text-[#F4F1EA] mb-1.5">
                  Instagram
                </label>
                <input
                  type="text"
                  placeholder={isMs ? 'Nama pengguna Instagram' : 'Instagram username'}
                  value={instagram}
                  onChange={(e) => setInstagram(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none transition-all ${beliaTheme.inputClass}`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-800 dark:text-[#F4F1EA] mb-1.5">
                  TikTok
                </label>
                <input
                  type="text"
                  placeholder={isMs ? 'Nama pengguna TikTok' : 'TikTok username'}
                  value={tiktok}
                  onChange={(e) => setTiktok(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none transition-all ${beliaTheme.inputClass}`}
                />
              </div>
            </div>

            {/* Action Buttons Footer */}
            <div className={`flex justify-end items-center gap-3 pt-5 border-t ${beliaTheme.dividerClass}`}>
              <button
                type="submit"
                disabled={loading}
                className={`py-2.5 px-6 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 ${beliaTheme.primaryButtonClass}`}
              >
                <Save className="w-4 h-4" />
                <span>{loading ? (isMs ? 'Menyimpan...' : 'Saving...') : isMs ? 'Simpan' : 'Save'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tab 2: Products */}
      {activeTab === 'products' && (() => {
        const activeFilterCount =
          (prodCategoryFilter !== 'Semua' ? 1 : 0) +
          (prodStockFilter !== 'all' ? 1 : 0) +
          (prodPriceFilter !== 'all' ? 1 : 0) +
          (prodSortBy !== DEFAULT_SORT_VALUE ? 1 : 0);
        const pageIds = productsPagination.paginatedItems.map((p) => p.id);
        const allPageSelected =
          pageIds.length > 0 && pageIds.every((id) => selectedProductIds.includes(id));

        const toggleSelectAllOnPage = () => {
          toggleSelectProductPage(pageIds);
        };

        return (
        <div key="products" className="mt-4 space-y-4 animate-dashboard-tab">
          {/* Add Product Form */}
          {showAddProduct && (
            <div className={`relative rounded-2xl border overflow-hidden animate-dashboard-tab transition-colors ${beliaTheme.surfaceClass}`}>
              <div className={`border-b py-3.5 px-5 flex items-center justify-between ${beliaTheme.dividerClass}`}>
                <h4 className="font-semibold text-base text-slate-900 dark:text-[#F4F1EA] tracking-tight flex items-center gap-2">
                  <ShoppingBag className={`w-4.5 h-4.5 ${beliaTheme.accentTextClass}`} />
                  <span>{isMs ? 'Tambah Produk Baharu' : 'Add New Product'}</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setShowAddProduct(false)}
                  aria-label={isMs ? 'Tutup borang tambah produk' : 'Close add product form'}
                  className="p-1.5 rounded-xl text-slate-500 dark:text-stone-400 hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddProduct} className="p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-800 dark:text-[#F4F1EA] mb-1.5">
                      {isMs ? 'Nama Produk *' : 'Product Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={150}
                      placeholder={isMs ? 'Masukkan nama produk' : 'Enter product name'}
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      className={`w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none transition-all font-medium ${beliaTheme.inputClass}`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 dark:text-[#F4F1EA] mb-1.5">
                      {isMs ? 'Harga Jualan *' : 'Selling Price *'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.10"
                      required
                      placeholder="0.00"
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      className={`w-full px-4 py-2.5 rounded-xl text-sm font-mono tabular-nums focus:outline-none transition-all ${beliaTheme.inputClass}`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 dark:text-[#F4F1EA] mb-1.5">
                      {isMs ? 'Kategori Produk' : 'Product Category'}
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      placeholder={isMs ? 'Contoh: Makanan, Kraf' : 'e.g., Food, Crafts'}
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value)}
                      className={`w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none transition-all ${beliaTheme.inputClass}`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-800 dark:text-[#F4F1EA] mb-1.5">
                    {isMs ? 'Status Stok' : 'Stock Status'}
                  </label>
                  <div className="grid grid-cols-2 gap-3 sm:max-w-md">
                    <button
                      type="button"
                      aria-pressed={prodInStock}
                      onClick={() => setProdInStock(true)}
                      className={`min-h-[42px] px-4 py-2 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                        prodInStock
                          ? `${beliaTheme.activeMiniBtnClass}`
                          : `${beliaTheme.secondaryButtonClass}`
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{isMs ? 'Tersedia' : 'In Stock'}</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={!prodInStock}
                      onClick={() => setProdInStock(false)}
                      className={`min-h-[42px] px-4 py-2 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap transition-all cursor-pointer ${
                        !prodInStock
                          ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-400/60 dark:border-rose-700/60 text-rose-700 dark:text-rose-300'
                          : `${beliaTheme.secondaryButtonClass}`
                      }`}
                    >
                      <XCircle className="w-4 h-4 shrink-0" />
                      <span>{isMs ? 'Kehabisan Stok' : 'Out of Stock'}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-800 dark:text-[#F4F1EA] mb-1.5">
                      {isMs ? 'Penerangan Produk' : 'Product Description'}
                    </label>
                    <textarea
                      rows={4}
                      maxLength={1000}
                      placeholder={isMs ? 'Masukkan penerangan ringkas produk' : 'Enter a short product description'}
                      value={prodDesc}
                      onChange={(e) => setProdDesc(e.target.value)}
                      className={`w-full px-4 py-2.5 rounded-xl text-sm focus:outline-none transition-all ${beliaTheme.inputClass}`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 dark:text-[#F4F1EA] mb-1.5">
                      {isMs ? 'Gambar Produk' : 'Product Image'}
                    </label>
                    <ImageDropzone
                      value={prodImageUrl}
                      onChange={(val) => setProdImageUrl(val)}
                      label={isMs ? 'Pilih gambar produk' : 'Choose product image'}
                      aspectRatio="1:1"
                    />
                  </div>
                </div>

                <div className={`flex justify-end items-center gap-3 pt-4 border-t ${beliaTheme.dividerClass}`}>
                  <button
                    type="button"
                    onClick={() => setShowAddProduct(false)}
                    className={`min-h-[40px] py-2 px-5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all cursor-pointer ${beliaTheme.secondaryButtonClass}`}
                  >
                    {isMs ? 'Batal' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className={`min-h-[40px] py-2 px-6 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-50 ${beliaTheme.primaryButtonClass}`}
                  >
                    <Save className="w-4 h-4 shrink-0" />
                    <span>{loading ? (isMs ? 'Menyimpan...' : 'Saving...') : isMs ? 'Simpan' : 'Save'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Google Workspace Header + Split-Pane Products List & Preview */}
          {(() => {
            const activeProduct =
              filteredSortedProducts.find((p) => p.id === selectedProductId) ||
              productsPagination.paginatedItems[0] ||
              filteredSortedProducts[0] ||
              null;
            const dispActiveProduct = activeProduct ? localizeProductDisplay(activeProduct, language) : null;

            return (
              <>
                <WorkspaceHeaderCard
                  role="belia"
                  icon={<CardHeaderSvgEmblem kind="productCatalog" role="belia" className="w-8 h-8" />}
                  title={isMs ? 'Katalog Produk' : 'Product Catalog'}
                  subtitle={
                    isMs
                      ? 'Urus senarai produk, harga dan stok perniagaan anda.'
                      : 'Manage your business product listings, pricing, and inventory.'
                  }
                  searchValue={prodSearch}
                  onSearchChange={setProdSearch}
                  searchPlaceholder={isMs ? 'Cari produk atau kategori...' : 'Search product or category...'}
                  rightActions={
                    <>
                      {isProductSelectionMode && (
                        <div
                          data-selection-scope="merchant-products"
                          className={`animate-selection-checkbox inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-xl border text-[0.8125rem] font-semibold ${beliaTheme.activeMiniBtnClass}`}
                        >
                          <span className="tabular-nums">
                            {selectedProductIds.length} {isMs ? 'dipilih' : 'selected'}
                          </span>
                          <button
                            type="button"
                            onClick={exitProductSelectionMode}
                            aria-label={isMs ? 'Tutup mod pilihan' : 'Exit selection mode'}
                            title={isMs ? 'Tutup mod pilihan' : 'Exit selection mode'}
                            className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      <ActionButtonGroup
                        roleOverride="belia"
                        compact
                        selectionScope="merchant-products"
                        primaryActions={[
                          {
                            label: showAddProduct
                              ? isMs
                                ? 'Tutup Borang'
                                : 'Close Form'
                              : isMs
                              ? 'Tambah Produk'
                              : 'Add Product',
                            icon: showAddProduct ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />,
                            tone: 'primary',
                            onClick: () => setShowAddProduct(!showAddProduct)
                          },
                          {
                            label:
                              selectedProductIds.length > 0
                                ? `${isMs ? 'Export Excel' : 'Export Excel'} (${selectedProductIds.length})`
                                : isMs
                                ? 'Export Excel'
                                : 'Export Excel',
                            icon: <Download className="w-3.5 h-3.5" />,
                            tone: 'secondary',
                            onClick: handleExportProducts
                          }
                        ]}
                      />
                    </>
                  }
                  filterCount={activeFilterCount}
                  onResetFilters={() => {
                    setProdCategoryFilter('Semua');
                    setProdStockFilter('all');
                    setProdPriceFilter('all');
                    setProdSortBy(DEFAULT_SORT_VALUE);
                  }}
                  sortOptions={
                    prodSortBy === 'table_column'
                      ? [{ value: '', label: isMs ? 'Ikut Lajur Jadual' : 'Follow Table Column' }, ...productSortOptions]
                      : productSortOptions
                  }
                  sortValue={prodSortBy === 'table_column' ? '' : prodSortBy}
                  onSortChange={(val) => {
                    if (val) setProdSortBy(val);
                  }}
                  extraControls={<ListViewModeToggle role="belia" mode={productViewMode} onChange={setProductViewMode} />}
                  filterContent={
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1.5">
                          {isMs ? 'Kategori Produk' : 'Product Category'}
                        </label>
                        <select
                          value={prodCategoryFilter}
                          onChange={(e) => setProdCategoryFilter(e.target.value)}
                          className={`w-full px-3 py-2 rounded-xl text-sm font-medium cursor-pointer focus:outline-none ${beliaTheme.inputClass}`}
                        >
                          {productCategories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat === 'Semua' ? (isMs ? 'Semua Kategori' : 'All Categories') : cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <span className="block text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1.5">
                          {isMs ? 'Status Stok' : 'Stock Status'}
                        </span>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(
                            [
                              { id: 'all', label: isMs ? 'Semua' : 'All' },
                              { id: 'in_stock', label: isMs ? 'Tersedia' : 'In Stock' },
                              { id: 'out_of_stock', label: isMs ? 'Habis Stok' : 'Out of Stock' }
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setProdStockFilter(opt.id)}
                              className={`px-2 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
                                prodStockFilter === opt.id
                                  ? beliaTheme.activeMiniBtnClass
                                  : beliaTheme.secondaryButtonClass
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="block text-xs font-semibold text-slate-700 dark:text-stone-300 mb-1.5">
                          {isMs ? 'Julat Harga' : 'Price Range'}
                        </span>
                        <div className="grid grid-cols-2 gap-1.5">
                          {(
                            [
                              { id: 'all', label: isMs ? 'Semua Harga' : 'All Prices' },
                              { id: 'under_10', label: isMs ? 'Bawah RM10' : 'Under RM10' },
                              { id: '10_30', label: 'RM10 - RM30' },
                              { id: 'over_30', label: isMs ? 'Atas RM30' : 'Above RM30' }
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setProdPriceFilter(opt.id)}
                              className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-colors whitespace-nowrap ${
                                prodPriceFilter === opt.id
                                  ? beliaTheme.activeMiniBtnClass
                                  : beliaTheme.secondaryButtonClass
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  }
                />

                {productViewMode === 'compact' ? (
                  (() => {
                    const activeProductIdx = activeProduct
                      ? filteredSortedProducts.findIndex((p) => p.id === activeProduct.id)
                      : -1;
                    const navigateProduct = (nextIdx: number) => {
                      const target = filteredSortedProducts[nextIdx];
                      if (!target) return;
                      setSelectedProductId(target.id);
                      const targetPage = Math.floor(nextIdx / productsPagination.pageSize) + 1;
                      if (targetPage !== productsPagination.currentPage) {
                        productsPagination.setCurrentPage(targetPage);
                      }
                    };
                    const productColumns: CompactColumn<ProductItem>[] = [
                      {
                        id: 'name',
                        header: isMs ? 'Produk' : 'Product',
                        render: (p) => {
                          const disp = localizeProductDisplay(p, language);
                          return (
                            <div className="flex items-center gap-2.5 min-w-0 max-w-[260px]">
                              <ProductRowThumbnail src={p.imageUrl} alt={disp.name} compact />
                              <div className="min-w-0">
                                <p className="font-semibold text-slate-900 dark:text-[#F4F1EA] truncate">{disp.name}</p>
                                <p className="text-[11px] text-slate-500 dark:text-stone-400 truncate sm:hidden">
                                  {disp.category || (isMs ? 'Umum' : 'General')}
                                </p>
                              </div>
                            </div>
                          );
                        }
                      },
                      {
                        id: 'category',
                        header: isMs ? 'Kategori' : 'Category',
                        hideOnMobile: true,
                        render: (p) => (
                          <span className="text-slate-600 dark:text-stone-400 truncate block max-w-[160px]">
                            {localizeProductDisplay(p, language).category || (isMs ? 'Umum' : 'General')}
                          </span>
                        )
                      },
                      {
                        id: 'price',
                        header: isMs ? 'Harga' : 'Price',
                        align: 'right',
                        render: (p) => (
                          <span className="font-mono font-semibold text-slate-900 dark:text-[#F4F1EA] whitespace-nowrap">
                            RM {Number(p.price || 0).toFixed(2)}
                          </span>
                        )
                      },
                      {
                        id: 'stock',
                        header: isMs ? 'Stok' : 'Stock',
                        align: 'right',
                        render: (p) => (
                          <span
                            className={`text-xs font-semibold whitespace-nowrap ${
                              p.inStock !== false
                                ? 'text-[#0B6E52] dark:text-[#34D399]'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {p.inStock !== false ? (isMs ? 'Tersedia' : 'In Stock') : isMs ? 'Habis Stok' : 'Out of Stock'}
                          </span>
                        )
                      },
                      {
                        id: 'updated',
                        header: isMs ? 'Kemas Kini' : 'Updated',
                        align: 'right',
                        hideBelowMd: true,
                        render: (p) => (
                          <span className="text-xs text-slate-500 dark:text-stone-400 tabular-nums whitespace-nowrap">
                            {formatDisplayDate((p.updatedAt || p.createdAt || '').slice(0, 10), language) || '-'}
                          </span>
                        )
                      }
                    ];

                    if (filteredSortedProducts.length === 0) {
                      return (
                        <div className={`rounded-2xl border py-12 px-6 text-center space-y-2 ${beliaTheme.surfaceClass}`}>
                          <ShoppingBag className="w-9 h-9 text-slate-400 dark:text-stone-500 mx-auto" />
                          <h4 className="text-sm font-semibold text-slate-900 dark:text-[#F4F1EA]">
                            {safeProducts.length === 0
                              ? (isMs ? 'Belum Ada Produk Disenaraikan' : 'No Products Listed Yet')
                              : (isMs ? 'Tiada Produk Padan Dengan Carian' : 'No Matching Products Found')}
                          </h4>
                          {safeProducts.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setProdSearch('');
                                setProdCategoryFilter('Semua');
                                setProdStockFilter('all');
                                setProdPriceFilter('all');
                              }}
                              className={`text-xs font-semibold hover:underline cursor-pointer ${beliaTheme.accentTextClass}`}
                            >
                              {isMs ? 'Reset' : 'Reset Filters'}
                            </button>
                          )}
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-3">
                        <BulkActionBar
                          role="belia"
                          selectedCount={productsBulk.selectedCount}
                          totalFilteredCount={filteredSortedProducts.length}
                          allPageSelected={productsBulk.allPageSelected}
                          allFilteredSelected={productsBulk.allFilteredSelected}
                          onSelectAllFiltered={productsBulk.selectAllFiltered}
                          onClearSelection={productsBulk.clearSelection}
                          onExportCsv={handleBulkExportProductsCsv}
                          isProcessing={isProductBulkProcessing}
                          actions={[
                            {
                              label: isMs ? 'Stok Ada' : 'In Stock',
                              icon: <CheckCircle2 className="w-3.5 h-3.5" />,
                              tone: 'primary',
                              onClick: () => handleBulkSetProductStock(true)
                            },
                            {
                              label: isMs ? 'Habis Stok' : 'Out of Stock',
                              icon: <XCircle className="w-3.5 h-3.5" />,
                              tone: 'secondary',
                              onClick: () => handleBulkSetProductStock(false)
                            },
                            {
                              label: 'Excel',
                              icon: <Download className="w-3.5 h-3.5" />,
                              tone: 'secondary',
                              onClick: handleBulkExportProductsExcel
                            },
                            {
                              label: isMs ? 'Padam' : 'Delete',
                              icon: <Trash2 className="w-3.5 h-3.5" />,
                              tone: 'danger',
                              onClick: handleBulkDeleteProducts
                            }
                          ]}
                        />
                        <CompactDataTable
                          role="belia"
                          items={productsPagination.paginatedItems}
                          getId={(p) => p.id}
                          columns={productColumns}
                          selectedRowId={productDrawerOpen ? activeProduct?.id : null}
                          onRowClick={(p) => {
                            setSelectedProductId(p.id);
                            setProductDrawerOpen(true);
                          }}
                          selectable
                          isChecked={productsBulk.isSelected}
                          onToggleOne={productsBulk.toggleOne}
                          allPageSelected={productsBulk.allPageSelected}
                          somePageSelected={productsBulk.somePageSelected}
                          onTogglePage={productsBulk.togglePage}
                          footer={
                            <PaginationBar
                              currentPage={productsPagination.currentPage}
                              totalItems={productsPagination.totalItems}
                              itemsPerPage={productsPagination.pageSize}
                              onPageChange={productsPagination.setCurrentPage}
                              onPageSizeChange={productsPagination.setPageSize}
                              itemLabel={isMs ? 'produk' : 'products'}
                            />
                          }
                        />
                        <SideDetailDrawer
                          role="belia"
                          open={productDrawerOpen && Boolean(activeProduct && dispActiveProduct)}
                          onClose={() => setProductDrawerOpen(false)}
                          title={dispActiveProduct?.name}
                          positionIndex={activeProductIdx >= 0 ? activeProductIdx : undefined}
                          totalCount={filteredSortedProducts.length}
                          canPrev={activeProductIdx > 0}
                          canNext={activeProductIdx >= 0 && activeProductIdx < filteredSortedProducts.length - 1}
                          onPrev={() => navigateProduct(activeProductIdx - 1)}
                          onNext={() => navigateProduct(activeProductIdx + 1)}
                        >
                          {activeProduct && dispActiveProduct && (() => {
                            const isAvailable = activeProduct.inStock !== false;
                            const formattedPrice = `RM ${Number(activeProduct.price || 0).toFixed(2)}`;
                            const dateStr = formatDisplayDate(
                              (activeProduct.updatedAt || activeProduct.createdAt || '').slice(0, 10),
                              language
                            );
                            return (
                              <div>
                                <SidePreviewHeader
                                  role="belia"
                                  media={<ProductRowThumbnail src={activeProduct.imageUrl} alt={dispActiveProduct.name} />}
                                  title={dispActiveProduct.name}
                                  status={
                                    <span
                                      className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold ${
                                        isAvailable
                                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                                      }`}
                                    >
                                      {isAvailable ? (isMs ? 'Tersedia' : 'In Stock') : isMs ? 'Habis Stok' : 'Out of Stock'}
                                    </span>
                                  }
                                  subtitle={formattedPrice}
                                  meta={
                                    <>
                                      <span>{dispActiveProduct.category || (isMs ? 'Umum' : 'General')}</span>
                                      <span>&middot;</span>
                                      <span className="tabular-nums">
                                        {isMs ? 'Dikemas kini' : 'Updated'}: {dateStr || '-'}
                                      </span>
                                    </>
                                  }
                                  actions={
                                    <ActionButtonGroup
                                      roleOverride="belia"
                                      primaryActions={[
                                        {
                                          label: isAvailable ? (isMs ? 'Habis Stok' : 'Out of Stock') : (isMs ? 'Stok Ada' : 'In Stock'),
                                          icon: isAvailable ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />,
                                          tone: isAvailable ? 'secondary' : 'primary',
                                          disabled: togglingStockId === activeProduct.id,
                                          onClick: () => handleToggleProductStock(activeProduct)
                                        },
                                        {
                                          label: isMs ? 'Duplikasi' : 'Duplicate',
                                          icon: <Copy className="w-3.5 h-3.5" />,
                                          tone: 'secondary',
                                          disabled: duplicatingProdId === activeProduct.id,
                                          onClick: () => handleDuplicateProduct(activeProduct)
                                        }
                                      ]}
                                      onEdit={() => setEditingProduct(activeProduct)}
                                      editLabel={isMs ? 'Sunting Produk' : 'Edit Product'}
                                      onDelete={() =>
                                        confirmDelete({
                                          itemName: dispActiveProduct.name,
                                          itemType: isMs ? 'Produk Katalog' : 'Catalog Product',
                                          onConfirm: () => handleDeleteProd(activeProduct.id)
                                        })
                                      }
                                      deleteLabel={isMs ? 'Padam Produk' : 'Delete Product'}
                                    />
                                  }
                                />
                                <div className="p-4 sm:p-5 space-y-4">
                                  <div className={`rounded-xl overflow-hidden border bg-slate-50 dark:bg-zinc-900 max-h-60 flex items-center justify-center ${beliaTheme.dividerClass}`}>
                                    <img
                                      src={resolveMediaUrl(activeProduct.imageUrl || DEFAULT_PRODUCT_IMAGE)}
                                      alt={dispActiveProduct.name}
                                      width={640}
                                      height={208}
                                      loading="eager" decoding="sync"
                                      referrerPolicy="no-referrer"
                                      className="w-full h-52 object-cover"
                                    />
                                  </div>
                                  <SidePreviewMetricsStrip
                                    role="belia"
                                    items={[
                                      { label: isMs ? 'Harga Jualan' : 'Selling Price', value: formattedPrice, mono: true, accent: true },
                                      { label: isMs ? 'Kategori' : 'Category', value: dispActiveProduct.category || (isMs ? 'Umum' : 'General') },
                                      { label: isMs ? 'Tarikh Kemas Kini' : 'Updated Date', value: dateStr || '-', mono: true }
                                    ]}
                                  />
                                  <div className="space-y-1.5">
                                    <h5 className="text-xs kbelia-small-caps text-slate-500 dark:text-stone-400">
                                      {isMs ? 'Penerangan Produk' : 'Product Description'}
                                    </h5>
                                    <div className={`p-3.5 rounded-xl border text-sm text-slate-800 dark:text-stone-200 leading-relaxed whitespace-pre-line ${beliaTheme.surfaceMutedClass} ${beliaTheme.dividerClass}`}>
                                      {dispActiveProduct.description ||
                                        (isMs
                                          ? 'Tiada penerangan terperinci dimasukkan untuk produk ini.'
                                          : 'No detailed description provided for this product.')}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </SideDetailDrawer>
                      </div>
                    );
                  })()
                ) : (
                <GoogleWorkspaceSplitPane
                  role="belia"
                  leftSelectionScope="merchant-products"
                  mobileOpen={mobileProductPreviewOpen}
                  onMobileClose={() => setMobileProductPreviewOpen(false)}
                  mobileTitle={dispActiveProduct?.name || (isMs ? 'Produk' : 'Product')}
                  leftHeader={
                    filteredSortedProducts.length > 0 ? (
                      isProductSelectionMode ? (
                        <div className={`px-4 py-2 border-b flex items-center justify-between gap-2 text-xs font-semibold ${beliaTheme.activeMiniBtnClass} ${beliaTheme.dividerClass}`}>
                          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none animate-selection-checkbox">
                            <input
                              type="checkbox"
                              checked={allPageSelected}
                              onChange={toggleSelectAllOnPage}
                              aria-label={isMs ? 'Pilih semua produk pada halaman ini' : 'Select all products on this page'}
                              className="w-4 h-4 rounded border-slate-300 dark:border-stone-600 cursor-pointer accent-[#0B6E52] dark:accent-[#10B981]"
                            />
                            <span>{isMs ? 'Pilih Semua (Halaman Ini)' : 'Select All (This Page)'}</span>
                          </label>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="tabular-nums">
                              {selectedProductIds.length} {isMs ? 'dipilih' : 'selected'}
                            </span>
                            <button
                              type="button"
                              onClick={exitProductSelectionMode}
                              aria-label={isMs ? 'Tutup mod pilihan' : 'Exit selection mode'}
                              title={isMs ? 'Tutup mod pilihan' : 'Exit selection mode'}
                              className="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className={`px-4 py-2.5 border-b flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-stone-400 ${beliaTheme.surfaceMutedClass} ${beliaTheme.dividerClass}`}>
                          <span className="font-medium">
                            {isMs ? 'Tekan lama item untuk memilih' : 'Long press an item to select'}
                          </span>
                          <span className="font-semibold tabular-nums text-slate-600 dark:text-stone-300">
                            {filteredSortedProducts.length} {isMs ? 'produk' : 'products'}
                          </span>
                        </div>
                      )
                    ) : undefined
                  }
                  leftContent={
                    safeProducts.length === 0 ? (
                      <div className="p-10 text-center space-y-1.5">
                        <ShoppingBag className="w-9 h-9 text-slate-400 dark:text-stone-500 mx-auto mb-1" />
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-[#F4F1EA]">
                          {isMs ? 'Belum Ada Produk Disenaraikan' : 'No Products Listed Yet'}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-stone-400">
                          {isMs
                            ? 'Klik butang Tambah di atas untuk mula menyenaraikan produk anda.'
                            : 'Click the Add button above to start listing your products.'}
                        </p>
                      </div>
                    ) : filteredSortedProducts.length === 0 ? (
                      <div className="p-10 text-center space-y-2">
                        <Search className="w-8 h-8 text-slate-400 dark:text-stone-500 mx-auto" />
                        <h4 className="text-sm font-semibold text-slate-900 dark:text-[#F4F1EA]">
                          {isMs ? 'Tiada Produk Padan Dengan Carian' : 'No Matching Products Found'}
                        </h4>
                        <button
                          type="button"
                          onClick={() => {
                            setProdSearch('');
                            setProdCategoryFilter('Semua');
                            setProdStockFilter('all');
                            setProdPriceFilter('all');
                          }}
                          className={`text-xs font-semibold hover:underline cursor-pointer ${beliaTheme.accentTextClass}`}
                        >
                          {isMs ? 'Reset' : 'Reset Filters'}
                        </button>
                      </div>
                    ) : (
                      productsPagination.paginatedItems.map((prod) => {
                        const dispProd = localizeProductDisplay(prod, language);
                        const isAvailable = prod.inStock !== false;
                        const isChecked = selectedProductIds.includes(prod.id);
                        const isSelected = activeProduct?.id === prod.id;
                        const formattedPrice = `RM ${Number(prod.price || 0).toFixed(2)}`;
                        const dateStr = formatDisplayDate(
                          (prod.updatedAt || prod.createdAt || '').slice(0, 10),
                          language
                        );

                        const rowHandlers = getProductRowHandlers(prod.id, () => {
                          setSelectedProductId(prod.id);
                          setMobileProductPreviewOpen(true);
                        });
                        const highlightRow = isProductSelectionMode ? isChecked : isSelected;

                        return (
                          <div
                            key={prod.id}
                            {...rowHandlers}
                            role="button"
                            tabIndex={0}
                            aria-selected={isProductSelectionMode ? isChecked : isSelected}
                            className={`w-full text-left p-3.5 sm:px-4 flex items-start gap-3 transition-colors cursor-pointer select-none ${
                              highlightRow
                                ? getWorkspaceActiveRowClass('belia')
                                : beliaTheme.rowHoverClass
                            }`}
                          >
                            {isProductSelectionMode && (
                              <div
                                className="pt-1 shrink-0 animate-selection-checkbox"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => toggleSelectProductRow(prod.id)}
                                  aria-label={isMs ? `Pilih ${dispProd.name}` : `Select ${dispProd.name}`}
                                  className="w-4 h-4 rounded border-slate-300 dark:border-stone-600 cursor-pointer accent-[#0B6E52] dark:accent-[#10B981]"
                                />
                              </div>
                            )}
                            <ProductRowThumbnail src={prod.imageUrl} alt={dispProd.name} compact />
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className={`text-sm font-bold truncate kbelia-trim ${isSelected ? beliaTheme.accentTextClass : 'text-slate-900 dark:text-[#F4F1EA]'}`}>
                                  {dispProd.name}
                                </span>
                                <span
                                  className={`text-[11px] font-semibold shrink-0 px-2 py-0.5 rounded-lg ${
                                    isAvailable
                                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                      : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                                  }`}
                                >
                                  {isAvailable ? (isMs ? 'Tersedia' : 'In Stock') : isMs ? 'Habis Stok' : 'Out of Stock'}
                                </span>
                              </div>
                              <p className="text-xs font-medium text-slate-600 dark:text-stone-400 truncate">
                                {dispProd.category || (isMs ? 'Umum' : 'General')} &middot;{' '}
                                <span className="font-mono font-semibold text-slate-900 dark:text-[#F4F1EA]">{formattedPrice}</span>
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-stone-400 tabular-nums">
                                {isMs ? 'Dikemas kini' : 'Updated'}: {dateStr || '-'}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    )
                  }
                  leftFooter={
                    filteredSortedProducts.length > 0 ? (
                      <PaginationBar
                        variant="compact"
                        currentPage={productsPagination.currentPage}
                        totalItems={productsPagination.totalItems}
                        itemsPerPage={productsPagination.pageSize}
                        onPageChange={productsPagination.setCurrentPage}
                        onPageSizeChange={productsPagination.setPageSize}
                        itemLabel={isMs ? 'produk' : 'products'}
                      />
                    ) : undefined
                  }
                  rightContent={
                    !activeProduct || !dispActiveProduct ? (
                      <SidePreviewEmptyState
                        icon={<ShoppingBag className="w-10 h-10 text-slate-400 dark:text-stone-500" />}
                        title={isMs ? 'Tiada Produk Dipilih' : 'No Product Selected'}
                        description={
                          isMs
                            ? 'Gambar produk, harga jualan, status stok dan penerangan penuh akan dipaparkan di sini.'
                            : 'Product photo, selling price, stock status, and full description will appear here.'
                        }
                      />
                    ) : (() => {
                      const isAvailable = activeProduct.inStock !== false;
                      const formattedPrice = `RM ${Number(activeProduct.price || 0).toFixed(2)}`;
                      const dateStr = formatDisplayDate(
                        (activeProduct.updatedAt || activeProduct.createdAt || '').slice(0, 10),
                        language
                      );
                      return (
                        <div>
                          <SidePreviewHeader
                            role="belia"
                            media={<ProductRowThumbnail src={activeProduct.imageUrl} alt={dispActiveProduct.name} />}
                            title={dispActiveProduct.name}
                            status={
                              <span
                                className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold ${
                                  isAvailable
                                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                                    : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                                }`}
                              >
                                {isAvailable ? (isMs ? 'Tersedia' : 'In Stock') : isMs ? 'Habis Stok' : 'Out of Stock'}
                              </span>
                            }
                            subtitle={formattedPrice}
                            meta={
                              <>
                                <span>{dispActiveProduct.category || (isMs ? 'Umum' : 'General')}</span>
                                <span>&middot;</span>
                                <span className="tabular-nums">
                                  {isMs ? 'Dikemas kini' : 'Updated'}: {dateStr || '-'}
                                </span>
                              </>
                            }
                            actions={
                              <ActionButtonGroup
                                roleOverride="belia"
                                primaryActions={[
                                  {
                                    label: isAvailable
                                      ? isMs
                                        ? 'Habis Stok'
                                        : 'Out of Stock'
                                      : isMs
                                      ? 'Stok Ada'
                                      : 'In Stock',
                                    icon: isAvailable ? (
                                      <XCircle className="w-3.5 h-3.5" />
                                    ) : (
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                    ),
                                    tone: isAvailable ? 'secondary' : 'primary',
                                    disabled: togglingStockId === activeProduct.id,
                                    title: isAvailable
                                      ? isMs
                                        ? 'Tandakan Habis Stok'
                                        : 'Mark Out of Stock'
                                      : isMs
                                      ? 'Tandakan Stok Ada'
                                      : 'Mark In Stock',
                                    onClick: () => handleToggleProductStock(activeProduct)
                                  },
                                  {
                                    label:
                                      duplicatingProdId === activeProduct.id
                                        ? isMs
                                          ? 'Menduplikasi...'
                                          : 'Duplicating...'
                                        : isMs
                                        ? 'Duplikasi'
                                        : 'Duplicate',
                                    icon: <Copy className="w-3.5 h-3.5" />,
                                    tone: 'secondary',
                                    disabled: duplicatingProdId === activeProduct.id,
                                    title: isMs ? 'Duplikasi Produk' : 'Duplicate Product',
                                    onClick: () => handleDuplicateProduct(activeProduct)
                                  }
                                ]}
                                onEdit={() => setEditingProduct(activeProduct)}
                                editLabel={isMs ? 'Sunting Produk' : 'Edit Product'}
                                onDelete={() =>
                                  confirmDelete({
                                    itemName: dispActiveProduct.name,
                                    itemType: isMs ? 'Produk Katalog' : 'Catalog Product',
                                    onConfirm: () => handleDeleteProd(activeProduct.id)
                                  })
                                }
                                deleteLabel={isMs ? 'Padam Produk' : 'Delete Product'}
                              />
                            }
                          />

                          <div className="p-4 sm:p-5 space-y-4">
                            {/* Product Image Showcase */}
                            <div className={`rounded-xl overflow-hidden border bg-slate-50 dark:bg-zinc-900 max-h-60 flex items-center justify-center ${beliaTheme.dividerClass}`}>
                              <img
                                src={resolveMediaUrl(activeProduct.imageUrl || DEFAULT_PRODUCT_IMAGE)}
                                alt={dispActiveProduct.name}
                                width={640}
                                height={208}
                                loading="eager" decoding="sync"
                                referrerPolicy="no-referrer"
                                className="w-full h-52 object-cover"
                              />
                            </div>

                            <SidePreviewMetricsStrip
                              role="belia"
                              items={[
                                { label: isMs ? 'Harga Jualan' : 'Selling Price', value: formattedPrice, mono: true, accent: true },
                                { label: isMs ? 'Kategori' : 'Category', value: dispActiveProduct.category || (isMs ? 'Umum' : 'General') },
                                { label: isMs ? 'Tarikh Kemas Kini' : 'Updated Date', value: dateStr || '-', mono: true }
                              ]}
                            />

                            <div className="space-y-1.5">
                              <h5 className="text-xs kbelia-small-caps text-slate-500 dark:text-stone-400">
                                {isMs ? 'Penerangan Produk' : 'Product Description'}
                              </h5>
                              <div className={`p-3.5 rounded-xl border text-sm text-slate-800 dark:text-stone-200 leading-relaxed whitespace-pre-line ${beliaTheme.surfaceMutedClass} ${beliaTheme.dividerClass}`}>
                                {dispActiveProduct.description ||
                                  (isMs
                                    ? 'Tiada penerangan terperinci dimasukkan untuk produk ini.'
                                    : 'No detailed description provided for this product.')}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  }
                />
                )}
              </>
            );
          })()}
        </div>
        );
      })()}

      {/* Tab: Kiosk Cashflow Tracker */}
      {activeTab === 'cashflow' && (
        <div key="cashflow" className="mt-4 animate-dashboard-tab">
          <KioskCashflowTracker 
            kioskName={myBookings.find(b => b.status === 'approved')?.slotName || myBusiness?.businessName || (isMs ? 'Kiosk Belia' : 'Youth Kiosk')} 
          />
        </div>
      )}

      {/* Tab: User Documents Vault */}
      {activeTab === 'vault' && (
        <div key="vault" className="mt-4 animate-dashboard-tab">
          <UserDocumentsVault
            bookings={safeBookings}
            grantApplications={grantApplications}
            grantEndorsements={grantEndorsements}
            ownerName={userProfile?.fullName || user.displayName || ''}
            ownerEmail={user.email || userProfile?.email || ''}
            businessName={myBusiness?.businessName || userProfile?.businessName}
            district={myBusiness?.district || userProfile?.district}
            ssmNumber={myBusiness?.ssmNumber || userProfile?.ssmNumber}
            onViewOfferLetter={(b) => onViewOfferLetter && onViewOfferLetter(b)}
            onOpenTenancyAgreement={(b) => onOpenTenancyAgreement && onOpenTenancyAgreement(b)}
            onOpenVerification={(ref) => onOpenVerification && onOpenVerification(ref)}
          />
        </div>
      )}

      {/* Tab: Dedicated Status & Documents View */}
      {activeTab === 'applications' && (
        <div key="applications" className="mt-4 space-y-4 animate-dashboard-tab">
          {/* 1. Kiosk Rentals */}
          <div className={`rounded-2xl border overflow-hidden ${beliaTheme.surfaceClass}`}>
            <div className={`px-5 py-3.5 border-b flex items-center justify-between gap-3 ${beliaTheme.dividerClass}`}>
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-[#F4F1EA]">
                <Building2 className={`w-4 h-4 ${beliaTheme.accentTextClass}`} />
                <span>{isMs ? 'Permohonan Kiosk' : 'Kiosk Applications'}</span>
              </div>
              {onOpenBookingTab && (
                <button
                  type="button"
                  onClick={() => onOpenBookingTab(safeBookings.some((b) => b.status === 'pending' || b.status === 'approved') ? 'manage' : 'book')}
                  className={beliaTheme.compactSecondaryButtonClass}
                >
                  {isMs ? 'Urus Kiosk' : 'Manage Kiosk'}
                </button>
              )}
            </div>
            <div className={`divide-y ${beliaTheme.dividerClass}`}>
              {safeBookings.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-500 dark:text-stone-400">
                  {isMs ? 'Tiada rekod tempahan kiosk.' : 'No kiosk booking records.'}
                </div>
              ) : (
                safeBookings.map((b) => {
                  const isOperational = b.status === 'approved' && Boolean(b.tenancySigned) && b.paymentStatus === 'paid';
                  const statusLabel = isOperational
                    ? (isMs ? 'Aktif' : 'Active')
                    : b.status === 'approved'
                    ? (isMs ? 'Ditempah' : 'Reserved')
                    : b.status === 'pending'
                    ? (isMs ? 'Diproses' : 'In Review')
                    : (isMs ? 'Batal' : 'Cancelled');
                  return (
                    <div key={b.id} className="p-4 sm:px-5 flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-slate-900 dark:text-[#F4F1EA]">
                          {b.slotCode} · {b.slotName}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-stone-400">
                          {b.businessName} · {b.durationMonths} {isMs ? 'Bulan' : 'Months'}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-zinc-700 text-xs font-bold">
                          {statusLabel}
                        </span>
                        {b.status === 'approved' && !b.tenancySigned && onOpenTenancyAgreement && (
                          <button
                            type="button"
                            onClick={() => onOpenTenancyAgreement(b)}
                            className={beliaTheme.compactPrimaryButtonClass}
                          >
                            <PenTool className="w-3.5 h-3.5" />
                            <span>{isMs ? 'Perjanjian' : 'Sign'}</span>
                          </button>
                        )}
                        {b.status === 'approved' && onViewOfferLetter && (
                          <button
                            type="button"
                            onClick={() => onViewOfferLetter(b)}
                            className={beliaTheme.compactSecondaryButtonClass}
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>{isMs ? 'Surat Tawaran' : 'Offer Letter'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* 2. Grants */}
          <div className={`rounded-2xl border overflow-hidden ${beliaTheme.surfaceClass}`}>
            <div className={`px-5 py-3.5 border-b flex items-center justify-between gap-3 ${beliaTheme.dividerClass}`}>
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-[#F4F1EA]">
                <Award className={`w-4 h-4 ${beliaTheme.accentTextClass}`} />
                <span>{isMs ? 'Permohonan Geran' : 'Grant Applications'}</span>
              </div>
            </div>
            <div className={`divide-y ${beliaTheme.dividerClass}`}>
              {grantApplications.filter((g) => g.status !== 'cancelled').length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-500 dark:text-stone-400">
                  {isMs ? 'Tiada permohonan geran aktif.' : 'No active grant applications.'}
                </div>
              ) : (
                grantApplications
                  .filter((g) => g.status !== 'cancelled')
                  .map((g) => (
                    <div key={g.id} className="p-4 sm:px-5 flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-slate-900 dark:text-[#F4F1EA]">{g.programTitle}</div>
                        <div className="text-xs text-slate-600 dark:text-stone-400 tabular-nums">
                          {g.grantAmount || g.amount} · SSM {g.ssmNumber}
                          {g.disbursementRef ? ` · ${isMs ? 'Ruj:' : 'Ref:'} ${g.disbursementRef}` : ''}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-zinc-700 text-xs font-bold">
                        {g.disbursementStatus === 'disbursed'
                          ? (isMs ? 'Dana Disalur' : 'Disbursed')
                          : g.status === 'revision_required'
                          ? (isMs ? 'Perlu Baiki' : 'Revision')
                          : g.status === 'approved'
                          ? (isMs ? 'Lulus' : 'Approved')
                          : g.status === 'rejected'
                          ? (isMs ? 'Ditolak' : 'Rejected')
                          : (isMs ? 'Diproses' : 'In Review')}
                      </span>
                    </div>
                  ))
              )}
            </div>
          </div>

          {/* 3. Mentorship */}
          <div className={`rounded-2xl border overflow-hidden ${beliaTheme.surfaceClass}`}>
            <div className={`px-5 py-3.5 border-b flex items-center justify-between gap-3 ${beliaTheme.dividerClass}`}>
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-[#F4F1EA]">
                <Calendar className={`w-4 h-4 ${beliaTheme.accentTextClass}`} />
                <span>{isMs ? 'Sesi Bimbingan Mentor' : 'Mentorship Sessions'}</span>
              </div>
              {onOpenMentorshipClinic && (
                <button
                  type="button"
                  onClick={onOpenMentorshipClinic}
                  className={beliaTheme.compactPrimaryButtonClass}
                >
                  {isMs ? '+ Tempah Sesi' : '+ Book Session'}
                </button>
              )}
            </div>
            <div className={`divide-y ${beliaTheme.dividerClass}`}>
              {safeMentorships.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-500 dark:text-stone-400">
                  {isMs ? 'Belum ada sesi mentor ditempah.' : 'No mentorship sessions booked.'}
                </div>
              ) : (
                safeMentorships.map((m) => (
                  <div key={m.id} className="p-4 sm:px-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-slate-900 dark:text-[#F4F1EA]">
                        {m.mentorName || (isMs ? 'Panel Mentor K-Belia' : 'K-Belia Mentor')}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-stone-400 tabular-nums">
                        {localizeMentorshipMode(m.mode, language)} · {formatDisplayDate(m.preferredDate, language)}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-zinc-700 text-xs font-bold">
                      {m.status === 'completed'
                        ? (isMs ? 'Selesai' : 'Completed')
                        : m.status === 'confirmed'
                        ? (isMs ? 'Disahkan' : 'Confirmed')
                        : (isMs ? 'Menunggu' : 'Pending')}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Digital Card & QR Promo */}
      {activeTab === 'card' && (() => {
        const cardRef = myBusiness?.ssmNumber || userProfile?.ssmNumber || myBusiness?.id || user.uid;
        const bizTitle = myBusiness?.businessName || (isMs ? 'Usaha Niaga Belia' : 'Youth Business');
        const qrPayload = buildBusinessQrPayload(cardRef, bizTitle);
        const handlePrintBusinessCard = () => {
          const qrSvg = generateQrSvgString(qrPayload, {
            size: 112,
            darkColor: '#0F172A',
            includeMonogram: true,
            monogramText: 'KB'
          });
          const checksum = computeIntegrityChecksum(cardRef);
          const html = `<!DOCTYPE html><html lang="ms"><head><meta charset="utf-8" /><title>Kad Profil Perniagaan - ${escapeHtml(bizTitle)}</title><style>@page{size:A4 portrait;margin:14mm;}*{box-sizing:border-box;}body{font-family:system-ui,-apple-system,sans-serif;color:#0F172A;background:#FFF;margin:0;padding:18px;}.document-page{max-width:740px;margin:0 auto;border:3.5px solid #1E3A8A;padding:5px;}.inner{border:1.5px solid #B45309;padding:28px;position:relative;}.hdr{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #1E3A8A;padding-bottom:14px;margin-bottom:20px;}.tbl{width:100%;border-collapse:collapse;margin:16px 0;font-size:13px;}.tbl th{background:#F8FAFC;border:1px solid #CBD5E1;padding:9px 12px;text-align:left;width:36%;}.tbl td{border:1px solid #CBD5E1;padding:9px 12px;}.digital-seal-stamp{width:82px;height:82px;border:2px solid #1E3A8A;border-radius:50%;padding:3px;display:flex;align-items:center;justify-content:center;transform:rotate(-6deg);}.digital-seal-inner{width:100%;height:100%;border:1px dashed #B45309;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;}.seal-top{font-size:6.5px;font-weight:800;color:#1E3A8A;}.seal-mid{font-size:9px;font-weight:900;color:#B45309;margin:2px 0;}.seal-bot{font-size:6px;font-weight:700;color:#475569;}</style></head><body><div class="document-page"><div class="inner"><div class="hdr"><div style="display:flex;gap:12px;align-items:center;">${buildKbeliaCrestSvg(44)}<div><div style="font-size:10px;font-weight:800;color:#B45309;letter-spacing:1.2px;">KAD PROFIL DIGITAL USAHAWAN K-BELIA</div><div style="font-size:19px;font-weight:900;color:#0F172A;margin-top:2px;">${escapeHtml(bizTitle)}</div><div style="font-size:12px;color:#475569;">${escapeHtml(myBusiness?.tagline || 'Komuniti Usahawan Belia Kelantan')}</div></div></div><div style="text-align:right;font-family:monospace;font-size:11px;"><strong>RUJUKAN</strong><br/>${escapeHtml(cardRef)}</div></div><table class="tbl"><tr><th>Pemilik Perniagaan</th><td><strong>${escapeHtml(userProfile?.fullName || user.displayName || 'Usahawan Belia')}</strong></td></tr><tr><th>Lokasi Operasi</th><td>${escapeHtml(myBusiness?.district || 'Kota Bharu')}, Negeri Kelantan</td></tr><tr><th>Kategori Sektor</th><td>${escapeHtml(localizeBusinessCategory(myBusiness?.category, 'ms'))}</td></tr><tr><th>Nombor WhatsApp</th><td>${escapeHtml(myBusiness?.whatsapp || userProfile?.phone || '-')}</td></tr><tr><th>Nombor Pendaftaran SSM</th><td>${escapeHtml(myBusiness?.ssmNumber || userProfile?.ssmNumber || 'Dalam Kemas Kini')}</td></tr></table><div style="display:flex;justify-content:space-between;align-items:center;border-top:2px solid #CBD5E1;padding-top:16px;margin-top:16px;"><div style="display:flex;align-items:center;gap:14px;"><div style="padding:4px;border:1px solid #CBD5E1;background:#FFF;">${qrSvg}</div><div style="font-size:11px;color:#475569;line-height:1.45;"><strong style="color:#1E3A8A;">IMBAS KOD QR PENGESAHAN</strong><br/>Sahkan profil perniagaan berdaftar di Portal K-Belia.<br/><span style="font-family:monospace;color:#0F172A;">DIGEST: ${checksum}</span></div></div>${buildDigitalSealHtml('BERDAFTAR')}</div></div></div></body></html>`;
          void openAndPrintDocument(html, `Kad_Profil_${bizTitle.replace(/\s+/g, '_')}`);
        };

        return (
        <div key="card" className="mt-4 animate-dashboard-tab">
          <div className={`relative overflow-hidden rounded-2xl border transition-colors ${beliaTheme.surfaceClass}`}>
            <div className={`grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x ${beliaTheme.dividerClass}`}>
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between items-center text-center space-y-5">
                <div className={`inline-flex items-center justify-center gap-1.5 text-xs font-semibold mx-auto ${beliaTheme.accentTextClass}`}>
                  <QrCode className="w-3.5 h-3.5" />
                  <span>{isMs ? 'Kad Digital Perniagaan' : 'Digital Business Card'}</span>
                </div>

                <div className="space-y-4 w-full">
                  <div className={`w-32 h-32 sm:w-36 sm:h-36 rounded-2xl mx-auto border overflow-hidden shadow-xs ${beliaTheme.dividerClass} ${beliaTheme.surfaceMutedClass}`}>
                    <PortalImage
                      src={
                        myBusiness?.logoUrl && !isLegacyAvatarUrl(myBusiness.logoUrl)
                          ? myBusiness.logoUrl
                          : user.photoURL && !isLegacyAvatarUrl(user.photoURL)
                            ? user.photoURL
                            : getUniqueDemoAvatarUrl({
                                id: myBusiness?.ownerId || user.uid,
                                fullName: myBusiness?.ownerName || userProfile?.fullName || 'Usahawan',
                                role: 'user'
                              })
                      }
                      alt={myBusiness?.businessName || (isMs ? 'Logo Perniagaan' : 'Business Logo')}
                      fallbackType="business"
                      fallbackLabel={myBusiness?.businessName || userProfile?.fullName || 'KB'}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#F4F1EA] tracking-tight">
                    {bizTitle}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-stone-400 font-medium">
                    {myBusiness?.tagline || (isMs ? 'Komuniti Usahawan Belia Kelantan' : 'Kelantan Youth Entrepreneur Community')}
                  </p>
                </div>

                <QrCodeGraphic
                  value={qrPayload}
                  size={136}
                  caption={isMs ? 'KOD QR PROFIL NIAGA' : 'BUSINESS PROFILE QR'}
                  subcaption={cardRef}
                  showDownloadButton
                  downloadFileName={`QR_Profil_${bizTitle.replace(/\s+/g, '_')}.png`}
                  downloadLabelBottom={bizTitle.toUpperCase()}
                />

                <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handlePrintBusinessCard}
                    className={`w-full py-2.5 px-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${beliaTheme.secondaryButtonClass}`}
                  >
                    <Printer className="w-4 h-4" />
                    <span>{isMs ? 'Cetak Kad' : 'Print Card'}</span>
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      isMs
                        ? `Sokong perniagaan ${bizTitle} di Portal K-Belia Kelantan: ${qrPayload}`
                        : `Support ${bizTitle} on the K-Belia Kelantan Portal: ${qrPayload}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full py-2.5 px-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${beliaTheme.primaryButtonClass}`}
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
                <div>
                  <h4 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-[#F4F1EA] tracking-tight mb-3">
                    {isMs ? 'Butiran Ringkas Perniagaan' : 'Business Summary Details'}
                  </h4>
                  <div className={`divide-y border-y text-sm ${beliaTheme.dividerClass}`}>
                    <div className="py-3 flex items-center justify-between gap-4">
                      <span className="text-slate-600 dark:text-stone-400">
                        {isMs ? 'Lokasi Operasi' : 'Operating District'}
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-[#F4F1EA]">
                        {myBusiness?.district || 'Kota Bharu'}
                      </span>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-4">
                      <span className="text-slate-600 dark:text-stone-400">
                        {isMs ? 'Kategori' : 'Category'}
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-[#F4F1EA]">
                        {localizeBusinessCategory(myBusiness?.category, language)}
                      </span>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-4">
                      <span className="text-slate-600 dark:text-stone-400">
                        {isMs ? 'Nombor WhatsApp' : 'WhatsApp Number'}
                      </span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-[#F4F1EA] tabular-nums">
                        {myBusiness?.whatsapp || userProfile?.phone || '-'}
                      </span>
                    </div>
                    <div className="py-3 flex items-center justify-between gap-4">
                      <span className="text-slate-600 dark:text-stone-400">
                        {isMs ? 'Status Pendaftaran ' : 'Registration Status '}
                        <span className="kbelia-acro">SSM</span>
                      </span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-[#F4F1EA] tabular-nums">
                        {(myBusiness?.ssmNumber || userProfile?.ssmNumber) ? (
                          <MiddleTruncate
                            text={myBusiness?.ssmNumber || userProfile?.ssmNumber || ''}
                            startChars={9}
                            endChars={5}
                          />
                        ) : (
                          isMs ? 'Sedang Dikemas Kini' : 'Updating'
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <div className={`pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-slate-600 dark:text-stone-400 kbelia-prose`}>
                  <AcronymText
                    text={
                      isMs
                        ? 'Maklumat pada kad ini diselaraskan terus daripada profil perniagaan anda.'
                        : 'Details on this card are synced directly from your business profile.'
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer shrink-0 ${beliaTheme.secondaryButtonClass}`}
                  >
                    {isMs ? 'Ubah Profil' : 'Edit Profile'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        );
      })()}

      {/* Edit Product Modal */}
      <EditProductModal
        isOpen={Boolean(editingProduct)}
        product={editingProduct}
        onClose={() => setEditingProduct(null)}
        onSaved={(updated) => {
          setEditingProduct(null);
          const dispName = localizeProductDisplay(updated, language).name;
          setMessage({
            type: 'success',
            text: isMs
              ? `Maklumat produk “${dispName}” berjaya dikemaskini.`
              : `Product “${dispName}” updated successfully.`
          });
          showToast(
            isMs ? `Produk “${dispName}” berjaya dikemaskini.` : `Product “${dispName}” updated successfully.`,
            'success'
          );
          onRefresh();
        }}
      />
    </div>
  );
};
