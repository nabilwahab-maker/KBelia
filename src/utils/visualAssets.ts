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
import cleanKopiNissemImg from '../assets/images/clean_kopi_nissem.jpg';
import cleanBatikCantingImg from '../assets/images/clean_batik_canting_1796391008475.jpg';
import cleanMaduKelulutImg from '../assets/images/clean_madu_kelulut_1796391007469.jpg';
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

const PASTEL_STUDIO_BACKDROPS = [
  '#F4ECE1',
  '#DDE7DC',
  '#DDE5ED',
  '#EFE3CE',
  '#E8E3DC',
  '#DFEAE8',
  '#EFE2E0',
  '#E2E9DF',
  '#E7E5F0',
  '#F0E9D8',
  '#DDE8EC',
  '#ECE5DA',
  '#E3E7EE',
  '#EFE6DC'
];

const SHIRT_PALETTES = [
  '#23395B',
  '#355E4B',
  '#4A5568',
  '#5B4B49',
  '#2C5282',
  '#6B4F4B',
  '#3B4D61',
  '#4F6352',
  '#5E4B56',
  '#3A506B',
  '#625849',
  '#2E4756'
];

const HIJAB_PALETTES = [
  '#7D938A',
  '#D8CBB8',
  '#8EA1B2',
  '#B69C8E',
  '#6F8496',
  '#9AA89B',
  '#C4B3A4',
  '#8C7E8B',
  '#A59482',
  '#758A83'
];

const SKIN_TONES = [
  '#F1C7A8',
  '#E6B490',
  '#DAA17B',
  '#F5D2B8',
  '#CE936D'
];

const HAIR_TONES = [
  '#1F242B',
  '#2D2926',
  '#36312E',
  '#242B35',
  '#464A52'
];

function stableHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function inferFemaleFromName(name?: string): boolean {
  return /\b(binti|bt|siti|nur|nurul|syafiqah|aminah|izzah|farah|aisyah|puan|cik|aina|nadia|hajar|wani|farisha|anis|nadhirah|balqis|husna|sofia|syahirah|hazirah|mardiah|norazila|rosmawati|fazlin|iman|khadijah|mariam|afiqah|izyan|zulaikha|huda|mei|chloe|jessica)\b/i.test(
    name || ''
  );
}

function inferMuslimFemaleFromName(name?: string): boolean {
  return /\b(binti|bt|siti|nur|nurul|syafiqah|aminah|izzah|farah|aisyah|aina|nadia|hajar|wani|farisha|anis|nadhirah|balqis|husna|sofia|syahirah|hazirah|mardiah|norazila|rosmawati|fazlin|iman|khadijah|mariam|afiqah|izyan|zulaikha|huda)\b/i.test(
    name || ''
  );
}

/**
 * Generates a lightweight, uncluttered flat single-color pastel studio portrait
 * SVG data URL so every demo profile displays a visually distinct, simple avatar.
 */
export function createUniqueMinimalPortraitDataUrl(options: {
  id?: string;
  fullName?: string;
  gender?: 'M' | 'F';
  role?: 'user' | 'mentor' | 'admin';
}): string {
  const key = `${options.id || 'kbelia'}::${options.fullName || 'Ahli KBelia'}::${options.role || 'user'}`;
  const h1 = stableHash(key);
  const h2 = stableHash(`${key}#alt`);
  const h3 = stableHash(`${key}#detail`);

  const bg = PASTEL_STUDIO_BACKDROPS[h1 % PASTEL_STUDIO_BACKDROPS.length];
  const shirt = SHIRT_PALETTES[h2 % SHIRT_PALETTES.length];
  const skin = SKIN_TONES[h3 % SKIN_TONES.length];
  const hair = HAIR_TONES[(h1 >> 4) % HAIR_TONES.length];
  const hijab = HIJAB_PALETTES[(h2 >> 3) % HIJAB_PALETTES.length];

  const isFemale = options.gender ? options.gender === 'F' : inferFemaleFromName(options.fullName);
  const usesHijab = isFemale && (inferMuslimFemaleFromName(options.fullName) || (h3 % 3 !== 0));
  const hasGlasses = options.role === 'mentor' ? h1 % 2 === 0 : h1 % 7 === 0;
  const hasBeard = !isFemale && (options.role === 'mentor' ? h2 % 2 === 0 : h2 % 4 === 0);

  const headX = 128;
  const headY = 104;
  const rx = 34 + (h3 % 4);
  const ry = 41 + (h2 % 4);

  const hairLayer = usesHijab
    ? `<path d="M74 128 C74 68 182 68 182 128 L187 190 C187 204 168 214 128 214 C88 214 69 204 69 190 Z" fill="${hijab}" />
       <ellipse cx="${headX}" cy="${headY + 2}" rx="${rx}" ry="${ry}" fill="${skin}" />
       <path d="M84 152 Q128 192 172 152 L176 196 Q128 216 80 196 Z" fill="${hijab}" opacity="0.92" />`
    : isFemale
      ? (() => {
          const style = h1 % 3;
          const backHair =
            style === 0
              ? `<path d="M82 108 C82 54 174 54 174 108 L178 168 C178 176 164 178 156 172 L100 172 C92 178 78 176 78 168 Z" fill="${hair}" />`
              : style === 1
                ? `<circle cx="128" cy="70" r="22" fill="${hair}" /><ellipse cx="${headX}" cy="98" rx="${rx + 7}" ry="${ry + 6}" fill="${hair}" />`
                : `<path d="M84 108 C84 56 172 56 172 108 L168 150 L88 150 Z" fill="${hair}" />`;
          const bangs =
            style === 2
              ? `<path d="M90 92 Q118 62 164 88 Q144 74 126 78 Q106 82 90 92 Z" fill="${hair}" />`
              : `<path d="M91 90 Q128 60 165 90 Q146 72 128 76 Q110 72 91 90 Z" fill="${hair}" />`;
          return `${backHair}<ellipse cx="${headX}" cy="${headY}" rx="${rx}" ry="${ry}" fill="${skin}" />${bangs}`;
        })()
      : (() => {
          const style = h1 % 4;
          const topHair =
            style === 0
              ? `<path d="M88 98 C88 54 168 54 168 98 C156 76 100 76 88 98 Z" fill="${hair}" />`
              : style === 1
                ? `<path d="M86 102 C86 52 170 50 170 98 C160 68 134 62 114 70 C98 76 90 88 86 102 Z" fill="${hair}" />`
                : style === 2
                  ? `<path d="M88 96 C90 50 166 50 168 96 C158 82 142 74 128 76 C114 74 98 82 88 96 Z" fill="${hair}" />`
                  : `<path d="M89 100 C89 58 167 58 167 100 C150 74 106 74 89 100 Z" fill="${hair}" />`;
          return `<ellipse cx="${headX}" cy="${headY}" rx="${rx}" ry="${ry}" fill="${skin}" />${topHair}`;
        })();

  const glassesLayer = hasGlasses
    ? `<g stroke="#2C333E" stroke-width="2.4" fill="none" opacity="0.82">
         <rect x="99" y="94" width="23" height="15" rx="4" />
         <rect x="134" y="94" width="23" height="15" rx="4" />
         <line x1="122" y1="101" x2="134" y2="101" />
       </g>`
    : '';

  const beardLayer = hasBeard
    ? `<path d="M98 118 Q128 148 158 118 Q154 142 128 146 Q102 142 98 118 Z" fill="${hair}" opacity="0.28" />`
    : '';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
    <rect width="256" height="256" fill="${bg}" />
    <path d="M44 256 C48 198 82 176 128 176 C174 176 208 198 212 256 Z" fill="${shirt}" />
    <rect x="113" y="140" width="30" height="40" rx="12" fill="${skin}" />
    ${hairLayer}
    <circle cx="113" cy="102" r="3.1" fill="#23262B" />
    <circle cx="143" cy="102" r="3.1" fill="#23262B" />
    <path d="M117 123 Q128 131 139 123" stroke="#7E4F3D" stroke-width="2.6" stroke-linecap="round" fill="none" />
    ${beardLayer}
    ${glassesLayer}
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`;
}

export const FLAGSHIP_AVATAR_BY_ID: Record<string, string> = {
  'demo-tenant-1': avatarBeliaFaizulImg,
  'demo-tenant-2': avatarBeliaAisyahImg,
  'demo-tenant-3': avatarBeliaDanielImg,
  'belia-04': avatarBeliaMeiImg,
  'mentor-1': avatarMentorHarunImg,
  'user-mentor-1': avatarMentorHarunImg,
  'mentor-2': avatarMentorSalmaImg,
  'user-mentor-2': avatarMentorSalmaImg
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
    title: 'Klinik Bimbingan Mentor Usahawan KBelia',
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
  return LEGACY_AVATAR_IMAGE_KEYWORDS.some((key) => url.includes(key));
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
  if (url.includes('kiosk_kapsul_hidup') || url.includes('kiosk_kulinari_pasirmas') || url.includes('kiosk_modular_kbelia.jpg')) {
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
