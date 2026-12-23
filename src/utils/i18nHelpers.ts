import {
  B2BListing,
  BusinessListing,
  CapsuleSlot,
  CommunityCategory,
  CommunityPost,
  CommunityReply,
  KioskDailySale,
  MentorProfile,
  NewsCategory,
  PortalNews,
  ProductItem,
  YouthEvent,
  YouthNotification,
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
  'Ekzos Pengudaraan': 'Exhaust Ventilation',
  'Sinki Keluli Tahan Karat': 'Stainless Steel Sink',
  'Chiller Mini': 'Mini Chiller',
  'Meja Konsultasi': 'Consultation Desk',
  'Awning Teduh': 'Shade Awning',
  'Peti Sejuk Beku': 'Deep Freezer',
  'Kaunter Keluli': 'Steel Counter',
  'Lampu LED': 'LED Lighting',
  'Rak Pameran Produk': 'Product Display Rack',
  'Chiller Minuman': 'Beverage Chiller',
  'Rak Sayuran Segar': 'Fresh Produce Rack',
  'Penghawa Dingin': 'Air Conditioning',
  'Sinki Keluli': 'Steel Sink',
  'Penyedut Asap': 'Exhaust Hood',
  'Lampu Spotlight': 'Spotlight Lighting'
};

const AMENITY_MS_MAP: Record<string, string> = {
  'High-Speed WiFi': 'WiFi Berkelajuan Tinggi',
  'High-Speed WiFi 1Gbps': 'WiFi Berkelajuan Tinggi 1Gbps',
  'Palam Kuasa Heavy Duty': 'Palam Kuasa Tugas Berat',
  'Lampu Spotlight Galeri': 'Lampu Sorot Galeri',
  'Lampu Spotlight': 'Lampu Sorot',
  'Chiller & Ruang Simpanan Sejuk': 'Peti Sejuk & Ruang Simpanan',
  'Chiller Mini': 'Peti Sejuk Mini',
  'Chiller Minuman': 'Peti Sejuk Minuman',
  'Awning Teduh': 'Kanopi Teduh'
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
  'cap-pm-01': 'Pasir Mas Town Youth Business Hub',
  'cap-kb-03': 'Kubang Kerian Business Plaza, Kota Bharu',
  'cap-kb-04': 'Kubang Kerian Business Plaza, Kota Bharu',
  'cap-bch-02': 'Bachok Entrepreneur Hub (Pantai Irama Zone)',
  'cap-bch-03': 'Bachok Entrepreneur Hub (Pantai Irama Zone)',
  'cap-pp-01': 'Tok Bali Trade Square, Pasir Puteh',
  'cap-pp-02': 'Pasir Puteh Sentral Square',
  'cap-tm-01': 'Tanah Merah Town Entrepreneur Hub',
  'cap-mcg-01': 'Machang Town Business Square',
  'cap-kk-01': 'Kuala Krai Youth Trade Center',
  'cap-gm-01': 'Bandar Baru Gua Musang Agro & Youth Hub',
  'cap-pm-02': 'Pasir Mas Town Youth Business Hub',
  'cap-tumpat-02': 'Wakaf Bharu Town, Tumpat'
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
    name: SLOT_NAME_EN_MAP[slot.id] || slot.name,
    hubLocation: SLOT_HUB_EN_MAP[slot.id] || slot.hubLocation,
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
    organizer: 'Youth Entrepreneur Development Unit & K-Belia Entrepreneur Hub',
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
    date: '28 December 2026 (Monday)',
    location: 'Kota Bharu Entrepreneur Hub Hall',
    description:
      'Pitch your business idea directly to seed investors, micro-financing panels, digital grant evaluators, and local industry partners.',
    organizer: 'Kelantan Youth Incubator & Industry Partners',
    grantAmount: 'Matching Grant Up to RM10,000'
  },
  'prog-04': {
    title: 'Halal Certification & Youth F&B Retort Packaging Clinic',
    date: '18 December 2026 (Friday)',
    location: 'Jeli Entrepreneur Hub & Food Technology Lab',
    description:
      'Intensive workshop on MeSTI compliance dossiers, nutrition labeling standards, and shelf-life testing for packaged foods.',
    organizer: 'Quality Certification Unit, K-Belia Entrepreneur Hub',
    grantAmount: 'Free (Includes Sample Kit)'
  },
  'prog-05': {
    title: 'Scale-Up Catalyst Fund for Modern Craft & Batik Products',
    date: '1 – 20 January 2027',
    location: 'Online & Tumpat Craft Hub',
    description:
      'Dedicated matching grant for craft, hand-drawn batik, and songket entrepreneurs to upgrade workshop machinery and export marketing.',
    organizer: 'Kelantan Youth Entrepreneurship Development Committee',
    grantAmount: 'RM5,000'
  },
  'prog-06': {
    title: 'East Coast Young Entrepreneurs Expo & Supplier Matching',
    date: '22 – 24 January 2027',
    location: 'Sultan Muhammad IV Stadium Grounds, Kota Bharu',
    description:
      'Youth product pavilion featuring entrepreneurs from all 10 districts plus B2B wholesale matching with supermarkets and local cafe chains.',
    organizer: 'Kelantan Youth Expo Secretariat',
    grantAmount: '80% Booth Sponsorship'
  },
  'prog-07': {
    title: 'Smart Agropreneur & Rural Youth Fertigation Incubator',
    date: '5 – 6 February 2027',
    location: 'Kuala Krai & Gua Musang Agrotech Hub',
    description:
      'Six-month incubation program for young agropreneurs starting modern fertigation farms and commercial stingless bee honey harvesting.',
    organizer: 'K-Belia Kelantan Agrotech Cluster',
    grantAmount: 'RM4,000 Fertigation Starter Kit'
  },
  'prog-08': {
    title: 'Digital Cashbook, Micro-Audit & SME Tax Compliance Course',
    date: '20 February 2027 (Saturday)',
    location: 'Kota Bharu Sentral Training Hall',
    description:
      'Practical session on daily sales ledger management, separating business bank accounts, and preparing straightforward profit-and-loss statements.',
    organizer: 'K-Belia Certified Accountants Panel',
    grantAmount: 'Free + Certificate of Participation'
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
  Partial<Pick<MentorProfile, 'title' | 'agency' | 'expertise' | 'bio' | 'availableDays'>>
> = {
  'mentor-1': {
    title: 'Head of Digital Marketing & Entrepreneur Hub Coaching Panel',
    agency: 'K-Belia Entrepreneur Hub (Internal Mentor)',
    expertise: [
      'Digital Marketing & E-Commerce',
      'Branding & Online Sales Strategy',
      'Youth Business Expansion'
    ],
    bio: 'Over 15 years of experience coaching East Coast youth entrepreneurs to 6-figure sales through digital channels and entrepreneurship hub management.',
    availableDays: 'Monday – Thursday (9:00 AM – 4:30 PM)'
  },
  'mentor-2': {
    title: 'Contemporary Craft Founder & Entrepreneurship Industry Expert',
    agency: 'Industry Partner & Product Development (Industry Expert)',
    expertise: [
      'Export Market Entry & Fashion',
      'Product Quality Control & Supply Chain',
      'Women Entrepreneurship & Heritage Craft'
    ],
    bio: 'Kelantan Innovative Women Entrepreneur Award winner who has helped export local craft products to 8 countries.',
    availableDays: 'Tuesday & Thursday (10:00 AM – 4:00 PM)'
  },
  'mentor-3': {
    title: 'Business Financial Consultant & Auditor',
    agency: 'Finance & Audit Industry Partner (Industry Expert)',
    expertise: [
      'Kiosk Financial Statement Preparation',
      'Micro-Financing & Digital Grant Applications',
      'Tax & Cashflow Management'
    ],
    bio: 'Chartered accountant helping micro-entrepreneurs prepare cashflow records and proposals for micro-financing and business grants.',
    availableDays: 'Monday & Wednesday (9:30 AM – 4:30 PM)'
  },
  'mentor-4': {
    title: 'Agrotechnology & Food Processing Specialist (Jeli Hub)',
    agency: 'K-Belia Entrepreneur Hub (Internal Mentor)',
    expertise: [
      'Food Packaging & Shelf-Life Standards',
      'Halal Certification & Food Safety Compliance',
      'Kelantan Agrotech Supply Chain'
    ],
    bio: 'Food safety certification and agro-based product development specialist helping rural micro-entrepreneurs enter supermarket retail chains.',
    availableDays: 'Sunday & Tuesday (9:00 AM – 3:30 PM)'
  },
  'mentor-5': {
    title: 'Retail Operations & District Kiosk Management Advisor',
    agency: 'Kelantan Trade & Retail Secretariat',
    expertise: [
      'Kiosk Stock & Margin Management',
      'Physical Premise Merchandising',
      'Retail Customer Service'
    ],
    bio: 'Operations director of a local retail chain specializing in inventory systems and F&B product pricing strategy.',
    availableDays: 'Monday – Wednesday (10:00 AM – 4:00 PM)'
  },
  'mentor-6': {
    title: 'Branding, Packaging & Consumer Psychology Specialist',
    agency: 'East Coast Creative Incubator',
    expertise: [
      'Visual Branding & Label Design',
      'Heritage Brand Storytelling',
      'E-Commerce Product Catalogs'
    ],
    bio: 'Guided over 70 food and cosmetic founders in upgrading basic packaging into supermarket shelf-ready retail products.',
    availableDays: 'Tuesday & Thursday (2:00 PM – 5:00 PM)'
  },
  'mentor-7': {
    title: 'Short-Form Video & TikTok Shop Coach',
    agency: 'Kota Bharu Creative Media Community',
    expertise: [
      'Reels & TikTok Video Production',
      'Livestream Selling Scripts',
      'Localized Paid Ad Targeting'
    ],
    bio: 'Trains young founders to shoot high-converting product videos using smartphones to attract customers around district hubs.',
    availableDays: 'Sunday & Wednesday (10:00 AM – 4:00 PM)'
  },
  'mentor-8': {
    title: 'JAKIM Halal Certification & MeSTI Standards Specialist',
    agency: 'Kelantan Halal Quality Development Unit',
    expertise: [
      'Micro Halal Certification Files',
      'MeSTI Kitchen & Hygiene Compliance',
      'Raw Ingredient Traceability Records'
    ],
    bio: 'Experienced guiding F&B entrepreneurs through MeSTI and Halal certification dossiers within 90 days.',
    availableDays: 'Monday & Thursday (9:00 AM – 1:00 PM)'
  },
  'mentor-9': {
    title: 'Smart Agrotech & Community Farm Automation Advisor',
    agency: 'Gua Musang & Kuala Krai Youth Agropreneur Cluster',
    expertise: [
      'Fertigation & Agricultural IoT Systems',
      'Farm Production Costing',
      'Cold-Chain Logistics'
    ],
    bio: 'Agricultural engineer helping rural youth build cost-effective fertigation setups and sell directly to wholesale buyers.',
    availableDays: 'Saturday & Tuesday (9:30 AM – 4:00 PM)'
  },
  'mentor-10': {
    title: 'B2B Contracts, Cooperatives & TEKUN Financing Consultant',
    agency: 'Kelantan Young Entrepreneurs Cooperative Network',
    expertise: [
      'B2B Wholesale Supply Negotiation',
      'Micro-Loan Business Proposals',
      'Contract Risk Management'
    ],
    bio: 'Coaches growth-stage entrepreneurs entering hotel, cooperative, and mini-market supply chains across the East Coast.',
    availableDays: 'Sunday & Wednesday (11:00 AM – 5:00 PM)'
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

const BUSINESS_EN_MAP: Record<
  string,
  Partial<Pick<BusinessListing, 'tagline' | 'description' | 'businessHours'>>
> = {
  'biz-01': {
    tagline: 'Modern espresso craft with authentic local flavor & warm akok pastries',
    description:
      'Youth business incubation cafe pairing locally roasted coffee beans with pure coconut nisan syrup and freshly baked traditional akok every morning.',
    businessHours: 'Daily · 8:30 AM – 6:30 PM'
  },
  'biz-02': {
    tagline: 'Youth-driven Kelantanese hand-drawn batik fashion & streetwear',
    description:
      'Celebrating authentic Kelantanese hand-drawn batik heritage with modern geometric motifs, casual shirts, and canvas tote bags.',
    businessHours: 'Saturday – Thursday · 10:00 AM – 8:00 PM'
  },
  'biz-03': {
    tagline: 'Product photography, digital marketing video & youth brand studios',
    description:
      'Youth-led creative agency in Kelantan offering commercial product photography, TikTok Shop livestream production, and micro promo videos.',
    businessHours: 'Sunday – Thursday · 9:30 AM – 6:00 PM'
  },
  'biz-04': {
    tagline: 'Crispy anchovy sambal crafted from heirloom village recipes',
    description:
      'Producing bottled crispy anchovy sambal and long-shelf-life retort pouches tailored for students, travelers, and busy families.',
    businessHours: 'Sunday – Friday · 9:00 AM – 6:00 PM'
  },
  'biz-05': {
    tagline: 'Pure Pergau forest reserve stingless bee honey straight from the hive',
    description:
      'Cultivating Itama and Thoracica stingless bees along the Pergau forest edge with verified lab purity testing.',
    businessHours: 'Daily · 8:30 AM – 5:30 PM'
  },
  'biz-06': {
    tagline: 'Sauteed butterfly pea kerabu rice & honey-glazed percik chicken',
    description:
      'Serving East Coast heritage dishes prepared with fresh village herbs, organic ulam, and toasted spiced coconut.',
    businessHours: 'Saturday – Thursday · 7:30 AM – 3:30 PM'
  },
  'biz-07': {
    tagline: 'Cloud POS systems & fast QR menus for modular kiosk operators',
    description:
      'Building retail point-of-sale tools, cashless billing integrations, and e-commerce storefronts for micro-entrepreneurs.',
    businessHours: 'Sunday – Thursday · 9:00 AM – 6:00 PM'
  },
  'biz-08': {
    tagline: 'Handwoven songket & contemporary youth ceremonial sampin',
    description:
      'Offering bridal sampin, woven songket shawls, and festive attire crafted with young master weavers across Pasir Mas.',
    businessHours: 'Saturday – Thursday · 10:00 AM – 6:30 PM'
  },
  'biz-09': {
    tagline: 'Hot crispy East Coast fish keropok lekor & cheesy bites',
    description:
      'Mini processing kitchen producing fresh tamban fish keropok lekor near Tok Bali LKIM jetty in vacuum-sealed frozen packs.',
    businessHours: 'Daily · 10:00 AM – 7:00 PM'
  },
  'biz-10': {
    tagline: 'Finely shredded spiced local beef & chicken serunding',
    description:
      'Continuing Kampung Laut charcoal-hearth culinary heritage with modern airtight packaging for online retail and corporate gifting.',
    businessHours: 'Saturday – Thursday · 8:30 AM – 5:30 PM'
  },
  'biz-11': {
    tagline: 'Coastal cold brew village coffee & palm sugar lattes',
    description:
      'Serving bottled cold brew coffee and chilled drinks for travelers heading toward Perhentian Island via Tok Bali & Kuala Besut.',
    businessHours: 'Daily · 11:00 AM – 9:30 PM'
  },
  'biz-12': {
    tagline: 'Soft, easy-drape Kelantan embroidered cotton voile hijab',
    description:
      'Producing Japanese cotton voile bawal scarves finished with delicate floral edge embroidery by young Tanah Merah artisans.',
    businessHours: 'Saturday – Thursday · 9:30 AM – 6:30 PM'
  },
  'biz-13': {
    tagline: 'Waterproof stickers, product boxes & youth corporate apparel printing',
    description:
      'Helping micro-brands print oil-resistant bottle labels, folding packaging boxes, and team shirts with low minimum orders.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:00 PM'
  },
  'biz-14': {
    tagline: 'Custom corporate shirts, cafe aprons & team batik uniforms',
    description:
      'Small-batch garment workshop and computerized embroidery studio serving food stalls, clinics, and university clubs.',
    businessHours: 'Sunday – Friday · 9:00 AM – 6:00 PM'
  },
  'biz-15': {
    tagline: 'Fresh Kulai chilies & IoT-controlled fertigation seedlings',
    description:
      'Operating 2,000 Kulai chili polybags with automated nutrient pumps guided by real-time soil moisture sensors.',
    businessHours: 'Daily · 7:30 AM – 5:00 PM'
  },
  'biz-16': {
    tagline: 'Modern clean fades & men’s grooming treatments',
    description:
      'Barber Muda Pengkalan Chepa is an active Kota Bharu youth enterprise delivering modern men’s haircuts and haircare with trusted local quality.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-17': {
    tagline: 'Young coconut akok baked over traditional coconut husk embers',
    description:
      'Akok Nyor Beris Kubur Besar is an active Bachok youth enterprise crafting authentic coconut husk-baked akok pastries with local quality.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-18': {
    tagline: 'Logo design, stall buntings & custom product packaging',
    description:
      'Rantau Panjang Graphic & Signage Workshop is an active Pasir Mas youth enterprise delivering logos, stall signage, and custom product boxes.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-19': {
    tagline: 'Crispy salted & cheese-dusted horn plantain chips',
    description:
      'Manik Urai Horn Plantain Chips is an active Kuala Krai youth enterprise producing crunchy plantain snacks with consistent local quality.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-20': {
    tagline: 'Pandan milk coffee & bottled youth cafe beverages',
    description:
      'Kopi Hijau Dapur Gua is an active Gua Musang youth cafe crafting pandan milk coffee and bottled specialty drinks.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-21': {
    tagline: 'Stingless bee honey turmeric soap & natural herbal scrubs',
    description:
      'Sofea Kelate Herbal Skincare is an active Tanah Merah youth enterprise crafting natural honey-turmeric soaps and herbal body scrubs.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-22': {
    tagline: 'Honey-spiced marinated chicken satay & rich peanut sauce',
    description:
      'Dapur Satay Baung Bayam is an active Kota Bharu youth enterprise specializing in marinated frozen satay and signature peanut sauce.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-23': {
    tagline: 'Contemporary handwoven rattan baskets & home decor',
    description:
      'Cherang Ruku Modern Rattan Craft is an active Pasir Puteh youth studio creating minimalist woven rattan home pieces.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-24': {
    tagline: 'Fresh grey oyster mushrooms & crispy mushroom serunding',
    description:
      'Ayer Lanas Oyster Mushroom Agro is an active Jeli youth farm cultivating fresh oyster mushrooms and value-added mushroom snacks.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-25': {
    tagline: 'Year-round seasonal cek mek & warm palm sugar putu halba',
    description:
      'Chabang Empat Kuih Cek Mek & Putu Halba is an active Tumpat youth bakery serving traditional Kelantanese kuih year-round.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-26': {
    tagline: 'Fast smartphone screen & battery repairs for students',
    description:
      'Zaki UiTM Phone & Gadget Repair is an active Machang youth tech workshop providing rapid screen and battery replacements.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-27': {
    tagline: 'Fudgy dark chocolate brownies & blueberry cheese tarts',
    description:
      'Kubang Kerian Layer Cake & Brownies Cafe is an active Kota Bharu youth bakery crafting artisan chocolate brownies and cheese tarts.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-28': {
    tagline: 'Rambutan wood-smoked beef & lemak cili api cooking paste',
    description:
      'Sungai Durian Valley Smoked Beef is an active Kuala Krai youth enterprise producing smoked beef packs with aromatic coconut chili paste.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-29': {
    tagline: 'Pastel beach-inspired tie-dye batik shirts & kaftans',
    description:
      'Pantai Irama Tie-Dye Batik is an active Bachok youth fashion brand crafting breezy pastel batik shirts and resortwear.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-30': {
    tagline: 'Pesticide-free butterhead lettuce & crisp hydroponic greens',
    description:
      'Chiku Hydroponic Young Growers is an active Gua Musang agrotech enterprise supplying fresh pesticide-free hydroponic vegetables.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-31': {
    tagline: 'Daily fragrant wash, dry & fold express laundry service',
    description:
      'Tendong Express Wash & Fold is an active Pasir Mas youth service business offering fast daily laundry care.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-32': {
    tagline: 'Extra-frothy honey iced tea & sweet corn coffee',
    description:
      'Kopi Jagung & Teh Beng Madu TM is an active Tanah Merah beverage kiosk famous for frothy honey milk tea and sweet corn coffee.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-33': {
    tagline: 'Livestream store management & copywriting for micro-brands',
    description:
      'Anis Digital Copywriting & TikTok Live is an active Kota Bharu youth digital agency helping micro-entrepreneurs boost live sales.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-34': {
    tagline: 'Authentic anchovy extract budu & pounded chili sambal',
    description:
      'Kampung Besut Anchovy & Budu Cap Bunga is an active Tumpat heritage producer bottling pure anchovy budu sauce.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-35': {
    tagline: 'Soft melt-in-the-mouth Nutella horseshoe Swiss rolls',
    description:
      'Husna Tapak Kuda & Roll Cakes is an active Pasir Puteh youth bakery specializing in soft Nutella-filled roll cakes.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-36': {
    tagline: 'Homemade minced beef patties & house black pepper sauce',
    description:
      'Bukit Bunga Smash Burger Kiosk is an active Jeli youth eatery serving charcoal-grilled double cheese beef burgers.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-37': {
    tagline: 'Lemongrass & pandan scented soy wax candles & gift sets',
    description:
      'KB Aromatherapy Candles & Gift Wrap is an active Kota Bharu youth craft studio pouring natural soy candles and bespoke hampers.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-38': {
    tagline: 'Outdoor portraits & quality printed graduation photo albums',
    description:
      'East Coast Graduation & Event Photography is an active Bachok creative service capturing outdoor graduations and celebrations.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-39': {
    tagline: 'Preservative-free tamarind turmeric & Bentong ginger elixirs',
    description:
      'Temulawak Modern Herbal Tonic is an active Kuala Krai wellness enterprise brewing fresh preservative-free turmeric ginger drinks.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-40': {
    tagline: 'Engine oil changes & routine commuter motorcycle tuning',
    description:
      'Machang Youth Motorcycle Service Workshop is an active Machang enterprise offering reliable oil changes and basic tune-ups.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-41': {
    tagline: 'Soft milk-cream Golok buns & pandan kaya steamed buns',
    description:
      'Bandar Utama Golok Bread & Steamed Pau is an active Gua Musang youth bakery crafting fluffy milk-cream buns and steamed kaya pau.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-42': {
    tagline: 'Fast bio-link websites & online ordering menus for cafes',
    description:
      'Ridzuan Web & Cafe Ordering Systems is an active Pasir Mas digital studio building WhatsApp ordering catalogs and cafe websites.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-43': {
    tagline: 'Office catering trays & mini traditional breakfast packs',
    description:
      'Tanah Merah Talam & Seri Muka Kuih is an active Tanah Merah youth kitchen preparing traditional pandan layer kuih for events.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-44': {
    tagline: 'Middle Eastern spiced grilled beef wraps with garlic sauce',
    description:
      'Telipot Grilled Beef Kebab & Shawarma is an active Kota Bharu youth kiosk serving cheesy spiced beef shawarma wraps.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-45': {
    tagline: 'Traditional ladies massage & postpartum herbal wellness care',
    description:
      'Herbal Massage Oil & Mobile Ladies Spa is an active Bachok wellness service blending traditional village herbal oils and care.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-46': {
    tagline: 'Cleaned catfish & cage-farmed tilapia marinated in turmeric',
    description:
      'Gaal Cage-Farmed Catfish & Tilapia is an active Pasir Puteh youth aquaculture supplier delivering ready-to-cook marinated fish.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-47': {
    tagline: 'Heavyweight hand-painted floral & minimalist wau canvas totes',
    description:
      'Berangan Hand-Painted Canvas Bags is an active Tumpat youth studio crafting durable hand-painted canvas tote bags.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-48': {
    tagline: 'Thick creamy mango juice & zero-sugar fresh watermelon drinks',
    description:
      'Jeli Fresh Fruit & Plum Juice Kiosk is an active Jeli beverage kiosk serving thick mango smoothies and refreshing fruit juices.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-49': {
    tagline: 'Frozen crispy beef & potato spiral curry puffs',
    description:
      'Dapur Popia Sira Sambal & Mini Curry Puffs is an active Kuala Krai youth kitchen producing crispy frozen spiral curry puffs.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
  },
  'biz-50': {
    tagline: 'Hardware repair, SSD upgrades & small-office WiFi setup',
    description:
      'KB Laptop & Small Office Network Clinic is an active Kota Bharu tech business providing laptop servicing, SSD upgrades, and WiFi tuning.',
    businessHours: 'Saturday – Thursday · 9:00 AM – 6:30 PM'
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
    description: 'Double-shot espresso blended with fresh creamy milk and pure Kelantanese coconut nisan syrup.',
    category: 'Coffee & Drinks'
  },
  'prod-02': {
    name: 'Traditional Akok Kedut & Pandan Caramel Set (6 Pcs)',
    description: 'Freshly baked akok made with selected duck eggs, rich coconut milk, and kampung palm nisan.',
    category: 'Pastries & Heritage Kuih'
  },
  'prod-03': {
    name: 'Crispy Keropok Lekor & Kelate Dipping Sauce (500g Pack)',
    description: 'Vacuum-sealed fresh tamban fish keropok lekor ready to fry, paired with housemade sweet chili sauce.',
    category: 'Ready-to-Cook Food'
  },
  'prod-04': {
    name: 'Exclusive Hand-Drawn Silk Crepe Batik Fabric',
    description: 'Authentic hand-drawn batik on high-quality silk crepe featuring contemporary geometric motifs.',
    category: 'Textiles & Fashion'
  },
  'prod-05': {
    name: 'Framed Miniature Wau Bulan Heritage Craft',
    description: 'Handcrafted Kelantanese heritage souvenir by youth artisans, ideal for corporate gifts.',
    category: 'Crafts & Souvenirs'
  },
  'prod-06': {
    name: 'Product Photography & Social Media Promo Video Package',
    description: 'Photo shoot with 10 high-resolution product shots plus 1 edited 15-second promotional reel.',
    category: 'Media Services'
  },
  'prod-07': {
    name: 'Tok Abah Crispy Anchovy Sambal (220g Jar)',
    description: 'Quality anchovies fried crisp with golden shallots and selected dried chilies.',
    category: 'Pastes & Sambal'
  },
  'prod-08': {
    name: 'Ready-to-Cook Kelantan Gulai Darat Paste (250g)',
    description: 'Authentic Kelantanese gulai darat spice paste with zero artificial preservatives.',
    category: 'Pastes & Sambal'
  },
  'prod-09': {
    name: 'Special Combo Pack — Sambal Tok Abah Original',
    description: 'Value bundle featuring signature bestsellers from Sambal Tok Abah Original in Kota Bharu.',
    category: 'Pastes & Sambal'
  },
  'prod-10': {
    name: 'Pure Pergau Forest Stingless Bee Honey (350g)',
    description: 'Raw unheated kelulut honey harvested directly by young Jeli apiarists.',
    category: 'Agrotech Products'
  },
  'prod-11': {
    name: 'Special Combo Pack — Madu Kelulut Rimba Pergau',
    description: 'Value bundle featuring pure stingless bee honey favorites from Pergau in Jeli.',
    category: 'Agrotech Products'
  },
  'prod-12': {
    name: 'Honey Percik Chicken Kerabu Rice & Stuffed Chili Set',
    description: 'Natural blue butterfly-pea rice served with budu gravy, toasted coconut, solok lada, and honey percik chicken.',
    category: 'Main Dishes'
  },
  'prod-13': {
    name: 'Special Combo Pack — Dapur Bunga Telang Kubang Kerian',
    description: 'Value meal bundle from Dapur Bunga Telang Kubang Kerian in Kota Bharu.',
    category: 'Main Dishes'
  },
  'prod-14': {
    name: 'Kiosk POS & Digital Receipt Subscription (Annual)',
    description: 'Daily sales tracking, inventory control, and automated profit-and-loss reporting for kiosks.',
    category: 'Software & Systems'
  },
  'prod-15': {
    name: 'Special Combo Pack — Kelantan Tech Solution',
    description: 'Value digital system bundle from Kelantan Tech Solution in Bachok.',
    category: 'Software & Systems'
  },
  'prod-16': {
    name: 'Handwoven Bunga Tabur Songket Sampin',
    description: 'Pre-stitched 2.25-meter ceremonial sampin woven with fine gold and silver threads.',
    category: 'Textiles & Fashion'
  },
  'prod-17': {
    name: 'Special Combo Pack — Songket Warisan Cik Siti',
    description: 'Value heritage textile bundle from Songket Warisan Cik Siti in Pasir Mas.',
    category: 'Textiles & Fashion'
  },
  'prod-18': {
    name: 'High-Fish Vacuum-Packed Keropok Lekor (1kg)',
    description: 'Authentic high-fish-ratio keropok lekor bundled with two packs of sweet-spicy chili dip.',
    category: 'Frozen Food'
  },
  'prod-19': {
    name: 'Special Combo Pack — Lekor Crisp Tok Bali',
    description: 'Value frozen snack bundle from Lekor Crisp Tok Bali in Pasir Puteh.',
    category: 'Frozen Food'
  },
  'prod-20': {
    name: 'Authentic Kampung Laut Beef Serunding (500g)',
    description: 'Local beef floss slow-cooked in fresh coconut milk and spices for 6 hours.',
    category: 'Heritage Foods'
  },
  'prod-21': {
    name: 'Special Combo Pack — Serunding Daging Kampung Laut',
    description: 'Value heritage serunding bundle from Kampung Laut in Tumpat.',
    category: 'Heritage Foods'
  },
  'prod-22': {
    name: 'Palm Sugar Village Coffee Cold Brew (250ml Bottle)',
    description: '16-hour cold brew local robusta coffee sweetened with liquid palm sugar.',
    category: 'Coffee & Drinks'
  },
  'prod-23': {
    name: 'Special Combo Pack — Kopi Tok Bali Craft',
    description: 'Value cold brew bottle bundle from Kopi Tok Bali Craft in Pasir Puteh.',
    category: 'Coffee & Drinks'
  },
  'prod-24': {
    name: 'Kelantan Beaded Embroidered Bawal Scarf (Field 48)',
    description: 'Breathable opaque cotton voile scarf finished with classic floral corner embroidery.',
    category: 'Modest Fashion'
  },
  'prod-25': {
    name: 'Special Combo Pack — Anggun Bawal Cotton Tanah Merah',
    description: 'Value scarf bundle from Anggun Bawal Cotton in Tanah Merah.',
    category: 'Modest Fashion'
  },
  'prod-26': {
    name: '500 Oil-Resistant Bottle Stickers (Mirrorkote)',
    description: 'Full-color high-resolution printing with custom logo die-cut finishing.',
    category: 'Printing & Packaging'
  },
  'prod-27': {
    name: 'Special Combo Pack — Irfan Print & Packaging Wakaf Bharu',
    description: 'Value label and packaging bundle from Irfan Print & Packaging in Tumpat.',
    category: 'Printing & Packaging'
  },
  'prod-28': {
    name: 'Embroidered Waterproof Canvas Kiosk Apron',
    description: 'Durable canvas apron featuring front pockets and custom embroidered business logo.',
    category: 'Business Uniforms'
  },
  'prod-29': {
    name: 'Special Combo Pack — Machang Custom Stitch & Uniform',
    description: 'Value team uniform bundle from Machang Custom Stitch & Uniform in Machang.',
    category: 'Business Uniforms'
  },
  'prod-30': {
    name: 'Grade A Fresh Kulai Red Chilies (1kg Pack)',
    description: 'Morning-harvested low-pesticide chilies ideal for sambal and sauce producers.',
    category: 'Farm Produce'
  },
  'prod-31': {
    name: 'Special Combo Pack — Agro Fertigasi Cili Pintar Machang',
    description: 'Value fresh produce bundle from Agro Fertigasi Cili Pintar in Machang.',
    category: 'Farm Produce'
  },
  'prod-32': {
    name: 'Oud-Scented Water-Based Hair Pomade',
    description: 'Oud-Scented Water-Based Hair Pomade by Barber Muda Pengkalan Chepa in Kota Bharu, crafted with trusted quality.',
    category: 'Personal Care'
  },
  'prod-33': {
    name: 'Special Combo Pack — Barber Muda Pengkalan Chepa',
    description: 'Value grooming bundle from Barber Muda Pengkalan Chepa in Kota Bharu.',
    category: 'Personal Care'
  },
  'prod-34': {
    name: 'Traditional Coconut Akok Box (8 Pcs)',
    description: 'Freshly baked young coconut akok from Akok Nyor Beris Kubur Besar in Bachok.',
    category: 'Traditional Kuih'
  },
  'prod-35': {
    name: 'Special Combo Pack — Akok Nyor Beris Kubur Besar',
    description: 'Value pastry bundle from Akok Nyor Beris Kubur Besar in Bachok.',
    category: 'Traditional Kuih'
  },
  'prod-36': {
    name: 'PVC Standee Bunting & Kiosk Menu Set',
    description: 'High-contrast PVC standee and kiosk menu print package by Rantau Panjang Graphic & Signage Workshop.',
    category: 'Printing'
  },
  'prod-37': {
    name: 'Special Combo Pack — Rantau Panjang Graphic Workshop',
    description: 'Value kiosk branding print bundle from Pasir Mas.',
    category: 'Printing'
  },
  'prod-38': {
    name: 'Crispy Horn Plantain Chips Jar (450g)',
    description: 'Crunchy golden plantain chips crafted fresh by Manik Urai Horn Plantain Chips in Kuala Krai.',
    category: 'Local Snacks'
  },
  'prod-39': {
    name: 'Special Combo Pack — Kerepek Pisang Tanduk Manik Urai',
    description: 'Value snack jar bundle from Manik Urai in Kuala Krai.',
    category: 'Local Snacks'
  },
  'prod-40': {
    name: 'Iced Matcha Pandan Latte Bottle (300ml)',
    description: 'Chilled ceremonial matcha and fragrant pandan milk coffee bottled fresh in Gua Musang.',
    category: 'Beverages'
  },
  'prod-41': {
    name: 'Special Combo Pack — Kopi Hijau Dapur Gua',
    description: 'Value bottled beverage bundle from Kopi Hijau Dapur Gua in Gua Musang.',
    category: 'Beverages'
  },
  'prod-42': {
    name: 'Stingless Bee Honey & White Turmeric Soap Set',
    description: 'Natural gentle herbal cleansing bars crafted by Sofea Kelate Herbal Skincare in Tanah Merah.',
    category: 'Skincare'
  },
  'prod-43': {
    name: 'Special Combo Pack — Sofea Skincare Herba Kelate',
    description: 'Value herbal skincare bundle from Sofea Skincare in Tanah Merah.',
    category: 'Skincare'
  },
  'prod-44': {
    name: 'Frozen Marinated Chicken Satay Pack (25 Skewers)',
    description: 'Spiced honey-marinated chicken satay ready to grill, crafted in Kota Bharu.',
    category: 'Frozen Food'
  },
  'prod-45': {
    name: 'Special Combo Pack — Dapur Satay Baung Bayam',
    description: 'Value satay and peanut sauce bundle from Dapur Satay Baung Bayam in Kota Bharu.',
    category: 'Frozen Food'
  },
  'prod-46': {
    name: 'Minimalist Handwoven Rattan Basket',
    description: 'Intricately woven natural rattan basket handcrafted by Cherang Ruku artisans in Pasir Puteh.',
    category: 'Handicrafts'
  },
  'prod-47': {
    name: 'Special Combo Pack — Kraf Rotan & Bakul Moden Cherang Ruku',
    description: 'Value rattan homeware bundle from Cherang Ruku in Pasir Puteh.',
    category: 'Handicrafts'
  },
  'prod-48': {
    name: 'Fresh Oyster Mushrooms & Crispy Coating Flour (500g)',
    description: 'Morning-picked grey oyster mushrooms paired with seasoned crispy frying flour from Jeli.',
    category: 'Agrotech Products'
  },
  'prod-49': {
    name: 'Special Combo Pack — Agro Cendawan Tiram Ayer Lanas',
    description: 'Value oyster mushroom bundle from Ayer Lanas in Jeli.',
    category: 'Agrotech Products'
  },
  'prod-50': {
    name: 'Hot Palm Sugar Putu Halba Pack (10 Pcs)',
    description: 'Steamed spiced cassava cakes with melted palm sugar from Chabang Empat in Tumpat.',
    category: 'Traditional Kuih'
  },
  'prod-51': {
    name: 'Special Combo Pack — Kuih Cek Mek & Putu Halba Chabang Empat',
    description: 'Value heritage kuih bundle from Chabang Empat in Tumpat.',
    category: 'Traditional Kuih'
  },
  'prod-52': {
    name: 'Express Diagnostics & Battery Replacement Service',
    description: 'Fast smartphone health check and battery replacement by Zaki UiTM Gadget Repair in Machang.',
    category: 'Gadget Repair'
  },
  'prod-53': {
    name: 'Fudgy Dark Chocolate Almond Brownie Box (8-Inch)',
    description: 'Rich crinkle-top dark chocolate brownies topped with toasted almonds from Kubang Kerian.',
    category: 'Pastries & Cakes'
  },
  'prod-54': {
    name: 'Rambutan Wood-Smoked Beef Pack (300g)',
    description: 'Tender aromatic smoked beef ready for masak lemak chili api from Sungai Durian Valley in Kuala Krai.',
    category: 'Ready-to-Cook Food'
  },
  'prod-55': {
    name: 'Pastel Batik Linen Short-Sleeve Shirt',
    description: 'Breathable coastal-inspired pastel batik linen shirt handcrafted in Bachok.',
    category: 'Youth Fashion'
  },
  'prod-56': {
    name: 'Weekly Fresh Hydroponic Salad Box (1kg)',
    description: 'Crisp pesticide-free hydroponic butterhead lettuce and greens harvested in Gua Musang.',
    category: 'Fresh Greens'
  },
  'prod-57': {
    name: 'Wash, Dry & Fold Combo Bag Package (7kg)',
    description: 'Same-day fragrant laundry wash, dry, and neat fold service in Tendong, Pasir Mas.',
    category: 'Services'
  },
  'prod-58': {
    name: 'Extra-Frothy Honey Iced Tea (Large Cup)',
    description: 'Rich pulled black tea shaken with wild honey and milk froth in Tanah Merah.',
    category: 'Beverages'
  },
  'prod-59': {
    name: '8 Short Videos & TikTok Live Hosting Package',
    description: 'Complete social video scripting and live commerce hosting package from Kota Bharu.',
    category: 'Digital Marketing'
  },
  'prod-60': {
    name: 'Special Anchovy Budu Sauce 3-Bottle Set',
    description: 'Three bottles of authentic aged anchovy extract budu crafted in Kampung Besut, Tumpat.',
    category: 'Pastes & Condiments'
  },
  'prod-61': {
    name: 'Classic Nutella Horseshoe Roll Cake (1 Roll)',
    description: 'Ultra-soft sponge cake rolled generously with hazelnut cocoa spread in Pasir Puteh.',
    category: 'Pastries & Cakes'
  },
  'prod-62': {
    name: 'Charcoal-Grilled Double Cheese Beef Burger',
    description: 'Juicy double minced beef patty with melted cheese and black pepper sauce in Bukit Bunga, Jeli.',
    category: 'Fast Food'
  },
  'prod-63': {
    name: 'Pandan & Cinnamon Scented Soy Wax Candle',
    description: 'Clean-burning hand-poured soy wax candle infused with pandan and warm cinnamon notes in Kota Bharu.',
    category: 'Souvenirs'
  },
  'prod-64': {
    name: 'Outdoor Portrait Session & 25 Edited Photos',
    description: 'On-location portrait photography package with 25 color-graded high-resolution images in Bachok.',
    category: 'Photography'
  },
  'prod-65': {
    name: 'Fresh Tamarind Turmeric & Ginger Tonic (500ml)',
    description: 'Cold-pressed traditional turmeric, tamarind, and Bentong ginger wellness drink in Kuala Krai.',
    category: 'Health Drinks'
  },
  'prod-66': {
    name: 'Full-Synthetic Motorcycle Engine Oil Service',
    description: 'Full-synthetic engine oil replacement and safety inspection by Machang youth mechanics.',
    category: 'Vehicle Service'
  },
  'prod-67': {
    name: 'Sweet Milk Cream Golok Buns (4-Piece Pack)',
    description: 'Pillow-soft baked buns glazed with butter and sweetened milk cream in Gua Musang.',
    category: 'Bread & Pastries'
  },
  'prod-68': {
    name: 'Business Bio-Link Site & WhatsApp Catalog Package',
    description: 'Mobile-first ordering page with integrated WhatsApp checkout built in Pasir Mas.',
    category: 'Web Development'
  },
  'prod-69': {
    name: 'Pandan Seri Muka & Kole Kacang Talam Tray Set',
    description: 'Traditional two-layer pandan glutinous rice and toasted mung bean kuih trays in Tanah Merah.',
    category: 'Traditional Kuih'
  },
  'prod-70': {
    name: 'Cheesy Grilled Beef Shawarma Wrap',
    description: 'Spiced roasted beef shaved warm into flatbread with garlic sauce and cheese in Telipot, Kota Bharu.',
    category: 'Fast Food'
  },
  'prod-71': {
    name: 'Kampung Lemongrass & Ginger Aromatherapy Oil (100ml)',
    description: 'Soothing herbal massage oil infused with fresh kampung lemongrass and ginger in Bachok.',
    category: 'Personal Care'
  },
  'prod-72': {
    name: 'Cleaned Turmeric-Marinated Catfish Pack (1kg)',
    description: 'Freshly cleaned cage-farmed catfish marinated in turmeric and sea salt ready to fry in Pasir Puteh.',
    category: 'Aquaculture Produce'
  },
  'prod-73': {
    name: 'Heavyweight Pocket & Zip Canvas Tote Bag',
    description: 'Sturdy hand-painted canvas tote with inner zip pocket crafted in Berangan, Tumpat.',
    category: 'Accessories & Bags'
  },
  'prod-74': {
    name: 'Creamy Mango Juice & Nata de Coco',
    description: 'Thick fresh mango blend topped with milk cream and chewy nata de coco in Jeli.',
    category: 'Beverages'
  },
  'prod-75': {
    name: 'Frozen Beef & Potato Spiral Curry Puffs (12 Pcs)',
    description: 'Flaky handmade spiral pastry puffs filled with spiced beef and potatoes in Kuala Krai.',
    category: 'Frozen Food'
  },
  'prod-76': {
    name: '512GB SSD Upgrade & Internal Laptop Cleaning',
    description: 'Complete 512GB SSD speed upgrade, thermal repaste, and internal dust cleaning in Kota Bharu.',
    category: 'IT Services'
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
    title: 'Seeking Local Roasted Coffee Bean & Fresh Milk Supplier',
    description: 'Need a consistent supply of 20kg premium coffee beans weekly for youth kiosk operations in Bachok.',
    date: 'Today'
  },
  'b2b-2': {
    title: 'Supplying Ready-Packed Cooking Pastes & Sambal for Kiosks (35% Margin)',
    description: 'Ready to supply wholesale crispy anchovy sambal and gulai darat pastes to youth kiosks and cafes across Kelantan.',
    date: 'Yesterday'
  },
  'b2b-3': {
    title: 'Custom Batik Uniforms, Aprons & Youth Corporate Tote Bags',
    description: 'Accepting bulk orders for logo-embroidered kiosk aprons, team uniforms, and Kelantanese batik corporate gifts.',
    date: '2 days ago'
  },
  'b2b-4': {
    title: 'Pure Stingless Bee Honey Supplier for Cafes & Health Drinks',
    description: 'Supplying 5kg pails and 1kg bottles of pure kelulut honey straight from our Pergau farm for cafes and herbal beverages.',
    date: '3 days ago'
  },
  'b2b-5': {
    title: 'Oil-Resistant Sticker, Pouch & Youth Product Box Printing',
    description: 'Special 20% discount for registered K-Belia members on food labels, printed coffee cups, and kiosk buntings.',
    date: '4 days ago'
  },
  'b2b-6': {
    title: 'Wholesale Vacuum-Packed Keropok Lekor & Dipping Sauce Supplier',
    description: 'Weekly wholesale stock delivered to kiosks in Bachok, Kota Bharu, and Pasir Mas at youth factory pricing.',
    date: '5 days ago'
  },
  'b2b-7': {
    title: '80kg Weekly Fresh Kulai Chili Supply for Sambal Producers',
    description: 'Fresh red chilies harvested directly from our Machang fertigation farm for sauce and cooking paste makers in Kelantan.',
    date: '6 days ago'
  },
  'b2b-8': {
    title: 'District Entrepreneur Group Reels Video & Catalog Photo Package',
    description: 'Shared studio product shooting sessions at the Entrepreneur Hub at highly affordable shared rates.',
    date: '1 week ago'
  },
  'b2b-9': {
    title: 'Seeking Daily Fresh Pandan Leaves, Butterfly Pea & Coconut Milk Supplier',
    description: 'Looking for a reliable fresh ingredient supplier delivering at 6:30 AM every working day to Kubang Kerian.',
    date: '1 week ago'
  },
  'b2b-10': {
    title: '100g Mini Serunding Packs for Hampers & Bakery Fillings',
    description: 'Ideal as fillings for golok bread, steamed buns, grilled glutinous rice, and meeting gift hampers.',
    date: '1 week ago'
  },
  'b2b-11': {
    title: 'Seeking 250ml Glass Bottles & Aluminum Caps (1,000-Unit MOQ)',
    description: 'For scaling cold-brew bottled coffee distribution across mini-markets in Pasir Puteh and Besut.',
    date: '2 weeks ago'
  },
  'b2b-12': {
    title: 'Custom F1 Corporate Shirts & Branded Embroidered Caps',
    description: 'Completed within 10 working days in cool breathable cotton-blend fabric suited for local weather.',
    date: '2 weeks ago'
  }
};

export function localizeB2BDisplay(item: B2BListing, lang: SupportedLanguage = 'ms'): B2BListing {
  if (lang !== 'en') return item;
  const tr = B2B_EN_MAP[item.id];
  if (tr) {
    return { ...item, ...tr };
  }
  const rawDate = (item.date || '').trim();
  if (/^hari ini$/i.test(rawDate)) return { ...item, date: 'Today' };
  if (/^semalam$/i.test(rawDate)) return { ...item, date: 'Yesterday' };
  const daysMatch = rawDate.match(/^(\d+)\s+hari\s+lepas$/i);
  if (daysMatch) {
    const n = Number(daysMatch[1]);
    return { ...item, date: `${n} ${n === 1 ? 'day' : 'days'} ago` };
  }
  const weeksMatch = rawDate.match(/^(\d+)\s+minggu\s+lepas$/i);
  if (weeksMatch) {
    const n = Number(weeksMatch[1]);
    return { ...item, date: `${n} ${n === 1 ? 'week' : 'weeks'} ago` };
  }
  return item;
}

const NEWS_EN_MAP: Record<string, Partial<Pick<PortalNews, 'title' | 'summary' | 'content' | 'authorName'>>> = {
  'news-demo-01': {
    title: '2026 Kelantan Youth Kiosk Applications Open With 50% Rent Subsidy',
    summary:
      'K-Belia Entrepreneur Hub launches a new intake of modular kiosks across all 10 Kelantan districts for young founders aged 18 to 35.',
    content:
      'The Kelantan Youth Entrepreneur Administration (K-Belia) announces the opening of 2026 Youth Kiosk applications.\n\nThis initiative offers up to 50% rental subsidy for the first six months to help young entrepreneurs launch physical retail outlets without heavy startup capital.',
    authorName: 'Admin Nabil (K-Belia Admin)'
  },
  'news-demo-02': {
    title: 'Youth Startup & Catalyst Grants Up to RM10,000 Now Open',
    summary:
      'Youth entrepreneurs who have attended at least one mentor coaching clinic session are eligible to apply for Round 1 equipment grants.',
    content:
      'The Youth Startup Grant (RM3,000) and Catalyst Fund (RM5,000 – RM10,000) are now open to active youth entrepreneurs across Kelantan with consistent cashbook records and mentor endorsement.',
    authorName: 'Admin Nabil (K-Belia Admin)'
  },
  'news-demo-03': {
    title: 'Kelantan Young Entrepreneurs Carnival & Local Product Pitch at Kota Bharu Sentral',
    summary:
      'Over 40 youth entrepreneur booths, B2B supplier matching sessions, and business grant pitching competitions bring young founders together.',
    content:
      'This annual carnival gathers youth brands across F&B, hand-drawn batik, agrotech, and digital services to showcase products directly to visitors and industry partners.',
    authorName: 'K-Belia Event Organizer'
  },
  'news-demo-04': {
    title: 'Smart Pod Upgrade: 500Mbps WiFi & Cashflow POS Live Across 10 Districts',
    summary:
      'Digital infrastructure upgrades across district hubs make daily sales logging and cashless QR payments effortless for tenants.',
    content:
      'Our technical unit has completed network upgrades across primary hubs so merchants can run the Smart Cashbook and DuitNow QR payments smoothly without interruption.',
    authorName: 'K-Belia Technical & Facilities Unit'
  },
  'news-demo-05': {
    title: 'Monthly Mentor Coaching Clinic Schedule & Grant Endorsement Reviews',
    summary:
      'Ten internal hub mentors and industry specialists have opened in-person and Google Meet consultation slots for costing and branding.',
    content:
      'Youth entrepreneurs are encouraged to book Mentor Coaching Clinic sessions under the Mentor Coaching tab prior to submitting micro-financing proposals.',
    authorName: 'Entrepreneur Hub Coaching Secretariat'
  },
  'news-demo-06': {
    title: 'Micro Halal Certification & Agrotech Nutrition Labeling Workshop at Jeli Hub',
    summary:
      'Packaged food and stingless bee honey entrepreneurs are invited to join our hands-on workshop preparing MeSTI hygiene dossiers.',
    content:
      'Certification panelists will assist with ingredient list verification and nutrition label layouts aligned with current food labeling standards.',
    authorName: 'Jeli Entrepreneur Hub'
  },
  'news-demo-07': {
    title: 'Milestone: 50 Registered Young Founders Generating Consistent Sales Under K-Belia',
    summary:
      'Kelantan’s 10-district youth entrepreneur directory records steady growth in B2B orders and cashless transactions.',
    content:
      'Strategic partnerships among coffee, batik, agrotech, and local packaging suppliers have reduced raw material costs by up to 18%.',
    authorName: 'Admin Nabil (K-Belia Admin)'
  },
  'news-demo-draft-06': {
    title: '[Draft] Regional Export Collaboration for Youth Craft & Agrotech Products 2026',
    summary:
      'Draft news article under admin review regarding participation of shelf-stable food and youth craft brands in international trade expos.',
    content:
      'This article is saved as a Draft by Admin and is only visible to Admin accounts prior to publishing.',
    authorName: 'Admin Nabil (K-Belia Admin)'
  },
  'news-demo-draft-08': {
    title: '[Draft] Regional Export Partnership for Youth Craft & Agrotech Products',
    summary:
      'Draft announcement under admin review regarding youth shelf-stable food and craft participation in international trade expos.',
    content:
      'This news item is saved as a Draft by Admin prior to official publication to all portal users.',
    authorName: 'Admin Nabil (K-Belia Admin)'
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
    title: 'Kelantan Youth Business Carnival (Eastern Zone)',
    date: '11 - 13 December 2026',
    time: '10:00 AM - 11:00 PM',
    location: 'Dataran Muhammadi & Sultan Muhammad IV Stadium Grounds',
    organizer: 'Kelantan Youth & Sports Organizing Secretariat',
    fee: 'Free (Fully Sponsored by Organizer)',
    description:
      'Mega open-air retail showcase for 40 traditional food, contemporary batik, and youth craft founders targeting 20,000 visitors.'
  },
  'evt-2': {
    title: 'Halal Certification & Digital F&B Workshop',
    date: '22 January 2027',
    time: '9:00 AM - 4:30 PM',
    location: 'Bachok Entrepreneur Hub Hall',
    organizer: 'Entrepreneur Hub Quality & Certification Unit',
    fee: 'RM30 (Certificate & Module)',
    description:
      'Step-by-step guide to applying for Halal & food safety certification for F&B outlets, modular kiosks, and frozen products.'
  },
  'evt-3': {
    title: 'Investor Matching Open House & Youth Demo Day',
    date: '14 February 2027',
    time: '9:30 AM - 1:00 PM',
    location: 'Kota Bharu Digital Hub Auditorium',
    organizer: 'K-Belia Entrepreneur Hub Center',
    fee: 'Free (By Invitation)',
    description:
      '5-minute live pitching session before micro-financing panels, digital grant evaluators, and investors for funding up to RM50,000.'
  },
  'cal-2': {
    title: 'East Coast Traditional Batik, Craft & Songket Arts Festival',
    date: '15 - 17 January 2027',
    time: '10:00 AM - 10:00 PM',
    location: 'Pantai Cahaya Bulan (PCB) Craft Center, Kota Bharu',
    organizer: 'Kelantan Craft & Culture Industry Partners',
    fee: 'RM50 (Booth Deposit)',
    description: 'Youth fashion showcase, free batik canting workshops, and direct retail booths for local artisans.'
  },
  'cal-3': {
    title: 'Gua Musang & Jeli Youth Agropreneur Expo',
    date: '12 - 13 February 2027',
    time: '8:30 AM - 6:00 PM',
    location: 'Gua Musang Civic Hall',
    organizer: 'Jeli Entrepreneur Hub & Agro Industry Partners',
    fee: 'Free Admission',
    description: 'Agricultural drone demos, kelulut honey showcases, and modern fertigation tech for youth agropreneurs.'
  },
  'evt-6': {
    title: 'Pantai Irama Artisan Night Market & Youth Coffee Pop-Up',
    date: '26 - 27 December 2026',
    time: '5:00 PM - 11:30 PM',
    location: 'Pantai Irama Square, Bachok',
    organizer: 'Bachok Youth Entrepreneur Community',
    fee: 'RM25 (Lot & Lighting Rental)',
    description: 'Gathering of artisan coffee brewers, baked pastries, street art, and local acoustic performances.'
  },
  'evt-7': {
    title: 'Tumpat Kiosk TikTok Shop & Studio Shooting Clinic',
    date: '30 January 2027',
    time: '9:00 AM - 1:00 PM',
    location: 'Wakaf Bharu Community Center, Tumpat',
    organizer: 'Youth Multimedia Studio & K-Belia Tumpat',
    fee: 'Free',
    description: 'Hands-on session covering TikTok Shop onboarding, shipping cost calculation, and quick mobile video editing.'
  },
  'evt-8': {
    title: 'Kelantan Supermarket & Cooperative Supplier Matching Day',
    date: '25 February 2027',
    time: '9:00 AM - 4:00 PM',
    location: 'Pasir Mas District Council Hall',
    organizer: 'Kelantan Young Entrepreneurs Cooperative Network',
    fee: 'Free (Bring 3 Product Samples)',
    description: 'Direct product interviews with procurement managers from East Coast mini-markets and retail cooperatives.'
  }
};

export function localizeEventDisplay(item: YouthEvent, lang: SupportedLanguage = 'ms'): YouthEvent {
  if (lang !== 'en') return item;
  const tr = EVENT_EN_MAP[item.id];
  if (!tr) return item;
  return { ...item, ...tr };
}

const COMMUNITY_POST_EN_MAP: Record<string, Partial<Pick<CommunityPost, 'title' | 'content'>>> = {
  'comm-demo-01': {
    title: 'Tips for Preparing Business Proposals & Cashflow for RM10,000 Catalyst Grant Applications',
    content:
      'Greetings Kelantan youth entrepreneurs. Be sure to include daily sales records in the portal Cashbook module, an itemized equipment cost breakdown, and an active SSM registration prior to requesting mentor endorsement.'
  },
  'comm-demo-02': {
    title: 'How to Calculate Electricity Load & Arrange a Chiller Inside a 10x10 Modular Kiosk?',
    content:
      'I operate Kopi Nissem and pastries at Bachok Hub. Can the standard 13A kiosk power outlets safely handle one glass-door chiller alongside a coffee grinder?'
  },
  'comm-demo-03': {
    title: 'Looking for Eco Kraft Packaging & Label Sticker Suppliers Around Pasir Mas or KB',
    content:
      'Our crispy anchovy sambal business needs a local supplier able to print oil-resistant bottle stickers and 200ml glass jars starting at 300 units.'
  },
  'comm-demo-04': {
    title: 'Do Seed Grant Applicants Need a Local Council Premise License First, or Is SSM Sufficient?',
    content:
      'I have been running uniform tailoring in Machang for 5 months with an active SSM registration. Do we need to upload a PBT premise license during the initial application stage?'
  },
  'comm-demo-05': {
    title: 'Strategies to Boost QR Payments & Repeat Orders for Evening Food Kiosks',
    content:
      'After placing our K-Belia Digital Card QR sticker along with a 5th-visit loyalty card inside packaging, our repeat customer rate jumped nearly 35%. Share your techniques!'
  },
  'comm-demo-06': {
    title: 'Lessons from Selling Songket Sampin & Batik via Nighttime Livestreams',
    content:
      'Peak viewership from out-of-state buyers during our livestreams happens between 8:45 PM and 10:30 PM. Use neutral ring lighting so fabric colors stay true to life.'
  },
  'comm-demo-07': {
    title: 'Stingless Bee Honey Purity Lab Tests & Basic Nutrition Labels for Supermarkets',
    content:
      'Are there laboratories around Jeli or Kota Bharu offering subsidized testing rates for micro youth entrepreneurs?'
  },
  'comm-demo-08': {
    title: 'Shared Cold-Truck Delivery Schedule (Consolidated Lorry) from Tok Bali to KB',
    content:
      'Every Tuesday and Friday our refrigerated truck travels from Tok Bali to Kota Bharu. Fellow Pasir Puteh merchants wanting to share frozen parcel space can reach out to me.'
  },
  'comm-demo-09': {
    title: 'How to Pair a Bluetooth Receipt Printer with POS Tablets at Outdoor Kiosks',
    content:
      'Sharing a concise setup guide for linking 58mm thermal printers with cloud POS apps so new operators don’t get stuck during rush hours.'
  },
  'comm-demo-10': {
    title: 'Mandatory Checklist Before Requesting a Grant Endorsement Letter from Your Mentor',
    content:
      'Please bring at least 14 days of cashbook records, clear product photos, and verified equipment quotations from legitimate suppliers.'
  }
};

export function localizeCommunityPostDisplay(post: CommunityPost, lang: SupportedLanguage = 'ms'): CommunityPost {
  if (lang !== 'en') return post;
  const tr = COMMUNITY_POST_EN_MAP[post.id];
  if (!tr) return post;
  return { ...post, ...tr };
}

const COMMUNITY_REPLY_EN_MAP: Record<string, string> = {
  'comm-rep-01':
    'Entrepreneurs with at least 2 consecutive weeks of Cashbook logs pass screening faster because evaluators can immediately verify net profit margins.',
  'comm-rep-02':
    'Thank you Dr. Wan Azhar for the clear guidance. I have already logged my 14-day sales entries in the Cashbook.',
  'comm-rep-03':
    'Every 10x10 standard kiosk includes dedicated 13A power outlets on separate MCB circuits, which comfortably handle one medium chiller and light beverage equipment.',
  'comm-rep-04':
    'Admin is right. Place the chiller in the back corner and keep your payment QR standee on the left counter side so queues move smoothly in one direction.',
  'comm-rep-05':
    'Our print shop in Wakaf Bharu offers custom oil-resistant stickers with K-Belia member discounts. Feel free to check our listing in B2B Trade Space!',
  'comm-rep-06':
    'For the RM3,000 Seed Grant application, an active SSM registration is sufficient. Local premise licensing can be finalized after kiosk unit approval.',
  'comm-rep-07':
    'Try pairing your 4:00 PM short video posts with an afternoon combo deal targeting office commuters heading home.',
  'comm-rep-08':
    'At Bachok I stick our Digital Card QR code right on coffee cup lids, which drives plenty of repeat WhatsApp orders.',
  'comm-rep-09':
    'Totally agree! Behind-the-scenes clips of the hand-drawn batik canting process consistently attract the highest views.',
  'comm-rep-10':
    'Congratulations Syafiqah, keep up the livestream momentum with ready-packed stock organized by size.',
  'comm-rep-11':
    'The Food Technology Lab at Jeli Hub offers group sample testing guidance at special subsidized fees.',
  'comm-rep-12':
    'You can register for the Halal & nutrition label workshop on 18 December under Grants & Programs for a complimentary check.',
  'comm-rep-13':
    'What a great initiative! I’m from Kampung Laut and would love to co-load 4 frozen boxes on Friday.',
  'comm-rep-14':
    'This is the exact spirit of district entrepreneur collaboration we want to foster in the K-Belia community!',
  'comm-rep-15':
    'Could you recommend heat-resistant thermal receipt paper that stays readable near espresso machines?',
  'comm-rep-16':
    'Use thick 70gsm BPA-free thermal rolls—the print stays crisp even around warm counter stations.',
  'comm-rep-17':
    'Make sure your company bank account holder name matches your SSM business registration to ensure smooth grant disbursement.',
  'comm-rep-18':
    'I use that same layout in Kota Bharu too; customers appreciate the neat counter and service runs faster.',
  'comm-rep-19':
    'Thanks Irfan, we will reach out this week to order an initial sample batch of 100 labels.',
  'comm-rep-20':
    'Got it Dr. Wan Azhar, crystal clear. Thank you so much for the clarification!',
  'comm-rep-21':
    'Bonus tip: set aside daily working capital from net profit every evening so your Cashbook matches your bank balance cleanly.',
  'comm-rep-22':
    'Super helpful Mr. Khairul! I’ll print my cashbook summary ahead of Tuesday’s clinic session.'
};

export function localizeCommunityReplyDisplay(reply: CommunityReply, lang: SupportedLanguage = 'ms'): CommunityReply {
  if (lang !== 'en') return reply;
  const content = COMMUNITY_REPLY_EN_MAP[reply.id];
  if (!content) return reply;
  return { ...reply, content };
}

const CASHFLOW_NOTES_EN_MAP: Record<string, string> = {
  'cf-faizul-01': 'High midday demand for Kopi Nissem & freshly baked akok',
  'cf-faizul-02': 'Group orders from Bachok Hub students and lecturers',
  'cf-faizul-03': 'Weekly restock of roasted coffee beans and fresh milk',
  'cf-faizul-04': 'Afternoon combo sales with crispy keropok lekor',
  'cf-faizul-05': 'Electricity bill & eco-friendly takeaway cup restock',
  'cf-faizul-06': 'High midday demand for Kopi Nissem & freshly baked akok',
  'cf-faizul-07': 'Group orders from Bachok Hub students and lecturers',
  'cf-faizul-08': 'Weekly restock of roasted coffee beans and fresh milk',
  'cf-faizul-09': 'Afternoon combo sales with crispy keropok lekor',
  'cf-faizul-10': 'Electricity bill & eco-friendly takeaway cup restock',
  'cf-faizul-11': 'High midday demand for Kopi Nissem & freshly baked akok',
  'cf-faizul-12': 'Group orders from Bachok Hub students and lecturers',
  'cf-faizul-13': 'Weekly restock of roasted coffee beans and fresh milk',
  'cf-faizul-14': 'Afternoon combo sales with crispy keropok lekor',
  'cf-syafiqah-01': 'Weekend sales of 4 silk batik fabric sets',
  'cf-harith-01': 'Studio photo shoot for 3 kiosk F&B entrepreneurs',
  'cf-aishah-01': 'Wholesale retort sambal pouch orders at Kubang Kerian Hub',
  'cf-danial-01': 'Repeat customer glass-jar stingless bee honey orders'
};

export function localizeCashflowDisplay(sale: KioskDailySale, lang: SupportedLanguage = 'ms'): KioskDailySale {
  if (lang !== 'en') return sale;
  const notes = CASHFLOW_NOTES_EN_MAP[sale.id];
  if (!notes) return sale;
  return { ...sale, notes };
}

const NOTIFICATION_EN_MAP: Record<string, Partial<Pick<YouthNotification, 'title' | 'message'>>> = {
  'notif-youth-1': {
    title: 'Modular Kiosk Intake Open',
    message: 'Applications open at Kota Bharu, Bachok, Tumpat, and Pasir Mas hubs with up to 50% rent subsidy.'
  },
  'notif-youth-2': {
    title: 'Youth Startup Grant Now Open',
    message: 'Interest-free startup micro-funding schemes are now open for registered youth entrepreneurs.'
  },
  'notif-mentor-1': {
    title: 'Entrepreneur Coaching Clinic',
    message: 'Marketing strategy and product packaging consultation slots are now open for booking.'
  },
  'notif-mentor-2': {
    title: 'Industry Mentor Appointment',
    message: 'Welcome aboard to our industry mentor panel for the incubation coaching cycle.'
  },
  'notif-admin-1': {
    title: 'New Applications Pending',
    message: 'There are new applications in the review queue awaiting official verification.'
  },
  'notif-admin-2': {
    title: 'Monthly Kiosk Quota Report',
    message: 'Occupancy rates and Kelantan-wide kiosk rent compliance reports are ready for PDF export.'
  },
  'notif-01': {
    title: 'Active Kiosk Application',
    message: 'Digital tenancy agreement for D’Kelate Artisan Coffee & Pastry has been verified.'
  },
  'notif-02': {
    title: 'Grant Endorsement Approved',
    message: 'Assoc. Prof. Dr. Wan Azhar has completed your official grant endorsement letter.'
  },
  'notif-03': {
    title: 'New Mentor Clinic Booking',
    message: 'Ahmad Faizul requested a digital marketing coaching session.'
  },
  'notif-04': {
    title: 'Active Entrepreneur & Mentor Records',
    message: 'K-Belia Kelantan live ecosystem directory records are now synchronized.'
  },
  'notif-05': {
    title: 'Kelantan Youth Business Carnival',
    message: 'Booth reservations are open at Dataran Muhammadi, Kota Bharu.'
  }
};

const NOTIFICATION_MS_MAP: Record<string, Partial<Pick<YouthNotification, 'title' | 'message'>>> = {
  'notif-youth-1': {
    title: 'Pengambilan Kiosk Modular',
    message: 'Permohonan terbuka di Hab Kota Bharu, Bachok, Tumpat, dan Pasir Mas dengan subsidi sewa sehingga 50%.'
  },
  'notif-youth-2': {
    title: 'Geran Permulaan Belia Dibuka',
    message: 'Skim bantuan modal permulaan tanpa faedah kini dibuka untuk usahawan berdaftar.'
  },
  'notif-mentor-1': {
    title: 'Klinik Bimbingan Usahawan',
    message: 'Slot perundingan strategi pemasaran dan pembungkusan produk telah dibuka untuk tempahan.'
  },
  'notif-mentor-2': {
    title: 'Pelantikan Mentor Industri',
    message: 'Selamat bertugas kepada barisan mentor industri bagi sesi bimbingan inkubasi.'
  },
  'notif-admin-1': {
    title: 'Permohonan Baharu Menunggu',
    message: 'Terdapat permohonan baharu dalam barisan menunggu yang memerlukan semakan rasmi.'
  },
  'notif-admin-2': {
    title: 'Laporan Kuota Kiosk Bulanan',
    message: 'Kadar sewaan dan pematuhan sewa kiosk seluruh Kelantan boleh dijana dalam format PDF.'
  },
  'notif-01': {
    title: 'Permohonan Kiosk Aktif',
    message: 'Perjanjian sewaan digital bagi D’Kelate Artisan Coffee & Pastry telah disahkan.'
  },
  'notif-02': {
    title: 'Sokongan Geran Diluluskan',
    message: 'Prof. Madya Dr. Wan Azhar telah melengkapkan surat sokongan geran rasmi anda.'
  },
  'notif-03': {
    title: 'Tempahan Klinik Mentor Baharu',
    message: 'Ahmad Faizul telah memohon sesi bimbingan pemasaran digital.'
  },
  'notif-04': {
    title: 'Rekod Usahawan & Mentor Aktif',
    message: 'Rekod direktori ekosistem K-Belia Kelantan kini telah disegerakkan.'
  },
  'notif-05': {
    title: 'Karnival Perniagaan Belia Kelantan',
    message: 'Tempahan tapak kini dibuka di Dataran Muhammadi, Kota Bharu.'
  }
};

export function localizeNotificationDisplay(
  notif: YouthNotification,
  lang: SupportedLanguage = 'ms'
): YouthNotification {
  const seeded = lang === 'en' ? NOTIFICATION_EN_MAP[notif.id] : NOTIFICATION_MS_MAP[notif.id];
  if (seeded) {
    return { ...notif, ...seeded };
  }

  // Translate known system-generated notification templates bidirectionally without altering user-written free text
  let title = notif.title || '';
  let message = notif.message || '';

  if (lang === 'en') {
    const titleRulesEn: Array<[RegExp, string]> = [
      [/^Balasan Baharu di Komuniti$/i, 'New Community Reply'],
      [/^Tempahan Sesi Mentor Baharu:\s*/i, 'New Mentor Session Booking: '],
      [/^Kelulusan Kiosk:\s*/i, 'Kiosk Approved: '],
      [/^Status Permohonan Kiosk:\s*/i, 'Kiosk Application Status: '],
      [/^Permohonan & Bayaran Kiosk:\s*/i, 'Kiosk Application & Payment: '],
      [/^Slot Kiosk Baharu:\s*/i, 'New Kiosk Slot: '],
      [/^Program Baharu:\s*/i, 'New Program: '],
      [/^Berita Baharu:\s*/i, 'News Update: '],
      [/^Geran Belia Diluluskan:\s*/i, 'Youth Grant Approved: '],
      [/^Dana Geran Disalur:\s*/i, 'Grant Disbursed: '],
      [/^Status Permohonan Geran:\s*/i, 'Grant Application Status: '],
      [/^Permohonan Geran Baharu:\s*/i, 'New Grant Application: '],
      [/^Kemaskini Geran Diperlukan:\s*/i, 'Grant Revision Needed: '],
      [/^Kemas Kini Geran Diperlukan:\s*/i, 'Grant Revision Needed: '],
      [/^Geran Disokong Mentor:\s*/i, 'Grant Endorsed by Mentor: '],
      [/^Sokongan Mentor Diluluskan\s*\((.+?)\)$/i, 'Mentor Support Approved ($1)'],
      [/^Nota Bimbingan Mentor:\s*/i, 'Mentor Coaching Notes: '],
      [/^Sesi Mentor Disahkan:\s*/i, 'Mentor Session Confirmed: '],
      [/^Sesi Mentor Selesai:\s*/i, 'Mentor Session Completed: '],
      [/^Permohonan Kiosk Baharu:\s*/i, 'New Kiosk Application: '],
      [/^Tiket Aduan Fasiliti:\s*/i, 'Facility Report Ticket: '],
      [/^Kemas Kini Aduan\s+/i, 'Ticket Update ']
    ];
    for (const [pattern, replacement] of titleRulesEn) {
      if (pattern.test(title)) {
        title = title.replace(pattern, replacement);
        break;
      }
    }

    const replyMsgMatch = message.match(/^(.+?)\s+membalas topik\s+[“"](.+?)[”"]\.?$/i);
    if (replyMsgMatch) {
      message = `${replyMsgMatch[1]} replied to topic “${replyMsgMatch[2]}”.`;
    }
    const mentorBookingMsgMatch = message.match(
      /^(.+?)\s+memohon sesi bimbingan\s+\((.+?)\)\s+pada\s+(.+?)\s+\((.+?)\)\.?$/i
    );
    if (mentorBookingMsgMatch) {
      message = `${mentorBookingMsgMatch[1]} requested a coaching session (${mentorBookingMsgMatch[2]}) on ${mentorBookingMsgMatch[3]} (${mentorBookingMsgMatch[4]}).`;
    }
    const grantApplyMsgMatch = message.match(/^(.+?)\s+memohon\s+(.+?)\s+bagi jajahan\s+(.+?)\.?$/i);
    if (grantApplyMsgMatch) {
      message = `${grantApplyMsgMatch[1]} applied for ${grantApplyMsgMatch[2]} in ${grantApplyMsgMatch[3]}.`;
    }
    const disburseMsgMatch = message.match(/^Rujukan agihan:\s*(.+)$/i);
    if (disburseMsgMatch) {
      message = `Disbursement reference: ${disburseMsgMatch[1]}`;
    }
  } else {
    const titleRulesMs: Array<[RegExp, string]> = [
      [/^New Community Reply$/i, 'Balasan Baharu di Komuniti'],
      [/^New Mentor Session Booking:\s*/i, 'Tempahan Sesi Mentor Baharu: '],
      [/^Kiosk Approved:\s*/i, 'Kelulusan Kiosk: '],
      [/^Kiosk Application Status:\s*/i, 'Status Permohonan Kiosk: '],
      [/^Kiosk Application & Payment:\s*/i, 'Permohonan & Bayaran Kiosk: '],
      [/^New Kiosk Slot:\s*/i, 'Slot Kiosk Baharu: '],
      [/^New Program:\s*/i, 'Program Baharu: '],
      [/^News Update:\s*/i, 'Berita Baharu: '],
      [/^Youth Grant Approved:\s*/i, 'Geran Belia Diluluskan: '],
      [/^Grant Disbursed:\s*/i, 'Dana Geran Disalur: '],
      [/^Grant Application Status:\s*/i, 'Status Permohonan Geran: '],
      [/^New Grant Application:\s*/i, 'Permohonan Geran Baharu: '],
      [/^Grant Revision Needed:\s*/i, 'Kemas Kini Geran Diperlukan: '],
      [/^Grant Endorsed by Mentor:\s*/i, 'Geran Disokong Mentor: '],
      [/^Mentor Support Approved\s*\((.+?)\)$/i, 'Sokongan Mentor Diluluskan ($1)'],
      [/^Mentor Coaching Notes:\s*/i, 'Nota Bimbingan Mentor: '],
      [/^Mentor Session Confirmed:\s*/i, 'Sesi Mentor Disahkan: '],
      [/^Mentor Session Completed:\s*/i, 'Sesi Mentor Selesai: '],
      [/^New Kiosk Application:\s*/i, 'Permohonan Kiosk Baharu: '],
      [/^Facility Report Ticket:\s*/i, 'Tiket Aduan Fasiliti: '],
      [/^Ticket Update\s+/i, 'Kemas Kini Aduan ']
    ];
    for (const [pattern, replacement] of titleRulesMs) {
      if (pattern.test(title)) {
        title = title.replace(pattern, replacement);
        break;
      }
    }

    const replyEnMatch = message.match(/^(.+?)\s+replied to topic\s+[“"](.+?)[”"]\.?$/i);
    if (replyEnMatch) {
      message = `${replyEnMatch[1]} membalas topik “${replyEnMatch[2]}”.`;
    }
    const mentorBookingEnMatch = message.match(
      /^(.+?)\s+requested a coaching session\s+\((.+?)\)\s+on\s+(.+?)\s+\((.+?)\)\.?$/i
    );
    if (mentorBookingEnMatch) {
      message = `${mentorBookingEnMatch[1]} memohon sesi bimbingan (${mentorBookingEnMatch[2]}) pada ${mentorBookingEnMatch[3]} (${mentorBookingEnMatch[4]}).`;
    }
    const grantApplyEnMatch = message.match(/^(.+?)\s+applied for\s+(.+?)\s+in\s+(.+?)\.?$/i);
    if (grantApplyEnMatch) {
      message = `${grantApplyEnMatch[1]} memohon ${grantApplyEnMatch[2]} bagi jajahan ${grantApplyEnMatch[3]}.`;
    }
    const disburseEnMatch = message.match(/^Disbursement reference:\s*(.+)$/i);
    if (disburseEnMatch) {
      message = `Rujukan agihan: ${disburseEnMatch[1]}`;
    }
  }

  return {
    ...notif,
    title,
    message
  };
}

