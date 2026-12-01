import { BusinessListing, CapsuleSlot, ProductItem, YouthProgram } from '../types';
import {
  kioskAgrotekImg,
  kioskKrafBatikImg,
  kioskKulinariImg,
  programGeranInkubasiImg,
  acaraKarnivalBeliaImg
} from '../utils/visualAssets';

export const LEGACY_CAPSULE_NAME_BY_ID: Record<string, string> = {
  'cap-umk-01': 'Kapsul Niaga Belia Bachok 01',
  'cap-kb-01': 'Kapsul Niaga Belia Kota Bharu 01',
  'cap-jeli-01': 'Kapsul Niaga Belia Jeli 01',
  'cap-tumpat-01': 'Kapsul Niaga Belia Tumpat 01',
  'cap-kb-02': 'Kapsul Niaga Belia Kota Bharu 02',
  'cap-pm-01': 'Kapsul Niaga Belia Pasir Mas 01'
};

export const LEGACY_CAPSULE_NAME_MAP: Record<string, string> = {
  'kiosk inkubator f&b a1': 'Kapsul Niaga Belia Bachok 01',
  'kiosk belia kb sentral b1': 'Kapsul Niaga Belia Kota Bharu 01',
  'kiosk agrotek & produk lokal c1': 'Kapsul Niaga Belia Jeli 01',
  'kiosk kraf & batik tumpat t1': 'Kapsul Niaga Belia Tumpat 01',
  'kiosk kreatif & digital kb b2': 'Kapsul Niaga Belia Kota Bharu 02',
  'kiosk makanan tradisi pasir mas p1': 'Kapsul Niaga Belia Pasir Mas 01'
};

export const LEGACY_CAPSULE_SIZE_MAP: Record<string, string> = {
  '10ft x 10ft smart kiosk': '10ft x 10ft Kapsul Standard',
  '12ft x 10ft commercial pod': '12ft x 10ft Kapsul Standard',
  '10ft x 10ft eco pod': '10ft x 10ft Kapsul Standard',
  '10ft x 10ft craft pod': '10ft x 10ft Kapsul Standard',
  '10ft x 10ft studio pod': '10ft x 10ft Kapsul Standard',
  '10ft x 8ft culinary kiosk': '10ft x 8ft Kapsul Standard',
  '10ft x 10ft smart pod': '10ft x 10ft Kapsul Standard',
  '10ft x 10ft kiosk pintar': '10ft x 10ft Kapsul Standard'
};

export function normalizeLegacySlotName(slotIdOrCode?: string, currentName?: string): string {
  const trimmed = (currentName || '').trim();
  if (!trimmed) {
    return (slotIdOrCode && LEGACY_CAPSULE_NAME_BY_ID[slotIdOrCode]) || 'Kapsul Niaga Belia';
  }
  const lower = trimmed.toLowerCase();
  if (LEGACY_CAPSULE_NAME_MAP[lower]) {
    return LEGACY_CAPSULE_NAME_MAP[lower];
  }
  return trimmed;
}

export function normalizeLegacySlotSize(currentSize?: string): string {
  const trimmed = (currentSize || '').trim();
  if (!trimmed) return '10ft x 10ft Kapsul Standard';
  const lower = trimmed.toLowerCase();
  return LEGACY_CAPSULE_SIZE_MAP[lower] || trimmed;
}

export function normalizeCapsuleSlot(slot: CapsuleSlot): CapsuleSlot {
  const normalizedName = normalizeLegacySlotName(slot.id, slot.name);
  const normalizedSize = slot.size ? normalizeLegacySlotSize(slot.size) : '10ft x 10ft Kapsul Standard';
  if (normalizedName === slot.name && normalizedSize === slot.size) {
    return slot;
  }
  return {
    ...slot,
    name: normalizedName,
    size: normalizedSize
  };
}

export const INITIAL_CAPSULE_SLOTS: CapsuleSlot[] = [
  {
    id: 'cap-umk-01',
    code: 'CAP-BCH-01',
    name: 'Kapsul Niaga Belia Bachok 01',
    hubLocation: 'Hab Usahawan Bachok (Zon Keusahawanan)',
    district: 'Bachok',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 150,
    dailyRate: 15,
    status: 'occupied',
    amenities: ['Palam Elektrik 13A', 'Bekalan Air Bersih', 'WiFi 500Mbps', 'Rak Paparan Kaca', 'Sistem POS Berpusat'],
    currentTenantBusinessName: 'D’Kelate Artisan Coffee & Pastry',
    currentTenantId: 'demo-tenant-1',
    imageUrl: '/assets/generated/kiosk_modular_kbelia.jpg',
    createdAt: '2026-03-01T08:00:00.000Z'
  },
  {
    id: 'cap-kb-01',
    code: 'CAP-KB-01',
    name: 'Kapsul Niaga Belia Kota Bharu 01',
    hubLocation: 'Pusat Transformasi Belia Kota Bharu (Kota Bharu Sentral)',
    district: 'Kota Bharu',
    size: '12ft x 10ft Kapsul Standard',
    monthlyRate: 200,
    dailyRate: 20,
    status: 'occupied',
    amenities: ['Penyaman Udara Terkawal', 'Paparan Skrin Digital LED', 'High-Speed WiFi', 'Ruang Kaunter Bersepadu', 'CCTV 24 Jam'],
    currentTenantBusinessName: 'Batik Belia Kontemporari',
    currentTenantId: 'demo-tenant-2',
    imageUrl: '/assets/generated/kiosk_modular_kbelia.jpg',
    createdAt: '2026-03-01T08:00:00.000Z'
  },
  {
    id: 'cap-jeli-01',
    code: 'CAP-JELI-01',
    name: 'Kapsul Niaga Belia Jeli 01',
    hubLocation: 'Hab Usahawan Jeli (Zon Komuniti)',
    district: 'Jeli',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 130,
    dailyRate: 14,
    status: 'available',
    amenities: ['Chiller & Ruang Simpanan Sejuk', 'Palam Kuasa 13A', 'WiFi Komuniti', 'Rak Paparan Buluh Moden', 'Bantuan Logistik'],
    imageUrl: kioskAgrotekImg,
    createdAt: '2026-03-01T08:00:00.000Z'
  },
  // +3 Demo Capsule Slots Tambahan
  {
    id: 'cap-tumpat-01',
    code: 'CAP-TMP-01',
    name: 'Kapsul Niaga Belia Tumpat 01',
    hubLocation: 'Hub Kraf & Budaya Tumpat (Pantai Sri Tujoh)',
    district: 'Tumpat',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 140,
    dailyRate: 15,
    status: 'available',
    amenities: ['Rak Pameran Seni Kraf', 'Lampu Spotlight Galeri', 'Palam Elektrik 13A', 'WiFi Komuniti', 'Kunci Pintar'],
    imageUrl: kioskKrafBatikImg,
    createdAt: '2026-03-01T08:00:00.000Z'
  },
  {
    id: 'cap-kb-02',
    code: 'CAP-KB-02',
    name: 'Kapsul Niaga Belia Kota Bharu 02',
    hubLocation: 'Pusat Transformasi Belia Kota Bharu (Kota Bharu Sentral)',
    district: 'Kota Bharu',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 190,
    dailyRate: 18,
    status: 'occupied',
    amenities: ['Dinding Akustik Mini Studio', 'Lampu Studio LED', 'High-Speed WiFi 1Gbps', 'Penyaman Udara', 'CCTV 24 Jam'],
    currentTenantBusinessName: 'Studio Belia Multimedia Kota Bharu',
    currentTenantId: 'demo-tenant-3',
    imageUrl: '/assets/generated/kiosk_modular_kbelia_1793924253417.jpg',
    createdAt: '2026-03-01T08:00:00.000Z'
  },
  {
    id: 'cap-pm-01',
    code: 'CAP-PM-01',
    name: 'Kapsul Niaga Belia Pasir Mas 01',
    hubLocation: 'Hub Niaga Belia Bandar Pasir Mas',
    district: 'Pasir Mas',
    size: '10ft x 8ft Kapsul Standard',
    monthlyRate: 135,
    dailyRate: 14,
    status: 'available',
    amenities: ['Saluran Air & Sinki Keluli', 'Palam Kuasa Heavy Duty', 'Kaunter Servis Hadapan', 'Ekzos Pengudaraan'],
    imageUrl: kioskKulinariImg,
    createdAt: '2026-03-01T08:00:00.000Z'
  }
];

export const INITIAL_BUSINESSES: BusinessListing[] = [
  {
    id: 'biz-01',
    ownerId: 'demo-tenant-1',
    ownerName: 'Ahmad Faizul Bin Razak',
    ownerEmail: 'faizul.artisan@gmail.com',
    ownerPhone: '+601123456789',
    businessName: 'D’Kelate Artisan Coffee & Pastry',
    tagline: 'Kopi bancuhan moden citarasa tempatan & pastry akok leleh',
    category: 'Makanan & Minuman (F&B)',
    district: 'Bachok',
    description: 'Inkubasi perniagaan belia tempatan yang menggabungkan seni kopi espresso moden dengan pencuci mulut tradisional Kelantan seperti Akok Tart, Kopi Nissem Melaka dan Croissant Durian Musang King.',
    ssmNumber: '202303123456 (TR0234123-X)',
    whatsapp: '601123456789',
    instagram: '@dkelate.artisan',
    tiktok: '@dkelatecoffee',
    logoUrl: '/assets/generated/usahawan_belia_lelaki.jpg',
    bannerUrl: '/assets/generated/kopi_nissem_melaka.jpg',
    isApproved: true,
    isFeatured: true,
    capsuleSlotId: 'cap-umk-01',
    createdAt: '2026-03-01T08:00:00.000Z'
  },
  {
    id: 'biz-02',
    ownerId: 'demo-tenant-2',
    ownerName: 'Nur Syafiqah Binti Zakaria',
    ownerEmail: 'syafiqah.batik@gmail.com',
    ownerPhone: '+60198765432',
    businessName: 'Batik Belia Kontemporari',
    tagline: 'Inovasi batik canting Kelantan berjiwa muda & streetwear',
    category: 'Fesyen, Batik & Kraf Kelantan',
    district: 'Kota Bharu',
    description: 'Memartabatkan warisan batik canting asli Kelantan dengan sentuhan corak geometri moden, kemeja kasual, tote bag kanvas batik, dan aksesori gaya hidup belia.',
    ssmNumber: '202403987654 (KT0192837-W)',
    whatsapp: '60198765432',
    instagram: '@batikbelia.co',
    tiktok: '@batikkontemporari',
    logoUrl: '/assets/generated/usahawan_belia_wanita.jpg',
    bannerUrl: '/assets/generated/batik_canting_kelantan.jpg',
    isApproved: true,
    isFeatured: true,
    capsuleSlotId: 'cap-kb-01',
    createdAt: '2026-03-01T08:00:00.000Z'
  },
  {
    id: 'biz-03',
    ownerId: 'demo-tenant-3',
    ownerName: 'Muhammad Harith Bin Yusoff',
    ownerEmail: 'harith.multimedia@gmail.com',
    ownerPhone: '+60139988776',
    businessName: 'Studio Belia Multimedia Kota Bharu',
    tagline: 'Solusi fotografi produk, video pemasaran digital & penjenamaan perniagaan belia',
    category: 'Teknologi & Servis Digital',
    district: 'Kota Bharu',
    description: 'Agensi kreatif dipelopori belia Kelantan menawarkan servis fotografi komersial, live streaming TikTok Shop, serta pembikinan video viral promosi usahawan mikro.',
    ssmNumber: '202403445566 (KT0298112-D)',
    whatsapp: '60139988776',
    instagram: '@studiobelia.kb',
    tiktok: '@studiobeliamedia',
    logoUrl: '/assets/generated/usahawan_belia_lelaki.jpg',
    bannerUrl: '/assets/generated/banner_kelantan_landmark_1793924253242.jpg',
    isApproved: true,
    isFeatured: true,
    capsuleSlotId: 'cap-kb-02',
    createdAt: '2026-03-01T08:00:00.000Z'
  }
];

export const INITIAL_PRODUCTS: ProductItem[] = [
  {
    id: 'prod-01',
    businessId: 'biz-01',
    ownerId: 'demo-tenant-1',
    name: 'Kopi Nissem Latte D’Kelate (Iced)',
    price: 8.50,
    description: 'Espresso double shot dicampur susu segar berkrim dan sirap nisan kelapa asli Kelantan.',
    category: 'Minuman Kopi',
    imageUrl: '/assets/generated/kopi_nissem_melaka.jpg',
    inStock: true,
    createdAt: '2026-03-01T08:00:00.000Z'
  },
  {
    id: 'prod-02',
    businessId: 'biz-02',
    ownerId: 'demo-tenant-2',
    name: 'Kain Pasang Batik Canting Sutera Eksklusif',
    price: 180.00,
    description: 'Batik lukis tangan asli atas fabrik sutera crepe berkualiti tinggi, corak geometri kontemporari.',
    category: 'Tekstil & Fesyen',
    imageUrl: '/assets/generated/batik_canting_kelantan.jpg',
    inStock: true,
    createdAt: '2026-03-01T08:00:00.000Z'
  },
  {
    id: 'prod-03',
    businessId: 'biz-03',
    ownerId: 'demo-tenant-3',
    name: 'Pakej Fotografi Produk & Video Promosi Media Sosial',
    price: 150.00,
    description: 'Sesi penggambaran 10 keping foto produk beresolusi tinggi beserta 1 video reel 15 saat siap suntingan.',
    category: 'Perkhidmatan Media',
    imageUrl: '/assets/generated/product_kelantan_delights_1793924253401.jpg',
    inStock: true,
    createdAt: '2026-03-01T08:00:00.000Z'
  },
  // +3 Demo Products Tambahan
  {
    id: 'prod-04',
    businessId: 'biz-01',
    ownerId: 'demo-tenant-1',
    name: 'Set Akok Kedut Tradisional & Karamel Pandan (6 Biji)',
    price: 10.00,
    description: 'Akok bakar segar menggunakan telur itik pilihan, santan pekat, dan manisan nisan kampung.',
    category: 'Pastri & Kuih Tradisi',
    imageUrl: '/assets/generated/akok_kelantan_tradisi.jpg',
    inStock: true,
    createdAt: '2026-03-01T08:00:00.000Z'
  },
  {
    id: 'prod-05',
    businessId: 'biz-01',
    ownerId: 'demo-tenant-1',
    name: 'Keropok Lekor Rangup & Sos Pencicah Kelate (Pek 500g)',
    price: 12.00,
    description: 'Keropok lekor ikan tamban segar vakum siap goreng beserta sos cili manis buatan sendiri.',
    category: 'Makanan Sedia Masak',
    imageUrl: '/assets/generated/keropok_lekor_kelantan.jpg',
    inStock: true,
    createdAt: '2026-03-01T08:00:00.000Z'
  },
  {
    id: 'prod-06',
    businessId: 'biz-02',
    ownerId: 'demo-tenant-2',
    name: 'Miniatur Wau Bulan Hiasan Kraf & Bingkai Eksklusif',
    price: 65.00,
    description: 'Cenderamata kraf warisan Kelantan buatan tangan belia Tumpat sesuai sebagai hadiah korporat.',
    category: 'Kraf & Cenderamata',
    imageUrl: '/assets/generated/wau_bulan_kelantan.jpg',
    inStock: true,
    createdAt: '2026-03-01T08:00:00.000Z'
  }
];

export const INITIAL_PROGRAMS: YouthProgram[] = [
  {
    id: 'prog-01',
    title: 'Geran Pelancaran Kiosk Belia Kelantan 2026 (Fasa 2)',
    category: 'Geran & Dana',
    date: 'Permohonan Dibuka: 1 - 30 Setiap Bulan',
    location: 'Atas Talian / Hab Usahawan Bachok',
    description: 'Bantuan subsidi sewaan kiosk belia sehingga 50% selama 6 bulan pertama serta pembiayaan mikro permulaan RM3,000 untuk belia Kelantan berumur 18-35 tahun.',
    organizer: 'Unit Pembangunan Usahawan Belia & Hab Usahawan KBelia',
    grantAmount: 'RM3,000 + Subsidi Sewa Kiosk',
    registrationLink: '#',
    imageUrl: programGeranInkubasiImg,
    isFeatured: true,
    createdAt: '2026-03-01T08:00:00.000Z'
  },
  {
    id: 'prog-02',
    title: 'Bengkel Pemasaran Digital & E-Dagang Usahawan Kiosk',
    category: 'Bengkel & Latihan',
    date: 'Setiap Hari Sabtu (9:00 AM - 1:00 PM)',
    location: 'Studio Media Belia Kota Bharu Sentral, Kota Bharu',
    description: 'Latihan amali fotografi produk berkualiti tinggi guna telefon pintar, teknik buat live stream berimpak tinggi, dan pengurusan order e-dagang.',
    organizer: 'Komuniti Belia Kreatif Kelantan',
    grantAmount: 'Percuma (Terhad 30 Peserta)',
    registrationLink: '#',
    imageUrl: acaraKarnivalBeliaImg,
    isFeatured: true,
    createdAt: '2026-03-01T08:00:00.000Z'
  },
  {
    id: 'prog-03',
    title: 'Hari Pembentangan Kapsul Belia & Jaringan Rakan Industri',
    category: 'Pitching & Inkubasi',
    date: '28 Ogos 2026 (Khamis)',
    location: 'Dewan Hab Usahawan Kota Bharu',
    description: 'Peluang membentangkan cadangan perniagaan di hadapan pelabur pemula, panel pembiayaan mikro, geran digital dan rakan industri tempatan.',
    organizer: 'Inkubator Belia & Rakan Industri Kelantan',
    grantAmount: 'Dana Padanan Sehingga RM10,000',
    registrationLink: '#',
    imageUrl: programGeranInkubasiImg,
    isFeatured: false,
    createdAt: '2026-03-01T08:00:00.000Z'
  }
];
