import uniqueSkincareHerbsImg from '../assets/images/unique_skincare_herbs_1797842060306.jpg';
import uniqueBakeryPastryImg from '../assets/images/unique_bakery_pastry_1797842060074.jpg';
import uniqueGadgetRepairImg from '../assets/images/unique_gadget_repair_1797842061172.jpg';
import uniqueGiftHamperImg from '../assets/images/unique_gift_hamper_1797842061169.jpg';
import uniquePortraitBeliaMImg from '../assets/images/unique_portrait_belia_m_1797842061981.jpg';
import uniquePortraitBeliaFImg from '../assets/images/unique_portrait_belia_f_1797842062209.jpg';

export {
  uniqueSkincareHerbsImg,
  uniqueBakeryPastryImg,
  uniqueGadgetRepairImg,
  uniqueGiftHamperImg,
  uniquePortraitBeliaMImg,
  uniquePortraitBeliaFImg
};

export const UNIQUE_SVG_MARKER = 'kbelia-unique-';

export function isUniqueGeneratedSvgUrl(url?: string): boolean {
  if (!url) return false;
  return url.startsWith('data:image/svg+xml') && url.includes(UNIQUE_SVG_MARKER);
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeMarkerId(raw: string): string {
  return (raw || 'item').toLowerCase().replace(/[^a-z0-9_-]/g, '-').slice(0, 48);
}

function extractInitials(name?: string): string {
  const cleaned = (name || 'KB')
    .replace(/\b(bin|binti|bt|haji|hjh|hj|prof|madya|dr|encik|puan|cik|tuan|wan|nik|che|tengku|engku|syed|sharifah|abdul|abd|mohd|muhammad)\b\.?/gi, ' ')
    .replace(/[^a-zA-Z\s]/g, ' ')
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  const fallback = (name || 'KB').replace(/[^a-zA-Z]/g, '').toUpperCase();
  return (fallback.slice(0, 2) || 'KB').padEnd(2, 'K');
}

function wrapTextLines(text: string, maxChars: number, maxLines: number): string[] {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (lines.length === maxLines - 1) {
        current = w.length > maxChars ? `${w.slice(0, maxChars - 1)}…` : w;
        break;
      }
      current = w;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current.length > maxChars + 2 ? `${current.slice(0, maxChars + 1)}…` : current);
  }
  return lines.length > 0 ? lines : ['K-Belia'];
}

const AVATAR_PALETTES: Array<{ bg1: string; bg2: string; accent: string; ink: string }> = [
  { bg1: '#144536', bg2: '#0B2D23', accent: '#E6B95E', ink: '#F7F3EA' },
  { bg1: '#1D4454', bg2: '#102731', accent: '#DFB062', ink: '#F5F4F0' },
  { bg1: '#4F3524', bg2: '#2D1D14', accent: '#E8BD70', ink: '#FBF5EC' },
  { bg1: '#263B59', bg2: '#152236', accent: '#D8B168', ink: '#F4F5F8' },
  { bg1: '#3C4630', bg2: '#22281B', accent: '#E2BA64', ink: '#F6F4EC' },
  { bg1: '#53303B', bg2: '#2F1A22', accent: '#E7B977', ink: '#FAF2F0' },
  { bg1: '#1E4C4A', bg2: '#102C2B', accent: '#E5BD67', ink: '#F2F7F6' },
  { bg1: '#3E3A55', bg2: '#242133', accent: '#E2B66A', ink: '#F5F4F9' },
  { bg1: '#4F4229', bg2: '#2E2517', accent: '#EAD08A', ink: '#FBF7EE' },
  { bg1: '#2A4038', bg2: '#182621', accent: '#D9A75E', ink: '#F4F5F1' },
  { bg1: '#4A312A', bg2: '#2B1B17', accent: '#E8C17C', ink: '#FAF3EE' },
  { bg1: '#213B49', bg2: '#12222C', accent: '#DCB26B', ink: '#F2F6F8' }
];

const CATEGORY_BANNER_PALETTES: Record<
  string,
  { bg1: string; bg2: string; accent: string; soft: string; badge: string }
> = {
  'Makanan & Minuman (F&B)': {
    bg1: '#4B2E1E',
    bg2: '#26170F',
    accent: '#E9B963',
    soft: '#F7E7C8',
    badge: 'F&B'
  },
  'Fesyen, Batik & Kraf Kelantan': {
    bg1: '#173E35',
    bg2: '#0D231E',
    accent: '#E5B85C',
    soft: '#DCECE6',
    badge: 'BATIK & KRAF'
  },
  'Teknologi & Servis Digital': {
    bg1: '#1D334A',
    bg2: '#0F1C2A',
    accent: '#6CC4B8',
    soft: '#DCECF4',
    badge: 'DIGITAL'
  },
  'Pertanian & Agrotek': {
    bg1: '#2B4226',
    bg2: '#172514',
    accent: '#E3B95A',
    soft: '#E4EFDC',
    badge: 'AGROTEK'
  },
  'Kecantikan & Kesihatan': {
    bg1: '#4D333B',
    bg2: '#291A1F',
    accent: '#E6BA8A',
    soft: '#F5E7E3',
    badge: 'KESIHATAN'
  },
  'Runcit & Gaya Hidup': {
    bg1: '#3B362E',
    bg2: '#201D18',
    accent: '#DFB164',
    soft: '#F2ECE0',
    badge: 'GAYA HIDUP'
  }
};

function encodeSvgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\s{2,}/g, ' ').trim())}`;
}

/**
 * Generates a unique, lightweight monogram editorial avatar SVG per user ID.
 * Zero duplicates across all 100 belia, 10 mentors, and admins.
 */
export function createUniqueAvatarSvgDataUrl(info: {
  id?: string;
  fullName?: string;
  gender?: 'M' | 'F';
  role?: 'user' | 'mentor' | 'admin';
}): string {
  const safeId = sanitizeMarkerId(info.id || info.fullName || 'user');
  const h = hashSeed(`${safeId}::${info.fullName || ''}::${info.role || 'user'}::${info.gender || ''}`);
  const palette = AVATAR_PALETTES[h % AVATAR_PALETTES.length];
  const initials = escapeXml(extractInitials(info.fullName));
  const angle = (h % 360);
  const cx1 = 40 + (h % 140);
  const cy1 = 36 + ((h >> 4) % 130);
  const cx2 = 220 - (h % 110);
  const cy2 = 215 - ((h >> 6) % 110);
  const ringR = 82 + (h % 20);
  const motifType = h % 4;
  const roleTag = info.role === 'mentor' ? 'MENTOR' : info.role === 'admin' ? 'ADMIN' : 'BELIA';

  const motifSvg =
    motifType === 0
      ? `<circle cx="${cx1}" cy="${cy1}" r="${ringR}" fill="none" stroke="${palette.accent}" stroke-opacity="0.22" stroke-width="1.5"/>` +
        `<circle cx="${cx2}" cy="${cy2}" r="${Math.max(46, ringR - 22)}" fill="none" stroke="${palette.ink}" stroke-opacity="0.10" stroke-width="1.2" stroke-dasharray="4 5"/>`
      : motifType === 1
        ? `<path d="M-20 ${cy1} Q 128 ${cy1 - 58} 276 ${cy2}" fill="none" stroke="${palette.accent}" stroke-opacity="0.24" stroke-width="2"/>` +
          `<path d="M-20 ${cy1 + 26} Q 128 ${cy1 - 30} 276 ${cy2 + 26}" fill="none" stroke="${palette.ink}" stroke-opacity="0.12" stroke-width="1.2"/>`
        : motifType === 2
          ? `<rect x="${42 + (h % 20)}" y="${42 + ((h >> 3) % 20)}" width="156" height="156" rx="28" transform="rotate(${(angle % 24) - 12} 128 128)" fill="none" stroke="${palette.accent}" stroke-opacity="0.20" stroke-width="1.5"/>`
          : `<polygon points="128,24 224,128 128,232 32,128" fill="none" stroke="${palette.accent}" stroke-opacity="0.20" stroke-width="1.5"/>` +
            `<polygon points="128,46 202,128 128,210 54,128" fill="none" stroke="${palette.ink}" stroke-opacity="0.09" stroke-width="1"/>`;

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" id="${UNIQUE_SVG_MARKER}avatar-${safeId}">` +
    `<defs>` +
    `<linearGradient id="g-${safeId}" x1="0%" y1="0%" x2="100%" y2="100%" gradientTransform="rotate(${angle % 90} 0.5 0.5)">` +
    `<stop offset="0%" stop-color="${palette.bg1}"/>` +
    `<stop offset="100%" stop-color="${palette.bg2}"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<rect width="256" height="256" fill="url(#g-${safeId})"/>` +
    `${motifSvg}` +
    `<circle cx="128" cy="120" r="66" fill="${palette.ink}" fill-opacity="0.07" stroke="${palette.accent}" stroke-opacity="0.45" stroke-width="1.5"/>` +
    `<text x="128" y="138" text-anchor="middle" font-family="Plus Jakarta Sans, system-ui, -apple-system, sans-serif" font-size="60" font-weight="800" letter-spacing="1" fill="${palette.ink}">${initials}</text>` +
    `<text x="128" y="218" text-anchor="middle" font-family="Plus Jakarta Sans, system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" letter-spacing="3" fill="${palette.accent}" fill-opacity="0.92">${roleTag}</text>` +
    `<title>${escapeXml(info.fullName || 'Ahli K-Belia')}</title>` +
    `</svg>`;

  return encodeSvgDataUrl(svg);
}

/**
 * Generates a unique 640x400 editorial graphic banner SVG per business ID.
 */
export function createUniqueBusinessBannerSvgDataUrl(info: {
  id: string;
  businessName: string;
  category: string;
  district: string;
  tagline?: string;
}): string {
  const safeId = sanitizeMarkerId(info.id);
  const h = hashSeed(`biz::${safeId}::${info.businessName}::${info.district}`);
  const pal = CATEGORY_BANNER_PALETTES[info.category] || CATEGORY_BANNER_PALETTES['Runcit & Gaya Hidup'];
  const lines = wrapTextLines(info.businessName, 26, 2);
  const sub = escapeXml((info.tagline || info.category || '').slice(0, 56));
  const dist = escapeXml((info.district || 'Kelantan').toUpperCase());
  const badge = escapeXml(pal.badge);
  const hueShift = ((h % 14) - 7);
  const cx = 460 + (h % 110);
  const cy = 120 + ((h >> 5) % 140);
  const pattern = h % 5;

  const decor =
    pattern === 0
      ? `<circle cx="${cx}" cy="${cy}" r="140" fill="none" stroke="${pal.accent}" stroke-opacity="0.18" stroke-width="2"/>` +
        `<circle cx="${cx}" cy="${cy}" r="96" fill="${pal.accent}" fill-opacity="0.06" stroke="${pal.soft}" stroke-opacity="0.16" stroke-width="1.2"/>` +
        `<circle cx="${cx}" cy="${cy}" r="50" fill="none" stroke="${pal.accent}" stroke-opacity="0.28" stroke-width="1.2" stroke-dasharray="5 6"/>`
      : pattern === 1
        ? `<path d="M360 -20 Q ${480 + hueShift * 4} 200 660 120" fill="none" stroke="${pal.accent}" stroke-opacity="0.22" stroke-width="2"/>` +
          `<path d="M320 420 Q ${490 + hueShift * 5} 210 660 320" fill="none" stroke="${pal.soft}" stroke-opacity="0.16" stroke-width="1.5"/>` +
          `<polygon points="${cx},64 ${cx + 58},122 ${cx},180 ${cx - 58},122" fill="${pal.accent}" fill-opacity="0.07" stroke="${pal.accent}" stroke-opacity="0.25" stroke-width="1.4"/>`
        : pattern === 2
          ? `<g stroke="${pal.accent}" stroke-opacity="0.18" stroke-width="1.3" fill="none">` +
            `<rect x="${420 + (h % 40)}" y="56" width="160" height="160" rx="22" transform="rotate(${10 + (h % 18)} 500 136)"/>` +
            `<rect x="${446 + (h % 35)}" y="82" width="110" height="110" rx="16" transform="rotate(${-(6 + (h % 14))} 501 137)"/>` +
            `</g>`
          : pattern === 3
            ? `<path d="M360 400 A 210 210 0 0 1 640 120" fill="none" stroke="${pal.accent}" stroke-opacity="0.22" stroke-width="2"/>` +
              `<path d="M405 400 A 165 165 0 0 1 640 165" fill="none" stroke="${pal.soft}" stroke-opacity="0.15" stroke-width="1.4"/>` +
              `<path d="M450 400 A 120 120 0 0 1 640 210" fill="${pal.accent}" fill-opacity="0.07" stroke="${pal.accent}" stroke-opacity="0.26" stroke-width="1.2"/>`
            : `<g fill="${pal.accent}" fill-opacity="0.08" stroke="${pal.accent}" stroke-opacity="0.20" stroke-width="1.2">` +
              `<polygon points="520,38 612,130 520,222 428,130"/>` +
              `<polygon points="564,132 630,198 564,264 498,198"/>` +
              `</g>`;

  const titleSvg = lines
    .map(
      (ln, idx) =>
        `<text x="44" y="${182 + idx * 42}" font-family="Bricolage Grotesque, Plus Jakarta Sans, system-ui, sans-serif" font-size="33" font-weight="700" fill="${pal.soft}">${escapeXml(ln)}</text>`
    )
    .join('');

  const subY = lines.length > 1 ? 268 : 226;

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400" id="${UNIQUE_SVG_MARKER}biz-${safeId}">` +
    `<defs>` +
    `<linearGradient id="bg-${safeId}" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0%" stop-color="${pal.bg1}"/>` +
    `<stop offset="100%" stop-color="${pal.bg2}"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<rect width="640" height="400" fill="url(#bg-${safeId})"/>` +
    `${decor}` +
    `<rect x="24" y="24" width="592" height="352" rx="18" fill="none" stroke="${pal.accent}" stroke-opacity="0.22" stroke-width="1"/>` +
    `<text x="44" y="72" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="13" font-weight="700" letter-spacing="2.2" fill="${pal.accent}">${badge}  ·  ${dist}</text>` +
    `${titleSvg}` +
    `<text x="44" y="${subY}" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="16" font-weight="500" fill="${pal.soft}" fill-opacity="0.78">${sub}</text>` +
    `<text x="44" y="346" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="12" font-weight="700" letter-spacing="2" fill="${pal.soft}" fill-opacity="0.52">USAHAWAN K-BELIA KELANTAN</text>` +
    `<text x="596" y="346" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="12" font-weight="600" fill="${pal.accent}" fill-opacity="0.72">#${escapeXml(safeId.toUpperCase())}</text>` +
    `</svg>`;

  return encodeSvgDataUrl(svg);
}

/**
 * Generates a unique 640x400 editorial graphic card SVG per product ID.
 */
export function createUniqueProductCardSvgDataUrl(info: {
  id: string;
  productName: string;
  businessCategory: string;
  productCategory?: string;
  district: string;
  price: number;
  businessName: string;
}): string {
  const safeId = sanitizeMarkerId(info.id);
  const h = hashSeed(`prod::${safeId}::${info.productName}::${info.price}`);
  const pal = CATEGORY_BANNER_PALETTES[info.businessCategory] || CATEGORY_BANNER_PALETTES['Runcit & Gaya Hidup'];
  const lines = wrapTextLines(info.productName, 26, 2);
  const kicker = escapeXml(`${(info.productCategory || pal.badge).toUpperCase()}  ·  ${info.district.toUpperCase()}`.slice(0, 44));
  const biz = escapeXml((info.businessName || '').slice(0, 42));
  const priceText = `RM ${Number(info.price || 0).toFixed(2)}`;
  const rx = 468 + (h % 60);
  const ry = 104 + ((h >> 3) % 45);
  const styleIdx = h % 4;

  const art =
    styleIdx === 0
      ? `<circle cx="${rx}" cy="${ry + 40}" r="88" fill="${pal.accent}" fill-opacity="0.14"/>` +
        `<circle cx="${rx}" cy="${ry + 40}" r="56" fill="none" stroke="${pal.soft}" stroke-opacity="0.28" stroke-width="1.5"/>` +
        `<circle cx="${rx + 28}" cy="${ry + 68}" r="22" fill="${pal.accent}" fill-opacity="0.22"/>`
      : styleIdx === 1
        ? `<rect x="${rx - 68}" y="${ry - 32}" width="136" height="136" rx="24" transform="rotate(${8 + (h % 14)} ${rx} ${ry + 36})" fill="${pal.accent}" fill-opacity="0.12" stroke="${pal.accent}" stroke-opacity="0.30" stroke-width="1.4"/>` +
          `<circle cx="${rx}" cy="${ry + 36}" r="36" fill="none" stroke="${pal.soft}" stroke-opacity="0.26" stroke-width="1.2"/>`
        : styleIdx === 2
          ? `<polygon points="${rx},${ry - 48} ${rx + 84},${ry + 36} ${rx},${ry + 120} ${rx - 84},${ry + 36}" fill="${pal.accent}" fill-opacity="0.11" stroke="${pal.accent}" stroke-opacity="0.32" stroke-width="1.4"/>` +
            `<polygon points="${rx},${ry - 18} ${rx + 54},${ry + 36} ${rx},${ry + 90} ${rx - 54},${ry + 36}" fill="none" stroke="${pal.soft}" stroke-opacity="0.22" stroke-width="1.2"/>`
          : `<path d="M${rx - 90} ${ry + 105} Q ${rx} ${ry - 70} ${rx + 96} ${ry + 60}" fill="none" stroke="${pal.accent}" stroke-opacity="0.30" stroke-width="2"/>` +
            `<path d="M${rx - 90} ${ry + 132} Q ${rx} ${ry - 38} ${rx + 96} ${ry + 92}" fill="none" stroke="${pal.soft}" stroke-opacity="0.18" stroke-width="1.4"/>` +
            `<circle cx="${rx - 10}" cy="${ry + 24}" r="28" fill="${pal.accent}" fill-opacity="0.16"/>`;

  const titleSvg = lines
    .map(
      (ln, idx) =>
        `<text x="44" y="${168 + idx * 40}" font-family="Bricolage Grotesque, Plus Jakarta Sans, system-ui, sans-serif" font-size="30" font-weight="700" fill="${pal.soft}">${escapeXml(ln)}</text>`
    )
    .join('');

  const metaY = lines.length > 1 ? 256 : 216;

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400" id="${UNIQUE_SVG_MARKER}prod-${safeId}">` +
    `<defs>` +
    `<linearGradient id="pg-${safeId}" x1="100%" y1="0%" x2="0%" y2="100%">` +
    `<stop offset="0%" stop-color="${pal.bg1}"/>` +
    `<stop offset="100%" stop-color="${pal.bg2}"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<rect width="640" height="400" fill="url(#pg-${safeId})"/>` +
    `${art}` +
    `<rect x="20" y="20" width="600" height="360" rx="18" fill="none" stroke="${pal.soft}" stroke-opacity="0.14" stroke-width="1"/>` +
    `<text x="44" y="68" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="13" font-weight="700" letter-spacing="2" fill="${pal.accent}">${kicker}</text>` +
    `${titleSvg}` +
    `<text x="44" y="${metaY}" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="16" font-weight="500" fill="${pal.soft}" fill-opacity="0.78">${biz}</text>` +
    `<text x="44" y="342" font-family="JetBrains Mono, monospace" font-size="28" font-weight="700" fill="${pal.accent}">${escapeXml(priceText)}</text>` +
    `<text x="596" y="342" text-anchor="end" font-family="Plus Jakarta Sans, system-ui, sans-serif" font-size="12" font-weight="700" letter-spacing="1.8" fill="${pal.soft}" fill-opacity="0.52">K-BELIA · ${escapeXml(safeId.toUpperCase())}</text>` +
    `</svg>`;

  return encodeSvgDataUrl(svg);
}
