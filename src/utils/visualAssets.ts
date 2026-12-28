import { B2BListing, BusinessListing, CapsuleBooking, CapsuleSlot, PortalMediaItem, YouthProgram } from '../types';
import kioskKosongRetailFnbImg from '../assets/images/kiosk_kosong_retail_fnb_1796297004629.jpg';
import kioskKosongServisInfoImg from '../assets/images/kiosk_kosong_servis_info_1796297005198.jpg';
import kioskKosongPameranPopupImg from '../assets/images/kiosk_kosong_pameran_popup_1796297006399.jpg';
import kioskKosongAgroSegarImg from '../assets/images/kiosk_kosong_agro_segar_1796297007220.jpg';
import avatarBeliaAisyahImg from '../assets/images/avatar_belia_aisyah_pastel_1796297148278.jpg';
import avatarBeliaFaizulImg from '../assets/images/avatar_belia_faizul_pastel_1796297149214.jpg';
import avatarBeliaDanielImg from '../assets/images/avatar_belia_daniel_pastel_1796297150011.jpg';
import avatarBeliaMeiImg from '../assets/images/avatar_belia_mei_pastel_1796297150388.jpg';
import avatarMentorHarunImg from '../assets/images/avatar_mentor_harun_pastel_1796297150485.jpg';
import avatarMentorSalmaImg from '../assets/images/avatar_mentor_salma_pastel_1796297151157.jpg';
import portraitMentorKhairulImg from '../assets/images/portrait_mentor_khairul_1796906137716.jpg';
import portraitMentorNorazilaImg from '../assets/images/portrait_mentor_norazila_1796906137992.jpg';
import portraitMentorZulkarnainImg from '../assets/images/portrait_mentor_zulkarnain_1796906138244.jpg';
import portraitMentorFarahImg from '../assets/images/portrait_mentor_farah_1796906138606.jpg';
import portraitMentorShahrilImg from '../assets/images/portrait_mentor_shahril_1796906138471.jpg';
import cleanKopiNissemImg from '../assets/images/clean_kopi_nissem.jpg';
import cleanBatikCantingImg from '../assets/images/clean_batik_canting_1796391008475.jpg';
import cleanMaduKelulutImg from '../assets/images/clean_madu_kelulut_1796391007469.jpg';
import {
  createUniqueAvatarSvgDataUrl,
  isUniqueGeneratedSvgUrl,
  uniquePortraitBeliaFImg,
  uniquePortraitBeliaMImg
} from './uniqueVisualGenerator';
import cleanMentorSessionImg from '../assets/images/clean_mentor_session_1796391008731.jpg';
import cleanBazarKomunitiImg from '../assets/images/clean_bazar_komuniti_1796391010278.jpg';
import cleanSambalPesImg from '../assets/images/clean_sambal_pes_1796391007273.jpg';
import cleanKrafArtisanImg from '../assets/images/clean_kraf_artisan_1796391009959.jpg';
import b2bKopiSangaiImg from '../assets/images/b2b_kopi_sangai_1794660276406.jpg';
import b2bBatikSeragamImg from '../assets/images/b2b_batik_seragam_1794660276746.jpg';

export const DEFAULT_KIOSK_IMAGE = kioskKosongRetailFnbImg;
export const STUDIO_KIOSK_IMAGE = kioskKosongServisInfoImg;

// Clean empty category aliases kept exported for existing callers
export const kioskAgrotekImg = kioskKosongAgroSegarImg;
export const kioskKrafBatikImg = kioskKosongPameranPopupImg;
export const kioskKulinariImg = kioskKosongRetailFnbImg;
export const kioskKapsulHidupImg = kioskKosongRetailFnbImg;

// Clean text-free aliases replacing legacy text-overlay images
export const programGeranInkubasiImg = cleanMentorSessionImg;
export const acaraKarnivalBeliaImg = cleanBazarKomunitiImg;
export const ruangNiagaBannerImg = cleanBazarKomunitiImg;
export const b2bSambalPesImg = cleanSambalPesImg;
export const kopiNissemHidupImg = cleanKopiNissemImg;
export const batikCantingHidupImg = cleanBatikCantingImg;
export const maduKelulutHidupImg = cleanMaduKelulutImg;
export const mentorKlinikHidupImg = cleanMentorSessionImg;
export const previewPortalHidupImg = cleanBazarKomunitiImg;

export {
  kioskKosongRetailFnbImg,
  kioskKosongServisInfoImg,
  kioskKosongPameranPopupImg,
  kioskKosongAgroSegarImg,
  avatarBeliaAisyahImg,
  avatarBeliaFaizulImg,
  avatarBeliaDanielImg,
  avatarBeliaMeiImg,
  avatarMentorHarunImg,
  avatarMentorSalmaImg,
  portraitMentorKhairulImg,
  portraitMentorNorazilaImg,
  portraitMentorZulkarnainImg,
  portraitMentorFarahImg,
  portraitMentorShahrilImg,
  cleanKopiNissemImg,
  cleanBatikCantingImg,
  cleanMaduKelulutImg,
  cleanMentorSessionImg,
  cleanBazarKomunitiImg,
  cleanSambalPesImg,
  cleanKrafArtisanImg,
  b2bKopiSangaiImg,
  b2bBatikSeragamImg
};

function inferFemaleFromName(name?: string): boolean {
  return /\b(binti|bt|siti|nur|nurul|syafiqah|aminah|izzah|farah|aisyah|puan|cik|aina|nadia|hajar|wani|farisha|anis|nadhirah|balqis|husna|sofia|syahirah|hazirah|mardiah|norazila|rosmawati|fazlin|iman|khadijah|mariam|afiqah|izyan|zulaikha|huda|mei|chloe|jessica)\b/i.test(
    name || ''
  );
}

/**
 * Returns a 100% unique lightweight editorial monogram SVG avatar seeded by
 * user ID, full name, gender, and role so no two accounts ever share an avatar.
 */
export function createUniqueMinimalPortraitDataUrl(options: {
  id?: string;
  fullName?: string;
  gender?: 'M' | 'F';
  role?: 'user' | 'mentor' | 'admin';
}): string {
  return createUniqueAvatarSvgDataUrl(options);
}

export const FLAGSHIP_AVATAR_BY_ID: Record<string, string> = {
  'demo-tenant-1': avatarBeliaFaizulImg,
  'demo-tenant-2': avatarBeliaAisyahImg,
  'demo-tenant-3': avatarBeliaDanielImg,
  'belia-04': avatarBeliaMeiImg,
  'belia-05': uniquePortraitBeliaMImg,
  'belia-06': uniquePortraitBeliaFImg,
  'mentor-1': avatarMentorHarunImg,
  'user-mentor-1': avatarMentorHarunImg,
  'mentor-2': avatarMentorSalmaImg,
  'user-mentor-2': avatarMentorSalmaImg,
  'mentor-3': portraitMentorKhairulImg,
  'user-mentor-3': portraitMentorKhairulImg,
  'mentor-4': portraitMentorNorazilaImg,
  'user-mentor-4': portraitMentorNorazilaImg,
  'mentor-5': portraitMentorZulkarnainImg,
  'user-mentor-5': portraitMentorZulkarnainImg,
  'mentor-6': portraitMentorFarahImg,
  'user-mentor-6': portraitMentorFarahImg,
  'mentor-7': portraitMentorShahrilImg,
  'user-mentor-7': portraitMentorShahrilImg
};

export function getUniqueDemoAvatarUrl(info: {
  id?: string;
  fullName?: string;
  gender?: 'M' | 'F';
  role?: 'user' | 'mentor' | 'admin';
}): string {
  const cleanId = (info.id || '').trim();
  if (cleanId && FLAGSHIP_AVATAR_BY_ID[cleanId]) {
    return FLAGSHIP_AVATAR_BY_ID[cleanId];
  }
  return createUniqueMinimalPortraitDataUrl(info);
}

export interface MediaCatalogEntry {
  id: string;
  title: string;
  detailCaption: string;
  category: PortalMediaItem['category'];
  sourceUrl: string;
  aliases?: string[];
}

export const PORTAL_MEDIA_CATALOG: MediaCatalogEntry[] = [
  {
    id: 'media-kopi-nissem-clean',
    title: "Kopi Nissem Latte D'Kelate",
    detailCaption: 'Kopi espresso bersama susu segar dan nisan kelapa asli di kiosk belia Bachok',
    category: 'product',
    sourceUrl: cleanKopiNissemImg,
    aliases: [
      'media-kopi-nissem-hidup',
      '/assets/generated/kopi_nissem_melaka.jpg',
      '/src/assets/images/kopi_nissem_hidup_1796218439377.jpg'
    ]
  },
  {
    id: 'media-batik-canting-clean',
    title: 'Batik Belia Kontemporari Kota Bharu',
    detailCaption: 'Kain batik canting sutera lukis tangan bermotif geometri moden Kelantan',
    category: 'product',
    sourceUrl: cleanBatikCantingImg,
    aliases: [
      'media-batik-canting-hidup',
      '/assets/generated/batik_canting_kelantan.jpg',
      '/src/assets/images/batik_canting_hidup_1796218439400.jpg'
    ]
  },
  {
    id: 'media-madu-kelulut-clean',
    title: 'Madu Kelulut Rimba Pergau Asli',
    detailCaption: 'Botol kaca madu kelulut asli dari ladang agrotek Jeli',
    category: 'product',
    sourceUrl: cleanMaduKelulutImg,
    aliases: [
      'media-madu-kelulut-hidup',
      '/assets/generated/madu_kelulut_rimba.jpg',
      '/src/assets/images/madu_kelulut_hidup_1796218441057.jpg'
    ]
  },
  {
    id: 'media-kiosk-retail-fnb',
    title: 'Kiosk Kosong Jenis Retail & F&B',
    detailCaption: 'Unit kiosk kosong kemasan kayu & tingkap servis untuk perniagaan makanan, minuman dan runcit',
    category: 'kiosk',
    sourceUrl: kioskKosongRetailFnbImg,
    aliases: [
      'media-kiosk-kapsul-hidup',
      'media-kiosk-kulinari-pm',
      '/assets/generated/kiosk_modular_kbelia.jpg',
      '/src/assets/images/kiosk_kapsul_hidup_1796218442316.jpg',
      '/src/assets/images/kiosk_kulinari_pasirmas_1794628835967.jpg'
    ]
  },
  {
    id: 'media-kiosk-servis-info',
    title: 'Kiosk Kosong Jenis Information Services & Digital',
    detailCaption: 'Pod kaca & aluminium kosong moden untuk pusat maklumat, studio digital dan konsultasi belia',
    category: 'kiosk',
    sourceUrl: kioskKosongServisInfoImg,
    aliases: [
      'media-kiosk-studio-kb',
      '/assets/generated/kiosk_modular_kbelia_1793924253417.jpg'
    ]
  },
  {
    id: 'media-kiosk-pameran-popup',
    title: 'Kiosk Kosong Jenis Pop-up Exhibition & Kraf',
    detailCaption: 'Pavilion pameran kaca gelangsar kosong untuk galeri kraf, tekstil dan acara pop-up belia',
    category: 'kiosk',
    sourceUrl: kioskKosongPameranPopupImg,
    aliases: [
      'media-kiosk-kraf-tumpat',
      '/src/assets/images/kiosk_kraf_batik_tumpat_1794628835744.jpg'
    ]
  },
  {
    id: 'media-kiosk-agro-segar',
    title: 'Kiosk Kosong Jenis Agro & Produk Segar',
    detailCaption: 'Unit kiosk kosong berbingkai hijau sage & kayu untuk jualan agrotek serta hasil tempatan',
    category: 'kiosk',
    sourceUrl: kioskKosongAgroSegarImg,
    aliases: [
      'media-kiosk-agrotek-jeli',
      '/src/assets/images/kiosk_agrotek_jeli_1794628835515.jpg'
    ]
  },
  {
    id: 'media-mentor-klinik-clean',
    title: 'Klinik Bimbingan Mentor Usahawan K-Belia',
    detailCaption: 'Sesi semakan buku tunai, pembungkusan produk dan permohonan geran bersama mentor',
    category: 'mentor',
    sourceUrl: cleanMentorSessionImg,
    aliases: [
      'media-mentor-klinik-hidup',
      '/src/assets/images/mentor_klinik_hidup_1796218442784.jpg'
    ]
  },
  {
    id: 'media-produk-akok',
    title: 'Akok Kedut Tradisional Kelantan',
    detailCaption: 'Akok bakar segar berkedut menggunakan telur itik dan nisan kampung',
    category: 'product',
    sourceUrl: '/assets/generated/akok_kelantan_tradisi.jpg'
  },
  {
    id: 'media-produk-keropok',
    title: 'Keropok Lekor Rangup Tok Bali',
    detailCaption: 'Keropok lekor ikan tamban segar vakum siap goreng berserta sos pencicah',
    category: 'product',
    sourceUrl: '/assets/generated/keropok_lekor_kelantan.jpg'
  },
  {
    id: 'media-produk-kraf-clean',
    title: 'Kraf Anyaman & Produk Warisan Kelantan',
    detailCaption: 'Kraf warisan Kelantan buatan tangan belia Tumpat dan Kota Bharu',
    category: 'product',
    sourceUrl: cleanKrafArtisanImg,
    aliases: [
      'media-produk-wau',
      '/assets/generated/wau_bulan_kelantan.jpg',
      '/src/assets/images/kbelia_hero_kiosk_artisan_1795363091257.jpg'
    ]
  },
  {
    id: 'media-produk-delights',
    title: 'Hidangan & Produk Usahawan Kelantan',
    detailCaption: 'Koleksi menu artisan makanan, pastri dan produk usahawan muda',
    category: 'business',
    sourceUrl: '/assets/generated/product_kelantan_delights_1793924253401.jpg'
  },
  {
    id: 'media-banner-bazar-clean',
    title: 'Hab Niaga & Bazar Usahawan Belia Kelantan',
    detailCaption: 'Panorama pusat transformasi perniagaan belia Kelantan',
    category: 'business',
    sourceUrl: cleanBazarKomunitiImg,
    aliases: [
      'media-banner-landmark',
      '/assets/generated/banner_kelantan_landmark_1793924253242.jpg',
      '/src/assets/images/kbelia_community_hub_1795363091755.jpg'
    ]
  },
  {
    id: 'media-program-geran-clean',
    title: 'Program Geran & Inkubasi Belia Kelantan',
    detailCaption: 'Skim pembiayaan mikro, subsidi sewaan kiosk dan bimbingan keusahawanan belia',
    category: 'program',
    sourceUrl: cleanMentorSessionImg,
    aliases: [
      'media-program-geran',
      '/src/assets/images/program_geran_inkubasi_1794628836100.jpg'
    ]
  },
  {
    id: 'media-acara-karnival-clean',
    title: 'Karnival & Ekspo Usahawan Belia Kelantan',
    detailCaption: 'Tapak gerai jualan, sesi pemadanan rakan niaga dan pembentangan produk belia',
    category: 'event',
    sourceUrl: cleanBazarKomunitiImg,
    aliases: [
      'media-acara-karnival',
      '/src/assets/images/acara_karnival_belia_1794628836704.jpg'
    ]
  },
  {
    id: 'media-b2b-ruang-niaga-clean',
    title: 'Jaringan Ruang Niaga B2B Belia',
    detailCaption: 'Platform pemadanan pembekal bahan mentah dan tempahan borong antara usahawan',
    category: 'b2b',
    sourceUrl: cleanBazarKomunitiImg,
    aliases: [
      'media-b2b-ruang-niaga',
      '/src/assets/images/ruang_niaga_banner_1794660276016.jpg'
    ]
  },
  {
    id: 'media-b2b-kopi',
    title: 'Bekalan Biji Kopi Sangai Tempatan',
    detailCaption: 'Permintaan dan bekalan mingguan biji kopi premium untuk kiosk minuman belia',
    category: 'b2b',
    sourceUrl: b2bKopiSangaiImg
  },
  {
    id: 'media-b2b-sambal-clean',
    title: 'Pes Masakan & Sambal Siap Pek Kiosk',
    detailCaption: 'Pek borong sambal bilis dan pes masakan Pantai Timur untuk rakan kiosk',
    category: 'b2b',
    sourceUrl: cleanSambalPesImg,
    aliases: [
      'media-b2b-sambal',
      '/src/assets/images/b2b_sambal_pes_1794660276429.jpg'
    ]
  },
  {
    id: 'media-b2b-batik',
    title: 'Seragam Batik & Totebag Korporat Belia',
    detailCaption: 'Tempahan borong apron kiosk, kemeja pasukan dan cenderamata batik Kelantan',
    category: 'b2b',
    sourceUrl: b2bBatikSeragamImg
  },
  {
    id: 'media-avatar-belia-faizul',
    title: 'Potret Demo Usahawan Ahmad Faizul',
    detailCaption: 'Potret studio ringkas berlatar satu warna hijau sage lembut',
    category: 'avatar',
    sourceUrl: avatarBeliaFaizulImg,
    aliases: ['/assets/generated/avatar_youth_male_1793924250192.jpg']
  },
  {
    id: 'media-avatar-belia-aisyah',
    title: 'Potret Demo Usahawan Nur Syafiqah',
    detailCaption: 'Potret studio ringkas berlatar satu warna gading lembut',
    category: 'avatar',
    sourceUrl: avatarBeliaAisyahImg,
    aliases: ['/assets/generated/avatar_youth_female_1793924250745.jpg']
  },
  {
    id: 'media-avatar-belia-daniel',
    title: 'Potret Demo Usahawan Muhammad Harith',
    detailCaption: 'Potret studio ringkas berlatar satu warna biru kelabu lembut',
    category: 'avatar',
    sourceUrl: avatarBeliaDanielImg,
    aliases: ['/assets/generated/usahawan_belia_lelaki.jpg']
  },
  {
    id: 'media-avatar-belia-mei',
    title: 'Potret Demo Usahawan Siti Aishah',
    detailCaption: 'Potret studio ringkas berlatar satu warna batu lembut',
    category: 'avatar',
    sourceUrl: avatarBeliaMeiImg,
    aliases: ['/assets/generated/usahawan_belia_wanita.jpg']
  },
  {
    id: 'media-avatar-mentor-harun',
    title: 'Potret Demo Mentor Prof. Madya Dr. Wan Azhar',
    detailCaption: 'Potret studio mentor berlatar satu warna kelabu lembut',
    category: 'avatar',
    sourceUrl: avatarMentorHarunImg,
    aliases: ['/assets/generated/avatar_mentor_umk_1793924250411.jpg']
  },
  {
    id: 'media-avatar-mentor-salma',
    title: 'Potret Demo Mentor Puan Siti Aminah',
    detailCaption: 'Potret studio mentor berlatar satu warna pasir lembut',
    category: 'avatar',
    sourceUrl: avatarMentorSalmaImg,
    aliases: ['/assets/generated/avatar_admin_kelantan_1793924251898.jpg']
  }
];

const sourceToMediaIdMap = new Map<string, string>();
const mediaIdToSourceMap = new Map<string, string>();
for (const entry of PORTAL_MEDIA_CATALOG) {
  sourceToMediaIdMap.set(entry.sourceUrl, entry.id);
  mediaIdToSourceMap.set(entry.id, entry.sourceUrl);
  entry.aliases?.forEach((alias) => {
    sourceToMediaIdMap.set(alias, entry.id);
  });
}

const LEGACY_KIOSK_IMAGE_KEYWORDS = [
  'kiosk_kapsul_hidup',
  'kiosk_agrotek_jeli',
  'kiosk_kraf_batik_tumpat',
  'kiosk_kulinari_pasirmas',
  'kiosk_modular_kbelia',
  'madu_kelulut_rimba',
  'wau_bulan_kelantan',
  'keropok_lekor_kelantan'
];

const LEGACY_AVATAR_IMAGE_KEYWORDS = [
  'avatar_youth_male_1793924250192',
  'avatar_youth_female_1793924250745',
  'usahawan_belia_lelaki',
  'usahawan_belia_wanita',
  'avatar_mentor_umk_1793924250411',
  'avatar_admin_kelantan_1793924251898'
];

export const isLegacyAvatarUrl = (url?: string): boolean => {
  if (!url) return false;
  const trimmed = url.trim();
  if (isUniqueGeneratedSvgUrl(trimmed)) return false;
  if (trimmed.startsWith('data:image/svg+xml')) return true;
  return LEGACY_AVATAR_IMAGE_KEYWORDS.some((key) => trimmed.includes(key));
};

const hydratedDataUrlByMediaId = new Map<string, string>();
const hydratedMetaByMediaId = new Map<string, PortalMediaItem>();
const mediaCacheListeners = new Set<() => void>();

export function setPortalMediaCache(items: PortalMediaItem[]) {
  let changed = false;
  for (const item of items) {
    if (!item?.id || !item.dataUrl) continue;
    if (hydratedDataUrlByMediaId.get(item.id) !== item.dataUrl) {
      hydratedDataUrlByMediaId.set(item.id, item.dataUrl);
      changed = true;
    }
    hydratedMetaByMediaId.set(item.id, item);
  }
  if (changed) {
    mediaCacheListeners.forEach((listener) => listener());
  }
}

export function subscribePortalMediaCache(listener: () => void): () => void {
  mediaCacheListeners.add(listener);
  return () => {
    mediaCacheListeners.delete(listener);
  };
}

export function getHydratedPortalMediaList(): PortalMediaItem[] {
  return Array.from(hydratedMetaByMediaId.values());
}

export function getMediaIdForUrl(url?: string): string | null {
  if (!url) return null;
  if (url.startsWith('media:')) return url.slice('media:'.length);
  const direct = sourceToMediaIdMap.get(url);
  if (direct) return direct;
  if (url.includes('kopi_nissem_hidup') || url.includes('kopi_nissem_melaka') || url.includes('clean_kopi_nissem')) {
    return 'media-kopi-nissem-clean';
  }
  if (url.includes('batik_canting_hidup') || url.includes('batik_canting_kelantan') || url.includes('clean_batik_canting')) {
    return 'media-batik-canting-clean';
  }
  if (url.includes('madu_kelulut_hidup') || url.includes('madu_kelulut_rimba') || url.includes('clean_madu_kelulut')) {
    return 'media-madu-kelulut-clean';
  }
  if (url.includes('mentor_klinik_hidup') || url.includes('clean_mentor_session')) {
    return 'media-mentor-klinik-clean';
  }
  if (url.includes('program_geran_inkubasi')) {
    return 'media-program-geran-clean';
  }
  if (url.includes('acara_karnival_belia')) {
    return 'media-acara-karnival-clean';
  }
  if (url.includes('ruang_niaga_banner')) {
    return 'media-b2b-ruang-niaga-clean';
  }
  if (url.includes('b2b_sambal_pes') || url.includes('clean_sambal_pes')) {
    return 'media-b2b-sambal-clean';
  }
  if (url.includes('wau_bulan_kelantan') || url.includes('kbelia_hero_kiosk_artisan') || url.includes('clean_kraf_artisan')) {
    return 'media-produk-kraf-clean';
  }
  if (url.includes('banner_kelantan_landmark') || url.includes('kbelia_community_hub') || url.includes('clean_bazar_komuniti')) {
    return 'media-banner-bazar-clean';
  }
  if (url.includes('kiosk_kapsul_hidup') || url.includes('kiosk_kulinari_pasirmas') || /kiosk_modular_kbelia\.(jpg|webp)/i.test(url)) {
    return 'media-kiosk-retail-fnb';
  }
  if (url.includes('kiosk_modular_kbelia_1793924253417')) {
    return 'media-kiosk-servis-info';
  }
  if (url.includes('kiosk_kraf_batik_tumpat')) {
    return 'media-kiosk-pameran-popup';
  }
  if (url.includes('kiosk_agrotek_jeli')) {
    return 'media-kiosk-agro-segar';
  }
  if (url.includes('avatar_youth_male_1793924250192')) return 'media-avatar-belia-faizul';
  if (url.includes('avatar_youth_female_1793924250745')) return 'media-avatar-belia-aisyah';
  if (url.includes('usahawan_belia_lelaki')) return 'media-avatar-belia-daniel';
  if (url.includes('usahawan_belia_wanita')) return 'media-avatar-belia-mei';
  if (url.includes('avatar_mentor_umk_1793924250411')) return 'media-avatar-mentor-harun';
  if (url.includes('avatar_admin_kelantan_1793924251898')) return 'media-avatar-mentor-salma';
  return null;
}

export function getCategoryFallbackImage(
  fallbackType: 'kiosk' | 'program' | 'event' | 'business' | 'b2b' | 'avatar' | 'product' = 'kiosk'
): string {
  switch (fallbackType) {
    case 'avatar':
      return avatarBeliaFaizulImg;
    case 'program':
      return programGeranInkubasiImg;
    case 'event':
      return acaraKarnivalBeliaImg;
    case 'b2b':
      return b2bSambalPesImg;
    case 'business':
      return cleanBazarKomunitiImg;
    case 'product':
      return cleanKopiNissemImg;
    case 'kiosk':
    default:
      return kioskKosongRetailFnbImg;
  }
}

export function resolveMediaUrl(url?: string): string {
  if (!url) return '';
  if (url.startsWith('data:image/')) return url;
  const cleaned = url.replace('/public/assets/generated', '/assets/generated').trim();
  const mediaId = getMediaIdForUrl(cleaned);
  if (mediaId) {
    const cached = hydratedDataUrlByMediaId.get(mediaId);
    if (cached) return cached;
    const localSrc = mediaIdToSourceMap.get(mediaId);
    if (localSrc) return localSrc;
  }
  // Safe backward compatibility for any saved records referencing .webp/.jpeg/.png under /assets/generated/
  if (/^\/assets\/generated\/.+\.(webp|jpeg|png|jpg)$/i.test(cleaned)) {
    return cleaned.replace(/\.(webp|jpeg|png)$/i, '.jpg');
  }
  // Map stale /src/assets/images/ or hashed /assets/ paths referencing known active filenames
  if (/^\/(src\/assets\/images|assets)\//.test(cleaned)) {
    if (cleaned.includes('kiosk_kosong_servis_info')) return kioskKosongServisInfoImg;
    if (cleaned.includes('kiosk_kosong_pameran_popup')) return kioskKosongPameranPopupImg;
    if (cleaned.includes('kiosk_kosong_agro_segar')) return kioskKosongAgroSegarImg;
    if (cleaned.includes('kiosk_kosong_retail_fnb')) return kioskKosongRetailFnbImg;
    if (cleaned.includes('avatar_belia_aisyah')) return avatarBeliaAisyahImg;
    if (cleaned.includes('avatar_belia_faizul')) return avatarBeliaFaizulImg;
    if (cleaned.includes('avatar_belia_daniel')) return avatarBeliaDanielImg;
    if (cleaned.includes('avatar_belia_mei')) return avatarBeliaMeiImg;
    if (cleaned.includes('avatar_mentor_harun')) return avatarMentorHarunImg;
    if (cleaned.includes('avatar_mentor_salma')) return avatarMentorSalmaImg;
    if (cleaned.includes('portrait_mentor_khairul')) return portraitMentorKhairulImg;
    if (cleaned.includes('portrait_mentor_norazila')) return portraitMentorNorazilaImg;
    if (cleaned.includes('portrait_mentor_zulkarnain')) return portraitMentorZulkarnainImg;
    if (cleaned.includes('portrait_mentor_farah')) return portraitMentorFarahImg;
    if (cleaned.includes('portrait_mentor_shahril')) return portraitMentorShahrilImg;
    if (cleaned.includes('b2b_kopi_sangai')) return b2bKopiSangaiImg;
    if (cleaned.includes('b2b_batik_seragam')) return b2bBatikSeragamImg;
    if (cleaned.includes('clean_bazar_komuniti')) return cleanBazarKomunitiImg;
    if (cleaned.includes('clean_mentor_session')) return cleanMentorSessionImg;
    if (cleaned.includes('clean_kopi_nissem')) return cleanKopiNissemImg;
    if (cleaned.includes('clean_batik_canting')) return cleanBatikCantingImg;
    if (cleaned.includes('clean_madu_kelulut')) return cleanMaduKelulutImg;
    if (cleaned.includes('clean_sambal_pes')) return cleanSambalPesImg;
    if (cleaned.includes('clean_kraf_artisan')) return cleanKrafArtisanImg;
    if (cleaned.includes('unique_portrait_belia_m')) return uniquePortraitBeliaMImg;
    if (cleaned.includes('unique_portrait_belia_f')) return uniquePortraitBeliaFImg;
  }
  return cleaned;
}

export const isLegacyProductSlotImage = (url?: string): boolean => {
  if (!url) return true;
  return LEGACY_KIOSK_IMAGE_KEYWORDS.some((key) => url.includes(key));
};

export const inferKioskImageByContext = (context: {
  slotId?: string;
  slotCode?: string;
  slotName?: string;
  district?: string;
  businessCategory?: string;
}): string => {
  const combined = `${context.slotId || ''} ${context.slotCode || ''} ${context.slotName || ''} ${context.district || ''} ${context.businessCategory || ''}`.toLowerCase();

  if (
    combined.includes('kb-02') ||
    combined.includes('bch-02') ||
    combined.includes('pp-02') ||
    combined.includes('info') ||
    combined.includes('servis') ||
    combined.includes('service') ||
    combined.includes('digital') ||
    combined.includes('teknologi') ||
    combined.includes('konsultasi') ||
    combined.includes('studio') ||
    combined.includes('kreatif')
  ) {
    return resolveMediaUrl(kioskKosongServisInfoImg);
  }
  if (
    combined.includes('kb-01') ||
    combined.includes('tumpat') ||
    combined.includes('tmp') ||
    combined.includes('tm-01') ||
    combined.includes('mcg-01') ||
    combined.includes('pameran') ||
    combined.includes('popup') ||
    combined.includes('pop-up') ||
    combined.includes('exhibition') ||
    combined.includes('kraf') ||
    combined.includes('batik') ||
    combined.includes('fesyen') ||
    combined.includes('galeri')
  ) {
    return resolveMediaUrl(kioskKosongPameranPopupImg);
  }
  if (
    combined.includes('jeli') ||
    combined.includes('gm-01') ||
    combined.includes('gua musang') ||
    combined.includes('agro') ||
    combined.includes('pertanian') ||
    combined.includes('segar')
  ) {
    return resolveMediaUrl(kioskKosongAgroSegarImg);
  }
  if (
    combined.includes('bch-03') ||
    combined.includes('pantai irama') ||
    combined.includes('bch-01') ||
    combined.includes('umk-01') ||
    combined.includes('retail') ||
    combined.includes('runcit') ||
    combined.includes('f&b') ||
    combined.includes('kafe') ||
    combined.includes('kopi') ||
    combined.includes('kulinari') ||
    combined.includes('dapur') ||
    combined.includes('makanan') ||
    combined.includes('pasir mas') ||
    combined.includes('pm-01') ||
    combined.includes('pm-02') ||
    combined.includes('pp-01') ||
    combined.includes('kk-01')
  ) {
    return resolveMediaUrl(kioskKosongRetailFnbImg);
  }
  return resolveMediaUrl(kioskKosongRetailFnbImg);
};

export const resolveSlotImage = (slot?: Partial<CapsuleSlot> | null): string => {
  if (!slot) return resolveMediaUrl(kioskKosongRetailFnbImg);
  if (slot.imageUrl && !isLegacyProductSlotImage(slot.imageUrl)) {
    return resolveMediaUrl(slot.imageUrl);
  }
  return inferKioskImageByContext({
    slotId: slot.id,
    slotCode: slot.code,
    slotName: slot.name,
    district: slot.district,
    businessCategory: slot.currentTenantBusinessName
  });
};

export const resolveBookingKioskImage = (
  booking: Partial<CapsuleBooking>,
  slots: CapsuleSlot[] = []
): string => {
  const matchedSlot = slots.find(
    (s) => (booking.slotId && s.id === booking.slotId) || (booking.slotCode && s.code === booking.slotCode)
  );
  if (matchedSlot) {
    return resolveSlotImage(matchedSlot);
  }
  return inferKioskImageByContext({
    slotId: booking.slotId,
    slotCode: booking.slotCode,
    slotName: booking.slotName,
    businessCategory: booking.businessCategory
  });
};

export const resolveProgramImage = (program: Partial<YouthProgram>): string => {
  if (program.imageUrl && program.imageUrl.trim().length > 0) {
    return resolveMediaUrl(program.imageUrl);
  }
  if (program.category === 'Bengkel & Latihan' || program.category === 'Pameran & Ekspo') {
    return resolveMediaUrl(acaraKarnivalBeliaImg);
  }
  return resolveMediaUrl(programGeranInkubasiImg);
};

export const resolveEventImage = (category: string, imageUrl?: string): string => {
  if (imageUrl && imageUrl.trim().length > 0) {
    return resolveMediaUrl(imageUrl);
  }
  if (category === 'pitching') {
    return resolveMediaUrl(programGeranInkubasiImg);
  }
  return resolveMediaUrl(acaraKarnivalBeliaImg);
};

export const resolveB2BImage = (item: Partial<B2BListing>): string => {
  if (item.imageUrl && item.imageUrl.trim().length > 0) {
    return resolveMediaUrl(item.imageUrl);
  }
  const combined = `${item.id || ''} ${item.title || ''} ${item.authorBusiness || ''} ${item.description || ''}`.toLowerCase();
  if (combined.includes('kopi') || combined.includes('kafe') || combined.includes('espresso') || combined.includes('minuman')) {
    return resolveMediaUrl(b2bKopiSangaiImg);
  }
  if (combined.includes('batik') || combined.includes('seragam') || combined.includes('totebag') || combined.includes('apron') || combined.includes('kraf')) {
    return resolveMediaUrl(b2bBatikSeragamImg);
  }
  if (combined.includes('sambal') || combined.includes('pes') || combined.includes('masak') || combined.includes('makanan') || combined.includes('kuih')) {
    return resolveMediaUrl(b2bSambalPesImg);
  }
  return resolveMediaUrl(item.type === 'supply' ? b2bSambalPesImg : ruangNiagaBannerImg);
};

export const resolveMenteeVisuals = (
  info: {
    applicantId?: string;
    entrepreneurName?: string;
    businessName?: string;
    category?: string;
  },
  businesses: BusinessListing[] = []
): { avatarUrl: string; businessUrl: string } => {
  const nameNorm = (info.entrepreneurName || '').trim().toLowerCase();
  const bizNorm = (info.businessName || '').trim().toLowerCase();

  const matchedBiz = businesses.find((b) => {
    if (info.applicantId && b.ownerId && b.ownerId === info.applicantId) return true;
    if (bizNorm && b.businessName && b.businessName.trim().toLowerCase() === bizNorm) return true;
    if (nameNorm && b.ownerName && b.ownerName.trim().toLowerCase() === nameNorm) return true;
    return false;
  });

  const isFemale = inferFemaleFromName(info.entrepreneurName);
  const candidateLogo = matchedBiz?.logoUrl?.trim();
  const rawAvatar =
    candidateLogo && !isLegacyAvatarUrl(candidateLogo)
      ? candidateLogo
      : getUniqueDemoAvatarUrl({
          id: info.applicantId || matchedBiz?.ownerId || nameNorm || bizNorm,
          fullName: info.entrepreneurName || matchedBiz?.ownerName,
          gender: isFemale ? 'F' : 'M',
          role: 'user'
        });

  let rawBusiness =
    matchedBiz?.bannerUrl && matchedBiz.bannerUrl.trim().length > 0
      ? matchedBiz.bannerUrl.trim()
      : '';

  if (!rawBusiness || isLegacyProductSlotImage(rawBusiness)) {
    const combined = `${info.businessName || ''} ${info.category || ''} ${matchedBiz?.category || ''}`.toLowerCase();
    if (combined.includes('sambal') || combined.includes('pes') || combined.includes('masak')) {
      rawBusiness = b2bSambalPesImg;
    } else if (
      combined.includes('kopi') ||
      combined.includes('kafe') ||
      combined.includes('coffee') ||
      combined.includes('espresso') ||
      combined.includes('pastry')
    ) {
      rawBusiness = kopiNissemHidupImg;
    } else if (
      combined.includes('batik') ||
      combined.includes('songket') ||
      combined.includes('kraf') ||
      combined.includes('fesyen') ||
      combined.includes('tenun')
    ) {
      rawBusiness = batikCantingHidupImg;
    } else if (
      combined.includes('tech') ||
      combined.includes('multimedia') ||
      combined.includes('studio') ||
      combined.includes('digital') ||
      combined.includes('perisian')
    ) {
      rawBusiness = kioskKosongServisInfoImg;
    } else if (
      combined.includes('agro') ||
      combined.includes('kelulut') ||
      combined.includes('madu') ||
      combined.includes('pertanian')
    ) {
      rawBusiness = maduKelulutHidupImg;
    } else if (combined.includes('akok') || combined.includes('kuih')) {
      rawBusiness = '/assets/generated/akok_kelantan_tradisi.jpg';
    } else {
      rawBusiness = '/assets/generated/product_kelantan_delights_1793924253401.jpg';
    }
  }

  return {
    avatarUrl: resolveMediaUrl(rawAvatar),
    businessUrl: resolveMediaUrl(rawBusiness)
  };
};
