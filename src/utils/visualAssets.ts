import { B2BListing, BusinessListing, CapsuleBooking, CapsuleSlot, PortalMediaItem, YouthProgram } from '../types';
import kioskAgrotekImg from '../assets/images/kiosk_agrotek_jeli_1794628835515.jpg';
import kioskKrafBatikImg from '../assets/images/kiosk_kraf_batik_tumpat_1794628835744.jpg';
import kioskKulinariImg from '../assets/images/kiosk_kulinari_pasirmas_1794628835967.jpg';
import programGeranInkubasiImg from '../assets/images/program_geran_inkubasi_1794628836100.jpg';
import acaraKarnivalBeliaImg from '../assets/images/acara_karnival_belia_1794628836704.jpg';
import ruangNiagaBannerImg from '../assets/images/ruang_niaga_banner_1794660276016.jpg';
import b2bKopiSangaiImg from '../assets/images/b2b_kopi_sangai_1794660276406.jpg';
import b2bSambalPesImg from '../assets/images/b2b_sambal_pes_1794660276429.jpg';
import b2bBatikSeragamImg from '../assets/images/b2b_batik_seragam_1794660276746.jpg';
import kopiNissemHidupImg from '../assets/images/kopi_nissem_hidup_1796218439377.jpg';
import batikCantingHidupImg from '../assets/images/batik_canting_hidup_1796218439400.jpg';
import maduKelulutHidupImg from '../assets/images/madu_kelulut_hidup_1796218441057.jpg';
import kioskKapsulHidupImg from '../assets/images/kiosk_kapsul_hidup_1796218442316.jpg';
import mentorKlinikHidupImg from '../assets/images/mentor_klinik_hidup_1796218442784.jpg';
import previewPortalHidupImg from '../assets/images/preview_portal_hidup_1796218442852.jpg';

export const DEFAULT_KIOSK_IMAGE = '/assets/generated/kiosk_modular_kbelia.jpg';
export const STUDIO_KIOSK_IMAGE = '/assets/generated/kiosk_modular_kbelia_1793924253417.jpg';

export {
  kioskAgrotekImg,
  kioskKrafBatikImg,
  kioskKulinariImg,
  programGeranInkubasiImg,
  acaraKarnivalBeliaImg,
  ruangNiagaBannerImg,
  b2bKopiSangaiImg,
  b2bSambalPesImg,
  b2bBatikSeragamImg,
  kopiNissemHidupImg,
  batikCantingHidupImg,
  maduKelulutHidupImg,
  kioskKapsulHidupImg,
  mentorKlinikHidupImg,
  previewPortalHidupImg
};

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
    id: 'media-kopi-nissem-hidup',
    title: "Kopi Nissem Latte D'Kelate",
    detailCaption: 'Kopi espresso bersama susu segar dan nisan kelapa asli di kiosk belia Bachok · RM8.50',
    category: 'product',
    sourceUrl: kopiNissemHidupImg,
    aliases: ['/assets/generated/kopi_nissem_melaka.jpg']
  },
  {
    id: 'media-batik-canting-hidup',
    title: 'Batik Belia Kontemporari Kota Bharu',
    detailCaption: 'Kain batik canting sutera lukis tangan bermotif geometri moden Kelantan · RM180.00',
    category: 'product',
    sourceUrl: batikCantingHidupImg,
    aliases: ['/assets/generated/batik_canting_kelantan.jpg']
  },
  {
    id: 'media-madu-kelulut-hidup',
    title: 'Madu Kelulut Rimba Pergau Asli',
    detailCaption: 'Botol kaca madu kelulut asli dari ladang agrotek Jeli bersama kotak label · RM45.00',
    category: 'product',
    sourceUrl: maduKelulutHidupImg,
    aliases: ['/assets/generated/madu_kelulut_rimba.jpg']
  },
  {
    id: 'media-kiosk-kapsul-hidup',
    title: 'Kapsul Niaga Belia Bachok (CAP-BCH-01)',
    detailCaption: 'Unit kiosk modular sebenar 10x10 kaki beroperasi aktif bersama usahawan belia · RM150/bln',
    category: 'kiosk',
    sourceUrl: kioskKapsulHidupImg,
    aliases: [DEFAULT_KIOSK_IMAGE]
  },
  {
    id: 'media-mentor-klinik-hidup',
    title: 'Klinik Bimbingan Mentor Usahawan KBelia',
    detailCaption: 'Sesi semakan buku tunai, pembungkusan produk dan permohonan geran bersama mentor',
    category: 'mentor',
    sourceUrl: mentorKlinikHidupImg
  },
  {
    id: 'media-kiosk-studio-kb',
    title: 'Kapsul Niaga Digital & Studio Kota Bharu',
    detailCaption: 'Unit kapsul media dan studio kandungan kreatif belia di Kota Bharu Sentral',
    category: 'kiosk',
    sourceUrl: STUDIO_KIOSK_IMAGE
  },
  {
    id: 'media-kiosk-agrotek-jeli',
    title: 'Kapsul Agrotek & Produk Lokal Jeli',
    detailCaption: 'Tapak kiosk agroteknologi lengkap chiller simpanan di Hab Usahawan Jeli',
    category: 'kiosk',
    sourceUrl: kioskAgrotekImg
  },
  {
    id: 'media-kiosk-kraf-tumpat',
    title: 'Kapsul Kraf & Batik Tumpat',
    detailCaption: 'Tapak pameran dan jualan kraf tangan belia di Pantai Sri Tujoh, Tumpat',
    category: 'kiosk',
    sourceUrl: kioskKrafBatikImg
  },
  {
    id: 'media-kiosk-kulinari-pm',
    title: 'Kapsul Kulinari Pasir Mas',
    detailCaption: 'Unit kiosk makanan dan minuman sedia operasi di Hub Niaga Pasir Mas',
    category: 'kiosk',
    sourceUrl: kioskKulinariImg
  },
  {
    id: 'media-produk-akok',
    title: 'Akok Kedut Tradisional Kelantan',
    detailCaption: 'Akok bakar segar berkedut menggunakan telur itik dan nisan kampung · RM10.00',
    category: 'product',
    sourceUrl: '/assets/generated/akok_kelantan_tradisi.jpg'
  },
  {
    id: 'media-produk-keropok',
    title: 'Keropok Lekor Rangup Tok Bali',
    detailCaption: 'Keropok lekor ikan tamban segar vakum siap goreng berserta sos pencicah · RM12.00',
    category: 'product',
    sourceUrl: '/assets/generated/keropok_lekor_kelantan.jpg'
  },
  {
    id: 'media-produk-wau',
    title: 'Miniatur Wau Bulan Hiasan Kraf',
    detailCaption: 'Kraf warisan Kelantan buatan tangan belia Tumpat dalam bingkai eksklusif · RM65.00',
    category: 'product',
    sourceUrl: '/assets/generated/wau_bulan_kelantan.jpg'
  },
  {
    id: 'media-produk-delights',
    title: 'Hidangan & Produk Usahawan Kelantan',
    detailCaption: 'Koleksi menu artisan makanan, pastri dan produk pembungkusan usahawan muda',
    category: 'business',
    sourceUrl: '/assets/generated/product_kelantan_delights_1793924253401.jpg'
  },
  {
    id: 'media-banner-landmark',
    title: 'Hab Niaga & Mercu Tanda Kota Bharu',
    detailCaption: 'Panorama pusat transformasi perniagaan belia Kelantan',
    category: 'business',
    sourceUrl: '/assets/generated/banner_kelantan_landmark_1793924253242.jpg'
  },
  {
    id: 'media-program-geran',
    title: 'Program Geran & Inkubasi Belia Kelantan',
    detailCaption: 'Skim pembiayaan mikro, subsidi sewaan kiosk dan bimbingan keusahawanan belia',
    category: 'program',
    sourceUrl: programGeranInkubasiImg
  },
  {
    id: 'media-acara-karnival',
    title: 'Karnival & Ekspo Usahawan Belia Kelantan',
    detailCaption: 'Tapak gerai jualan, sesi pemadanan rakan niaga dan pembentangan produk belia',
    category: 'event',
    sourceUrl: acaraKarnivalBeliaImg
  },
  {
    id: 'media-b2b-ruang-niaga',
    title: 'Jaringan Ruang Niaga B2B Belia',
    detailCaption: 'Platform pemadanan pembekal bahan mentah dan tempahan borong antara usahawan',
    category: 'b2b',
    sourceUrl: ruangNiagaBannerImg
  },
  {
    id: 'media-b2b-kopi',
    title: 'Bekalan Biji Kopi Sangai Tempatan',
    detailCaption: 'Permintaan dan bekalan mingguan biji kopi premium untuk kiosk minuman belia',
    category: 'b2b',
    sourceUrl: b2bKopiSangaiImg
  },
  {
    id: 'media-b2b-sambal',
    title: 'Pes Masakan & Sambal Siap Pek Kiosk',
    detailCaption: 'Pek borong sambal bilis dan pes masakan Pantai Timur untuk rakan kiosk',
    category: 'b2b',
    sourceUrl: b2bSambalPesImg
  },
  {
    id: 'media-b2b-batik',
    title: 'Seragam Batik & Totebag Korporat Belia',
    detailCaption: 'Tempahan borong apron kiosk, kemeja pasukan dan cenderamata batik Kelantan',
    category: 'b2b',
    sourceUrl: b2bBatikSeragamImg
  },
  {
    id: 'media-avatar-belia-lelaki-1',
    title: 'Profil Usahawan Belia Lelaki',
    detailCaption: 'Foto profil usahawan muda Kelantan',
    category: 'avatar',
    sourceUrl: '/assets/generated/avatar_youth_male_1793924250192.jpg'
  },
  {
    id: 'media-avatar-belia-wanita-1',
    title: 'Profil Usahawan Belia Wanita',
    detailCaption: 'Foto profil usahawanita muda Kelantan',
    category: 'avatar',
    sourceUrl: '/assets/generated/avatar_youth_female_1793924250745.jpg'
  },
  {
    id: 'media-avatar-belia-lelaki-2',
    title: 'Usahawan Belia Kiosk Lelaki',
    detailCaption: 'Potret usahawan belia di premis perniagaan',
    category: 'avatar',
    sourceUrl: '/assets/generated/usahawan_belia_lelaki.jpg'
  },
  {
    id: 'media-avatar-belia-wanita-2',
    title: 'Usahawan Belia Kiosk Wanita',
    detailCaption: 'Potret usahawanita belia di premis perniagaan',
    category: 'avatar',
    sourceUrl: '/assets/generated/usahawan_belia_wanita.jpg'
  },
  {
    id: 'media-avatar-mentor-1',
    title: 'Panel Mentor Keusahawanan KBelia',
    detailCaption: 'Foto rasmi panel pembimbing keusahawanan belia',
    category: 'avatar',
    sourceUrl: '/assets/generated/avatar_mentor_umk_1793924250411.jpg'
  },
  {
    id: 'media-avatar-admin-1',
    title: 'Pentadbir Utama Portal KBelia',
    detailCaption: 'Foto rasmi pegawai pentadbir ekosistem usahawan belia',
    category: 'avatar',
    sourceUrl: '/assets/generated/avatar_admin_kelantan_1793924251898.jpg'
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
  return sourceToMediaIdMap.get(url) || null;
}

export function resolveMediaUrl(url?: string): string {
  if (!url) return '';
  if (url.startsWith('data:image/')) return url;
  const mediaId = getMediaIdForUrl(url);
  if (mediaId) {
    const cached = hydratedDataUrlByMediaId.get(mediaId);
    if (cached) return cached;
    const localSrc = mediaIdToSourceMap.get(mediaId);
    if (localSrc) return localSrc;
  }
  return url;
}

const LEGACY_NON_KIOSK_IMAGES = [
  'wau_bulan_kelantan',
  'keropok_lekor_kelantan'
];

export const isLegacyProductSlotImage = (url?: string): boolean => {
  if (!url) return true;
  return LEGACY_NON_KIOSK_IMAGES.some((key) => url.includes(key));
};

export const inferKioskImageByContext = (context: {
  slotId?: string;
  slotCode?: string;
  slotName?: string;
  district?: string;
  businessCategory?: string;
}): string => {
  const combined = `${context.slotId || ''} ${context.slotCode || ''} ${context.slotName || ''} ${context.district || ''} ${context.businessCategory || ''}`.toLowerCase();

  if (combined.includes('bch-01') || combined.includes('umk-01')) {
    return resolveMediaUrl(kioskKapsulHidupImg);
  }
  if (combined.includes('jeli') || combined.includes('agro') || combined.includes('pertanian')) {
    return resolveMediaUrl(kioskAgrotekImg);
  }
  if (combined.includes('tumpat') || combined.includes('tmp') || combined.includes('kraf') || combined.includes('batik') || combined.includes('fesyen')) {
    return resolveMediaUrl(kioskKrafBatikImg);
  }
  if (combined.includes('pasir mas') || combined.includes('pm-01') || combined.includes('tradisi') || combined.includes('kulinari') || combined.includes('makanan')) {
    return resolveMediaUrl(kioskKulinariImg);
  }
  if (combined.includes('kreatif') || combined.includes('digital') || combined.includes('studio') || combined.includes('kb-02')) {
    return resolveMediaUrl(STUDIO_KIOSK_IMAGE);
  }
  return resolveMediaUrl(kioskKapsulHidupImg);
};

export const resolveSlotImage = (slot?: Partial<CapsuleSlot> | null): string => {
  if (!slot) return resolveMediaUrl(kioskKapsulHidupImg);
  if (slot.imageUrl && !isLegacyProductSlotImage(slot.imageUrl)) {
    return resolveMediaUrl(slot.imageUrl);
  }
  return inferKioskImageByContext({
    slotId: slot.id,
    slotCode: slot.code,
    slotName: slot.name,
    district: slot.district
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

const FEMALE_AVATARS = [
  '/assets/generated/usahawan_belia_wanita.jpg',
  '/assets/generated/avatar_youth_female_1793924250745.jpg'
];

const MALE_AVATARS = [
  '/assets/generated/usahawan_belia_lelaki.jpg',
  '/assets/generated/avatar_youth_male_1793924250192.jpg'
];

const hashTextIndex = (text: string, modulo: number): number => {
  let sum = 0;
  for (let i = 0; i < text.length; i += 1) {
    sum = (sum + text.charCodeAt(i)) % 997;
  }
  return modulo > 0 ? sum % modulo : 0;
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

  const isFemale = /\b(binti|bt|siti|nur|nurul|syafiqah|aminah|izzah|farah|aisyah|puan|cik|aina|nadia|hajar|wani|farisha|anis|nadhirah|balqis|husna|sofia|syahirah|hazirah|mardiah)\b/i.test(
    info.entrepreneurName || ''
  );
  const avatarPool = isFemale ? FEMALE_AVATARS : MALE_AVATARS;
  const fallbackAvatar = avatarPool[hashTextIndex(nameNorm || bizNorm || 'kbelia', avatarPool.length)];

  const rawAvatar =
    matchedBiz?.logoUrl && matchedBiz.logoUrl.trim().length > 0
      ? matchedBiz.logoUrl.trim()
      : fallbackAvatar;

  let rawBusiness =
    matchedBiz?.bannerUrl && matchedBiz.bannerUrl.trim().length > 0
      ? matchedBiz.bannerUrl.trim()
      : '';

  if (!rawBusiness) {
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
      rawBusiness = STUDIO_KIOSK_IMAGE;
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
