import {
  B2BListing,
  BusinessListing,
  CapsuleSlot,
  CommunityCategory,
  MentorProfile,
  NewsCategory,
  PortalNews,
  ProductItem,
  YouthEvent,
  YouthProgram
} from '../types';
import type { SupportedLanguage } from '../context/LanguageContext';

export function localizeBusinessCategory(category?: string, lang: SupportedLanguage = 'ms'): string {
  const isEn = lang === 'en';
  switch (category) {
    case 'Semua Kategori':
    case 'Semua':
      return isEn ? 'All Categories' : 'Semua Kategori';
    case 'Makanan & Minuman (F&B)':
    case 'Makanan & Minuman':
      return isEn ? 'Food & Beverages (F&B)' : 'Makanan & Minuman';
    case 'Fesyen, Batik & Kraf Kelantan':
      return isEn ? 'Fashion, Batik & Kelantan Crafts' : 'Fesyen, Batik & Kraf Kelantan';
    case 'Teknologi & Servis Digital':
      return isEn ? 'Technology & Digital Services' : 'Teknologi & Servis Digital';
    case 'Kecantikan & Kesihatan':
      return isEn ? 'Beauty & Health' : 'Kecantikan & Kesihatan';
    case 'Pertanian & Agrotek':
      return isEn ? 'Agriculture & Agrotech' : 'Pertanian & Agrotek';
    case 'Runcit & Gaya Hidup':
      return isEn ? 'Retail & Lifestyle' : 'Runcit & Gaya Hidup';
    default:
      return category || (isEn ? 'Food & Beverages' : 'Makanan & Minuman');
  }
}

export function localizeDistrict(district?: string, lang: SupportedLanguage = 'ms'): string {
  const isEn = lang === 'en';
  if (!district || district === 'Semua Jajahan' || district === 'Semua Daerah' || district === 'Semua') {
    return isEn ? 'Across Kelantan' : 'Seluruh Kelantan';
  }
  return district;
}

export function localizeProgramCategory(category?: string, lang: SupportedLanguage = 'ms'): string {
  const isEn = lang === 'en';
  switch (category) {
    case 'Semua':
      return isEn ? 'All Categories' : 'Semua Kategori';
    case 'Geran & Dana':
      return isEn ? 'Grants & Funding' : 'Geran & Dana';
    case 'Bengkel & Latihan':
      return isEn ? 'Workshops & Training' : 'Bengkel & Latihan';
    case 'Pameran & Ekspo':
      return isEn ? 'Expos & Exhibitions' : 'Pameran & Ekspo';
    case 'Pitching & Inkubasi':
      return isEn ? 'Pitching & Incubation' : 'Bidaan & Inkubasi';
    default:
      return category || '';
  }
}

export function localizeSlotStatus(status?: string, lang: SupportedLanguage = 'ms'): string {
  const isEn = lang === 'en';
  switch (status) {
    case 'available':
      return isEn ? 'Available' : 'Kosong';
    case 'occupied':
      return isEn ? 'Occupied' : 'Ada Penyewa';
    case 'reserved':
      return isEn ? 'Reserved' : 'Ditempah';
    case 'maintenance':
      return isEn ? 'Maintenance' : 'Penyelenggaraan';
    default:
      return status || '';
  }
}

export function localizeApprovalStatus(status?: string, lang: SupportedLanguage = 'ms'): string {
  const isEn = lang === 'en';
  switch (status) {
    case 'pending':
      return isEn ? 'Pending Review' : 'Menunggu Semakan';
    case 'approved':
      return isEn ? 'Approved' : 'Diluluskan';
    case 'rejected':
      return isEn ? 'Rejected' : 'Ditolak';
    case 'cancelled':
      return isEn ? 'Cancelled' : 'Dibatalkan';
    default:
      return status || '';
  }
}

export function localizeMentorshipStatus(status?: string, lang: SupportedLanguage = 'ms'): string {
  const isEn = lang === 'en';
  switch (status) {
    case 'pending':
      return isEn ? 'Pending' : 'Menunggu';
    case 'confirmed':
      return isEn ? 'Confirmed' : 'Disahkan';
    case 'completed':
      return isEn ? 'Completed' : 'Selesai';
    case 'cancelled':
      return isEn ? 'Cancelled' : 'Dibatalkan';
    default:
      return status || '';
  }
}

export function localizeTicketStatus(status?: string, lang: SupportedLanguage = 'ms'): string {
  const isEn = lang === 'en';
  switch (status) {
    case 'received':
      return isEn ? 'Received' : 'Diterima';
    case 'in_progress':
      return isEn ? 'In Progress' : 'Dalam Tindakan';
    case 'resolved':
      return isEn ? 'Resolved' : 'Selesai';
    default:
      return status || '';
  }
}

export function localizeMentorshipMode(mode?: string, lang: SupportedLanguage = 'ms'): string {
  const isEn = lang === 'en';
  if (!mode) return isEn ? 'In-Person at Hub' : 'Bersemuka di Hab';
  const lower = mode.toLowerCase();
  if (lower.includes('google meet') || lower.includes('maya')) {
    return 'Google Meet';
  }
  return isEn ? 'In-Person at Hub' : 'Bersemuka di Hab';
}

export function localizeEventCategory(category?: string, lang: SupportedLanguage = 'ms'): string {
  const isEn = lang === 'en';
  switch (category) {
    case 'karnival':
      return isEn ? 'Carnival' : 'Karnival';
    case 'bengkel':
      return isEn ? 'Workshop' : 'Bengkel';
    case 'pitching':
      return isEn ? 'Pitching' : 'Bidaan';
    case 'expo':
      return isEn ? 'Expo' : 'Ekspo';
    default:
      return category || '';
  }
}

export function localizeNewsCategory(category?: NewsCategory | string, lang: SupportedLanguage = 'ms'): string {
  const isEn = lang === 'en';
  switch (category) {
    case 'Pengumuman':
      return isEn ? 'Announcement' : 'Pengumuman';
    case 'Geran & Dana':
      return isEn ? 'Grants & Funding' : 'Geran & Dana';
    case 'Program & Acara':
      return isEn ? 'Programs & Events' : 'Program & Acara';
    case 'Kapsul Niaga':
      return isEn ? 'Youth Kiosks' : 'Kapsul Niaga';
    case 'Info Terkini':
      return isEn ? 'Latest Updates' : 'Info Terkini';
    default:
      return category || '';
  }
}

export function localizeCommunityCategory(category?: CommunityCategory | string, lang: SupportedLanguage = 'ms'): string {
  const isEn = lang === 'en';
  switch (category) {
    case 'Soal Jawab Geran':
      return isEn ? 'Grants Q&A' : 'Soal Jawab Geran';
    case 'Operasi Kapsul':
      return isEn ? 'Kiosk Operations' : 'Operasi Kapsul';
    case 'Pemasaran & Jualan':
      return isEn ? 'Marketing & Sales' : 'Pemasaran & Jualan';
    case 'Lesen & SSM':
      return isEn ? 'Licensing & SSM' : 'Lesen & SSM';
    case 'Jaringan Daerah':
      return isEn ? 'District Network' : 'Jaringan Daerah';
    default:
      return category || '';
  }
}

const AMENITY_EN_MAP: Record<string, string> = {
  'Palam Elektrik 13A': '13A Power Outlet',
  'Bekalan Air Bersih': 'Clean Water Supply',
  'WiFi 500Mbps': '500Mbps WiFi',
  'Rak Paparan Kaca': 'Glass Display Rack',
  'Sistem POS Berpusat': 'Centralized POS System',
  'Penyaman Udara Terkawal': 'Climate-Controlled Air-Cond',
  'Paparan Skrin Digital LED': 'LED Digital Display Screen',
  'High-Speed WiFi': 'High-Speed WiFi',
  'Ruang Kaunter Bersepadu': 'Integrated Counter Space',
  'CCTV 24 Jam': '24-Hour CCTV',
  'Chiller & Ruang Simpanan Sejuk': 'Chiller & Cold Storage',
  'Palam Kuasa 13A': '13A Power Socket',
  'WiFi Komuniti': 'Community WiFi',
  'Rak Paparan Buluh Moden': 'Modern Bamboo Display Rack',
  'Bantuan Logistik': 'Logistics Support',
  'Rak Pameran Seni Kraf': 'Craft Exhibition Rack',
  'Lampu Spotlight Galeri': 'Gallery Spotlight Lighting',
  'Kunci Pintar': 'Smart Lock',
  'Dinding Akustik Mini Studio': 'Mini Studio Acoustic Wall',
  'Lampu Studio LED': 'LED Studio Lighting',
  'High-Speed WiFi 1Gbps': '1Gbps High-Speed WiFi',
  'Penyaman Udara': 'Air Conditioning',
  'Saluran Air & Sinki Keluli': 'Water Line & Steel Sink',
  'Palam Kuasa Heavy Duty': 'Heavy-Duty Power Outlet',
  'Kaunter Servis Hadapan': 'Front Service Counter',
  'Ekzos Pengudaraan': 'Exhaust Ventilation'
};

const AMENITY_MS_MAP: Record<string, string> = {
  'High-Speed WiFi': 'WiFi Berkelajuan Tinggi',
  'High-Speed WiFi 1Gbps': 'WiFi Berkelajuan Tinggi 1Gbps',
  'Palam Kuasa Heavy Duty': 'Palam Kuasa Tugas Berat',
  'Lampu Spotlight Galeri': 'Lampu Sorot Galeri',
  'Chiller & Ruang Simpanan Sejuk': 'Peti Sejuk & Ruang Simpanan'
};

export function localizeAmenity(amenity: string, lang: SupportedLanguage = 'ms'): string {
  if (lang === 'en') {
    return AMENITY_EN_MAP[amenity] || amenity;
  }
  return AMENITY_MS_MAP[amenity] || amenity;
}

export function localizeCapsuleSize(size?: string, lang: SupportedLanguage = 'ms'): string {
  if (!size) return lang === 'en' ? '10ft x 10ft Standard Kiosk' : 'Kapsul Piawai 10x10 kaki';
  if (lang === 'en') {
    return size.replace(/Kapsul Standard/gi, 'Standard Kiosk').replace(/Kiosk Pintar/gi, 'Smart Kiosk');
  }
  return size.replace(/Kapsul Standard/gi, 'Kapsul Piawai');
}

const SLOT_HUB_EN_MAP: Record<string, string> = {
  'cap-umk-01': 'Bachok Youth Entrepreneur Hub (Entrepreneurship Zone)',
  'cap-kb-01': 'Kota Bharu Youth Transformation Center (Kota Bharu Sentral)',
  'cap-jeli-01': 'Jeli Entrepreneur Hub (Community Zone)',
  'cap-tumpat-01': 'Tumpat Craft & Culture Hub (Pantai Sri Tujoh)',
  'cap-kb-02': 'Kota Bharu Youth Transformation Center (Kota Bharu Sentral)',
  'cap-pm-01': 'Pasir Mas Town Youth Business Hub'
};

const SLOT_NAME_EN_MAP: Record<string, string> = {
  'cap-umk-01': 'Bachok Cafe Kiosk 01',
  'cap-kb-01': 'Sentral Exhibition Kiosk 01',
  'cap-jeli-01': 'Jeli Agro Kiosk 01',
  'cap-tumpat-01': 'Tumpat Exhibition Kiosk 01',
  'cap-kb-02': 'Sentral Digital Kiosk 02',
  'cap-pm-01': 'Pasir Mas Culinary Kiosk 01',
  'cap-kb-03': 'Kerian Culinary Kiosk 03',
  'cap-kb-04': 'Kerian Kitchen Kiosk 04',
  'cap-bch-02': 'Bachok Service Kiosk 02',
  'cap-bch-03': 'Pantai Irama Kiosk 03',
  'cap-pp-01': 'Tok Bali Retail Kiosk 01',
  'cap-pp-02': 'Pasir Puteh Info Kiosk 02',
  'cap-tm-01': 'Tanah Merah Exhibition Kiosk 01',
  'cap-mcg-01': 'Machang Exhibition Kiosk 01',
  'cap-kk-01': 'Kuala Krai Cafe Kiosk 01',
  'cap-gm-01': 'Gua Musang Agro Kiosk 01',
  'cap-pm-02': 'Pasir Mas Retail Kiosk 02',
  'cap-tumpat-02': 'Wakaf Bharu Craft Kiosk 02'
};

export function localizeSlotDisplay(slot: CapsuleSlot, lang: SupportedLanguage = 'ms'): CapsuleSlot {
  if (lang !== 'en') {
    return {
      ...slot,
      size: localizeCapsuleSize(slot.size, 'ms'),
      amenities: (slot.amenities || []).map((a) => localizeAmenity(a, 'ms'))
    };
  }
  return {
    ...slot,
    name: SLOT_NAME_EN_MAP[slot.id] || slot.name.replace(/Kapsul Niaga Belia/gi, 'Youth Business Kiosk'),
    hubLocation:
      SLOT_HUB_EN_MAP[slot.id] ||
      slot.hubLocation
        .replace(/Hab Usahawan/gi, 'Entrepreneur Hub')
        .replace(/Hub Niaga Belia/gi, 'Youth Business Hub')
        .replace(/Pusat Transformasi Belia/gi, 'Youth Transformation Center'),
    size: localizeCapsuleSize(slot.size, 'en'),
    amenities: (slot.amenities || []).map((a) => localizeAmenity(a, 'en'))
  };
}

const PROGRAM_EN_MAP: Record<
  string,
  Partial<Pick<YouthProgram, 'title' | 'date' | 'location' | 'description' | 'organizer' | 'grantAmount'>>
> = {
  'prog-01': {
    title: 'Kelantan Youth Kiosk Launch Grant 2026 (Phase 2)',
    date: 'Applications Open: 1st – 30th Monthly',
    location: 'Online & Bachok Entrepreneur Hub',
    description:
      'Up to 50% youth kiosk rental subsidy for the first 6 months plus RM3,000 startup micro-funding for Kelantan youth aged 18–35.',
    organizer: 'Youth Entrepreneur Development Unit & KBelia Hub',
    grantAmount: 'RM3,000 + Kiosk Rent Subsidy'
  },
  'prog-02': {
    title: 'Digital Marketing & E-Commerce Workshop for Kiosk Entrepreneurs',
    date: 'Every Saturday (9:00 AM – 1:00 PM)',
    location: 'Kota Bharu Sentral Youth Media Studio, Kota Bharu',
    description:
      'Hands-on training in smartphone product photography, high-impact livestreaming techniques, and e-commerce order management.',
    organizer: 'Kelantan Creative Youth Community',
    grantAmount: 'Free (Limited to 30 Seats)'
  },
  'prog-03': {
    title: 'Youth Kiosk Pitching Day & Industry Partner Networking',
    date: '28 August 2026 (Thursday)',
    location: 'Kota Bharu Entrepreneur Hub Hall',
    description:
      'Pitch your business idea directly to seed investors, micro-financing panels, digital grant evaluators, and local industry partners.',
    organizer: 'Kelantan Youth Incubator & Industry Partners',
    grantAmount: 'Matching Grant Up to RM10,000'
  }
};

export function localizeProgramDisplay(program: YouthProgram, lang: SupportedLanguage = 'ms'): YouthProgram {
  if (lang !== 'en') return program;
  const tr = PROGRAM_EN_MAP[program.id];
  if (!tr) return program;
  return {
    ...program,
    ...tr
  };
}

const MENTOR_EN_MAP: Record<
  string,
  Partial<Pick<MentorProfile, 'title' | 'agency' | 'expertise' | 'bio'>>
> = {
  'mentor-1': {
    title: 'Head of Digital Marketing & Entrepreneur Hub Coaching Panel',
    agency: 'KBelia Entrepreneur Hub (Internal Mentor)',
    expertise: [
      'Digital Marketing & E-Commerce',
      'Branding & Online Sales Strategy',
      'Youth Business Expansion'
    ],
    bio: 'Over 15 years of experience coaching East Coast youth entrepreneurs to 6-figure sales through digital channels and entrepreneurship hub management.'
  },
  'mentor-2': {
    title: 'Contemporary Craft Founder & Entrepreneurship Industry Expert',
    agency: 'Industry Partner & Product Development (Industry Expert)',
    expertise: [
      'Export Market Entry & Fashion',
      'Product Quality Control & Supply Chain',
      'Women Entrepreneurship & Heritage Craft'
    ],
    bio: 'Kelantan Innovative Women Entrepreneur Award winner and seasoned industry expert who has helped export local craft products to 8 countries.'
  },
  'mentor-3': {
    title: 'Business Financial Consultant & Auditor',
    agency: 'Finance & Audit Industry Partner (Industry Expert)',
    expertise: [
      'Kiosk Financial Statement Preparation',
      'Micro-Financing & Digital Grant Applications',
      'Tax & Cashflow Management'
    ],
    bio: 'Experienced accountant helping micro-entrepreneurs prepare cashflow records and proposals for micro-financing and business grants up to RM50,000.'
  },
  'mentor-4': {
    title: 'Agrotechnology & Food Processing Specialist (Jeli Hub)',
    agency: 'KBelia Entrepreneur Hub (Internal Mentor)',
    expertise: [
      'Food Packaging & Shelf-Life Standards',
      'Halal Certification & Food Safety Compliance',
      'Kelantan Agrotech Supply Chain'
    ],
    bio: 'Food safety certification and agro-based product development specialist helping rural micro-entrepreneurs enter major supermarket chains.'
  }
};

export function localizeMentorDisplay(mentor: MentorProfile, lang: SupportedLanguage = 'ms'): MentorProfile {
  if (lang !== 'en') return mentor;
  const tr = MENTOR_EN_MAP[mentor.id];
  if (!tr) return mentor;
  return {
    ...mentor,
    ...tr
  };
}

const BUSINESS_EN_MAP: Record<string, Partial<Pick<BusinessListing, 'tagline' | 'description'>>> = {
  'biz-01': {
    tagline: 'Modern craft espresso meets authentic Kelantanese melted akok pastry',
    description:
      'Local youth incubation cafe blending modern espresso craft with traditional Kelantanese delicacies such as Akok Tart, Kopi Nissem Melaka, and Musang King Durian Croissants.'
  },
  'biz-02': {
    tagline: 'Modern Kelantanese hand-drawn batik fashion & youth streetwear',
    description:
      'Preserving authentic Kelantanese hand-drawn batik heritage with contemporary geometric motifs, casual shirts, canvas batik tote bags, and youth lifestyle accessories.'
  },
  'biz-03': {
    tagline: 'Product photography, TikTok ad production & youth brand studios',
    description:
      'Youth-led creative agency in Kelantan offering commercial product photography, TikTok Shop livestream production, and viral promotional videos for micro-entrepreneurs.'
  }
};

export function localizeBusinessDisplay(biz: BusinessListing, lang: SupportedLanguage = 'ms'): BusinessListing {
  if (lang !== 'en') return biz;
  const tr = BUSINESS_EN_MAP[biz.id];
  if (!tr) return biz;
  return {
    ...biz,
    ...tr
  };
}

const PRODUCT_EN_MAP: Record<string, Partial<Pick<ProductItem, 'name' | 'description' | 'category'>>> = {
  'prod-01': {
    name: 'Kopi Nissem Latte D’Kelate (Iced)',
    description: 'Double-shot espresso blended with fresh creamy milk and authentic Kelantanese coconut nisan syrup.',
    category: 'Coffee & Drinks'
  },
  'prod-02': {
    name: 'Exclusive Hand-Drawn Silk Crepe Batik Fabric',
    description: 'Authentic hand-drawn batik on premium crepe silk featuring contemporary geometric motifs.',
    category: 'Textiles & Fashion'
  },
  'prod-03': {
    name: 'Product Photography & Social Reel Promotion Package',
    description: '10 high-resolution studio product photos plus 1 edited 15-second promotional reel.',
    category: 'Media Services'
  },
  'prod-04': {
    name: 'Traditional Akok Kedut & Pandan Caramel Set (6 pcs)',
    description: 'Freshly baked akok crafted with selected duck eggs, rich coconut milk, and kampung palm nisan.',
    category: 'Pastries & Heritage Snacks'
  },
  'prod-05': {
    name: 'Crispy Keropok Lekor & Sweet Chili Dip (500g Pack)',
    description: 'Vacuum-sealed fresh tamban fish keropok lekor ready to fry, paired with housemade sweet chili dip.',
    category: 'Ready-to-Cook Food'
  },
  'prod-06': {
    name: 'Framed Miniature Wau Bulan Heritage Craft',
    description: 'Handcrafted Kelantanese heritage souvenir by Tumpat youth artisans, ideal for corporate gifts.',
    category: 'Crafts & Souvenirs'
  }
};

export function localizeProductDisplay(product: ProductItem, lang: SupportedLanguage = 'ms'): ProductItem {
  if (lang !== 'en') return product;
  const tr = PRODUCT_EN_MAP[product.id];
  if (!tr) return product;
  return {
    ...product,
    ...tr
  };
}

const B2B_EN_MAP: Record<string, Partial<Pick<B2BListing, 'title' | 'description' | 'date'>>> = {
  'b2b-1': {
    title: 'Seeking Local Roasted Coffee Bean Supplier',
    description: 'Need a consistent supply of 15–20kg premium roasted coffee beans weekly for youth kiosk operations.',
    date: 'Today'
  },
  'b2b-2': {
    title: 'Supplying Ready-Packed Cooking Pastes & Sambal for Kiosks',
    description: 'Wholesale crispy anchovy sambal and East Coast cooking pastes with 35% retailer margin for kiosk operators.',
    date: 'Yesterday'
  },
  'b2b-3': {
    title: 'Custom Batik Uniforms & Youth Corporate Tote Bags',
    description: 'Accepting bulk orders for kiosk aprons, team uniforms, and Kelantanese batik corporate gifts.',
    date: '2 days ago'
  }
};

export function localizeB2BDisplay(item: B2BListing, lang: SupportedLanguage = 'ms'): B2BListing {
  if (lang !== 'en') return item;
  const tr = B2B_EN_MAP[item.id];
  if (tr) {
    return { ...item, ...tr };
  }
  const dateEn =
    item.date === 'Hari ini'
      ? 'Today'
      : item.date === 'Semalam'
      ? 'Yesterday'
      : item.date === '2 hari lepas'
      ? '2 days ago'
      : item.date;
  return { ...item, date: dateEn };
}

const NEWS_EN_MAP: Record<string, Partial<Pick<PortalNews, 'title' | 'summary' | 'content' | 'authorName'>>> = {
  'news-demo-01': {
    title: '2026 Kelantan Youth Kiosk Applications Open With 50% Rent Subsidy',
    summary:
      'KBelia Entrepreneur Hub launches a new intake of air-conditioned modular kiosks in Kota Bharu, Bachok, Jeli, and Tumpat for youth aged 18 to 35.',
    content:
      'The Kelantan Youth Entrepreneur Secretariat (KBelia) is pleased to announce the opening of 2026 Youth Kiosk applications starting this week.\n\nThis initiative provides up to 50% rental subsidy for the first six months to help young entrepreneurs launch physical retail outlets without heavy upfront capital.\n\nEach kiosk unit comes equipped with 13A electrical outlets, high-speed WiFi, modern display racks, and cashless QR payment support for daily sales tracking.\n\nInterested applicants should hold an active SSM registration or have registration in progress, and submit a brief business pitch via the Kiosk Booking module.',
    authorName: 'Admin Nabil (KBelia Admin)'
  },
  'news-demo-02': {
    title: 'Youth Startup & Growth Grants Up to RM10,000 Now Open for Review',
    summary:
      'Youth entrepreneurs who have completed at least one mentor coaching session are eligible to apply for Round 1 equipment and raw-material grants.',
    content:
      'The Kelantan Youth Startup Grant (RM3,000) and Business Scale-Up Catalyst Fund (RM10,000) are now open to active youth entrepreneurs across Kelantan.\n\nPriority is given to Food & Beverage, contemporary Batik & Crafts, Agrotech, and Digital Service businesses with consistent sales logs and a Mentor endorsement letter.\n\nApplicants can review grant schemes and submit applications directly through the Youth Grants & Programs tab.',
    authorName: 'Admin Nabil (KBelia Admin)'
  },
  'news-demo-03': {
    title: 'Kelantan Young Entrepreneurs Carnival & Local Product Pitch 2026 at KB Sentral',
    summary:
      'Over 40 youth entrepreneur booths, B2B supplier matching sessions, and funding pitch competitions bring together East Coast young founders.',
    content:
      'This year’s Kelantan Young Entrepreneurs Carnival will run for three days at Kota Bharu Sentral featuring over 40 local youth brands.\n\nHighlights include the F&B and Youth Batik Pavilion, branding clinics led by Hub mentors, and B2B supplier matchmaking sessions.',
    authorName: 'KBelia Event Organizer'
  },
  'news-demo-04': {
    title: 'Smart Pod Upgrade: 500Mbps WiFi & Cashflow POS Now Live at 6 District Hubs',
    summary:
      'Network upgrades across Bachok, Kota Bharu, Pasir Mas, and Tumpat hubs make daily sales logging and cashless payments seamless.',
    content:
      'The KBelia technical team has completed Phase 1 network upgrades across six major Youth Kiosk hubs.\n\nWith stable 500Mbps WiFi coverage, merchants can record daily cash and QR sales reliably and submit maintenance tickets anytime.',
    authorName: 'KBelia Technical & Facilities Unit'
  },
  'news-demo-05': {
    title: 'Monthly Mentor Coaching Clinic Schedule & Fast-Track Business Verification',
    summary:
      'Internal hub mentors and industry specialists have opened in-person and Google Meet consultation slots for costing, branding, and sales strategy.',
    content:
      'Youth entrepreneurs preparing business plans before applying for micro-financing or digital grants can book in-person or Google Meet Mentor Clinic sessions directly in the portal.',
    authorName: 'Hub Coaching Secretariat'
  },
  'news-demo-draft-06': {
    title: '[Draft] Regional Export Collaboration for Youth Craft & Agrotech Products 2026',
    summary:
      'Draft news article under admin review regarding participation of shelf-stable food and youth craft brands in international trade expos.',
    content:
      'This article is saved as a Draft by Admin and is only visible to Admin accounts prior to publishing.',
    authorName: 'Admin Nabil (KBelia Admin)'
  }
};

export function localizeNewsDisplay(item: PortalNews, lang: SupportedLanguage = 'ms'): PortalNews {
  if (lang !== 'en') return item;
  const tr = NEWS_EN_MAP[item.id];
  if (!tr) return item;
  return { ...item, ...tr };
}

const EVENT_EN_MAP: Record<
  string,
  Partial<Pick<YouthEvent, 'title' | 'date' | 'time' | 'location' | 'organizer' | 'fee' | 'description'>>
> = {
  'evt-1': {
    title: 'Kelantan Youth Entrepreneurs & Batik Craft Expo 2026',
    date: '15–17 November 2026',
    time: '10:00 AM – 10:00 PM',
    location: 'Kota Bharu Sentral Concourse',
    organizer: 'KBelia Hub & Kelantan Craft Council',
    fee: 'RM50 per Booth (Subsidized)',
    description: 'Three-day exhibition featuring 40+ youth F&B, batik, and digital lifestyle stalls.'
  },
  'evt-2': {
    title: 'TikTok Shop & Product Photography Intensive Workshop',
    date: '23 November 2026',
    time: '9:00 AM – 1:00 PM',
    location: 'Bachok Youth Entrepreneur Hub Studio',
    organizer: 'KBelia Digital Media Unit',
    fee: 'Free for Registered Youth',
    description: 'Hands-on training to shoot high-converting short product videos and run live commerce.'
  },
  'evt-3': {
    title: 'Seed Grant Pitching & Micro-Financing Forum',
    date: '5 December 2026',
    time: '9:30 AM – 4:30 PM',
    location: 'Kota Bharu Convention Hall',
    organizer: 'Kelantan Youth Secretariat & Industry Partners',
    fee: 'Free Admission',
    description: 'Live pitching session before grant evaluators, TEKUN, and MARA micro-financing officers.'
  }
};

export function localizeEventDisplay(item: YouthEvent, lang: SupportedLanguage = 'ms'): YouthEvent {
  if (lang !== 'en') return item;
  const tr = EVENT_EN_MAP[item.id];
  if (!tr) return item;
  return { ...item, ...tr };
}
