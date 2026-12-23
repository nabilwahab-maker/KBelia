import {
  B2BListing,
  BusinessCategory,
  BusinessListing,
  CapsuleBooking,
  CapsuleSlot,
  CommunityPost,
  CommunityReply,
  GrantApplication,
  GrantEndorsementLetter,
  KelantanDistrict,
  KioskDailySale,
  MaintenanceTicket,
  MenteeGrantCheck,
  MentoringLogEntry,
  MentorProfile,
  MentorshipRegistration,
  PortalNews,
  ProductItem,
  ProgramRegistration,
  UserProfile,
  YouthEvent,
  EventBooking,
  YouthNotification,
  YouthProgram
} from '../types';
import {
  acaraKarnivalBeliaImg,
  b2bBatikSeragamImg,
  b2bKopiSangaiImg,
  b2bSambalPesImg,
  batikCantingHidupImg,
  getUniqueDemoAvatarUrl,
  kioskKosongAgroSegarImg,
  kioskKosongPameranPopupImg,
  kioskKosongRetailFnbImg,
  kioskKosongServisInfoImg,
  kopiNissemHidupImg,
  maduKelulutHidupImg,
  programGeranInkubasiImg,
  ruangNiagaBannerImg
} from '../utils/visualAssets';
import {
  createUniqueBusinessBannerSvgDataUrl,
  createUniqueProductCardSvgDataUrl,
  uniqueBakeryPastryImg,
  uniqueGadgetRepairImg,
  uniqueGiftHamperImg,
  uniqueSkincareHerbsImg
} from '../utils/uniqueVisualGenerator';

// ============================================================================
// 50 KELANTAN YOUTH ENTREPRENEURS (BELIA-01 .. BELIA-50)
// Includes #1 demo-tenant-1 (Ahmad Faizul Bin Razak) for 1-click Demo Belia
// ============================================================================

interface RawBeliaBlueprint {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  gender: 'M' | 'F';
  district: KelantanDistrict;
  businessName: string;
  tagline: string;
  category: BusinessCategory;
  description: string;
  ssmNumber: string;
  address: string;
  hours: string;
  instagram: string;
  tiktok: string;
  bankName: string;
  bankAcc: string;
  capsuleSlotId?: string;
  isFeatured?: boolean;
  bannerUrl: string;
  logoUrl: string;
  products: { name: string; price: number; category: string; description: string; imageUrl: string }[];
}

const RAW_BELIA_BLUEPRINTS: RawBeliaBlueprint[] = [
  {
    uid: 'demo-tenant-1',
    fullName: 'Ahmad Faizul Bin Razak',
    email: 'faizul.artisan@gmail.com',
    phone: '+601123456789',
    gender: 'M',
    district: 'Bachok',
    businessName: 'D’Kelate Artisan Coffee & Pastry',
    tagline: 'Kopi bancuhan moden citarasa tempatan & pastri akok leleh',
    category: 'Makanan & Minuman (F&B)',
    description: 'Inkubasi perniagaan belia yang menggabungkan espresso biji kopi tempatan bersama sirap nisan kelapa asli dan kuih akok bakar segar setiap pagi.',
    ssmNumber: '202303123456 (TR0234123-X)',
    address: 'Lot Kiosk CAP-BCH-01, Hab Usahawan Bachok, 16300 Bachok, Kelantan',
    hours: 'Setiap hari · 8:30 PG – 6:30 PTG',
    instagram: '@dkelate.artisan',
    tiktok: '@dkelatecoffee',
    bankName: 'Maybank',
    bankAcc: '553010123456',
    capsuleSlotId: 'cap-umk-01',
    isFeatured: true,
    bannerUrl: kopiNissemHidupImg,
    logoUrl: getUniqueDemoAvatarUrl({ id: 'demo-tenant-1', fullName: 'Ahmad Faizul Bin Razak', gender: 'M', role: 'user' }),
    products: [
      {
        name: 'Kopi Nissem Latte D’Kelate (Iced)',
        price: 8.5,
        category: 'Minuman Kopi',
        description: 'Espresso double shot dicampur susu segar berkrim dan sirap nisan kelapa asli Kelantan.',
        imageUrl: kopiNissemHidupImg
      },
      {
        name: 'Set Akok Kedut Tradisional & Karamel Pandan (6 Biji)',
        price: 10.0,
        category: 'Pastri & Kuih Tradisi',
        description: 'Akok bakar segar menggunakan telur itik pilihan, santan pekat, dan manisan nisan kampung.',
        imageUrl: '/assets/generated/akok_kelantan_tradisi.jpg'
      },
      {
        name: 'Keropok Lekor Rangup & Sos Pencicah Kelate (Pek 500g)',
        price: 12.0,
        category: 'Makanan Sedia Masak',
        description: 'Keropok lekor ikan tamban segar vakum siap goreng berserta sos cili manis buatan sendiri.',
        imageUrl: '/assets/generated/keropok_lekor_kelantan.jpg'
      }
    ]
  },
  {
    uid: 'demo-tenant-2',
    fullName: 'Nur Syafiqah Binti Zakaria',
    email: 'syafiqah.batik@gmail.com',
    phone: '+60198765432',
    gender: 'F',
    district: 'Kota Bharu',
    businessName: 'Batik Belia Kontemporari',
    tagline: 'Inovasi batik canting Kelantan berjiwa muda & streetwear',
    category: 'Fesyen, Batik & Kraf Kelantan',
    description: 'Memartabatkan warisan batik canting asli Kelantan dengan sentuhan corak geometri moden, kemeja kasual, dan tote bag kanvas.',
    ssmNumber: '202403987654 (KT0192837-W)',
    address: 'Unit CAP-KB-01, Pusat Transformasi Belia Kota Bharu Sentral, 15000 Kota Bharu',
    hours: 'Sabtu – Khamis · 10:00 PG – 8:00 MLM',
    instagram: '@batikbelia.co',
    tiktok: '@batikkontemporari',
    bankName: 'CIMB Bank',
    bankAcc: '762019283746',
    capsuleSlotId: 'cap-kb-01',
    isFeatured: true,
    bannerUrl: batikCantingHidupImg,
    logoUrl: getUniqueDemoAvatarUrl({ id: 'demo-tenant-2', fullName: 'Nur Syafiqah Binti Zakaria', gender: 'F', role: 'user' }),
    products: [
      {
        name: 'Kain Pasang Batik Canting Sutera Eksklusif',
        price: 180.0,
        category: 'Tekstil & Fesyen',
        description: 'Batik lukis tangan asli atas fabrik sutera crepe berkualiti tinggi bermotif geometri moden.',
        imageUrl: batikCantingHidupImg
      },
      {
        name: 'Miniatur Wau Bulan Hiasan Kraf & Bingkai Eksklusif',
        price: 65.0,
        category: 'Kraf & Cenderamata',
        description: 'Cenderamata kraf warisan Kelantan buatan tangan belia sesuai sebagai hadiah korporat.',
        imageUrl: '/assets/generated/wau_bulan_kelantan.jpg'
      }
    ]
  },
  {
    uid: 'demo-tenant-3',
    fullName: 'Muhammad Harith Bin Yusoff',
    email: 'harith.multimedia@gmail.com',
    phone: '+60139988776',
    gender: 'M',
    district: 'Kota Bharu',
    businessName: 'Studio Belia Multimedia Kota Bharu',
    tagline: 'Solusi fotografi produk, video pemasaran digital & penjenamaan perniagaan belia',
    category: 'Teknologi & Servis Digital',
    description: 'Agensi kreatif dipelopori belia Kelantan menawarkan fotografi produk komersial, siaran langsung TikTok Shop dan video promosi mikro.',
    ssmNumber: '202403445566 (KT0298112-D)',
    address: 'Unit CAP-KB-02, Kota Bharu Sentral, 15050 Kota Bharu, Kelantan',
    hours: 'Ahad – Khamis · 9:30 PG – 6:00 PTG',
    instagram: '@studiobelia.kb',
    tiktok: '@studiobeliamedia',
    bankName: 'Bank Islam',
    bankAcc: '03018022994411',
    capsuleSlotId: 'cap-kb-02',
    isFeatured: true,
    bannerUrl: kioskKosongServisInfoImg,
    logoUrl: getUniqueDemoAvatarUrl({ id: 'demo-tenant-3', fullName: 'Muhammad Harith Bin Yusoff', gender: 'M', role: 'user' }),
    products: [
      {
        name: 'Pakej Fotografi Produk & Video Promosi Media Sosial',
        price: 150.0,
        category: 'Perkhidmatan Media',
        description: 'Sesi penggambaran 10 foto produk beresolusi tinggi berserta 1 video reel 15 saat siap suntingan.',
        imageUrl: '/assets/generated/product_kelantan_delights_1793924253401.jpg'
      }
    ]
  },
  {
    uid: 'belia-04',
    fullName: 'Siti Aishah Binti Che Hassan',
    email: 'aishah.sambaltokabah@gmail.com',
    phone: '+60145123890',
    gender: 'F',
    district: 'Kota Bharu',
    businessName: 'Sambal Tok Abah Original',
    tagline: 'Sambal bilis garing resipi turun-temurun kampung',
    category: 'Makanan & Minuman (F&B)',
    description: 'Menghasilkan sambal bilis rangup botol kaca dan pouch retort tahan lama sesuai untuk pelajar, pengembara dan keluarga sibuk.',
    ssmNumber: '202303561122 (KT0411902-K)',
    address: 'No. 14, Lorong Bayam, 15200 Kota Bharu, Kelantan',
    hours: 'Ahad – Jumaat · 9:00 PG – 6:00 PTG',
    instagram: '@sambaltokabah.kelate',
    tiktok: '@sambaltokabah',
    bankName: 'Bank Islam',
    bankAcc: '03018099881122',
    capsuleSlotId: 'cap-kb-03',
    isFeatured: true,
    bannerUrl: b2bSambalPesImg,
    logoUrl: getUniqueDemoAvatarUrl({ id: 'belia-04', fullName: 'Siti Aishah Binti Che Hassan', gender: 'F', role: 'user' }),
    products: [
      {
        name: 'Sambal Bilis Rangup Tok Abah (Botol 220g)',
        price: 16.0,
        category: 'Pes & Sambal',
        description: 'Ikan bilis berkualiti digoreng garing bersama bawang goreng rangup dan cili kering pilihan.',
        imageUrl: b2bSambalPesImg
      },
      {
        name: 'Pes Gulai Darat Kelantan Siap Masak (250g)',
        price: 11.5,
        category: 'Pes & Sambal',
        description: 'Pes rempah gulai darat asli Kelantan tanpa bahan pengawet tiruan.',
        imageUrl: '/assets/generated/product_kelantan_delights_1793924253401.jpg'
      }
    ]
  },
  {
    uid: 'belia-05',
    fullName: 'Wan Muhammad Danial Bin Wan Jusoh',
    email: 'danial.kelulutpergau@gmail.com',
    phone: '+60179834120',
    gender: 'M',
    district: 'Jeli',
    businessName: 'Madu Kelulut Rimba Pergau',
    tagline: 'Madu kelulut asli hutan simpan Pergau terus dari sarang',
    category: 'Pertanian & Agrotek',
    description: 'Ternakan lebah kelulut spesis Itama dan Thoracica di pinggir hutan Pergau dengan ujian makmal ketulenan.',
    ssmNumber: '202403219844 (KT0501122-M)',
    address: 'Kg. Batu Melintang, 17600 Jeli, Kelantan',
    hours: 'Setiap hari · 8:30 PG – 5:30 PTG',
    instagram: '@kelulut.pergau',
    tiktok: '@madupergau',
    bankName: 'Agrobank',
    bankAcc: '200551908877',
    capsuleSlotId: 'cap-jeli-01',
    isFeatured: true,
    bannerUrl: maduKelulutHidupImg,
    logoUrl: getUniqueDemoAvatarUrl({ id: 'belia-05', fullName: 'Wan Muhammad Danial Bin Wan Jusoh', gender: 'M', role: 'user' }),
    products: [
      {
        name: 'Madu Kelulut Rimba Pergau Asli (350g)',
        price: 45.0,
        category: 'Produk Agrotek',
        description: 'Madu kelulut mentah tanpa proses pemanasan terus daripada penternak belia Jeli.',
        imageUrl: maduKelulutHidupImg
      }
    ]
  },
  {
    uid: 'belia-06',
    fullName: 'Nurul Hidayah Binti Mohd Nor',
    email: 'hidayah.nasikerabu@gmail.com',
    phone: '+60189023114',
    gender: 'F',
    district: 'Kota Bharu',
    businessName: 'Dapur Bunga Telang Kubang Kerian',
    tagline: 'Nasi kerabu tumis daun kesum & ayam percik madu panas',
    category: 'Makanan & Minuman (F&B)',
    description: 'Menyajikan hidangan tradisi Pantai Timur berasaskan bahan segar kampung termasuk ulam-ulaman organik dan sambal kelapa tumbuk.',
    ssmNumber: '202403667788 (KT0391004-P)',
    address: 'Jalan Raja Perempuan Zainab II, Kubang Kerian, 16150 Kota Bharu',
    hours: 'Sabtu – Khamis · 7:30 PG – 3:30 PTG',
    instagram: '@dapurbungatelang',
    tiktok: '@nasikerabukk',
    bankName: 'Maybank',
    bankAcc: '553010774422',
    capsuleSlotId: 'cap-kb-04',
    isFeatured: false,
    bannerUrl: '/assets/generated/product_kelantan_delights_1793924253401.jpg',
    logoUrl: getUniqueDemoAvatarUrl({ id: 'belia-06', fullName: 'Nurul Hidayah Binti Mohd Nor', gender: 'F', role: 'user' }),
    products: [
      {
        name: 'Set Nasi Kerabu Ayam Percik Madu & Solok Lada',
        price: 11.0,
        category: 'Makanan Berat',
        description: 'Nasi biru bunga telang asli lengkap tumis budu, kelapa parut sangai, solok lada dan ayam percik.',
        imageUrl: '/assets/generated/product_kelantan_delights_1793924253401.jpg'
      }
    ]
  },
  {
    uid: 'belia-07',
    fullName: 'Muhammad Farhan Bin Zulkifli',
    email: 'farhan.kelantantech@gmail.com',
    phone: '+60198761234',
    gender: 'M',
    district: 'Bachok',
    businessName: 'Kelantan Tech Solution',
    tagline: 'Sistem POS awan & menu QR pantas untuk peniaga kapsul',
    category: 'Teknologi & Servis Digital',
    description: 'Membangunkan penyelesaian perisian jualan runcit, integrasi bil tanpa tunai dan penyediaan laman sesawang e-dagang bagi usahawan mikro.',
    ssmNumber: '202303889911 (TR0311200-A)',
    address: 'Bandar Baru Jelawat, 16370 Bachok, Kelantan',
    hours: 'Ahad – Khamis · 9:00 PG – 6:00 PTG',
    instagram: '@kelantantech',
    tiktok: '@kelantantech.pos',
    bankName: 'CIMB Bank',
    bankAcc: '761122334455',
    capsuleSlotId: 'cap-bch-02',
    isFeatured: false,
    bannerUrl: kioskKosongServisInfoImg,
    logoUrl: getUniqueDemoAvatarUrl({ id: 'belia-07', fullName: 'Muhammad Farhan Bin Zulkifli', gender: 'M', role: 'user' }),
    products: [
      {
        name: 'Pakej Langganan POS Kiosk & Resit Digital (Tahunan)',
        price: 240.0,
        category: 'Perisian & Sistem',
        description: 'Sistem rekod jualan harian, pengurusan stok dan laporan untung rugi automatik untuk kiosk.',
        imageUrl: kioskKosongServisInfoImg
      }
    ]
  },
  {
    uid: 'belia-08',
    fullName: 'Nurul Izzah Binti Razak',
    email: 'izzah.songketciksiti@gmail.com',
    phone: '+60133445566',
    gender: 'F',
    district: 'Pasir Mas',
    businessName: 'Songket Warisan Cik Siti',
    tagline: 'Tenunan songket & sampin belia bermotif moden',
    category: 'Fesyen, Batik & Kraf Kelantan',
    description: 'Menawarkan koleksi sampin pengantin, selendang songket dan busana raya hasil kerjasama penenun muda daerah Pasir Mas.',
    ssmNumber: '202303771234 (KT0288761-U)',
    address: 'No. 8, Taman Tengku Anis, 17000 Pasir Mas, Kelantan',
    hours: 'Sabtu – Khamis · 10:00 PG – 6:30 PTG',
    instagram: '@songketciksiti',
    tiktok: '@songketwarisan',
    bankName: 'Bank Rakyat',
    bankAcc: '110234889911',
    capsuleSlotId: 'cap-pm-01',
    isFeatured: true,
    bannerUrl: batikCantingHidupImg,
    logoUrl: getUniqueDemoAvatarUrl({ id: 'belia-08', fullName: 'Nurul Izzah Binti Razak', gender: 'F', role: 'user' }),
    products: [
      {
        name: 'Sampin Songket Tenun Asli Motif Bunga Tabur',
        price: 290.0,
        category: 'Tekstil & Fesyen',
        description: 'Sampin tenunan benang perak dan emas berkualiti tinggi sepanjang 2.25 meter siap jahit.',
        imageUrl: batikCantingHidupImg
      }
    ]
  },
  {
    uid: 'belia-09',
    fullName: 'Ahmad Amirul Bin Che Mat',
    email: 'amirul.lekortokbali@gmail.com',
    phone: '+60129112340',
    gender: 'M',
    district: 'Pasir Puteh',
    businessName: 'Lekor Crisp Tok Bali',
    tagline: 'Keropok lekor losong & keju goreng panas pantai timur',
    category: 'Makanan & Minuman (F&B)',
    description: 'Kilang mini pemprosesan keropok ikan tamban segar berhampiran jeti LKIM Tok Bali dengan pembungkusan pek sejuk beku.',
    ssmNumber: '202403112209 (KT0488211-T)',
    address: 'Kampung Pachakan, Tok Bali, 16700 Pasir Puteh, Kelantan',
    hours: 'Setiap hari · 10:00 PG – 7:00 MLM',
    instagram: '@lekorcrisptokbali',
    tiktok: '@lekortokbali',
    bankName: 'Maybank',
    bankAcc: '553040889912',
    capsuleSlotId: 'cap-pp-01',
    isFeatured: false,
    bannerUrl: '/assets/generated/keropok_lekor_kelantan.jpg',
    logoUrl: getUniqueDemoAvatarUrl({ id: 'belia-09', fullName: 'Ahmad Amirul Bin Che Mat', gender: 'M', role: 'user' }),
    products: [
      {
        name: 'Keropok Lekor Vacuum Isi Ikan Penuh (1kg)',
        price: 18.0,
        category: 'Makanan Sejuk Beku',
        description: 'Keropok lekor asli nisbah ikan tinggi berserta dua pek sos pencicah cili pedas manis.',
        imageUrl: '/assets/generated/keropok_lekor_kelantan.jpg'
      }
    ]
  },
  {
    uid: 'belia-10',
    fullName: 'Tengku Nor Azlina Binti Tengku Mansor',
    email: 'azlina.serundingkglaut@gmail.com',
    phone: '+60199345611',
    gender: 'F',
    district: 'Tumpat',
    businessName: 'Serunding Daging Kampung Laut',
    tagline: 'Serunding daging tempatan & ayam disiat halus penuh rempah',
    category: 'Makanan & Minuman (F&B)',
    description: 'Meneruskan legasi dapur arang Kampung Laut dengan pembungkusan kedap udara moden untuk pasaran dalam talian dan cenderamata.',
    ssmNumber: '202203918273 (KT0188342-V)',
    address: 'Lot 22, Jalan Kampung Laut, 16040 Palekbang, Tumpat, Kelantan',
    hours: 'Sabtu – Khamis · 8:30 PG – 5:30 PTG',
    instagram: '@serundingkglaut.belia',
    tiktok: '@serundingkglaut',
    bankName: 'Bank Islam',
    bankAcc: '03045011223344',
    capsuleSlotId: 'cap-tumpat-01',
    isFeatured: true,
    bannerUrl: b2bSambalPesImg,
    logoUrl: getUniqueDemoAvatarUrl({ id: 'belia-10', fullName: 'Tengku Nor Azlina Binti Tengku Mansor', gender: 'F', role: 'user' }),
    products: [
      {
        name: 'Serunding Daging Kampung Laut Asli (500g)',
        price: 38.0,
        category: 'Makanan Warisan',
        description: 'Serunding daging tempatan dimasak perlahan menggunakan santan segar selama 6 jam.',
        imageUrl: b2bSambalPesImg
      }
    ]
  },
  {
    uid: 'belia-11',
    fullName: 'Wan Mohd Hafiz Bin Wan Ramli',
    email: 'hafiz.kopitokbali@gmail.com',
    phone: '+60139114567',
    gender: 'M',
    district: 'Pasir Puteh',
    businessName: 'Kopi Tok Bali Craft',
    tagline: 'Cold brew kopi kampung & latte gula melaka pesisir pantai',
    category: 'Makanan & Minuman (F&B)',
    description: 'Menyajikan kopi bancuhan sejuk botol kaca dan minuman segar untuk pelancong menuju ke Jeti Pulau Perhentian di Kuala Besut & Tok Bali.',
    ssmNumber: '202403556611 (KT0455612-H)',
    address: 'Jambatan Tok Bali, 16700 Pasir Puteh, Kelantan',
    hours: 'Setiap hari · 11:00 PG – 9:30 MLM',
    instagram: '@kopitokbali',
    tiktok: '@kopitokbalicraft',
    bankName: 'CIMB Bank',
    bankAcc: '763344556677',
    isFeatured: false,
    bannerUrl: kopiNissemHidupImg,
    logoUrl: getUniqueDemoAvatarUrl({ id: 'belia-11', fullName: 'Wan Mohd Hafiz Bin Wan Ramli', gender: 'M', role: 'user' }),
    products: [
      {
        name: 'Cold Brew Kopi Kampung Gula Melaka (Botol 250ml)',
        price: 11.0,
        category: 'Minuman Kopi',
        description: 'Seduhan sejuk 16 jam biji kopi robusta tempatan bersama manisan gula melaka cair.',
        imageUrl: b2bKopiSangaiImg
      }
    ]
  },
  {
    uid: 'belia-12',
    fullName: 'Che Nurul Syahirah Binti Che Azmi',
    email: 'syahirah.tudungbawal@gmail.com',
    phone: '+601129908877',
    gender: 'F',
    district: 'Tanah Merah',
    businessName: 'Anggun Bawal Cotton Tanah Merah',
    tagline: 'Tudung bawal sulam kelantan lembut & mudah bentuk',
    category: 'Fesyen, Batik & Kraf Kelantan',
    description: 'Pengeluaran tudung bawal kapas voile Jepun dengan jahitan tepi sulam halus hasil kerja tangan penjahit belia Tanah Merah.',
    ssmNumber: '202403319900 (KT0477119-W)',
    address: 'No. 5, Taman Harmoni, 17500 Tanah Merah, Kelantan',
    hours: 'Sabtu – Khamis · 9:30 PG – 6:30 PTG',
    instagram: '@anggunbawal.tm',
    tiktok: '@anggunbawalcotton',
    bankName: 'Maybank',
    bankAcc: '553090112299',
    capsuleSlotId: 'cap-tm-01',
    isFeatured: false,
    bannerUrl: batikCantingHidupImg,
    logoUrl: getUniqueDemoAvatarUrl({ id: 'belia-12', fullName: 'Che Nurul Syahirah Binti Che Azmi', gender: 'F', role: 'user' }),
    products: [
      {
        name: 'Tudung Bawal Sulam Manik Kelantan (Bidang 48)',
        price: 39.0,
        category: 'Fesyen Muslimah',
        description: 'Kain kapas sejuk tidak jarang dengan sulaman motif bunga klasik di bahagian penjuru.',
        imageUrl: batikCantingHidupImg
      }
    ]
  },
  {
    uid: 'belia-13',
    fullName: 'Nik Muhammad Irfan Bin Nik Lah',
    email: 'irfan.cetakwakafbharu@gmail.com',
    phone: '+60148877123',
    gender: 'M',
    district: 'Tumpat',
    businessName: 'Irfan Print & Packaging Wakaf Bharu',
    tagline: 'Cetakan pelekat kalis air, kotak produk & baju korporat belia',
    category: 'Runcit & Gaya Hidup',
    description: 'Membantu usahawan mikro mencetak pelekat botol, kotak pembungkusan lipat dan baju pasukan pada kuantiti minimum yang rendah.',
    ssmNumber: '202303990022 (KT0344551-D)',
    address: 'Lot 118, Bandar Wakaf Bharu, 16250 Tumpat, Kelantan',
    hours: 'Sabtu – Khamis · 9:00 PG – 6:00 PTG',
    instagram: '@irfanprint.wb',
    tiktok: '@irfanpackaging',
    bankName: 'RHB Bank',
    bankAcc: '203011998877',
    isFeatured: false,
    bannerUrl: b2bBatikSeragamImg,
    logoUrl: getUniqueDemoAvatarUrl({ id: 'belia-13', fullName: 'Nik Muhammad Irfan Bin Nik Lah', gender: 'M', role: 'user' }),
    products: [
      {
        name: 'Pek 500 Keping Pelekat Botol Kalis Minyak (Mirrorkote)',
        price: 75.0,
        category: 'Percetakan & Pembungkusan',
        description: 'Cetakan warna penuh resolusi tinggi lengkap potongan die-cut mengikut bentuk logo.',
        imageUrl: b2bBatikSeragamImg
      }
    ]
  },
  {
    uid: 'belia-14',
    fullName: 'Muhammad Syafiq Bin Rosli',
    email: 'syafiq.jahitmachang@gmail.com',
    phone: '+60179922331',
    gender: 'M',
    district: 'Machang',
    businessName: 'Machang Custom Stitch & Uniform',
    tagline: 'Jahitan baju korporat, apron kafe & kemeja batik pasukan',
    category: 'Fesyen, Batik & Kraf Kelantan',
    description: 'Bengkel jahitan pukal kecil dan sulaman berkomputer untuk peniaga gerai makanan, staf klinik serta kelab belia universiti.',
    ssmNumber: '202403441122 (KT0499110-X)',
    address: 'Jalan Bakti, 18500 Machang, Kelantan',
    hours: 'Ahad – Jumaat · 9:00 PG – 6:00 PTG',
    instagram: '@machangstitch',
    tiktok: '@machangcustomstitch',
    bankName: 'Bank Islam',
    bankAcc: '03063011445566',
    capsuleSlotId: 'cap-mcg-01',
    isFeatured: false,
    bannerUrl: b2bBatikSeragamImg,
    logoUrl: getUniqueDemoAvatarUrl({ id: 'belia-14', fullName: 'Muhammad Syafiq Bin Rosli', gender: 'M', role: 'user' }),
    products: [
      {
        name: 'Apron Kanvas Kalis Air Bersulam Nama Kiosk',
        price: 42.0,
        category: 'Seragam Niaga',
        description: 'Apron denim kanvas tahan lasak lengkap poket hadapan dan sulaman logo perniagaan.',
        imageUrl: b2bBatikSeragamImg
      }
    ]
  },
  {
    uid: 'belia-15',
    fullName: 'Siti Hajar Binti Abdullah',
    email: 'hajar.cilipintar@gmail.com',
    phone: '+60169234561',
    gender: 'F',
    district: 'Machang',
    businessName: 'Agro Fertigasi Cili Pintar Machang',
    tagline: 'Cili kulai segar & anak benih fertigasi kawalan IoT',
    category: 'Pertanian & Agrotek',
    description: 'Mengusahakan 2,000 polibeg fertigasi cili kulai dengan sistem pam baja automatik berpandukan sensor kelembapan tanah.',
    ssmNumber: '202303678899 (KT0377112-M)',
    address: 'Kg. Labok, 18500 Machang, Kelantan',
    hours: 'Setiap hari · 7:30 PG – 5:00 PTG',
    instagram: '@cilipintarmachang',
    tiktok: '@agrofertigasi',
    bankName: 'Agrobank',
    bankAcc: '200112233445',
    isFeatured: false,
    bannerUrl: kioskKosongAgroSegarImg,
    logoUrl: getUniqueDemoAvatarUrl({ id: 'belia-15', fullName: 'Siti Hajar Binti Abdullah', gender: 'F', role: 'user' }),
    products: [
      {
        name: 'Cili Merah Kulai Segar Gred A (Pek 1kg)',
        price: 14.0,
        category: 'Hasil Pertanian',
        description: 'Petikan segar waktu pagi bebas racun kimia berlebihan, sesuai untuk pemborong sambal.',
        imageUrl: maduKelulutHidupImg
      }
    ]
  }
];

// Additional 85 realistic Kelantan youth entrepreneurs (belia-16 .. belia-100)
const EXTRA_BELIA_PROFILES_DATA: {
  name: string;
  gender: 'M' | 'F';
  district: KelantanDistrict;
  biz: string;
  tagline: string;
  cat: BusinessCategory;
  prod: string;
  price: number;
  prodCat: string;
}[] = [
  { name: 'Muhammad Hazim Bin Zulkafli', gender: 'M', district: 'Kota Bharu', biz: 'Barber Muda Pengkalan Chepa', tagline: 'Guntingan kemas moden & rawatan rambut lelaki', cat: 'Kecantikan & Kesihatan', prod: 'Pomade Berasaskan Air Aroma Oud', price: 28, prodCat: 'Penjagaan Diri' },
  { name: 'Nor Fazlin Binti Mat Noor', gender: 'F', district: 'Bachok', biz: 'Akok Nyor Beris Kubur Besar', tagline: 'Akok kelapa muda bakar dapur sabut asli', cat: 'Makanan & Minuman (F&B)', prod: 'Kotak Akok Nyor Tradisi (8 Keping)', price: 12, prodCat: 'Kuih Tradisi' },
  { name: 'Ahmad Luqman Bin Ramli', gender: 'M', district: 'Pasir Mas', biz: 'Bengkel Grafik & Papan Tanda Rantau Panjang', tagline: 'Rekaan logo, bunting gerai & kotak produk', cat: 'Runcit & Gaya Hidup', prod: 'Set Bunting Standee & Menu Kiosk PVC', price: 95, prodCat: 'Percetakan' },
  { name: 'Wan Nurul Iman Binti Wan Daud', gender: 'F', district: 'Kuala Krai', biz: 'Kerepek Pisang Tanduk Manik Urai', tagline: 'Kerepek pisang tanduk masin & keju rangup', cat: 'Makanan & Minuman (F&B)', prod: 'Balang Kerepek Pisang Tanduk Rangup (450g)', price: 15, prodCat: 'Snek Tempatan' },
  { name: 'Muhammad Aiman Hakim Bin Roslan', gender: 'M', district: 'Gua Musang', biz: 'Kopi Hijau Dapur Gua', tagline: 'Kopi susu pandan & minuman botol kafe belia', cat: 'Makanan & Minuman (F&B)', prod: 'Iced Matcha Pandan Latte Botol (300ml)', price: 9.5, prodCat: 'Minuman' },
  { name: 'Nurul Ain Sofea Binti Azhar', gender: 'F', district: 'Tanah Merah', biz: 'Sofea Skincare Herba Kelate', tagline: 'Sabun kunyit madu kelulut & lulur herba semulajadi', cat: 'Kecantikan & Kesihatan', prod: 'Set Sabun Madu Kelulut & Kunyit Putih', price: 32, prodCat: 'Penjagaan Kulit' },
  { name: 'Tengku Amirul Mukminin Bin Tengku Alias', gender: 'M', district: 'Kota Bharu', biz: 'Dapur Satay Baung Bayam', tagline: 'Satay ayam perap rempah madu & kuah kacang pekat', cat: 'Makanan & Minuman (F&B)', prod: 'Pek Satay Ayam Perap Beku (25 Cucuk)', price: 26, prodCat: 'Makanan Sejuk Beku' },
  { name: 'Nur Fatin Nabila Binti Fauzi', gender: 'F', district: 'Pasir Puteh', biz: 'Kraf Rotan & Bakul Moden Cherang Ruku', tagline: 'Anyaman rotan kontemporari hiasan rumah', cat: 'Fesyen, Batik & Kraf Kelantan', prod: 'Bakul Rotan Anyaman Tangan Minimalis', price: 58, prodCat: 'Kraf Tangan' },
  { name: 'Muhammad Iqbal Bin Mohd Zaid', gender: 'M', district: 'Jeli', biz: 'Agro Cendawan Tiram Ayer Lanas', tagline: 'Cendawan tiram kelabu segar & serunding cendawan', cat: 'Pertanian & Agrotek', prod: 'Cendawan Tiram Segar & Tepung Rangup (500g)', price: 13, prodCat: 'Produk Agrotek' },
  { name: 'Siti Khadijah Binti Yusoff', gender: 'F', district: 'Tumpat', biz: 'Kuih Cek Mek & Putu Halba Chabang Empat', tagline: 'Kuih tradisi bermusim sepanjang tahun', cat: 'Makanan & Minuman (F&B)', prod: 'Pek Putu Halba Gula Melaka Panas (10 Keping)', price: 10, prodCat: 'Kuih Tradisi' },
  { name: 'Ahmad Zaki Bin Che Rahim', gender: 'M', district: 'Machang', biz: 'Zaki Baiki Telefon & Gajet Uitm', tagline: 'Servis tukar skrin & bateri telefon pantas pelajar', cat: 'Teknologi & Servis Digital', prod: 'Servis Diagnostik & Tukar Bateri Pantas', price: 85, prodCat: 'Servis Gajet' },
  { name: 'Nor Syahirah Binti Ghazali', gender: 'F', district: 'Kota Bharu', biz: 'Kafe Kek Lapis & Brownies Kubang Kerian', tagline: 'Brownies kedut coklat gelap & tart keju blueberry', cat: 'Makanan & Minuman (F&B)', prod: 'Kotak Brownies Kedut Badam Coklat (8 Inci)', price: 42, prodCat: 'Pastri & Kek' },
  { name: 'Muhammad Firdaus Bin Kamaruddin', gender: 'M', district: 'Kuala Krai', biz: 'Daging Salai Lembah Sungai Durian', tagline: 'Daging salai kayu rambutan & pes masak lemak', cat: 'Makanan & Minuman (F&B)', prod: 'Pek Daging Salai Kayu Rambutan (300g)', price: 29, prodCat: 'Makanan Sedia Masak' },
  { name: 'Che Wan Mardiah Binti Che Wan Abdullah', gender: 'F', district: 'Bachok', biz: 'Batik Tie-Dye Pantai Irama', tagline: 'Kemeja & kaftan batik warna pastel pantai', cat: 'Fesyen, Batik & Kraf Kelantan', prod: 'Kemeja Linen Batik Warna Pastel Lengan Pendek', price: 79, prodCat: 'Fesyen Belia' },
  { name: 'Ahmad Haziq Bin Mustafa', gender: 'M', district: 'Gua Musang', biz: 'Tani Muda Sayur Hidroponik Chiku', tagline: 'Salad butterhead & sawi hijau bebas racun', cat: 'Pertanian & Agrotek', prod: 'Kotak Salad Hidroponik Segar Mingguan (1kg)', price: 18, prodCat: 'Sayuran Segar' },
  { name: 'Nurul Balqis Binti Mohd Zaki', gender: 'F', district: 'Pasir Mas', biz: 'Dobi Ekspres & Lipat Tendong', tagline: 'Servis basuh kering lipat wangi harian', cat: 'Runcit & Gaya Hidup', prod: 'Pakej Cuci, Kering & Lipat Beg Kombo (7kg)', price: 16, prodCat: 'Perkhidmatan' },
  { name: 'Muhammad Hafizuddin Bin Salleh', gender: 'M', district: 'Tanah Merah', biz: 'Kopi Jagung & Teh Beng Madu TM', tagline: 'Teh tarik madu buih tinggi & kopi jagung manis', cat: 'Makanan & Minuman (F&B)', prod: 'Teh Beng Madu Pekat Buih Kaw (Cup Besar)', price: 6.5, prodCat: 'Minuman' },
  { name: 'Nur Anis Nadhirah Binti Halim', gender: 'F', district: 'Kota Bharu', biz: 'Anis Digital Copywriting & TikTok Live', tagline: 'Pengurusan akaun jualan langsung usahawan mikro', cat: 'Teknologi & Servis Digital', prod: 'Pakej Pengurusan 8 Video & Sesi TikTok Live', price: 220, prodCat: 'Pemasaran Digital' },
  { name: 'Wan Muhammad Arif Bin Wan Hassan', gender: 'M', district: 'Tumpat', biz: 'Ikan Bilis & Budu Cap Bunga Kampung Besut', tagline: 'Budu pati bilis asli & sambal lada tumbuk', cat: 'Makanan & Minuman (F&B)', prod: 'Set 3 Botol Budu Pati Bilis Istimewa', price: 14, prodCat: 'Pes & Perasa' },
  { name: 'Siti Nurul Husna Binti Omar', gender: 'F', district: 'Pasir Puteh', biz: 'Husna Kek Tapak Kuda & Roll', tagline: 'Kek gulung nutella lembut cair di mulut', cat: 'Makanan & Minuman (F&B)', prod: 'Kek Tapak Kuda Nutella Klasik (1 Gulung)', price: 22, prodCat: 'Pastri & Kek' },
  { name: 'Ahmad Faiz Bin Norazman', gender: 'M', district: 'Jeli', biz: 'Kiosk Burger Daging Cincang Bukit Bunga', tagline: 'Burger daging kisar buatan sendiri & sos lada hitam', cat: 'Makanan & Minuman (F&B)', prod: 'Burger Daging Double Cheese Bakar Arang', price: 13.5, prodCat: 'Makanan Segera' },
  { name: 'Nur Farisha Binti Mohd Azlan', gender: 'F', district: 'Kota Bharu', biz: 'Lilin Aromaterapi & Hadiah Bungkus KB', tagline: 'Lilin lilin soya haruman serai wangi & pandan', cat: 'Fesyen, Batik & Kraf Kelantan', prod: 'Lilin Lilin Soya Haruman Pandan & Kayu Manis', price: 36, prodCat: 'Cenderamata' },
  { name: 'Muhammad Danish Haiqal Bin Ismail', gender: 'M', district: 'Bachok', biz: 'Servis Fotografi Graduasi & Acara Pantai Timur', tagline: 'Potret luar bangunan & album cetak berkualiti', cat: 'Runcit & Gaya Hidup', prod: 'Sesi Potret Luar & Suntingan 25 Foto', price: 140, prodCat: 'Fotografi' },
  { name: 'Che Nurul Huda Binti Che Mahmood', gender: 'F', district: 'Kuala Krai', biz: 'Jamu Moden & Minuman Herba Temulawak', tagline: 'Jus kunyit asam & halia bentong tanpa pengawet', cat: 'Kecantikan & Kesihatan', prod: 'Botol Jus Kunyit Asam Halia Segar (500ml)', price: 19, prodCat: 'Minuman Kesihatan' },
  { name: 'Nik Ahmad Aliff Bin Nik Suhaimi', gender: 'M', district: 'Machang', biz: 'Bengkel Servis Motosikal Belia Machang', tagline: 'Tukar minyak hitam & talaan asas motosikal harian', cat: 'Runcit & Gaya Hidup', prod: 'Pakej Servis Minyak Enjin Sintetik Penuh', price: 48, prodCat: 'Servis Kenderaan' },
  { name: 'Nurul Izyan Binti Mohd Shukri', gender: 'F', district: 'Gua Musang', biz: 'Roti Golok & Pau Kukus Bandar Utama', tagline: 'Roti golok lembut berkrim susu & pau kaya pandan', cat: 'Makanan & Minuman (F&B)', prod: 'Pek 4 Biji Roti Golok Krim Susu Manis', price: 10, prodCat: 'Roti & Pastri' },
  { name: 'Ahmad Ridzuan Bin Yaacob', gender: 'M', district: 'Pasir Mas', biz: 'Ridzuan Web & Sistem Tempahan Kafe', tagline: 'Bina laman web pautan pantas & menu atas talian', cat: 'Teknologi & Servis Digital', prod: 'Pakej Laman Pautan Niaga & Katalog WhatsApp', price: 199, prodCat: 'Pembangunan Web' },
  { name: 'Siti Mariam Binti Deraman', gender: 'F', district: 'Tanah Merah', biz: 'Kuih Muih Talam & Seri Muka Tanah Merah', tagline: 'Tempahan jamuan pejabat & pek mini sarapan', cat: 'Makanan & Minuman (F&B)', prod: 'Set Talam Seri Muka Pandan & Kole Kacang', price: 18, prodCat: 'Kuih Tradisi' },
  { name: 'Muhammad Amirul Asyraf Bin Sidek', gender: 'M', district: 'Kota Bharu', biz: 'Kebab & Shawarma Daging Bakar Telipot', tagline: 'Daging panggang rempah timur tengah bersama sos bawang putih', cat: 'Makanan & Minuman (F&B)', prod: 'Wrap Shawarma Daging Panggang Keju', price: 12, prodCat: 'Makanan Segera' },
  { name: 'Wan Nur Afiqah Binti Wan Zulkifli', gender: 'F', district: 'Bachok', biz: 'Minyak Urut Herba & Spa Bergerak Wanita', tagline: 'Urutan tradisional wanita & bengkung selepas bersalin', cat: 'Kecantikan & Kesihatan', prod: 'Minyak Aromaterapi Serai & Halia Kampung (100ml)', price: 35, prodCat: 'Penjagaan Diri' },
  { name: 'Muhammad Azfar Bin Mohd Razali', gender: 'M', district: 'Pasir Puteh', biz: 'Ternakan Ikan Keli & Tilapia Sangkar Gaal', tagline: 'Ikan keli bersih siap siang & bersalut kunyit garam', cat: 'Pertanian & Agrotek', prod: 'Pek Ikan Keli Bersih Siap Perap Kunyit (1kg)', price: 16, prodCat: 'Hasil Akuakultur' },
  { name: 'Nurul Nadia Binti Che Arifin', gender: 'F', district: 'Tumpat', biz: 'Beg Kanvas Lukis Tangan Berangan', tagline: 'Totebag kanvas tebal corak floral & wau minimalis', cat: 'Fesyen, Batik & Kraf Kelantan', prod: 'Totebag Kanvas Tebal Berpoket & Zip', price: 45, prodCat: 'Aksesori & Beg' },
  { name: 'Ahmad Naufal Bin Kamaruzzaman', gender: 'M', district: 'Jeli', biz: 'Kiosk Jus Buah Segar & Asam Boi Jeli', tagline: 'Jus mangga susu pekat & air tembikai tanpa gula', cat: 'Makanan & Minuman (F&B)', prod: 'Jus Mangga Susu Pekat & Nata de Coco', price: 7.5, prodCat: 'Minuman' },
  { name: 'Siti Zulaikha Binti Ab Rahman', gender: 'F', district: 'Kuala Krai', biz: 'Dapur Popia Sira Sambal & Karipap Mini', tagline: 'Karipap pusing daging kentang rangup sejuk beku', cat: 'Makanan & Minuman (F&B)', prod: 'Pek Karipap Pusing Daging Kentang (12 Biji)', price: 14, prodCat: 'Makanan Sejuk Beku' },
  { name: 'Muhammad Akmal Bin Che Seman', gender: 'M', district: 'Kota Bharu', biz: 'Klinik Laptop & Rangkaian Pejabat Kecil KB', tagline: 'Baik pulih perkakasan, naik taraf SSD & penyelenggaraan WiFi', cat: 'Teknologi & Servis Digital', prod: 'Pakej Naik Taraf SSD 512GB & Servis Dalaman', price: 165, prodCat: 'Servis IT' },
  // 50 new entrepreneurs (belia-51 .. belia-100) — 5 per district x 10 districts, balanced categories (9/9/8/8/8/8)
  { name: 'Muhammad Syazwan Bin Mohd Nordin', gender: 'M', district: 'Kota Bharu', biz: 'Dapur Nasi Dagang Wakaf Che Yeh', tagline: 'Nasi dagang beras kampung & gulai ikan aya pekat', cat: 'Makanan & Minuman (F&B)', prod: 'Pek Nasi Dagang Gulai Ikan Aya (2 Hidangan)', price: 16, prodCat: 'Makanan Tempatan' },
  { name: 'Nurul Izzah Binti Che Hassan', gender: 'F', district: 'Bachok', biz: 'Sulam & Songket Moden Jelawat', tagline: 'Busana sulam tangan & selendang songket kontemporari', cat: 'Fesyen, Batik & Kraf Kelantan', prod: 'Selendang Songket Tenun Minimalis Pastel', price: 88, prodCat: 'Fesyen Belia' },
  { name: 'Ahmad Daniel Bin Kamarul Zaman', gender: 'M', district: 'Pasir Mas', biz: 'Koding Kelate Studio & Aplikasi Mikro', tagline: 'Sistem inventori ringkas & QR menu kedai makan', cat: 'Teknologi & Servis Digital', prod: 'Pakej Setup Sistem QR Menu & POS Mikro', price: 240, prodCat: 'Perisian' },
  { name: 'Siti Aishah Binti Ismail', gender: 'F', district: 'Tumpat', biz: 'Ladang Harumanis & Tin Kampung Laut', tagline: 'Buah tin segar ladang & jem tin tanpa gula', cat: 'Pertanian & Agrotek', prod: 'Kotak Buah Tin Segar Petikan Pagi (400g)', price: 32, prodCat: 'Buah Segar' },
  { name: 'Wan Nur Syafiqah Binti Wan Aziz', gender: 'F', district: 'Pasir Puteh', biz: 'Seri Herbal Facial & Spa Bukit Yong', tagline: 'Rawatan wajah herba & skrub beras pulut kampung', cat: 'Kecantikan & Kesihatan', prod: 'Set Skrub Beras Pulut & Masker Kunyit (150g)', price: 34, prodCat: 'Penjagaan Kulit' },
  { name: 'Muhammad Farhan Bin Razak', gender: 'M', district: 'Machang', biz: 'Kedai Gajet & Aksesori Kereta Labok', tagline: 'Pemasangan kamera pemuka & aksesori dalaman kemas', cat: 'Runcit & Gaya Hidup', prod: 'Pek Penjagaan Dalaman Kereta & Mikrofiber', price: 45, prodCat: 'Aksesori Kereta' },
  { name: 'Nor Hidayati Binti Yusof', gender: 'F', district: 'Tanah Merah', biz: 'Kafe Waffle & Aiskrim Gula Nise TM', tagline: 'Waffle rangup panas bersama aiskrim gula melaka', cat: 'Makanan & Minuman (F&B)', prod: 'Waffle Rangup Topping Gula Nise & Kacang', price: 11, prodCat: 'Pencuci Mulut' },
  { name: 'Ahmad Firdaus Bin Md Nor', gender: 'M', district: 'Kuala Krai', biz: 'Kraf Kayu Palet & Rak Estetik Guchil', tagline: 'Rak display kafe, dulang kayu & papan tanda ukir', cat: 'Fesyen, Batik & Kraf Kelantan', prod: 'Rak Display Kayu Pine 3 Tingkat Minimalis', price: 92, prodCat: 'Kraf Tangan' },
  { name: 'Nik Ahmad Hakim Bin Nik Abdullah', gender: 'M', district: 'Gua Musang', biz: 'Studio Drone & Pemetaan Kebun GM', tagline: 'Rakaman udara ladang, hartanah & promosi pelancongan', cat: 'Teknologi & Servis Digital', prod: 'Pakej Video Drone HD Promosi Perniagaan', price: 280, prodCat: 'Media Digital' },
  { name: 'Nurul Hanim Binti Mat Daud', gender: 'F', district: 'Jeli', biz: 'Kebun Halia Bentong & Kunyit Gunung Reng', tagline: 'Halia tua segar, serbuk kunyit & anak pokok herba', cat: 'Pertanian & Agrotek', prod: 'Pek Serbuk Kunyit & Halia Organik (250g)', price: 19, prodCat: 'Produk Agrotek' },

  { name: 'Che Siti Aminah Binti Che Omar', gender: 'F', district: 'Kota Bharu', biz: 'Aromaterapi Balqis & Balm Herba KB', tagline: 'Balm serai wangi, minyak panas & diffuser semula jadi', cat: 'Kecantikan & Kesihatan', prod: 'Balm Serai Wangi & Peppermint Penenang (50g)', price: 22, prodCat: 'Penjagaan Diri' },
  { name: 'Muhammad Alif Haikal Bin Zulkifli', gender: 'M', district: 'Bachok', biz: 'Pasar Mini Segar & Bakeri Tawang', tagline: 'Barangan dapur harian & roti segar terus dari oven', cat: 'Runcit & Gaya Hidup', prod: 'Bakul Pek Asas Dapur Kombo Jimat', price: 39, prodCat: 'Runcit Harian' },
  { name: 'Wan Ahmad Mujahid Bin Wan Salleh', gender: 'M', district: 'Pasir Mas', biz: 'Kiosk Kopi Tarek & Roti Bakar Bunut Susu', tagline: 'Kopi kampung panggang pekat & roti bakar kaya mentega', cat: 'Makanan & Minuman (F&B)', prod: 'Botol Pati Kopi Kampung Panggang (500ml)', price: 18, prodCat: 'Minuman' },
  { name: 'Nur Syazana Binti Mohd Latif', gender: 'F', district: 'Tumpat', biz: 'Batik Blok & Tudung Bawal Wakaf Bharu', tagline: 'Tudung bawal kapas batik cop tangan eksklusif', cat: 'Fesyen, Batik & Kraf Kelantan', prod: 'Tudung Bawal Kapas Voile Batik Cop Tangan', price: 49, prodCat: 'Fesyen Belia' },
  { name: 'Muhammad Hakim Bin Abd Halim', gender: 'M', district: 'Pasir Puteh', biz: 'Servis Baik Pulih Printer & CCTV Tok Bali', tagline: 'Pemasangan CCTV rumah kedai & penyelenggaraan pencetak', cat: 'Teknologi & Servis Digital', prod: 'Pakej Servis & Pemasangan CCTV 2 Kamera', price: 350, prodCat: 'Servis IT' },
  { name: 'Nor Azrina Binti Che Mahmood', gender: 'F', district: 'Machang', biz: 'Agro Jagung Manis & Benih Pulai Chondong', tagline: 'Jagung manis mutiara petik segar & pati jagung asli', cat: 'Pertanian & Agrotek', prod: 'Kotak Jagung Manis Mutiara Segar (10 Tongkol)', price: 15, prodCat: 'Hasil Tani' },
  { name: 'Ahmad Tarmizi Bin Idris', gender: 'M', district: 'Tanah Merah', biz: 'Klinik Urutan Sukan & Bekam Belia TM', tagline: 'Terapi otot sukan & urutan pemulihan badan lelaki', cat: 'Kecantikan & Kesihatan', prod: 'Sesi Urutan Pemulihan Otot Belakang (45 Minit)', price: 55, prodCat: 'Terapi Kesihatan' },
  { name: 'Siti Rahmah Binti Mohd Shukor', gender: 'F', district: 'Kuala Krai', biz: 'Kedai Alat Tulis & Cenderamata Pahi', tagline: 'Set hadiah korporat, buku nota kustom & stiker label', cat: 'Runcit & Gaya Hidup', prod: 'Set Stiker Label Produk Kalis Air (100 Keping)', price: 28, prodCat: 'Percetakan' },
  { name: 'Muhammad Danial Bin Ramlee', gender: 'M', district: 'Gua Musang', biz: 'Gerai Mi Celup & Sup Tulang Bandar Lama', tagline: 'Mi celup kuah tulang rebus 6 jam & sambal lada jeruk', cat: 'Makanan & Minuman (F&B)', prod: 'Pek Pes Sup Tulang & Minyak Bawang (300g)', price: 17, prodCat: 'Pes & Perasa' },
  { name: 'Nurul Ainina Binti Ahmad Fauzi', gender: 'F', district: 'Jeli', biz: 'Bantal Kekabu & Jahitan Kustom Batu Melintang', tagline: 'Sarung kusyen batik kapas & bantal kekabu asli', cat: 'Fesyen, Batik & Kraf Kelantan', prod: 'Bantal Kekabu Asli Sarung Batik Kapas', price: 42, prodCat: 'Kraf Tangan' },

  { name: 'Tengku Muhammad Adam Bin Tengku Nasir', gender: 'M', district: 'Kota Bharu', biz: 'Studio Grafik 3D & Pembungkusan Lundang', tagline: 'Rekaan kotak produk premium & mockup jualan dalam talian', cat: 'Teknologi & Servis Digital', prod: 'Pakej Rekaan Kotak Produk & Mockup 3D', price: 180, prodCat: 'Rekaan Digital' },
  { name: 'Nurul Atiqah Binti Harun', gender: 'F', district: 'Bachok', biz: 'Ternakan Puyuh & Telur Segar Gunong', tagline: 'Daging puyuh perap berempah & telur puyuh segar', cat: 'Pertanian & Agrotek', prod: 'Pek Daging Puyuh Perap Rempah Kampung (4 Ekor)', price: 26, prodCat: 'Hasil Ternakan' },
  { name: 'Ahmad Syakir Bin Zainuddin', gender: 'M', district: 'Pasir Mas', biz: 'Dapur Sabun Organik & Pewangi Fabrik PM', tagline: 'Sabun basuh pinggan limau nipis & semburan fabrik wangi', cat: 'Kecantikan & Kesihatan', prod: 'Semburan Pewangi Fabrik Bunga Melur (250ml)', price: 20, prodCat: 'Penjagaan Diri' },
  { name: 'Nor Fazira Binti Abdullah', gender: 'F', district: 'Tumpat', biz: 'Boutique Jam & Aksesori Minimalis Pengkalan Kubor', tagline: 'Jam tangan gaya harian & kotak hadiah eksklusif', cat: 'Runcit & Gaya Hidup', prod: 'Set Hadiah Jam Tangan Minimalis & Kad Ucapan', price: 69, prodCat: 'Gaya Hidup' },
  { name: 'Muhammad Ikram Bin Che Mat', gender: 'M', district: 'Pasir Puteh', biz: 'Ikan Bakar & Keropok Lekor Pantai Bisikan Bayu', tagline: 'Keropok lekor isi ikan tamban penuh & sos manis pedas', cat: 'Makanan & Minuman (F&B)', prod: 'Pek Keropok Lekor Vakum Sejuk Beku (1kg)', price: 19, prodCat: 'Makanan Sejuk Beku' },
  { name: 'Wan Nurul Huda Binti Wan Mansor', gender: 'F', district: 'Machang', biz: 'Butik Telekung & Kaftan Harian Machang', tagline: 'Telekung cotton sejuk sulam renda kemas mesra travel', cat: 'Fesyen, Batik & Kraf Kelantan', prod: 'Telekung Cotton Sulam Renda Travel Mini', price: 115, prodCat: 'Fesyen Muslimah' },
  { name: 'Muhammad Arif Bin Mohd Noor', gender: 'M', district: 'Tanah Merah', biz: 'TM Auto-Automation & Chatbot WhatsApp', tagline: 'Integrasi balasan automatik & borang tempahan kedai', cat: 'Teknologi & Servis Digital', prod: 'Pakej Setup Balasan Auto WhatsApp Niaga', price: 175, prodCat: 'Automasi Digital' },
  { name: 'Siti Khairunnisa Binti Awang', gender: 'F', district: 'Kuala Krai', biz: 'Ladang Nanas MD2 & Madu Bukit Sireh', tagline: 'Nanas MD2 manis berjus & jus nanas perahan segar', cat: 'Pertanian & Agrotek', prod: 'Nanas MD2 Gred A Ladang (2 Biji)', price: 22, prodCat: 'Buah Segar' },
  { name: 'Ahmad Zulfikar Bin Mohd Azmi', gender: 'M', district: 'Gua Musang', biz: 'Kedai Sukan & Minuman Tenaga Belia GM', tagline: 'Makanan tambahan asas & kelengkapan jogging tempatan', cat: 'Kecantikan & Kesihatan', prod: 'Set Botol Air Sukan & Gel Penyejuk Otot', price: 46, prodCat: 'Kesihatan & Kecergasan' },
  { name: 'Nurul Fariha Binti Che Sulaiman', gender: 'F', district: 'Jeli', biz: 'Kedai Bunga Segar & Bouquet Surprise Jeli', tagline: 'Gubahan bunga konvo, kotak coklat & belon acara', cat: 'Runcit & Gaya Hidup', prod: 'Bouquet Hadiah Mini Bunga Kering & Coklat', price: 48, prodCat: 'Hadiah & Acara' },

  { name: 'Muhammad Naim Bin Rosdi', gender: 'M', district: 'Kota Bharu', biz: 'Laksam & Laksa Lemak Kampung Sireh', tagline: 'Laksam kukus lembut kuah ikan segar & ulam kampung', cat: 'Makanan & Minuman (F&B)', prod: 'Set Laksam Kuah Ikan Segar & Sambal (2 Pek)', price: 15, prodCat: 'Makanan Tempatan' },
  { name: 'Che Nurul Syuhada Binti Che Din', gender: 'F', district: 'Bachok', biz: 'Kraf Kerang & Hiasan Dinding Pantai Melawi', tagline: 'Bingkai gambar & cenderamata unik hasil pantai Bachok', cat: 'Fesyen, Batik & Kraf Kelantan', prod: 'Bingkai Cermin Hiasan Kerang Laut Kraf Tangan', price: 54, prodCat: 'Cenderamata' },
  { name: 'Ahmad Hazim Bin Shafie', gender: 'M', district: 'Pasir Mas', biz: 'Servis Suntingan Video & Reels Usahawan PM', tagline: 'Video pendek TikTok, sarikata dinamik & iklan produk', cat: 'Teknologi & Servis Digital', prod: 'Pakej Suntingan 5 Video Pendek Reels/TikTok', price: 160, prodCat: 'Media Digital' },
  { name: 'Siti Nur Aisyah Binti Mat Yaacob', gender: 'F', district: 'Tumpat', biz: 'Agro Cili Fertigasi & Sos Lada Kampung Delima', tagline: 'Cili kulai segar & sos cili padi pedas asli', cat: 'Pertanian & Agrotek', prod: 'Sos Cili Kulai Fertigasi Botol Kaca (320ml)', price: 13.5, prodCat: 'Produk Agrotek' },
  { name: 'Nik Nurul Iman Binti Nik Mohd', gender: 'F', district: 'Pasir Puteh', biz: 'Henna Pengantin & Penjagaan Kuku Selising', tagline: 'Inai daun semula jadi tahan lama & rawatan kuku halal', cat: 'Kecantikan & Kesihatan', prod: 'Set Inai Daun Asli Celup & Kon Pengantin', price: 29, prodCat: 'Penjagaan Diri' },
  { name: 'Muhammad Luqmanul Hakim Bin Suhaimi', gender: 'M', district: 'Machang', biz: 'Kedai Buku & Peralatan Kampus Bukit Ilmu', tagline: 'Cetakan tesis pantas, binding kulit keras & alat tulis', cat: 'Runcit & Gaya Hidup', prod: 'Pakej Jilid Kulit Keras & Cetakan Warna', price: 38, prodCat: 'Percetakan' },
  { name: 'Nor Syafinas Binti Kamarudin', gender: 'F', district: 'Tanah Merah', biz: 'Dapur Kuih Akok & Bahulu Kemahang', tagline: 'Bahulu cermai lembut gebu & tempahan doorgift majlis', cat: 'Makanan & Minuman (F&B)', prod: 'Kotak Bahulu Cermai Gula Asli (25 Biji)', price: 16, prodCat: 'Kuih Tradisi' },
  { name: 'Ahmad Muiz Bin Che Ismail', gender: 'M', district: 'Kuala Krai', biz: 'Kemeja Linen & Bundle Kurasi Dabong', tagline: 'Pakaian lelaki terpakai berkualiti tinggi & kemeja santai', cat: 'Fesyen, Batik & Kraf Kelantan', prod: 'Kemeja Flannel Vintage Kurasi Gred A', price: 45, prodCat: 'Fesyen Belia' },
  { name: 'Muhammad Raziq Bin Mohd Fauzi', gender: 'M', district: 'Gua Musang', biz: 'Kedai Servis PC & Internet Desa Paloh', tagline: 'Baik pulih komputer, pasang router mesh & bekalan kabel', cat: 'Teknologi & Servis Digital', prod: 'Servis Pembersihan PC & Tukar Thermal Paste', price: 75, prodCat: 'Servis IT' },
  { name: 'Wan Nurul Fatiha Binti Wan Ahmad', gender: 'F', district: 'Jeli', biz: 'Kebun Durian & Kopi Kampung Kuala Balah', tagline: 'Pes tempoyak asli, bubuk kopi & anak benih durian', cat: 'Pertanian & Agrotek', prod: 'Bekas Pes Tempoyak Asli Segar (400g)', price: 25, prodCat: 'Hasil Tani' },

  { name: 'Nurul Iffah Binti Mohd Amin', gender: 'F', district: 'Kota Bharu', biz: 'Klinik Kulit & Serum Vitamin C Cherang', tagline: 'Serum pencerah ringan & pelembap sesuai cuaca tropika', cat: 'Kecantikan & Kesihatan', prod: 'Serum Niacinamide & Vitamin C (30ml)', price: 49, prodCat: 'Penjagaan Kulit' },
  { name: 'Muhammad Haziq Irfan Bin Salleh', gender: 'M', district: 'Bachok', biz: 'Bengkel Cuci Kasut & Beg Kulit Bachok', tagline: 'Cucian mendalam kasut kanvas, suede & beg tangan', cat: 'Runcit & Gaya Hidup', prod: 'Servis Cuci Mendalam & Kalis Air Kasut', price: 32, prodCat: 'Perkhidmatan' },
  { name: 'Siti Nabilah Binti Che Zakaria', gender: 'F', district: 'Pasir Mas', biz: 'Kek Batik Indulgence & Tiramisu Lemal', tagline: 'Kek batik coklat gelap cair bersama lapisan krim keju', cat: 'Makanan & Minuman (F&B)', prod: 'Bekas Kek Batik Indulgence Premium (500g)', price: 28, prodCat: 'Pastri & Kek' },
  { name: 'Ahmad Afiq Bin Mohamad', gender: 'M', district: 'Tumpat', biz: 'Bengkel Anyaman Mengkuang & Tikar Palekbang', tagline: 'Beg silang & tikar lipat anyaman mengkuang moden', cat: 'Fesyen, Batik & Kraf Kelantan', prod: 'Tikar Lipat Anyaman Mengkuang Saiz Sederhana', price: 65, prodCat: 'Kraf Tangan' },
  { name: 'Nurul Nadhirah Binti Ramli', gender: 'F', district: 'Pasir Puteh', biz: 'Kelas Asas Canva & Akaun Media Sosial PP', tagline: 'Bimbingan rekabentuk poster produk & iklan setempat', cat: 'Teknologi & Servis Digital', prod: 'Bengkel 1 Hari Template Poster Canva Niaga', price: 95, prodCat: 'Latihan Digital' },
  { name: 'Muhammad Amirul Bin Che Yusoff', gender: 'M', district: 'Machang', biz: 'Ternakan Lebah Madu Tualang Temangan', tagline: 'Madu lebah hutan asli disaring bersih terus ke botol', cat: 'Pertanian & Agrotek', prod: 'Botol Madu Lebah Hutan Tualang Asli (250g)', price: 42, prodCat: 'Madu & Herba' },
  { name: 'Che Wan Nurul Ain Binti Che Wan Isa', gender: 'F', district: 'Tanah Merah', biz: 'Sabun Susu Kambing & Minyak Kelapa Dara TM', tagline: 'Penjagaan kulit sensitif berasaskan minyak kelapa dara', cat: 'Kecantikan & Kesihatan', prod: 'Minyak Kelapa Dara Perahan Sejuk (120ml)', price: 30, prodCat: 'Penjagaan Kulit' },
  { name: 'Muhammad Fikri Bin Zainal', gender: 'M', district: 'Kuala Krai', biz: 'Perkhidmatan Runner & Kotak Penghantaran KK', tagline: 'Servis hantar bungkusan pantas & kurier sejuk beku tempatan', cat: 'Runcit & Gaya Hidup', prod: 'Kotak Penebat Haba Penghantaran Sejuk Beku', price: 24, prodCat: 'Logistik Mikro' },
  { name: 'Nor Hayati Binti Mat Zin', gender: 'F', district: 'Gua Musang', biz: 'Dapur Sambal Hitam & Ikan Bilis Kesedar', tagline: 'Sambal hitam belimbing buluh pedas manis tahan lama', cat: 'Makanan & Minuman (F&B)', prod: 'Balang Sambal Hitam Belimbing Buluh (200g)', price: 18, prodCat: 'Pes & Perasa' },
  { name: 'Tengku Nurul Iman Binti Tengku Rosli', gender: 'F', district: 'Jeli', biz: 'Selendang Chiffon & Pin Tudung Estetik Jeli', tagline: 'Selendang chiffon voile flowy bersama bros mutiara', cat: 'Fesyen, Batik & Kraf Kelantan', prod: 'Set 2 Helai Selendang Chiffon & Pin Mutiara', price: 52, prodCat: 'Fesyen Belia' }
];

const EXTRA_BANNER_BY_CATEGORY: Record<BusinessCategory, string> = {
  'Makanan & Minuman (F&B)': '/assets/generated/product_kelantan_delights_1793924253401.jpg',
  'Fesyen, Batik & Kraf Kelantan': batikCantingHidupImg,
  'Teknologi & Servis Digital': kioskKosongServisInfoImg,
  'Pertanian & Agrotek': maduKelulutHidupImg,
  'Kecantikan & Kesihatan': '/assets/generated/banner_kelantan_landmark_1793924253242.jpg',
  'Runcit & Gaya Hidup': b2bBatikSeragamImg
};

const ALL_BELIA_BLUEPRINTS: RawBeliaBlueprint[] = [
  ...RAW_BELIA_BLUEPRINTS,
  ...EXTRA_BELIA_PROFILES_DATA.map((item, idx) => {
    const num = idx + 16;
    const slug = item.name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '').slice(0, 22);
    const uid = `belia-${String(num).padStart(2, '0')}`;
    const banner =
      item.cat === 'Makanan & Minuman (F&B)' && idx % 3 === 0
        ? kopiNissemHidupImg
        : item.cat === 'Makanan & Minuman (F&B)' && idx % 3 === 1
        ? '/assets/generated/akok_kelantan_tradisi.jpg'
        : EXTRA_BANNER_BY_CATEGORY[item.cat];
    const logo = getUniqueDemoAvatarUrl({
      id: uid,
      fullName: item.name,
      gender: item.gender,
      role: 'user'
    });

    return {
      uid,
      fullName: item.name,
      email: `${slug}.${num}@kbelia.my`,
      phone: `+601${(1 + (num % 8))}${String(3204510 + num * 13789).slice(0, 8)}`,
      gender: item.gender,
      district: item.district,
      businessName: item.biz,
      tagline: item.tagline,
      category: item.cat,
      description: `${item.biz} ialah perusahaan belia aktif di daerah ${item.district} yang memberi tumpuan kepada ${item.tagline.toLowerCase()} dengan piawaian kualiti tempatan.`,
      ssmNumber: `202403${String(104500 + num * 1234)} (KT0${410000 + num * 53}-K)`,
      address: `Premis Niaga No. ${num}, Pusat Bandar ${item.district}, Kelantan`,
      hours: 'Sabtu – Khamis · 9:00 PG – 6:30 PTG',
      instagram: `@${slug.replace(/\./g, '')}`,
      tiktok: `@${slug.replace(/\./g, '')}.my`,
      bankName: num % 3 === 0 ? 'Bank Islam' : num % 2 === 0 ? 'CIMB Bank' : 'Maybank',
      bankAcc: `${553010000000 + num * 48291}`,
      isFeatured: num <= 18,
      bannerUrl: banner,
      logoUrl: logo,
      products: [
        {
          name: item.prod,
          price: item.price,
          category: item.prodCat,
          description: `${item.prod} keluaran ${item.biz} di ${item.district} disediakan segar dengan kawalan kualiti terbaik.`,
          imageUrl: banner
        }
      ]
    };
  })
];

export const LIFELIKE_BELIA_USERS: UserProfile[] = ALL_BELIA_BLUEPRINTS.map((b, idx) => ({
  userId: b.uid,
  fullName: b.fullName,
  email: b.email,
  role: 'user',
  phone: b.phone,
  whatsapp: b.phone.replace('+', ''),
  district: b.district,
  businessName: b.businessName,
  category: b.category,
  ssmNumber: b.ssmNumber,
  ssmStatus: 'registered',
  businessStage: idx < 10 ? 'growth' : 'startup',
  businessHours: b.hours,
  businessAddress: b.address,
  businessStatus: 'active',
  instagram: b.instagram,
  tiktok: b.tiktok,
  bankName: b.bankName,
  bankAccountNumber: b.bankAcc,
  bankAccountHolder: b.fullName,
  avatarUrl: b.logoUrl,
  logoUrl: b.logoUrl,
  createdAt: `2026-03-${String((idx % 25) + 1).padStart(2, '0')}T08:00:00.000Z`,
  updatedAt: '2026-11-15T09:00:00.000Z'
}));

// ============================================================================
// 10 MENTORS (MENTOR-1 .. MENTOR-10) + 2 ADMINS
// Includes mentor-1 (Prof. Madya Dr. Wan Azhar) for 1-click Demo Mentor
// ============================================================================

export const LIFELIKE_MENTOR_PROFILES: MentorProfile[] = [
  {
    id: 'mentor-1',
    name: 'Prof. Madya Dr. Wan Azhar',
    title: 'Ketua Panel Bimbingan Pemasaran Digital & Hab Usahawan',
    agency: 'Hab Usahawan K-Belia (Mentor Dalaman)',
    expertise: [
      'Pemasaran Digital & E-Dagang',
      'Strategi Penjenamaan & Jualan Dalam Talian',
      'Pengembangan Perniagaan Belia'
    ],
    avatarUrl: getUniqueDemoAvatarUrl({ id: 'mentor-1', fullName: 'Prof. Madya Dr. Wan Azhar', gender: 'M', role: 'mentor' }),
    email: 'wanazhar@kbelia.my',
    phone: '60199887711',
    bio: 'Berpengalaman lebih 15 tahun membimbing usahawan belia di Pantai Timur mencapai jualan 6 angka melalui saluran digital dan pengurusan hab keusahawanan.',
    availableDays: 'Isnin – Khamis (9:00 PG – 4:30 PTG)',
    activeMenteesCount: 8,
    publishedSlots: [
      { id: 'slot-m1-01', date: '2026-12-14', time: '10:00 AM - 11:00 AM', mode: 'Bersemuka di Kampus', createdAt: '2026-11-15T08:00:00.000Z' },
      { id: 'slot-m1-02', date: '2026-12-16', time: '2:30 PM - 3:30 PM', mode: 'Google Meet', createdAt: '2026-11-15T08:00:00.000Z' }
    ],
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'mentor-2',
    name: 'Puan Siti Aminah Binti Yusof',
    title: 'Pengasas Kraf Kontemporari & Pakar Industri Keusahawanan',
    agency: 'Rakan Industri & Pembangunan Produk (Pakar Industri)',
    expertise: [
      'Penembusan Pasaran Eksport & Fesyen',
      'Kawalan Kualiti Produk & Rantaian Bekalan',
      'Keusahawanan Wanita & Kraf Warisan'
    ],
    avatarUrl: getUniqueDemoAvatarUrl({ id: 'mentor-2', fullName: 'Puan Siti Aminah Binti Yusof', gender: 'F', role: 'mentor' }),
    email: 'sitiaminah.mentor@kbelia.my',
    phone: '60129876543',
    bio: 'Pemenang Anugerah Usahawanita Inovatif Kelantan yang telah membantu mengeksport produk kraf tempatan ke 8 negara.',
    availableDays: 'Selasa & Khamis (10:00 PG – 4:00 PTG)',
    activeMenteesCount: 6,
    publishedSlots: [
      { id: 'slot-m2-01', date: '2026-12-15', time: '11:00 AM - 12:00 PM', mode: 'Google Meet', createdAt: '2026-11-15T08:00:00.000Z' }
    ],
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'mentor-3',
    name: 'En. Khairul Hafiz Bin Razali, CA',
    title: 'Perunding Kewangan Perniagaan & Juruaudit',
    agency: 'Rakan Industri Kewangan & Audit (Pakar Industri)',
    expertise: [
      'Penyediaan Penyata Kewangan Kiosk',
      'Permohonan Pembiayaan Mikro & Geran Digital',
      'Pengurusan Cukai & Aliran Tunai'
    ],
    avatarUrl: getUniqueDemoAvatarUrl({ id: 'mentor-3', fullName: 'En. Khairul Hafiz Bin Razali, CA', gender: 'M', role: 'mentor' }),
    email: 'khairul.audit@kbelia.my',
    phone: '60139123456',
    bio: 'Akauntan bertauliah membantu usahawan mikro menyediakan rekod tunai dan kertas kerja pembiayaan mikro serta geran perniagaan.',
    availableDays: 'Isnin & Rabu (9:30 PG – 4:30 PTG)',
    activeMenteesCount: 5,
    publishedSlots: [
      { id: 'slot-m3-01', date: '2026-12-17', time: '10:00 AM - 11:00 AM', mode: 'Google Meet', createdAt: '2026-11-15T08:00:00.000Z' }
    ],
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'mentor-4',
    name: 'Ts. Dr. Norazila Binti Mat Deris',
    title: 'Pakar Agroteknologi & Pemprosesan Makanan (Hab Usahawan Jeli)',
    agency: 'Hab Usahawan K-Belia (Mentor Dalaman)',
    expertise: [
      'Pembungkusan & Ketahanan Produk Makanan',
      'Pensijilan Halal & Piawaian Keselamatan Makanan',
      'Rantaian Bekalan Agrotek Kelantan'
    ],
    avatarUrl: getUniqueDemoAvatarUrl({ id: 'mentor-4', fullName: 'Ts. Dr. Norazila Binti Mat Deris', gender: 'F', role: 'mentor' }),
    email: 'norazila.mentor@kbelia.my',
    phone: '60145556677',
    bio: 'Pakar pensijilan keselamatan makanan dan pembangunan produk asas tani membantu usahawan mikro luar bandar menembusi pasaran pasar raya.',
    availableDays: 'Ahad & Selasa (9:00 PG – 3:30 PTG)',
    activeMenteesCount: 5,
    publishedSlots: [
      { id: 'slot-m4-01', date: '2026-12-18', time: '9:30 AM - 10:30 AM', mode: 'Bersemuka di Kampus', createdAt: '2026-11-15T08:00:00.000Z' }
    ],
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'mentor-5',
    name: 'Haji Zulkarnain Bin Che Musa',
    title: 'Penasihat Operasi Runcit & Pengurusan Kiosk Daerah',
    agency: 'Sekretariat Perdagangan & Runcit Kelantan',
    expertise: ['Pengurusan Stok & Margin Kiosk', 'Susun Atur Premis Fizikal', 'Khidmat Pelanggan Runcit'],
    avatarUrl: getUniqueDemoAvatarUrl({ id: 'mentor-5', fullName: 'Haji Zulkarnain Bin Che Musa', gender: 'M', role: 'mentor' }),
    email: 'zulkarnain.runcit@kbelia.my',
    phone: '60199123344',
    bio: 'Pengarah operasi rangkaian kedai runcit tempatan dengan kepakaran menyusun sistem inventori dan penetapan harga produk F&B.',
    availableDays: 'Isnin – Rabu (10:00 PG – 4:00 PTG)',
    activeMenteesCount: 4,
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'mentor-6',
    name: 'Dr. Farah Wahida Binti Nik Ismail',
    title: 'Pakar Penjenamaan, Pembungkusan & Psikologi Pembeli',
    agency: 'Inkubator Kreatif Pantai Timur',
    expertise: ['Penjenamaan Visual & Reka Bentuk Label', 'Penceritaan Jenama Warisan', 'Katalog E-Dagang'],
    avatarUrl: getUniqueDemoAvatarUrl({ id: 'mentor-6', fullName: 'Dr. Farah Wahida Binti Nik Ismail', gender: 'F', role: 'mentor' }),
    email: 'farah.jenama@kbelia.my',
    phone: '60179221188',
    bio: 'Membantu lebih 70 usahawan makanan dan kosmetik menaik taraf label produk daripada bungkusan asas kepada produk sedia rak pasar raya.',
    availableDays: 'Selasa & Khamis (2:00 PTG – 5:00 PTG)',
    activeMenteesCount: 4,
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'mentor-7',
    name: 'En. Mohd Shahril Bin Mat Zin',
    title: 'Jurulatih Kandungan Video Pendek & TikTok Shop',
    agency: 'Komuniti Media Kreatif Kota Bharu',
    expertise: ['Produksi Video Reels & TikTok', 'Skrip Jualan Siaran Langsung', 'Iklan Berbayar Sasaran Tempatan'],
    avatarUrl: getUniqueDemoAvatarUrl({ id: 'mentor-7', fullName: 'En. Mohd Shahril Bin Mat Zin', gender: 'M', role: 'mentor' }),
    email: 'shahril.media@kbelia.my',
    phone: '60139004411',
    bio: 'Melatih usahawan muda menghasilkan video jualan dengan telefon pintar sahaja bagi menarik pelanggan sekitar hab daerah.',
    availableDays: 'Ahad & Rabu (10:00 PG – 4:00 PTG)',
    activeMenteesCount: 5,
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'mentor-8',
    name: 'Puan Hajah Rosmawati Binti Daud',
    title: 'Pakar Pensijilan Halal JAKIM & Piawaian MeSTI',
    agency: 'Unit Pembangunan Kualiti Halal Kelantan',
    expertise: ['Dokumentasi Pensijilan Halal Mikro', 'Pematuhan Dapur & Kebersihan MeSTI', 'Rekod Bahan Mentah'],
    avatarUrl: getUniqueDemoAvatarUrl({ id: 'mentor-8', fullName: 'Puan Hajah Rosmawati Binti Daud', gender: 'F', role: 'mentor' }),
    email: 'rosmawati.halal@kbelia.my',
    phone: '60199812233',
    bio: 'Berpengalaman membimbing usahawan F&B melengkapkan fail permohonan MeSTI dan pensijilan Halal dalam tempoh kurang 90 hari.',
    availableDays: 'Isnin & Khamis (9:00 PG – 1:00 PTG)',
    activeMenteesCount: 4,
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'mentor-9',
    name: 'Ir. Ts. Ahmad Syauqi Bin Che Harun',
    title: 'Penasihat Agrotek Pintar & Automasi Kebun Komuniti',
    agency: 'Kluster Agropreneur Belia Gua Musang & Kuala Krai',
    expertise: ['Sistem Fertigasi & IoT Pertanian', 'Kos Pengeluaran Hasil Tani', 'Logistik Rantaian Sejuk'],
    avatarUrl: getUniqueDemoAvatarUrl({ id: 'mentor-9', fullName: 'Ir. Ts. Ahmad Syauqi Bin Che Harun', gender: 'M', role: 'mentor' }),
    email: 'syauqi.agro@kbelia.my',
    phone: '60148009922',
    bio: 'Jurutera pertanian membantu belia luar bandar membina sistem fertigasi kos efektif serta memasarkan hasil tani terus kepada pemborong.',
    availableDays: 'Sabtu & Selasa (9:30 PG – 4:00 PTG)',
    activeMenteesCount: 3,
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'mentor-10',
    name: 'En. Nik Mohd Ridzuan Bin Nik Hassan',
    title: 'Perunding Kontrak B2B, Koperasi & Pembiayaan Tekun',
    agency: 'Rangkaian Koperasi Usahawan Muda Kelantan',
    expertise: ['Rundingan Bekalan Borong B2B', 'Kertas Kerja Pinjaman Mikro', 'Pengurusan Risiko Kontrak'],
    avatarUrl: getUniqueDemoAvatarUrl({ id: 'mentor-10', fullName: 'En. Nik Mohd Ridzuan Bin Nik Hassan', gender: 'M', role: 'mentor' }),
    email: 'ridzuan.b2b@kbelia.my',
    phone: '60129773300',
    bio: 'Membimbing usahawan peringkat pertumbuhan memasuki rantaian bekalan koperasi, hotel dan pasar mini di seluruh Pantai Timur.',
    availableDays: 'Ahad & Rabu (11:00 PG – 5:00 PTG)',
    activeMenteesCount: 4,
    updatedAt: '2026-11-15T09:00:00.000Z'
  }
];

export const LIFELIKE_MENTOR_USERS: UserProfile[] = LIFELIKE_MENTOR_PROFILES.map((m, idx) => ({
  userId: `user-${m.id}`,
  fullName: m.name,
  email: m.email,
  role: 'mentor',
  mentorId: m.id,
  phone: m.phone,
  district: idx === 3 ? 'Jeli' : idx === 8 ? 'Gua Musang' : 'Kota Bharu',
  institution: m.agency,
  designation: m.title,
  expertise: m.expertise.join(', '),
  avatarUrl: m.avatarUrl,
  createdAt: '2026-03-01T08:00:00.000Z',
  updatedAt: '2026-11-15T09:00:00.000Z'
}));

export const LIFELIKE_ADMIN_USERS: UserProfile[] = [
  {
    userId: 'admin-nabil-01',
    fullName: 'Nabil Wahab (Pentadbir K-Belia)',
    email: 'nabilwahab03020302@gmail.com',
    role: 'admin',
    phone: '+60199001122',
    district: 'Kota Bharu',
    designation: 'Pentadbir Utama Portal',
    avatarUrl: getUniqueDemoAvatarUrl({ id: 'admin-nabil-01', fullName: 'Nabil Wahab (Pentadbir K-Belia)', gender: 'M', role: 'admin' }),
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    userId: 'admin-urusetia-02',
    fullName: 'Pegawai Admin K-Belia Kelantan',
    email: 'urusetia@kbelia.kelantan.gov.my',
    role: 'admin',
    phone: '+6097481000',
    district: 'Kota Bharu',
    designation: 'Pegawai Penyelaras Negeri',
    avatarUrl: getUniqueDemoAvatarUrl({ id: 'admin-urusetia-02', fullName: 'Pegawai Admin K-Belia Kelantan', gender: 'F', role: 'admin' }),
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  }
];

export const LIFELIKE_ALL_USERS: UserProfile[] = [
  ...LIFELIKE_ADMIN_USERS,
  ...LIFELIKE_MENTOR_USERS,
  ...LIFELIKE_BELIA_USERS
];

// ============================================================================
// 100 BUSINESSES & 126 PRODUCTS (including 50 new businesses belia-51..100)
// ============================================================================

export const LIFELIKE_BUSINESSES: BusinessListing[] = (() => {
  const usedBannerUrls = new Set<string>();
  const usedNewPhotos = new Set<string>();

  const pickExclusiveNewPhoto = (b: RawBeliaBlueprint): string | null => {
    const text = `${b.businessName} ${b.tagline} ${b.category}`.toLowerCase();
    if (!usedNewPhotos.has('bakery') && (text.includes('roti') || text.includes('bakeri') || text.includes('pastry'))) {
      usedNewPhotos.add('bakery');
      return uniqueBakeryPastryImg;
    }
    if (!usedNewPhotos.has('skincare') && (text.includes('sabun') || text.includes('skincare') || text.includes('kelapa dara') || b.category === 'Kecantikan & Kesihatan')) {
      usedNewPhotos.add('skincare');
      return uniqueSkincareHerbsImg;
    }
    if (!usedNewPhotos.has('gadget') && (text.includes('gajet') || text.includes('laptop') || text.includes('telefon') || text.includes('pc'))) {
      usedNewPhotos.add('gadget');
      return uniqueGadgetRepairImg;
    }
    if (!usedNewPhotos.has('gift') && (text.includes('bunga') || text.includes('bouquet') || text.includes('hadiah') || text.includes('cenderamata'))) {
      usedNewPhotos.add('gift');
      return uniqueGiftHamperImg;
    }
    return null;
  };

  return ALL_BELIA_BLUEPRINTS.map((b, idx) => {
    const id = `biz-${String(idx + 1).padStart(2, '0')}`;
    const exclusiveNewPhoto = idx >= 10 ? pickExclusiveNewPhoto(b) : null;
    const candidateBanner = exclusiveNewPhoto || b.bannerUrl;
    const isReusableRealPhoto =
      Boolean(candidateBanner) &&
      !candidateBanner.startsWith('data:image/svg+xml') &&
      !usedBannerUrls.has(candidateBanner);

    const uniqueBannerUrl = isReusableRealPhoto
      ? candidateBanner
      : createUniqueBusinessBannerSvgDataUrl({
          id,
          businessName: b.businessName,
          category: b.category,
          district: b.district,
          tagline: b.tagline
        });
    usedBannerUrls.add(uniqueBannerUrl);

    return {
      id,
      ownerId: b.uid,
      ownerName: b.fullName,
      ownerEmail: b.email,
      ownerPhone: b.phone,
      businessName: b.businessName,
      tagline: b.tagline,
      category: b.category,
      district: b.district,
      description: b.description,
      ssmNumber: b.ssmNumber,
      whatsapp: b.phone.replace('+', ''),
      instagram: b.instagram,
      tiktok: b.tiktok,
      logoUrl: b.logoUrl,
      bannerUrl: uniqueBannerUrl,
      bankName: b.bankName,
      bankAccountNumber: b.bankAcc,
      businessHours: b.hours,
      businessAddress: b.address,
      isApproved: true,
      isFeatured: Boolean(b.isFeatured),
      ...(b.capsuleSlotId ? { capsuleSlotId: b.capsuleSlotId } : {}),
      rating: Number((4.5 + ((idx % 5) * 0.1)).toFixed(1)),
      reviewsCount: 12 + idx * 2,
      createdAt: `2026-03-${String((idx % 25) + 1).padStart(2, '0')}T08:00:00.000Z`,
      updatedAt: '2026-11-15T09:00:00.000Z'
    };
  });
})();

export const LIFELIKE_PRODUCTS: ProductItem[] = (() => {
  const list: ProductItem[] = [];
  const usedProductImages = new Set<string>();
  let prodCounter = 1;

  const resolveUniqueProductImage = (
    prodId: string,
    candidate: string,
    productName: string,
    businessCategory: BusinessCategory,
    productCategory: string,
    district: string,
    price: number,
    businessName: string
  ): string => {
    const canKeepPhoto =
      Boolean(candidate) &&
      !candidate.startsWith('data:image/svg+xml') &&
      !usedProductImages.has(candidate);

    const chosen = canKeepPhoto
      ? candidate
      : createUniqueProductCardSvgDataUrl({
          id: prodId,
          productName,
          businessCategory,
          productCategory,
          district,
          price,
          businessName
        });
    usedProductImages.add(chosen);
    return chosen;
  };

  ALL_BELIA_BLUEPRINTS.forEach((b, bizIdx) => {
    const bizId = `biz-${String(bizIdx + 1).padStart(2, '0')}`;
    b.products.forEach((p, pIdx) => {
      const prodId = `prod-${String(prodCounter).padStart(2, '0')}`;
      list.push({
        id: prodId,
        businessId: bizId,
        ownerId: b.uid,
        name: p.name,
        price: p.price,
        description: p.description,
        category: p.category,
        imageUrl: resolveUniqueProductImage(
          prodId,
          p.imageUrl,
          p.name,
          b.category,
          p.category,
          b.district,
          p.price,
          b.businessName
        ),
        inStock: true,
        createdAt: `2026-03-${String(((bizIdx + pIdx) % 25) + 1).padStart(2, '0')}T08:00:00.000Z`,
        updatedAt: '2026-11-15T09:00:00.000Z'
      });
      prodCounter += 1;
    });
    // Add a realistic secondary item for the first 22 businesses so catalog > 75 products
    if (bizIdx >= 3 && bizIdx < 25) {
      const prodId = `prod-${String(prodCounter).padStart(2, '0')}`;
      const comboName = `Pek Kombo Istimewa ${b.businessName}`.slice(0, 120);
      const comboPrice = Number((b.products[0].price * 1.65).toFixed(2));
      list.push({
        id: prodId,
        businessId: bizId,
        ownerId: b.uid,
        name: comboName,
        price: comboPrice,
        description: `Pakej jimat gabungan pilihan pelanggan daripada ${b.businessName} di ${b.district}.`,
        category: b.products[0].category,
        imageUrl: resolveUniqueProductImage(
          prodId,
          '',
          comboName,
          b.category,
          b.products[0].category,
          b.district,
          comboPrice,
          b.businessName
        ),
        inStock: true,
        createdAt: '2026-04-02T09:00:00.000Z',
        updatedAt: '2026-11-15T09:00:00.000Z'
      });
      prodCounter += 1;
    }
  });
  return list;
})();

// ============================================================================
// 18 CAPSULE SLOTS ACROSS ALL 10 KELANTAN DISTRICTS
// ============================================================================

export const LIFELIKE_CAPSULE_SLOTS: CapsuleSlot[] = [
  {
    id: 'cap-umk-01',
    code: 'CAP-BCH-01',
    name: 'Kiosk Kafe Bachok 01',
    hubLocation: 'Hab Usahawan Bachok (Zon Keusahawanan)',
    district: 'Bachok',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 150,
    dailyRate: 15,
    status: 'occupied',
    amenities: ['Palam Elektrik 13A', 'Bekalan Air Bersih', 'WiFi 500Mbps', 'Rak Paparan Kaca', 'Sistem POS Berpusat'],
    currentTenantBusinessName: 'D’Kelate Artisan Coffee & Pastry',
    currentTenantId: 'demo-tenant-1',
    imageUrl: kioskKosongRetailFnbImg,
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cap-kb-01',
    code: 'CAP-KB-01',
    name: 'Kiosk Pameran Sentral 01',
    hubLocation: 'Pusat Transformasi Belia Kota Bharu (Kota Bharu Sentral)',
    district: 'Kota Bharu',
    size: '12ft x 10ft Kapsul Standard',
    monthlyRate: 200,
    dailyRate: 20,
    status: 'occupied',
    amenities: ['Penyaman Udara Terkawal', 'Paparan Skrin Digital LED', 'High-Speed WiFi', 'Ruang Kaunter Bersepadu', 'CCTV 24 Jam'],
    currentTenantBusinessName: 'Batik Belia Kontemporari',
    currentTenantId: 'demo-tenant-2',
    imageUrl: kioskKosongPameranPopupImg,
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cap-jeli-01',
    code: 'CAP-JELI-01',
    name: 'Kiosk Agro Jeli 01',
    hubLocation: 'Hab Usahawan Jeli (Zon Komuniti)',
    district: 'Jeli',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 130,
    dailyRate: 14,
    status: 'available',
    amenities: ['Chiller & Ruang Simpanan Sejuk', 'Palam Kuasa 13A', 'WiFi Komuniti', 'Rak Paparan Buluh Moden', 'Bantuan Logistik'],
    imageUrl: kioskKosongAgroSegarImg,
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cap-tumpat-01',
    code: 'CAP-TMP-01',
    name: 'Kiosk Pameran Tumpat 01',
    hubLocation: 'Hub Kraf & Budaya Tumpat (Pantai Sri Tujoh)',
    district: 'Tumpat',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 140,
    dailyRate: 15,
    status: 'available',
    amenities: ['Rak Pameran Seni Kraf', 'Lampu Spotlight Galeri', 'Palam Elektrik 13A', 'WiFi Komuniti', 'Kunci Pintar'],
    imageUrl: kioskKosongPameranPopupImg,
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cap-kb-02',
    code: 'CAP-KB-02',
    name: 'Kiosk Digital Sentral 02',
    hubLocation: 'Pusat Transformasi Belia Kota Bharu (Kota Bharu Sentral)',
    district: 'Kota Bharu',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 190,
    dailyRate: 18,
    status: 'occupied',
    amenities: ['Dinding Akustik Mini Studio', 'Lampu Studio LED', 'High-Speed WiFi 1Gbps', 'Penyaman Udara', 'CCTV 24 Jam'],
    currentTenantBusinessName: 'Studio Belia Multimedia Kota Bharu',
    currentTenantId: 'demo-tenant-3',
    imageUrl: kioskKosongServisInfoImg,
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cap-pm-01',
    code: 'CAP-PM-01',
    name: 'Kiosk Kulinari Pasir Mas 01',
    hubLocation: 'Hub Niaga Belia Bandar Pasir Mas',
    district: 'Pasir Mas',
    size: '10ft x 8ft Kapsul Standard',
    monthlyRate: 135,
    dailyRate: 14,
    status: 'available',
    amenities: ['Saluran Air & Sinki Keluli', 'Palam Kuasa Heavy Duty', 'Kaunter Servis Hadapan', 'Ekzos Pengudaraan'],
    imageUrl: kioskKosongRetailFnbImg,
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cap-kb-03',
    code: 'CAP-KB-03',
    name: 'Kiosk Kulinari Kerian 03',
    hubLocation: 'Laman Niaga Kubang Kerian, Kota Bharu',
    district: 'Kota Bharu',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 180,
    dailyRate: 18,
    status: 'occupied',
    amenities: ['Palam Kuasa 13A', 'WiFi 500Mbps', 'Kaunter Servis Hadapan', 'Ekzos Pengudaraan'],
    currentTenantBusinessName: 'Sambal Tok Abah Original',
    currentTenantId: 'belia-04',
    imageUrl: kioskKosongRetailFnbImg,
    createdAt: '2026-03-05T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cap-kb-04',
    code: 'CAP-KB-04',
    name: 'Kiosk Dapur Kerian 04',
    hubLocation: 'Laman Niaga Kubang Kerian, Kota Bharu',
    district: 'Kota Bharu',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 180,
    dailyRate: 18,
    status: 'occupied',
    amenities: ['Sinki Keluli Tahan Karat', 'Chiller Mini', 'WiFi 500Mbps'],
    currentTenantBusinessName: 'Dapur Bunga Telang Kubang Kerian',
    currentTenantId: 'belia-06',
    imageUrl: kioskKosongRetailFnbImg,
    createdAt: '2026-03-06T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cap-bch-02',
    code: 'CAP-BCH-02',
    name: 'Kiosk Servis Bachok 02',
    hubLocation: 'Hab Usahawan Bachok (Zon Pantai Irama)',
    district: 'Bachok',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 150,
    dailyRate: 15,
    status: 'occupied',
    amenities: ['WiFi 500Mbps', 'Penyaman Udara', 'Meja Konsultasi'],
    currentTenantBusinessName: 'Kelantan Tech Solution',
    currentTenantId: 'belia-07',
    imageUrl: kioskKosongServisInfoImg,
    createdAt: '2026-03-07T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cap-bch-03',
    code: 'CAP-BCH-03',
    name: 'Kiosk Pantai Irama 03',
    hubLocation: 'Hab Usahawan Bachok (Zon Pantai Irama)',
    district: 'Bachok',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 145,
    dailyRate: 15,
    status: 'available',
    amenities: ['Palam Kuasa 13A', 'Bekalan Air Bersih', 'Awning Teduh'],
    imageUrl: kioskKosongRetailFnbImg,
    createdAt: '2026-03-08T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cap-pp-01',
    code: 'CAP-PP-01',
    name: 'Kiosk Runcit Tok Bali 01',
    hubLocation: 'Medan Niaga Tok Bali, Pasir Puteh',
    district: 'Pasir Puteh',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 140,
    dailyRate: 14,
    status: 'occupied',
    amenities: ['Peti Sejuk Beku', 'Palam Kuasa Heavy Duty', 'Kaunter Keluli'],
    currentTenantBusinessName: 'Lekor Crisp Tok Bali',
    currentTenantId: 'belia-09',
    imageUrl: kioskKosongRetailFnbImg,
    createdAt: '2026-03-09T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cap-pp-02',
    code: 'CAP-PP-02',
    name: 'Kiosk Info Pasir Puteh 02',
    hubLocation: 'Dataran Sentral Pasir Puteh',
    district: 'Pasir Puteh',
    size: '10ft x 8ft Kapsul Standard',
    monthlyRate: 130,
    dailyRate: 14,
    status: 'available',
    amenities: ['WiFi Komuniti', 'Lampu LED', 'Kunci Pintar'],
    imageUrl: kioskKosongServisInfoImg,
    createdAt: '2026-03-10T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cap-tm-01',
    code: 'CAP-TM-01',
    name: 'Kiosk Pameran Tanah Merah 01',
    hubLocation: 'Hab Usahawan Bandar Tanah Merah',
    district: 'Tanah Merah',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 140,
    dailyRate: 15,
    status: 'occupied',
    amenities: ['Rak Pameran Produk', 'Penyaman Udara', 'WiFi Komuniti'],
    currentTenantBusinessName: 'Anggun Bawal Cotton Tanah Merah',
    currentTenantId: 'belia-12',
    imageUrl: kioskKosongPameranPopupImg,
    createdAt: '2026-03-11T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cap-mcg-01',
    code: 'CAP-MCG-01',
    name: 'Kiosk Pameran Machang 01',
    hubLocation: 'Laman Niaga Bandar Machang',
    district: 'Machang',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 135,
    dailyRate: 14,
    status: 'reserved',
    amenities: ['Palam Kuasa 13A', 'Rak Paparan Kaca', 'WiFi Komuniti'],
    currentTenantBusinessName: 'Machang Custom Stitch & Uniform',
    currentTenantId: 'belia-14',
    imageUrl: kioskKosongPameranPopupImg,
    createdAt: '2026-03-12T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cap-kk-01',
    code: 'CAP-KK-01',
    name: 'Kiosk Kafe Kuala Krai 01',
    hubLocation: 'Pusat Niaga Belia Kuala Krai',
    district: 'Kuala Krai',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 125,
    dailyRate: 12,
    status: 'available',
    amenities: ['Chiller Minuman', 'Bekalan Air Bersih', 'Palam Kuasa 13A'],
    imageUrl: kioskKosongRetailFnbImg,
    createdAt: '2026-03-13T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cap-gm-01',
    code: 'CAP-GM-01',
    name: 'Kiosk Agro Gua Musang 01',
    hubLocation: 'Hab Agro & Belia Bandar Baru Gua Musang',
    district: 'Gua Musang',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 125,
    dailyRate: 12,
    status: 'available',
    amenities: ['Rak Sayuran Segar', 'Penghawa Dingin', 'WiFi Komuniti'],
    imageUrl: kioskKosongAgroSegarImg,
    createdAt: '2026-03-14T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cap-pm-02',
    code: 'CAP-PM-02',
    name: 'Kiosk Runcit Pasir Mas 02',
    hubLocation: 'Hub Niaga Belia Bandar Pasir Mas',
    district: 'Pasir Mas',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 135,
    dailyRate: 14,
    status: 'maintenance',
    amenities: ['Sinki Keluli', 'Palam Kuasa 13A', 'Penyedut Asap'],
    imageUrl: kioskKosongRetailFnbImg,
    createdAt: '2026-03-15T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cap-tumpat-02',
    code: 'CAP-TMP-02',
    name: 'Kiosk Kraf Wakaf Bharu 02',
    hubLocation: 'Pekan Wakaf Bharu, Tumpat',
    district: 'Tumpat',
    size: '10ft x 10ft Kapsul Standard',
    monthlyRate: 140,
    dailyRate: 14,
    status: 'available',
    amenities: ['Lampu Spotlight', 'Palam Kuasa 13A', 'Kaunter Servis Hadapan'],
    imageUrl: kioskKosongPameranPopupImg,
    createdAt: '2026-03-16T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  }
];

// ============================================================================
// 20 CAPSULE BOOKINGS
// ============================================================================

export const LIFELIKE_CAPSULE_BOOKINGS: CapsuleBooking[] = [
  {
    id: 'book-01',
    slotId: 'cap-umk-01',
    slotCode: 'CAP-BCH-01',
    slotName: 'Kiosk Kafe Bachok 01',
    hubLocation: 'Hab Usahawan Bachok (Zon Keusahawanan)',
    applicantId: 'demo-tenant-1',
    applicantName: 'Ahmad Faizul Bin Razak',
    applicantEmail: 'faizul.artisan@gmail.com',
    applicantPhone: '+601123456789',
    businessName: 'D’Kelate Artisan Coffee & Pastry',
    businessCategory: 'Makanan & Minuman (F&B)',
    durationMonths: 6,
    startDate: '2026-04-01',
    monthlyRate: 150,
    pitchNotes: 'Menjual kopi nisan kelapa asli, akok tart moden dan keropok lekor pek panas kepada pengunjung Hab Usahawan Bachok.',
    status: 'approved',
    adminNotes: 'Diluluskan untuk tempoh inkubasi 6 bulan bersama subsidi sewaan 50%.',
    tenancySigned: true,
    tenancySignedAt: '2026-03-29T10:15:00.000Z',
    tenancySignatureName: 'Ahmad Faizul Bin Razak',
    paymentStatus: 'paid',
    paymentMethod: 'fpx',
    paymentChannel: 'Maybank2u FPX',
    paymentReference: 'FPX-KBN-20260401-8819',
    paidAmount: 450,
    paidAt: '2026-03-29T10:25:00.000Z',
    createdAt: '2026-03-20T09:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'book-02',
    slotId: 'cap-kb-01',
    slotCode: 'CAP-KB-01',
    slotName: 'Kiosk Pameran Sentral 01',
    hubLocation: 'Pusat Transformasi Belia Kota Bharu (Kota Bharu Sentral)',
    applicantId: 'demo-tenant-2',
    applicantName: 'Nur Syafiqah Binti Zakaria',
    applicantEmail: 'syafiqah.batik@gmail.com',
    applicantPhone: '+60198765432',
    businessName: 'Batik Belia Kontemporari',
    businessCategory: 'Fesyen, Batik & Kraf Kelantan',
    durationMonths: 6,
    startDate: '2026-04-01',
    monthlyRate: 200,
    pitchNotes: 'Ruang pameran kain batik canting moden serta bengkel mini mencanting hujung minggu.',
    status: 'approved',
    adminNotes: 'Tapak pameran premium Kota Bharu Sentral diluluskan.',
    tenancySigned: true,
    tenancySignedAt: '2026-03-30T11:00:00.000Z',
    tenancySignatureName: 'Nur Syafiqah Binti Zakaria',
    paymentStatus: 'paid',
    paymentMethod: 'duitnow_qr',
    paymentChannel: 'DuitNow QR',
    paymentReference: 'DNQ-KBN-20260401-4421',
    paidAmount: 600,
    paidAt: '2026-03-30T11:12:00.000Z',
    createdAt: '2026-03-21T10:30:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'book-03',
    slotId: 'cap-kb-02',
    slotCode: 'CAP-KB-02',
    slotName: 'Kiosk Digital Sentral 02',
    hubLocation: 'Pusat Transformasi Belia Kota Bharu (Kota Bharu Sentral)',
    applicantId: 'demo-tenant-3',
    applicantName: 'Muhammad Harith Bin Yusoff',
    applicantEmail: 'harith.multimedia@gmail.com',
    applicantPhone: '+60139988776',
    businessName: 'Studio Belia Multimedia Kota Bharu',
    businessCategory: 'Teknologi & Servis Digital',
    durationMonths: 6,
    startDate: '2026-04-15',
    monthlyRate: 190,
    pitchNotes: 'Studio mini fotografi produk dan rakaman video promosi untuk peniaga belia.',
    status: 'approved',
    adminNotes: 'Diluluskan untuk operasi studio kandungan kreatif.',
    tenancySigned: true,
    tenancySignedAt: '2026-04-02T14:20:00.000Z',
    tenancySignatureName: 'Muhammad Harith Bin Yusoff',
    paymentStatus: 'paid',
    paymentMethod: 'fpx',
    paymentChannel: 'Bank Islam FPX',
    paymentReference: 'FPX-KBN-20260402-7731',
    paidAmount: 570,
    paidAt: '2026-04-02T14:30:00.000Z',
    createdAt: '2026-03-24T11:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  ...Array.from({ length: 17 }, (_, i) => {
    const idx = i + 3;
    const belia = ALL_BELIA_BLUEPRINTS[idx % ALL_BELIA_BLUEPRINTS.length];
    const slot = LIFELIKE_CAPSULE_SLOTS[idx % LIFELIKE_CAPSULE_SLOTS.length];
    const statuses: CapsuleBooking['status'][] = ['pending', 'approved', 'pending', 'approved', 'rejected', 'cancelled'];
    const st = statuses[i % statuses.length];
    const paid = st === 'approved' && i % 3 !== 2;
    return {
      id: `book-${String(i + 4).padStart(2, '0')}`,
      slotId: slot.id,
      slotCode: slot.code,
      slotName: slot.name,
      hubLocation: slot.hubLocation,
      applicantId: belia.uid,
      applicantName: belia.fullName,
      applicantEmail: belia.email,
      applicantPhone: belia.phone,
      businessName: belia.businessName,
      businessCategory: belia.category,
      durationMonths: i % 2 === 0 ? 6 : 3,
      startDate: `2026-${String(6 + (i % 5)).padStart(2, '0')}-01`,
      monthlyRate: slot.monthlyRate,
      pitchNotes: `Cadangan operasi ${belia.businessName} menumpukan produk ${belia.products[0].name} untuk komuniti ${slot.district}.`,
      status: st,
      adminNotes:
        st === 'approved'
          ? 'Permohonan disemak dan diluluskan oleh Jawatankuasa Penempatan Kapsul.'
          : st === 'pending'
          ? 'Menunggu pengesahan giliran kelulusan Pentadbir Daerah.'
          : st === 'rejected'
          ? 'Slot terpilih sedang dalam jadual penyelenggaraan berjadual.'
          : 'Dibatalkan oleh pemohon sebelum tarikh serahan kunci.',
      tenancySigned: paid,
      ...(paid ? { tenancySignedAt: '2026-09-12T10:00:00.000Z', tenancySignatureName: belia.fullName } : {}),
      paymentStatus: paid ? ('paid' as const) : ('unpaid' as const),
      ...(paid
        ? {
            paymentMethod: (i % 2 === 0 ? 'fpx' : 'duitnow_qr') as 'fpx' | 'duitnow_qr',
            paymentChannel: i % 2 === 0 ? 'CIMB Clicks FPX' : 'DuitNow QR',
            paymentReference: `KBN-2026-${9000 + i}`,
            paidAmount: Math.round((slot.monthlyRate * (i % 2 === 0 ? 6 : 3)) / 2),
            paidAt: '2026-09-12T10:15:00.000Z'
          }
        : {}),
      createdAt: `2026-10-${String((i % 25) + 1).padStart(2, '0')}T09:30:00.000Z`,
      updatedAt: '2026-11-15T09:00:00.000Z'
    };
  })
];

// ============================================================================
// 18 GRANT APPLICATIONS (LINKED TO BELIA + MENTOR ENDORSEMENTS)
// ============================================================================

export const LIFELIKE_GRANT_APPLICATIONS: GrantApplication[] = Array.from({ length: 18 }, (_, i) => {
  const belia = ALL_BELIA_BLUEPRINTS[i];
  const mentor = LIFELIKE_MENTOR_PROFILES[i % 4];
  const isApproved = i === 1 || i === 2 || i === 5 || i === 9 || i === 13;
  const isRejected = i === 14;
  const isCancelled = i === 17;
  const status: GrantApplication['status'] = isApproved
    ? 'approved'
    : isRejected
    ? 'rejected'
    : isCancelled
    ? 'cancelled'
    : 'pending';
  const mentorEndorsed = isApproved || i === 0 || i === 3 || i === 4 || i === 6 || i === 8 || i === 10 || i === 12;
  const isStarter = i % 2 === 0;
  const progTitle = isStarter
    ? 'Geran Permulaan Usahawan Belia Kelantan (RM3,000)'
    : 'Geran Pemangkin Usahawan Belia Kelantan (RM5,000)';
  const amount = isStarter ? 'RM3,000' : 'RM5,000';

  return {
    id: `grant-${String(i + 1).padStart(2, '0')}`,
    programId: isStarter ? 'prog-01' : 'prog-03',
    programTitle: progTitle,
    grantAmount: amount,
    amount,
    applicantId: belia.uid,
    applicantName: belia.fullName,
    applicantEmail: belia.email,
    applicantPhone: belia.phone,
    businessName: belia.businessName,
    businessCategory: belia.category,
    district: belia.district,
    ssmNumber: belia.ssmNumber,
    bankName: belia.bankName,
    bankAccountNumber: belia.bankAcc,
    fundPurpose: `Perolehan peralatan operasi, naik taraf pembungkusan berlabel serta stok bahan mentah bagi meningkatkan kapasiti jualan ${belia.businessName}.`,
    status,
    adminNotes: isApproved
      ? 'Permohonan lengkap bersama rekod jualan konsisten dan perakuan rasmi mentor. Dana disalurkan fasa pertama.'
      : isRejected
      ? 'Sila kemas kini penyata bank perniagaan 3 bulan terkini dan hantar semula.'
      : mentorEndorsed
      ? 'Disokong oleh panel mentor. Menunggu semakan akhir jawatankuasa geran.'
      : 'Menunggu semakan serta perakuan kesediaan perniagaan oleh panel mentor.',
    mentorEndorsed,
    ...(mentorEndorsed
      ? {
          endorsedByMentorId: mentor.id,
          endorsedByMentorName: mentor.name,
          endorsementId: `end-${i + 1}`,
          endorsementCode: `PERAKUAN-KBELIA-2026-${8810 + i}`,
          mentorEndorsedAt: '2026-10-20T11:00:00.000Z',
          mentorSupportNotes: `Rekod jualan ${belia.businessName} menunjukkan permintaan stabil serta komitmen penuh semasa sesi klinik bimbingan.`
        }
      : {}),
    createdAt: `2026-10-${String((i % 20) + 1).padStart(2, '0')}T10:00:00.000Z`,
    updatedAt: '2026-11-15T09:00:00.000Z'
  };
});

// ============================================================================
// 8 YOUTH PROGRAMS & 12 PROGRAM REGISTRATIONS
// ============================================================================

export const LIFELIKE_PROGRAMS: YouthProgram[] = [
  {
    id: 'prog-01',
    title: 'Geran Pelancaran Kiosk Belia Kelantan 2026 (Fasa 2)',
    category: 'Geran & Dana',
    date: 'Permohonan Dibuka: 1 - 30 Setiap Bulan',
    location: 'Atas Talian & Hab Usahawan Bachok',
    description: 'Bantuan subsidi sewaan kiosk belia sehingga 50% selama 6 bulan pertama serta pembiayaan mikro permulaan RM3,000 untuk belia Kelantan berumur 18-35 tahun.',
    organizer: 'Unit Pembangunan Usahawan Belia & Hab Usahawan K-Belia',
    grantAmount: 'RM3,000 + Subsidi Sewa Kiosk',
    registrationLink: '#',
    imageUrl: programGeranInkubasiImg,
    isFeatured: true,
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'prog-02',
    title: 'Bengkel Pemasaran Digital & E-Dagang Usahawan Kiosk',
    category: 'Bengkel & Latihan',
    date: 'Setiap Hari Sabtu (9:00 AM - 1:00 PM)',
    location: 'Studio Media Belia Kota Bharu Sentral, Kota Bharu',
    description: 'Latihan amali fotografi produk berkualiti tinggi guna telefon pintar, teknik siaran langsung berimpak tinggi dan pengurusan pesanan dalam talian.',
    organizer: 'Komuniti Belia Kreatif Kelantan',
    grantAmount: 'Percuma (Terhad 30 Peserta)',
    registrationLink: '#',
    imageUrl: acaraKarnivalBeliaImg,
    isFeatured: true,
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'prog-03',
    title: 'Hari Pembentangan Kapsul Belia & Jaringan Rakan Industri',
    category: 'Pitching & Inkubasi',
    date: '28 Disember 2026 (Isnin)',
    location: 'Dewan Hab Usahawan Kota Bharu',
    description: 'Peluang membentangkan cadangan perniagaan di hadapan pelabur pemula, panel pembiayaan mikro, geran digital dan rakan industri tempatan.',
    organizer: 'Inkubator Belia & Rakan Industri Kelantan',
    grantAmount: 'Dana Padanan Sehingga RM10,000',
    registrationLink: '#',
    imageUrl: programGeranInkubasiImg,
    isFeatured: true,
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'prog-04',
    title: 'Klinik Pensijilan Halal & Pembungkusan Retort F&B Belia',
    category: 'Bengkel & Latihan',
    date: '18 Disember 2026 (Jumaat)',
    location: 'Hab Usahawan Jeli & Makmal Teknologi Makanan',
    description: 'Bengkel intensif penyediaan fail permohonan MeSTI, piawaian label nutrisi dan ujian jangka hayat makanan tahan lama.',
    organizer: 'Unit Pensijilan Kualiti Hab Usahawan K-Belia',
    grantAmount: 'Percuma (Termasuk Kit Sampel)',
    registrationLink: '#',
    imageUrl: maduKelulutHidupImg,
    isFeatured: false,
    createdAt: '2026-04-10T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'prog-05',
    title: 'Dana Pemangkin Skala Niaga Produk Kraf & Batik Moden',
    category: 'Geran & Dana',
    date: '1 – 20 Januari 2027',
    location: 'Atas Talian & Hub Kraf Tumpat',
    description: 'Geran padanan khusus untuk usahawan kraf, batik canting dan songket bagi menaik taraf peralatan bengkel serta pemasaran eksport.',
    organizer: 'Jawatankuasa Pembangunan Usahawan Belia Kelantan',
    grantAmount: 'RM5,000',
    registrationLink: '#',
    imageUrl: batikCantingHidupImg,
    isFeatured: true,
    createdAt: '2026-04-12T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'prog-06',
    title: 'Ekspo Usahawan Muda Pantai Timur & Padanan Pembekal',
    category: 'Pameran & Ekspo',
    date: '22 – 24 Januari 2027',
    location: 'Perkarangan Stadium Sultan Muhammad IV, Kota Bharu',
    description: 'Pavilion pameran produk belia 10 daerah berserta sesi padanan borong Ruang Niaga bersama pasar raya dan rangkaian kafe tempatan.',
    organizer: 'Sekretariat Ekspo Belia Kelantan',
    grantAmount: 'Tajaan Tapak Reruai 80%',
    registrationLink: '#',
    imageUrl: acaraKarnivalBeliaImg,
    isFeatured: false,
    createdAt: '2026-04-15T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'prog-07',
    title: 'Inkubator Agropreneur Pintar & Fertigasi Belia Luar Bandar',
    category: 'Pitching & Inkubasi',
    date: '5 – 6 Februari 2027',
    location: 'Hab Agrotek Kuala Krai & Gua Musang',
    description: 'Program inkubasi 6 bulan bagi belia pertanian muda yang ingin memulakan kebun fertigasi moden dan ternakan lebah kelulut berskala komersial.',
    organizer: 'Kluster Agrotek K-Belia Kelantan',
    grantAmount: 'Kit Fertigasi RM4,000',
    registrationLink: '#',
    imageUrl: kioskKosongAgroSegarImg,
    isFeatured: false,
    createdAt: '2026-04-18T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'prog-08',
    title: 'Kursus Buku Tunai Digital, Audit Mikro & Cukai LHDN PKS',
    category: 'Bengkel & Latihan',
    date: '20 Februari 2027 (Sabtu)',
    location: 'Dewan Latihan Kota Bharu Sentral',
    description: 'Sesi praktikal pengurusan rekod jualan harian, pengasingan akaun bank syarikat dan penyediaan penyata untung rugi mudah.',
    organizer: 'Panel Akauntan Bertauliah K-Belia',
    grantAmount: 'Percuma + Sijil Penyertaan',
    registrationLink: '#',
    imageUrl: programGeranInkubasiImg,
    isFeatured: false,
    createdAt: '2026-04-20T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  }
];

export const LIFELIKE_PROGRAM_REGISTRATIONS: ProgramRegistration[] = Array.from({ length: 12 }, (_, i) => {
  const belia = ALL_BELIA_BLUEPRINTS[i];
  const nonGrantProgs = [LIFELIKE_PROGRAMS[1], LIFELIKE_PROGRAMS[3], LIFELIKE_PROGRAMS[5], LIFELIKE_PROGRAMS[7]];
  const prog = nonGrantProgs[i % nonGrantProgs.length];
  return {
    id: `${belia.uid}__${prog.id}`,
    programId: prog.id,
    programTitle: prog.title,
    programCategory: prog.category,
    userId: belia.uid,
    userName: belia.fullName,
    userEmail: belia.email,
    userPhone: belia.phone,
    businessName: belia.businessName,
    status: 'registered',
    createdAt: `2026-11-${String((i % 12) + 1).padStart(2, '0')}T09:00:00.000Z`,
    updatedAt: '2026-11-15T09:00:00.000Z'
  };
});

// ============================================================================
// 18 CASHFLOW RECORDS (14 DAYS FOR DEMO-TENANT-1 + 4 FOR OTHERS)
// ============================================================================

export const LIFELIKE_CASHFLOW_RECORDS: KioskDailySale[] = [
  ...Array.from({ length: 14 }, (_, i) => {
    const day = String(15 - i).padStart(2, '0');
    const date = `2026-11-${day}`;
    const cashSales = 240 + ((i * 37) % 140);
    const qrSales = 310 + ((i * 53) % 210);
    const expenses = 145 + ((i * 29) % 85);
    const notesPool = [
      'Permintaan tinggi Kopi Nissem & Akok waktu tengah hari',
      'Tempahan kumpulan pelajar & pensyarah Hab Bachok',
      'Restok biji kopi sangai dan susu segar mingguan',
      'Jualan kombo petang bersama keropok lekor rangup',
      'Bayaran bil elektrik & pembungkusan cawan mesra alam'
    ];
    return {
      id: `cf-faizul-${String(i + 1).padStart(2, '0')}`,
      ownerId: 'demo-tenant-1',
      businessName: 'D’Kelate Artisan Coffee & Pastry',
      date,
      cashSales,
      qrSales,
      expenses,
      notes: notesPool[i % notesPool.length],
      createdAt: `${date}T20:00:00.000Z`,
      updatedAt: `${date}T20:00:00.000Z`
    };
  }),
  {
    id: 'cf-syafiqah-01',
    ownerId: 'demo-tenant-2',
    businessName: 'Batik Belia Kontemporari',
    date: '2026-11-14',
    cashSales: 380,
    qrSales: 720,
    expenses: 260,
    notes: 'Jualan 4 helai kain pasang batik sutera hujung minggu',
    createdAt: '2026-11-14T20:00:00.000Z',
    updatedAt: '2026-11-14T20:00:00.000Z'
  },
  {
    id: 'cf-harith-01',
    ownerId: 'demo-tenant-3',
    businessName: 'Studio Belia Multimedia Kota Bharu',
    date: '2026-11-14',
    cashSales: 150,
    qrSales: 450,
    expenses: 95,
    notes: 'Sesi rakaman 3 produk makanan usahawan kiosk',
    createdAt: '2026-11-14T20:00:00.000Z',
    updatedAt: '2026-11-14T20:00:00.000Z'
  },
  {
    id: 'cf-aishah-01',
    ownerId: 'belia-04',
    businessName: 'Sambal Tok Abah Original',
    date: '2026-11-14',
    cashSales: 290,
    qrSales: 410,
    expenses: 185,
    notes: 'Jualan borong pek sambal retort di Hub Kubang Kerian',
    createdAt: '2026-11-14T20:00:00.000Z',
    updatedAt: '2026-11-14T20:00:00.000Z'
  },
  {
    id: 'cf-danial-01',
    ownerId: 'belia-05',
    businessName: 'Madu Kelulut Rimba Pergau',
    date: '2026-11-14',
    cashSales: 225,
    qrSales: 360,
    expenses: 110,
    notes: 'Tempahan madu kelulut botol kaca pelanggan tetap',
    createdAt: '2026-11-14T20:00:00.000Z',
    updatedAt: '2026-11-14T20:00:00.000Z'
  }
];

// ============================================================================
// 8 MAINTENANCE TICKETS
// ============================================================================

export const LIFELIKE_MAINTENANCE_TICKETS: MaintenanceTicket[] = [
  {
    id: 'tkt-01',
    ownerId: 'demo-tenant-1',
    slotCode: 'CAP-BCH-01',
    kioskName: 'Kiosk Kafe Bachok 01',
    reporterName: 'Ahmad Faizul Bin Razak',
    reporterPhone: '+601123456789',
    issueCategory: 'Elektrik & Suis',
    description: 'Suis lampu spotlight luar awning kanan kadangkala berkelip pada waktu senja.',
    status: 'resolved',
    adminNotes: 'Juruteknik telah menukar pemula lampu LED dan menguji sambungan pada 10 Nov.',
    createdAt: '2026-11-08T10:15:00.000Z',
    updatedAt: '2026-11-10T16:30:00.000Z'
  },
  {
    id: 'tkt-02',
    ownerId: 'demo-tenant-1',
    slotCode: 'CAP-BCH-01',
    kioskName: 'Kiosk Kafe Bachok 01',
    reporterName: 'Ahmad Faizul Bin Razak',
    reporterPhone: '+601123456789',
    issueCategory: 'Paip & Air',
    description: 'Tekanan air paip sinki penyediaan kopi agak perlahan ketika waktu puncak tengah hari.',
    status: 'in_progress',
    adminNotes: 'Penyelenggaraan injap utama tangki Zon Bachok dijadualkan esok pagi.',
    createdAt: '2026-11-14T11:20:00.000Z',
    updatedAt: '2026-11-15T08:45:00.000Z'
  },
  {
    id: 'tkt-03',
    ownerId: 'demo-tenant-2',
    slotCode: 'CAP-KB-01',
    kioskName: 'Kiosk Pameran Sentral 01',
    reporterName: 'Nur Syafiqah Binti Zakaria',
    reporterPhone: '+60198765432',
    issueCategory: 'Pintu & Kunci',
    description: 'Pembaca kod pin kunci pintar pintu hadapan perlukan bateri gantian baharu.',
    status: 'received',
    adminNotes: 'Tiket diterima oleh pasukan fasiliti Kota Bharu Sentral.',
    createdAt: '2026-11-15T09:10:00.000Z',
    updatedAt: '2026-11-15T09:10:00.000Z'
  },
  {
    id: 'tkt-04',
    ownerId: 'demo-tenant-3',
    slotCode: 'CAP-KB-02',
    kioskName: 'Kiosk Digital Sentral 02',
    reporterName: 'Muhammad Harith Bin Yusoff',
    reporterPhone: '+60139988776',
    issueCategory: 'Lain-lain',
    description: 'Mohon semakan liputan penghala WiFi kerana muat naik video 4K perlahan.',
    status: 'in_progress',
    adminNotes: 'Semakan saluran router Fiber 1Gbps sedang dijalankan.',
    createdAt: '2026-11-13T14:00:00.000Z',
    updatedAt: '2026-11-14T10:00:00.000Z'
  },
  {
    id: 'tkt-05',
    ownerId: 'belia-04',
    slotCode: 'CAP-KB-03',
    kioskName: 'Kiosk Kulinari Kerian 03',
    reporterName: 'Siti Aishah Binti Che Hassan',
    reporterPhone: '+60145123890',
    issueCategory: 'Struktur & Bumbung',
    description: 'Getah penahan hujan di tingkap servis hadapan sedikit longgar.',
    status: 'received',
    adminNotes: 'Dijadualkan untuk pemasangan sealant baharu minggu ini.',
    createdAt: '2026-11-12T15:30:00.000Z',
    updatedAt: '2026-11-12T15:30:00.000Z'
  },
  {
    id: 'tkt-06',
    ownerId: 'belia-09',
    slotCode: 'CAP-PP-01',
    kioskName: 'Kiosk Runcit Tok Bali 01',
    reporterName: 'Ahmad Amirul Bin Che Mat',
    reporterPhone: '+60129112340',
    issueCategory: 'Elektrik & Suis',
    description: 'Soket tambahan untuk peti sejuk beku perlu pemeriksaan beban arus.',
    status: 'resolved',
    adminNotes: 'MCB 20A khas dipasang dan disahkan selamat.',
    createdAt: '2026-11-03T09:00:00.000Z',
    updatedAt: '2026-11-05T17:00:00.000Z'
  },
  {
    id: 'tkt-07',
    ownerId: 'belia-12',
    slotCode: 'CAP-TM-01',
    kioskName: 'Kiosk Pameran Tanah Merah 01',
    reporterName: 'Che Nurul Syahirah Binti Che Azmi',
    reporterPhone: '+601129908877',
    issueCategory: 'Pintu & Kunci',
    description: 'Penutup hidraulik pintu kaca sedikit ketat dan berbunyi.',
    status: 'resolved',
    adminNotes: 'Pelinciran dan pelarasan engsel telah disiapkan.',
    createdAt: '2026-11-04T11:20:00.000Z',
    updatedAt: '2026-11-06T12:10:00.000Z'
  },
  {
    id: 'tkt-08',
    ownerId: 'belia-07',
    slotCode: 'CAP-BCH-02',
    kioskName: 'Kiosk Servis Bachok 02',
    reporterName: 'Muhammad Farhan Bin Zulkifli',
    reporterPhone: '+60198761234',
    issueCategory: 'Lain-lain',
    description: 'Servis pembersihan penapis penyaman udara berkala 6 bulan.',
    status: 'in_progress',
    adminNotes: 'Pasukan penyelenggaraan berjadual tiba Khamis jam 10 pagi.',
    createdAt: '2026-11-11T16:40:00.000Z',
    updatedAt: '2026-11-12T09:15:00.000Z'
  }
];

// ============================================================================
// 22 MENTORSHIP SESSIONS, 10 ENDORSEMENTS, 12 LOGBOOK ENTRIES & 12 CHECKLISTS
// ============================================================================

export const LIFELIKE_MENTORSHIP_REGISTRATIONS: MentorshipRegistration[] = [
  {
    id: 'mentee-reg-1',
    applicantId: 'demo-tenant-1',
    mentorId: 'mentor-1',
    mentorName: 'Prof. Madya Dr. Wan Azhar',
    entrepreneurName: 'Ahmad Faizul Bin Razak',
    entrepreneurPhone: '601123456789',
    entrepreneurEmail: 'faizul.artisan@gmail.com',
    businessName: 'D’Kelate Artisan Coffee & Pastry',
    district: 'Bachok',
    businessCategory: 'Makanan & Minuman (F&B)',
    topic: 'Strategi Pemasaran Digital & Video Promosi Menu Tempatan',
    challenges: 'Kiosk kami baru mula beroperasi. Perlukan bimbingan bagaimana merakam video promosi menarik bagi menarik pengunjung sekitar hab ke kiosk.',
    preferredDate: '2026-12-14',
    preferredTime: '10:00 AM - 11:00 AM',
    mode: 'Bersemuka di Kampus',
    status: 'pending',
    notes: 'Permohonan baharu didaftarkan melalui Kaunter Urusan Pantas Usahawan K-Belia.',
    mentorActionPlan: '',
    meetingLink: '',
    createdAt: '2026-11-14T09:30:00Z',
    updatedAt: '2026-11-14T09:30:00Z'
  },
  {
    id: 'mentee-reg-2',
    applicantId: 'demo-tenant-2',
    mentorId: 'mentor-1',
    mentorName: 'Prof. Madya Dr. Wan Azhar',
    entrepreneurName: 'Nur Syafiqah Binti Zakaria',
    entrepreneurPhone: '60198765432',
    entrepreneurEmail: 'syafiqah.batik@gmail.com',
    businessName: 'Batik Belia Kontemporari',
    district: 'Kota Bharu',
    businessCategory: 'Fesyen, Batik & Kraf Kelantan',
    topic: 'Penjenamaan Premium & Jualan Siaran Langsung',
    challenges: 'Hendak meluaskan capaian pelanggan luar Kelantan menggunakan katalog e-dagang dan siaran langsung dalam talian.',
    preferredDate: '2026-12-16',
    preferredTime: '11:30 AM - 12:30 PM',
    mode: 'Google Meet',
    status: 'confirmed',
    notes: 'Sesi telah disahkan oleh Prof. Madya Dr. Wan Azhar. Usahawan diminta sediakan 3 sampel foto produk.',
    mentorActionPlan: '1. Rangka 5 penceritaan warisan Kelantan.\n2. Tetapkan harga bundle pelancong.\n3. Gunakan pencahayaan studio ringkas untuk siaran langsung.',
    meetingLink: 'https://meet.google.com/kbe-wanz-2026',
    createdAt: '2026-11-10T14:15:00Z',
    updatedAt: '2026-11-12T10:00:00Z'
  },
  {
    id: 'mentee-reg-3',
    applicantId: 'demo-tenant-3',
    mentorId: 'mentor-2',
    mentorName: 'Puan Siti Aminah Binti Yusof',
    entrepreneurName: 'Muhammad Harith Bin Yusoff',
    entrepreneurPhone: '60139988776',
    entrepreneurEmail: 'harith.multimedia@gmail.com',
    businessName: 'Studio Belia Multimedia Kota Bharu',
    district: 'Kota Bharu',
    businessCategory: 'Teknologi & Servis Digital',
    topic: 'Penembusan Pasaran Cenderamata Korporat & Eksport',
    challenges: 'Klien korporat memerlukan pakej profil syarikat dan pembungkusan digital piawai.',
    preferredDate: '2026-11-25',
    preferredTime: '2:30 PM - 3:30 PM',
    mode: 'Google Meet',
    status: 'completed',
    notes: 'Sesi bimbingan penjenamaan korporat dan pengiraan kos telah selesai.',
    mentorActionPlan: '1. Sediakan kad katalog pakej korporat.\n2. Mohon Geran Digital rakan industri.\n3. Tetapkan MOQ bagi tempahan tahunan.',
    meetingLink: 'https://meet.google.com/kbe-mentor-2026',
    createdAt: '2026-11-02T10:00:00Z',
    updatedAt: '2026-11-08T16:00:00Z'
  },
  ...Array.from({ length: 19 }, (_, i) => {
    const belia = ALL_BELIA_BLUEPRINTS[(i + 3) % ALL_BELIA_BLUEPRINTS.length];
    const mentor = LIFELIKE_MENTOR_PROFILES[i % LIFELIKE_MENTOR_PROFILES.length];
    const statuses: MentorshipRegistration['status'][] = ['pending', 'confirmed', 'completed', 'confirmed'];
    const status = statuses[i % statuses.length];
    return {
      id: `mentee-reg-${i + 4}`,
      applicantId: belia.uid,
      mentorId: mentor.id,
      mentorName: mentor.name,
      entrepreneurName: belia.fullName,
      entrepreneurPhone: belia.phone.replace('+', ''),
      entrepreneurEmail: belia.email,
      businessName: belia.businessName,
      district: belia.district,
      businessCategory: belia.category,
      topic: `Klinik Pemantapan ${belia.category} & Pelan Jualan ${belia.district}`,
      challenges: `Ingin menyemak struktur kos bahan mentah, penjenamaan label serta kelayakan geran untuk ${belia.businessName}.`,
      preferredDate: `2026-12-${String(10 + (i % 18)).padStart(2, '0')}`,
      preferredTime: i % 2 === 0 ? '10:00 AM - 11:00 AM' : '2:30 PM - 3:30 PM',
      mode: i % 2 === 0 ? ('Bersemuka di Kampus' as const) : ('Google Meet' as const),
      status,
      notes: status === 'pending' ? 'Menunggu pengesahan jadual oleh panel mentor.' : 'Sesi disahkan mengikut slot mingguan mentor.',
      mentorActionPlan:
        status === 'completed'
          ? '1. Kemaskini rekod tunai mingguan.\n2. Seragamkan label produk.\n3. Hantar fail permohonan geran.'
          : '',
      meetingLink: i % 2 === 1 ? 'https://meet.google.com/kbelia-sesi-2026' : '',
      createdAt: `2026-11-${String((i % 14) + 1).padStart(2, '0')}T08:30:00Z`,
      updatedAt: '2026-11-15T09:00:00Z'
    };
  })
];

export const LIFELIKE_GRANT_ENDORSEMENTS: GrantEndorsementLetter[] = Array.from({ length: 10 }, (_, i) => {
  const belia = ALL_BELIA_BLUEPRINTS[i];
  const mentor = LIFELIKE_MENTOR_PROFILES[i % 4];
  return {
    id: `end-${i + 1}`,
    endorsementCode: `PERAKUAN-KBELIA-2026-${8810 + i}`,
    mentorId: mentor.id,
    mentorName: mentor.name,
    mentorAgency: mentor.agency,
    mentorDesignation: mentor.title,
    menteeId: belia.uid,
    menteeName: belia.fullName,
    menteePhone: belia.phone.replace('+', ''),
    businessName: belia.businessName,
    businessCategory: belia.category,
    district: belia.district,
    recommendedAmount: i % 2 === 0 ? 'RM3,000' : 'RM5,000',
    grantProgramTitle:
      i % 2 === 0
        ? 'Geran Permulaan Usahawan Belia Kelantan (RM3,000)'
        : 'Geran Pemangkin Usahawan Belia Kelantan (RM5,000)',
    grantApplicationId: `grant-${String(i + 1).padStart(2, '0')}`,
    justification: `Usahawan menunjukkan komitmen tinggi dengan rekod jualan konsisten dan pengurusan stok teratur untuk ${belia.businessName}.`,
    businessReadinessRemark: 'Telah menghadiri sesi klinik bimbingan penuh serta mempunyai pendaftaran SSM yang aktif.',
    issuedAt: `2026-10-${String(12 + i).padStart(2, '0')}`,
    status: 'active',
    updatedAt: '2026-11-15T09:00:00.000Z'
  };
});

export const LIFELIKE_MENTORING_LOGS: MentoringLogEntry[] = Array.from({ length: 12 }, (_, i) => {
  const belia = ALL_BELIA_BLUEPRINTS[i];
  const mentor = LIFELIKE_MENTOR_PROFILES[i % 4];
  return {
    id: `log-${i + 1}`,
    mentorId: mentor.id,
    menteeName: belia.fullName,
    businessName: belia.businessName,
    sessionDate: `2026-11-${String(2 + i).padStart(2, '0')}`,
    topic: `Semakan Kos Pengeluaran, Label & Aliran Tunai ${belia.businessName}`.slice(0, 180),
    minutes: `Meneliti buku tunai harian serta margin keuntungan bersih ${belia.businessName}. Usahawan dibimbing untuk mengasingkan modal pusingan dan mengemas kini katalog jualan produk.`,
    actionItems: [
      { id: `act-${i}-1`, task: 'Kemas kini buku tunai harian selama 14 hari berturut-turut', completed: true, dueDate: '2026-11-20' },
      { id: `act-${i}-2`, task: 'Lengkapkan gambar produk beresolusi tinggi dengan label jelas', completed: i % 2 === 0, dueDate: '2026-11-28' }
    ],
    createdAt: `2026-11-${String(2 + i).padStart(2, '0')}T14:30:00Z`,
    updatedAt: '2026-11-15T09:00:00.000Z'
  };
});

export const LIFELIKE_MENTEE_GRANT_CHECKS: MenteeGrantCheck[] = Array.from({ length: 12 }, (_, i) => {
  const belia = ALL_BELIA_BLUEPRINTS[i];
  const mentor = LIFELIKE_MENTOR_PROFILES[i % 4];
  return {
    id: `${mentor.id}__${belia.uid}`,
    mentorId: mentor.id,
    menteeKey: belia.uid,
    menteeName: belia.fullName,
    businessName: belia.businessName,
    district: belia.district,
    hasSsm: true,
    hasSalesRecord: true,
    attendedSession: i < 10,
    productReady: i < 9,
    notes: 'Semakan dokumen pendaftaran perniagaan, sampel produk dan buku tunai disahkan mentor.',
    updatedAt: '2026-11-15T09:00:00.000Z'
  };
});

// ============================================================================
// 12 B2B LISTINGS
// ============================================================================

export const LIFELIKE_B2B_LISTINGS: B2BListing[] = [
  {
    id: 'b2b-1',
    ownerId: 'demo-tenant-1',
    authorName: 'Ahmad Faizul Bin Razak',
    authorBusiness: 'D’Kelate Artisan Coffee & Pastry',
    district: 'Bachok',
    type: 'demand',
    title: 'Mencari Pembekal Biji Kopi Sangai Tempatan & Susu Segar',
    description: 'Memerlukan bekalan tetap 20kg biji kopi gred premium setiap minggu untuk operasi kiosk belia di Bachok.',
    whatsapp: '601123456789',
    imageUrl: b2bKopiSangaiImg,
    date: 'Hari ini',
    updatedAt: '2026-11-15T08:00:00.000Z'
  },
  {
    id: 'b2b-2',
    ownerId: 'belia-04',
    authorName: 'Siti Aishah Binti Che Hassan',
    authorBusiness: 'Sambal Tok Abah Original',
    district: 'Kota Bharu',
    type: 'supply',
    title: 'Membekal Pes Masakan & Sambal Siap Pek Kiosk (Margin 35%)',
    description: 'Sedia membekal pek borong sambal bilis rangup dan pes gulai darat untuk rakan kiosk dan kafe belia seluruh Kelantan.',
    whatsapp: '60145123890',
    imageUrl: b2bSambalPesImg,
    date: 'Semalam',
    updatedAt: '2026-11-14T08:00:00.000Z'
  },
  {
    id: 'b2b-3',
    ownerId: 'demo-tenant-2',
    authorName: 'Nur Syafiqah Binti Zakaria',
    authorBusiness: 'Batik Belia Kontemporari',
    district: 'Kota Bharu',
    type: 'supply',
    title: 'Tempahan Seragam Batik, Apron & Totebag Korporat Belia',
    description: 'Menerima tempahan borong apron kiosk bersulam logo, baju seragam pasukan niaga dan cenderamata batik Kelantan.',
    whatsapp: '60198765432',
    imageUrl: b2bBatikSeragamImg,
    date: '2 hari lepas',
    updatedAt: '2026-11-13T08:00:00.000Z'
  },
  {
    id: 'b2b-4',
    ownerId: 'belia-05',
    authorName: 'Wan Muhammad Danial',
    authorBusiness: 'Madu Kelulut Rimba Pergau',
    district: 'Jeli',
    type: 'supply',
    title: 'Pembekal Madu Kelulut Asli Untuk Minuman Kafe & Produk Kesihatan',
    description: 'Membekal tong 5kg dan botol 1kg madu kelulut asli terus daripada ladang Pergau untuk kegunaan kafe dan minuman herba.',
    whatsapp: '60179834120',
    imageUrl: maduKelulutHidupImg,
    date: '3 hari lepas',
    updatedAt: '2026-11-12T08:00:00.000Z'
  },
  {
    id: 'b2b-5',
    ownerId: 'belia-13',
    authorName: 'Nik Muhammad Irfan',
    authorBusiness: 'Irfan Print & Packaging Wakaf Bharu',
    district: 'Tumpat',
    type: 'supply',
    title: 'Percetakan Pelekat Kalis Minyak, Pouch & Kotak Produk Belia',
    description: 'Diskaun khas 20% bagi ahli K-Belia berdaftar untuk cetakan pelekat label makanan, cawan kopi bercetak dan bunting kiosk.',
    whatsapp: '60148877123',
    imageUrl: ruangNiagaBannerImg,
    date: '4 hari lepas',
    updatedAt: '2026-11-11T08:00:00.000Z'
  },
  {
    id: 'b2b-6',
    ownerId: 'belia-09',
    authorName: 'Ahmad Amirul Bin Che Mat',
    authorBusiness: 'Lekor Crisp Tok Bali',
    district: 'Pasir Puteh',
    type: 'supply',
    title: 'Pembekal Borong Keropok Lekor Vacuum & Sos Pencicah',
    description: 'Stok mingguan sedia dihantar ke kiosk di Bachok, Kota Bharu dan Pasir Mas dengan harga kilang belia.',
    whatsapp: '60129112340',
    imageUrl: '/assets/generated/keropok_lekor_kelantan.jpg',
    date: '5 hari lepas',
    updatedAt: '2026-11-10T08:00:00.000Z'
  },
  {
    id: 'b2b-7',
    ownerId: 'belia-15',
    authorName: 'Siti Hajar Binti Abdullah',
    authorBusiness: 'Agro Fertigasi Cili Pintar Machang',
    district: 'Machang',
    type: 'supply',
    title: 'Bekalan Cili Kulai Segar 80kg Seminggu Untuk Pengeluar Sambal',
    description: 'Cili merah segar terus dari kebun fertigasi Machang untuk pengeluar sos dan pes masakan sekitar Kelantan.',
    whatsapp: '60169234561',
    imageUrl: kioskKosongAgroSegarImg,
    date: '6 hari lepas',
    updatedAt: '2026-11-09T08:00:00.000Z'
  },
  {
    id: 'b2b-8',
    ownerId: 'demo-tenant-3',
    authorName: 'Muhammad Harith Bin Yusoff',
    authorBusiness: 'Studio Belia Multimedia Kota Bharu',
    district: 'Kota Bharu',
    type: 'supply',
    title: 'Pakej Video Reels & Foto Katalog Usahawan Daerah',
    description: 'Sesi rakaman produk beramai-ramai di Hab Usahawan dengan kos perkongsian studio yang sangat berpatutan.',
    whatsapp: '60139988776',
    imageUrl: kioskKosongServisInfoImg,
    date: '1 minggu lepas',
    updatedAt: '2026-11-08T08:00:00.000Z'
  },
  {
    id: 'b2b-9',
    ownerId: 'belia-06',
    authorName: 'Nurul Hidayah Binti Mohd Nor',
    authorBusiness: 'Dapur Bunga Telang Kubang Kerian',
    district: 'Kota Bharu',
    type: 'demand',
    title: 'Memerlukan Pembekal Daun Pandan, Bunga Telang & Santan Segar Harian',
    description: 'Mencari pembekal tetap bahan mentah segar penghantaran jam 6.30 pagi setiap hari bekerja ke Kubang Kerian.',
    whatsapp: '60189023114',
    imageUrl: '/assets/generated/product_kelantan_delights_1793924253401.jpg',
    date: '1 minggu lepas',
    updatedAt: '2026-11-07T08:00:00.000Z'
  },
  {
    id: 'b2b-10',
    ownerId: 'belia-10',
    authorName: 'Tengku Nor Azlina',
    authorBusiness: 'Serunding Daging Kampung Laut',
    district: 'Tumpat',
    type: 'supply',
    title: 'Pek Mini Serunding 100g Untuk Hiasan Hamper & Kafe Roti',
    description: 'Sesuai dijadikan inti roti golok, pau, pulut panggang dan pakej cenderamata mesyuarat.',
    whatsapp: '60199345611',
    imageUrl: b2bSambalPesImg,
    date: '1 minggu lepas',
    updatedAt: '2026-11-06T08:00:00.000Z'
  },
  {
    id: 'b2b-11',
    ownerId: 'belia-11',
    authorName: 'Wan Mohd Hafiz Bin Wan Ramli',
    authorBusiness: 'Kopi Tok Bali Craft',
    district: 'Pasir Puteh',
    type: 'demand',
    title: 'Mencari Botol Kaca 250ml & Penutup Aluminium (MOQ 1,000 Unit)',
    description: 'Untuk pengembangan pengeluaran kopi bancuhan sejuk edaran pasar mini sekitar Pasir Puteh dan Besut.',
    whatsapp: '60139114567',
    imageUrl: b2bKopiSangaiImg,
    date: '2 minggu lepas',
    updatedAt: '2026-11-05T08:00:00.000Z'
  },
  {
    id: 'b2b-12',
    ownerId: 'belia-14',
    authorName: 'Muhammad Syafiq Bin Rosli',
    authorBusiness: 'Machang Custom Stitch & Uniform',
    district: 'Machang',
    type: 'supply',
    title: 'Jahitan Baju Korporat F1 & Topi Bersulam Nama Jenama',
    description: 'Siap dalam tempoh 10 hari bekerja dengan pilihan kain kapas campuran sejuk sesuai cuaca tempatan.',
    whatsapp: '60179922331',
    imageUrl: b2bBatikSeragamImg,
    date: '2 minggu lepas',
    updatedAt: '2026-11-04T08:00:00.000Z'
  }
];

// ============================================================================
// 8 PORTAL NEWS, 10 COMMUNITY POSTS, 22 REPLIES, 8 EVENTS, 10 EVENT BOOKINGS
// ============================================================================

export const LIFELIKE_PORTAL_NEWS: PortalNews[] = [
  {
    id: 'news-demo-01',
    title: 'Permohonan Kiosk Belia Kelantan Sesi 2026 Dibuka Dengan Subsidi Sewaan 50%',
    summary: 'Hab Usahawan K-Belia melancarkan pengambilan baharu tapak kiosk modular di 10 daerah Kelantan untuk usahawan muda berumur 18 hingga 35 tahun.',
    content: 'Pentadbir Pembangunan Usahawan Belia Kelantan (K-Belia) mengumumkan pembukaan permohonan tapak Kiosk Belia Sesi 2026.\n\nInisiatif ini menawarkan subsidi sewaan sehingga 50% bagi tempoh enam bulan pertama bagi membantu usahawan muda memulakan operasi fizikal tanpa beban kos permulaan tinggi.',
    category: 'Pengumuman',
    imageUrl: kioskKosongRetailFnbImg,
    status: 'published',
    isPinned: true,
    authorId: 'admin-nabil-01',
    authorName: 'Pentadbir Nabil (Admin K-Belia)',
    publishedAt: '2026-11-12T09:00:00.000Z',
    updatedAt: '2026-11-12T09:00:00.000Z',
    createdAt: '2026-11-12T09:00:00.000Z'
  },
  {
    id: 'news-demo-02',
    title: 'Geran Permulaan & Pemangkin Usahawan Belia Sehingga RM10,000 Kini Dibuka',
    summary: 'Usahawan belia yang telah menghadiri sekurang-kurangnya satu sesi klinik bimbingan mentor layak memohon geran peralatan pusingan pertama.',
    content: 'Skim Geran Permulaan (RM3,000) dan Dana Pemangkin (RM5,000 – RM10,000) kini dibuka kepada usahawan belia aktif di seluruh Kelantan yang mempunyai rekod tunai konsisten dan perakuan mentor.',
    category: 'Geran & Dana',
    imageUrl: kopiNissemHidupImg,
    status: 'published',
    isPinned: false,
    authorId: 'admin-nabil-01',
    authorName: 'Pentadbir Nabil (Admin K-Belia)',
    publishedAt: '2026-11-10T10:30:00.000Z',
    updatedAt: '2026-11-10T10:30:00.000Z',
    createdAt: '2026-11-10T10:30:00.000Z'
  },
  {
    id: 'news-demo-03',
    title: 'Karnival Usahawan Muda Kelantan & Sesi Pitching Produk Lokal di Kota Bharu Sentral',
    summary: 'Lebih 40 reruai usahawan belia, sesi padanan pembekal Ruang Niaga dan pertandingan pitching dana perniagaan bakal menghimpunkan komuniti niaga muda.',
    content: 'Karnival tahunan menghimpunkan jenama belia makanan, batik canting, agrotek dan servis digital untuk mempromosikan produk terus kepada pelawat serta rakan industri.',
    category: 'Program & Acara',
    imageUrl: acaraKarnivalBeliaImg,
    status: 'published',
    isPinned: false,
    authorId: 'admin-nabil-01',
    authorName: 'Penganjur Acara K-Belia',
    publishedAt: '2026-11-08T14:15:00.000Z',
    updatedAt: '2026-11-08T14:15:00.000Z',
    createdAt: '2026-11-08T14:15:00.000Z'
  },
  {
    id: 'news-demo-04',
    title: 'Naik Taraf Smart Pod: WiFi 500Mbps & Sistem POS Rekod Tunai Kini Aktif di 10 Daerah',
    summary: 'Penambahbaikan infrastruktur digital di seluruh hab daerah memudahkan penyewa merekod jualan harian serta menerima bayaran tanpa tunai.',
    content: 'Pasukan teknikal telah melengkapkan penaiktarafan rangkaian di hab utama supaya peniaga boleh menggunakan Buku Tunai dan DuitNow QR tanpa gangguan.',
    category: 'Kapsul Niaga',
    imageUrl: kioskKosongServisInfoImg,
    status: 'published',
    isPinned: false,
    authorId: 'admin-nabil-01',
    authorName: 'Unit Teknikal & Fasiliti K-Belia',
    publishedAt: '2026-11-05T11:20:00.000Z',
    updatedAt: '2026-11-05T11:20:00.000Z',
    createdAt: '2026-11-05T11:20:00.000Z'
  },
  {
    id: 'news-demo-05',
    title: 'Jadual Klinik Bimbingan Mentor & Semakan Perakuan Geran Bulan Ini',
    summary: 'Seramai 10 panel mentor dalaman dan pakar industri membuka slot konsultasi bersemuka serta Google Meet untuk semakan kos dan penjenamaan.',
    content: 'Usahawan belia digalakkan menempah sesi Klinik Bimbingan Mentor melalui menu Bimbingan Mentor sebelum menghantar kertas kerja pembiayaan mikro.',
    category: 'Info Terkini',
    imageUrl: batikCantingHidupImg,
    status: 'published',
    isPinned: false,
    authorId: 'admin-nabil-01',
    authorName: 'Sekretariat Bimbingan Hab Usahawan',
    publishedAt: '2026-11-02T08:45:00.000Z',
    updatedAt: '2026-11-02T08:45:00.000Z',
    createdAt: '2026-11-02T08:45:00.000Z'
  },
  {
    id: 'news-demo-06',
    title: 'Bengkel Pensijilan Halal Mikro & Label Nutrisi Produk Agrotek di Hab Jeli',
    summary: 'Usahawan produk makanan bungkus dan madu kelulut dijemput menghadiri bengkel penyediaan fail kebersihan premis MeSTI.',
    content: 'Panel pensijilan akan membantu semakan senarai bahan mentah serta susun atur label mengikut peraturan pelabelan makanan semasa.',
    category: 'Program & Acara',
    imageUrl: maduKelulutHidupImg,
    status: 'published',
    isPinned: false,
    authorId: 'admin-nabil-01',
    authorName: 'Hab Usahawan Jeli',
    publishedAt: '2026-10-28T09:15:00.000Z',
    updatedAt: '2026-10-28T09:15:00.000Z',
    createdAt: '2026-10-28T09:15:00.000Z'
  },
  {
    id: 'news-demo-07',
    title: 'Kejayaan 50 Usahawan Muda Berdaftar Menjana Jualan Konsisten Di Bawah K-Belia',
    summary: 'Rangkaian direktori usahawan belia merentasi 10 daerah Kelantan mencatat peningkatan tempahan B2B dan transaksi tanpa tunai.',
    content: 'Kerjasama strategik antara peniaga kopi, batik, agrotek dan pembekal percetakan tempatan berjaya mengurangkan kos bahan mentah sehingga 18%.',
    category: 'Info Terkini',
    imageUrl: '/assets/generated/banner_kelantan_landmark_1793924253242.jpg',
    status: 'published',
    isPinned: false,
    authorId: 'admin-nabil-01',
    authorName: 'Pentadbir Nabil (Admin K-Belia)',
    publishedAt: '2026-10-22T09:00:00.000Z',
    updatedAt: '2026-10-22T09:00:00.000Z',
    createdAt: '2026-10-22T09:00:00.000Z'
  },
  {
    id: 'news-demo-draft-08',
    title: '[Draf] Pengumuman Kerjasama Eksport Produk Kraf & Agrotek Belia ke Pasaran Serantau',
    summary: 'Draf berita dalam semakan pentadbir mengenai penyertaan produk makanan tahan lama dan kraf belia ke pameran perdagangan antarabangsa.',
    content: 'Berita ini disimpan sebagai Draf oleh Pentadbir sebelum disiarkan secara rasmi kepada semua pengguna.',
    category: 'Pengumuman',
    imageUrl: '/assets/generated/wau_bulan_kelantan.jpg',
    status: 'draft',
    isPinned: false,
    authorId: 'admin-nabil-01',
    authorName: 'Pentadbir Nabil (Admin K-Belia)',
    publishedAt: '',
    updatedAt: '2026-11-15T16:00:00.000Z',
    createdAt: '2026-11-15T16:00:00.000Z'
  }
];

export const LIFELIKE_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'comm-demo-01',
    title: 'Tip Menyediakan Kertas Kerja & Aliran Tunai Untuk Permohonan Geran Pemangkin RM10,000',
    content: 'Salam sejahtera usahawan belia Kelantan. Pastikan anda menyertakan rekod jualan harian di dalam modul Buku Tunai portal, pecahan perbelanjaan peralatan yang jelas serta pendaftaran SSM aktif sebelum memohon perakuan mentor.',
    category: 'Soal Jawab Geran',
    district: 'Kota Bharu',
    authorId: 'user-mentor-1',
    authorName: 'Prof. Madya Dr. Wan Azhar',
    authorRole: 'mentor',
    status: 'resolved',
    isPinned: true,
    helpfulUserIds: ['demo-tenant-1', 'demo-tenant-2', 'admin-nabil-01'],
    helpfulCount: 18,
    replyCount: 3,
    acceptedReplyId: 'comm-rep-01',
    createdAt: '2026-11-10T09:00:00.000Z',
    updatedAt: '2026-11-14T14:20:00.000Z'
  },
  {
    id: 'comm-demo-02',
    title: 'Bagaimana Cara Mengira Kos Elektrik & Susun Atur Chiller Dalam Kapsul Niaga 10x10?',
    content: 'Saya mengendalikan Kopi Nissem dan pastry di Hab Bachok. Adakah palam elektrik 13A standard di kapsul mampu menampung 1 unit chiller pintu kaca bersama mesin pengisar kopi?',
    category: 'Operasi Kapsul',
    district: 'Bachok',
    authorId: 'demo-tenant-1',
    authorName: 'Ahmad Faizul Bin Razak',
    authorRole: 'user',
    status: 'resolved',
    isPinned: false,
    helpfulUserIds: ['demo-tenant-2', 'belia-04'],
    helpfulCount: 12,
    replyCount: 3,
    acceptedReplyId: 'comm-rep-03',
    createdAt: '2026-11-11T10:30:00.000Z',
    updatedAt: '2026-11-12T08:45:00.000Z'
  },
  {
    id: 'comm-demo-03',
    title: 'Mencari Pembekal Bungkusan Kraft Mesra Alam & Pelekat Produk Sekitar Pasir Mas atau KB',
    content: 'Perniagaan sambal bilis rangup kami perlukan pembekal tempatan yang boleh mencetak pelekat kalis minyak serta botol kaca 200ml dalam kuantiti awal 300 unit.',
    category: 'Jaringan Daerah',
    district: 'Pasir Mas',
    authorId: 'belia-04',
    authorName: 'Siti Aishah Binti Che Hassan',
    authorRole: 'user',
    status: 'resolved',
    isPinned: false,
    helpfulUserIds: ['demo-tenant-1'],
    helpfulCount: 8,
    replyCount: 2,
    acceptedReplyId: 'comm-rep-05',
    createdAt: '2026-11-12T15:10:00.000Z',
    updatedAt: '2026-11-13T18:00:00.000Z'
  },
  {
    id: 'comm-demo-04',
    title: 'Adakah Pemohon Geran Benih Perlu Daftar Lesen Premis Terlebih Dahulu Atau Cukup SSM?',
    content: 'Saya menjalankan jahitan seragam di Machang selama 5 bulan dengan SSM aktif. Perlukah lesen premis PBT dimuat naik semasa peringkat permohonan awal?',
    category: 'Lesen & SSM',
    district: 'Machang',
    authorId: 'belia-14',
    authorName: 'Muhammad Syafiq Bin Rosli',
    authorRole: 'user',
    status: 'resolved',
    isPinned: false,
    helpfulUserIds: ['demo-tenant-1', 'belia-07'],
    helpfulCount: 11,
    replyCount: 2,
    acceptedReplyId: 'comm-rep-06',
    createdAt: '2026-11-13T08:20:00.000Z',
    updatedAt: '2026-11-13T11:05:00.000Z'
  },
  {
    id: 'comm-demo-05',
    title: 'Strategi Naikkan Jualan QR & Pesanan Ulangan Pelanggan Untuk Kiosk Makanan Petang',
    content: 'Selepas meletakkan kod QR Kad Digital K-Belia bersama kad kesetiaan pembelian ke-5 di bungkusan, pelanggan tetap kami meningkat hampir 35%. Kongsikan teknik anda!',
    category: 'Pemasaran & Jualan',
    district: 'Kota Bharu',
    authorId: 'belia-06',
    authorName: 'Nurul Hidayah Binti Mohd Nor',
    authorRole: 'user',
    status: 'open',
    isPinned: false,
    helpfulUserIds: ['user-mentor-1', 'demo-tenant-1'],
    helpfulCount: 10,
    replyCount: 2,
    createdAt: '2026-11-13T16:40:00.000Z',
    updatedAt: '2026-11-14T07:15:00.000Z'
  },
  {
    id: 'comm-demo-06',
    title: 'Pengalaman Eksport Sampin & Kain Batik Melalui Jualan Siaran Langsung Malam',
    content: 'Waktu paling ramai penonton luar Kelantan masuk sesi siaran langsung kami ialah antara jam 8.45 malam hingga 10.30 malam. Gunakan lampu ring light neutral untuk warna kain tepat.',
    category: 'Pemasaran & Jualan',
    district: 'Kota Bharu',
    authorId: 'demo-tenant-2',
    authorName: 'Nur Syafiqah Binti Zakaria',
    authorRole: 'user',
    status: 'open',
    isPinned: false,
    helpfulUserIds: ['demo-tenant-3'],
    helpfulCount: 9,
    replyCount: 2,
    createdAt: '2026-11-14T09:00:00.000Z',
    updatedAt: '2026-11-14T18:20:00.000Z'
  },
  {
    id: 'comm-demo-07',
    title: 'Ujian Ketulenan Madu Kelulut & Penyediaan Label Nutrisi Asas Untuk Pasar Raya',
    content: 'Adakah makmal berdekatan sekitar Jeli atau Kota Bharu yang mengenakan kadar yuran khas untuk usahawan muda mikro?',
    category: 'Lesen & SSM',
    district: 'Jeli',
    authorId: 'belia-05',
    authorName: 'Wan Muhammad Danial Bin Wan Jusoh',
    authorRole: 'user',
    status: 'resolved',
    isPinned: false,
    helpfulUserIds: ['belia-15'],
    helpfulCount: 7,
    replyCount: 2,
    acceptedReplyId: 'comm-rep-12',
    createdAt: '2026-11-14T11:30:00.000Z',
    updatedAt: '2026-11-14T17:10:00.000Z'
  },
  {
    id: 'comm-demo-08',
    title: 'Perkongsian Jadual Penghantaran Bersama (Consolidate Lorry) Dari Tok Bali Ke KB',
    content: 'Setiap Selasa dan Jumaat lori sejuk kami bergerak dari Tok Bali ke Kota Bharu. Jika ada rakan peniaga di Pasir Puteh mahu tumpang kotak produk beku boleh hubungi saya.',
    category: 'Jaringan Daerah',
    district: 'Pasir Puteh',
    authorId: 'belia-09',
    authorName: 'Ahmad Amirul Bin Che Mat',
    authorRole: 'user',
    status: 'open',
    isPinned: false,
    helpfulUserIds: ['belia-10'],
    helpfulCount: 14,
    replyCount: 2,
    createdAt: '2026-11-14T15:00:00.000Z',
    updatedAt: '2026-11-15T08:00:00.000Z'
  },
  {
    id: 'comm-demo-09',
    title: 'Cara Setup Pencetak Resit Bluetooth Pada Tablet POS Di Kiosk Luar',
    content: 'Kongsikan panduan ringkas menyambungkan mesin cetak haba 58mm dengan sistem POS awan supaya peniaga baharu tidak keliru semasa waktu sesak.',
    category: 'Operasi Kapsul',
    district: 'Bachok',
    authorId: 'belia-07',
    authorName: 'Muhammad Farhan Bin Zulkifli',
    authorRole: 'user',
    status: 'open',
    isPinned: false,
    helpfulUserIds: ['demo-tenant-1'],
    helpfulCount: 6,
    replyCount: 2,
    createdAt: '2026-11-15T08:20:00.000Z',
    updatedAt: '2026-11-15T11:00:00.000Z'
  },
  {
    id: 'comm-demo-10',
    title: 'Senarai Semak Wajib Sebelum Meminta Surat Perakuan Geran Daripada Mentor',
    content: 'Sila pastikan anda membawa buku tunai sekurang-kurangnya 14 hari, gambar produk yang jelas serta sebut harga mesin dari pembekal sah.',
    category: 'Soal Jawab Geran',
    district: 'Kota Bharu',
    authorId: 'user-mentor-3',
    authorName: 'En. Khairul Hafiz Bin Razali, CA',
    authorRole: 'mentor',
    status: 'resolved',
    isPinned: false,
    helpfulUserIds: ['demo-tenant-1', 'belia-11'],
    helpfulCount: 15,
    replyCount: 2,
    acceptedReplyId: 'comm-rep-21',
    createdAt: '2026-11-15T09:45:00.000Z',
    updatedAt: '2026-11-15T12:15:00.000Z'
  }
];

export const LIFELIKE_COMMUNITY_REPLIES: CommunityReply[] = [
  { id: 'comm-rep-01', postId: 'comm-demo-01', content: 'Usahawan yang mempunyai rekod Buku Tunai sekurang-kurangnya 2 minggu berturut-turut lebih cepat lulus saringan kerana penilai dapat melihat margin untung bersih.', authorId: 'admin-nabil-01', authorName: 'Pentadbir K-Belia', authorRole: 'admin', isAccepted: true, createdAt: '2026-11-10T11:15:00.000Z' },
  { id: 'comm-rep-02', postId: 'comm-demo-01', content: 'Terima kasih Dr. Wan Azhar atas panduan jelas ini. Saya sudah muat naik rekod tunai 14 hari di Buku Tunai.', authorId: 'demo-tenant-1', authorName: 'Ahmad Faizul Bin Razak', authorRole: 'user', isAccepted: false, createdAt: '2026-11-11T14:20:00.000Z' },
  { id: 'comm-rep-03', postId: 'comm-demo-02', content: 'Setiap unit kapsul standard 10x10 dilengkapi soket kuasa 13A dengan MCB berasingan yang mencukupi untuk 1 chiller sederhana dan peralatan minuman ringan.', authorId: 'admin-nabil-01', authorName: 'Pentadbir K-Belia', authorRole: 'admin', isAccepted: true, createdAt: '2026-11-11T15:00:00.000Z' },
  { id: 'comm-rep-04', postId: 'comm-demo-02', content: 'Betul kata Admin. Letakkan chiller di sudut belakang dan paparan QR bayaran di sebelah kiri kaunter supaya barisan bergerak sehala.', authorId: 'belia-06', authorName: 'Nurul Hidayah', authorRole: 'user', isAccepted: false, createdAt: '2026-11-12T08:45:00.000Z' },
  { id: 'comm-rep-05', postId: 'comm-demo-03', content: 'Syarikat cetak kami di Wakaf Bharu ada menyediakan pelekat kalis minyak saiz custom serta diskaun ahli K-Belia. Boleh semak Ruang Niaga!', authorId: 'belia-13', authorName: 'Nik Muhammad Irfan', authorRole: 'user', isAccepted: true, createdAt: '2026-11-12T18:00:00.000Z' },
  { id: 'comm-rep-06', postId: 'comm-demo-04', content: 'Untuk permohonan Geran Benih RM3,000, pendaftaran SSM aktif sudah memadai. Lesen premis diselesaikan selepas kelulusan tapak kapsul.', authorId: 'user-mentor-1', authorName: 'Prof. Madya Dr. Wan Azhar', authorRole: 'mentor', isAccepted: true, createdAt: '2026-11-13T11:05:00.000Z' },
  { id: 'comm-rep-07', postId: 'comm-demo-05', content: 'Cuba gabungkan waktu siaran video pendek jam 4.00 petang dengan tawaran kombo petang untuk pekerja pulang kerja.', authorId: 'user-mentor-1', authorName: 'Prof. Madya Dr. Wan Azhar', authorRole: 'mentor', isAccepted: false, createdAt: '2026-11-14T07:15:00.000Z' },
  { id: 'comm-rep-08', postId: 'comm-demo-05', content: 'Saya di Bachok guna pelekat kod QR Kad Digital pada penutup cawan kopi, berjaya tarik ramai pelanggan ulang pesanan lewat WhatsApp.', authorId: 'demo-tenant-1', authorName: 'Ahmad Faizul Bin Razak', authorRole: 'user', isAccepted: false, createdAt: '2026-11-14T08:30:00.000Z' },
  { id: 'comm-rep-09', postId: 'comm-demo-06', content: 'Setuju sangat! Video belakang tabir proses mencanting batik biasanya mendapat tontonan paling tinggi.', authorId: 'demo-tenant-3', authorName: 'Muhammad Harith Bin Yusoff', authorRole: 'user', isAccepted: false, createdAt: '2026-11-14T15:10:00.000Z' },
  { id: 'comm-rep-10', postId: 'comm-demo-06', content: 'Tahniah Syafiqah, teruskan momentum siaran langsung dengan penyediaan stok saiz siap bungkus.', authorId: 'user-mentor-2', authorName: 'Puan Siti Aminah', authorRole: 'mentor', isAccepted: false, createdAt: '2026-11-14T18:20:00.000Z' },
  { id: 'comm-rep-11', postId: 'comm-demo-07', content: 'Unit Makmal Teknologi Makanan di Hab Jeli ada menyediakan bimbingan ujian sampel berkumpulan dengan subsidi khas.', authorId: 'user-mentor-4', authorName: 'Ts. Dr. Norazila', authorRole: 'mentor', isAccepted: false, createdAt: '2026-11-14T14:00:00.000Z' },
  { id: 'comm-rep-12', postId: 'comm-demo-07', content: 'Boleh daftar bengkel Halal & label nutrisi 18 Disember nanti di tab Program & Geran untuk semakan percuma.', authorId: 'admin-nabil-01', authorName: 'Pentadbir K-Belia', authorRole: 'admin', isAccepted: true, createdAt: '2026-11-14T17:10:00.000Z' },
  { id: 'comm-rep-13', postId: 'comm-demo-08', content: 'Wah terbaik inisiatif ini! Saya dari Kampung Laut nak tumpang 4 kotak pek sejuk beku hari Jumaat nanti.', authorId: 'belia-10', authorName: 'Tengku Nor Azlina', authorRole: 'user', isAccepted: false, createdAt: '2026-11-14T19:00:00.000Z' },
  { id: 'comm-rep-14', postId: 'comm-demo-08', content: 'Inilah semangat jaringan usahawan daerah yang kita mahukan dalam komuniti K-Belia!', authorId: 'user-mentor-10', authorName: 'En. Nik Mohd Ridzuan', authorRole: 'mentor', isAccepted: false, createdAt: '2026-11-15T08:00:00.000Z' },
  { id: 'comm-rep-15', postId: 'comm-demo-09', content: 'Boleh kongsikan jenis kertas resit thermal yang tahan panas jika diletak berhampiran mesin kopi?', authorId: 'demo-tenant-1', authorName: 'Ahmad Faizul Bin Razak', authorRole: 'user', isAccepted: false, createdAt: '2026-11-15T09:20:00.000Z' },
  { id: 'comm-rep-16', postId: 'comm-demo-09', content: 'Gunakan kertas thermal BPA-free gred tebal 70gsm, tulisan kekal jelas walaupun suhu kaunter panas.', authorId: 'belia-07', authorName: 'Muhammad Farhan Bin Zulkifli', authorRole: 'user', isAccepted: false, createdAt: '2026-11-15T11:00:00.000Z' },
  { id: 'comm-rep-17', postId: 'comm-demo-01', content: 'Jangan lupa pastikan nama pemilik akaun bank syarikat sama dengan penama SSM bagi melancarkan penyaluran geran.', authorId: 'user-mentor-3', authorName: 'En. Khairul Hafiz, CA', authorRole: 'mentor', isAccepted: false, createdAt: '2026-11-14T14:20:00.000Z' },
  { id: 'comm-rep-18', postId: 'comm-demo-02', content: 'Saya juga guna susunan sama di Kota Bharu, pelanggan nampak kemas dan aliran kerja lebih cepat.', authorId: 'belia-11', authorName: 'Wan Mohd Hafiz', authorRole: 'user', isAccepted: false, createdAt: '2026-11-12T12:15:00.000Z' },
  { id: 'comm-rep-19', postId: 'comm-demo-03', content: 'Terima kasih Irfan, kami akan hubungi minggu ini untuk tempah sampel 100 keping dulu.', authorId: 'belia-04', authorName: 'Siti Aishah', authorRole: 'user', isAccepted: false, createdAt: '2026-11-13T18:00:00.000Z' },
  { id: 'comm-rep-20', postId: 'comm-demo-04', content: 'Baik Dr. Wan Azhar, jelas sangat. Terima kasih atas pencerahan!', authorId: 'belia-14', authorName: 'Muhammad Syafiq Bin Rosli', authorRole: 'user', isAccepted: false, createdAt: '2026-11-13T12:40:00.000Z' },
  { id: 'comm-rep-21', postId: 'comm-demo-10', content: 'Tip tambahan: asingkan terus wang modal harian daripada untung bersih setiap malam supaya angka buku tunai seimbang dengan baki bank.', authorId: 'user-mentor-1', authorName: 'Prof. Madya Dr. Wan Azhar', authorRole: 'mentor', isAccepted: true, createdAt: '2026-11-15T11:30:00.000Z' },
  { id: 'comm-rep-22', postId: 'comm-demo-10', content: 'Sangat membantu En. Khairul! Saya akan cetak ringkasan buku tunai untuk sesi klinik Selasa depan.', authorId: 'belia-11', authorName: 'Wan Mohd Hafiz', authorRole: 'user', isAccepted: false, createdAt: '2026-11-15T12:15:00.000Z' }
];

export const LIFELIKE_YOUTH_EVENTS: YouthEvent[] = [
  {
    id: 'evt-1',
    title: 'Karnival Niaga Belia Kelantan (Zon Timur)',
    category: 'karnival',
    date: '11 - 13 Disember 2026',
    time: '10.00 PG - 11.00 MLM',
    district: 'Kota Bharu',
    location: 'Dataran Muhammadi & Perkarangan Stadium Sultan Muhammad IV',
    organizer: 'Pihak Penganjur Belia & Sukan Kelantan',
    boothsAvailable: 8,
    totalBooths: 40,
    fee: 'Percuma (Tajaan Penuh Penganjur)',
    description: 'Peluang jualan mega terbuka untuk 40 usahawan makanan tradisi, batik kontemporari dan kraf belia dengan sasaran 20,000 pengunjung.',
    whatsappContact: '601120508890',
    imageUrl: acaraKarnivalBeliaImg,
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'evt-2',
    title: 'Bengkel Pensijilan Halal & Digital Makanan F&B',
    category: 'bengkel',
    date: '22 Januari 2027',
    time: '9.00 PG - 4.30 PTG',
    district: 'Bachok',
    location: 'Dewan Hab Usahawan Bachok',
    organizer: 'Unit Pensijilan & Kualiti Hab Usahawan',
    boothsAvailable: 15,
    totalBooths: 60,
    fee: 'RM30 (Sijil & Modul)',
    description: 'Panduan langkah demi langkah memohon pensijilan halal & keselamatan makanan untuk premis makanan, kiosk kapsul dan produk sejuk beku.',
    whatsappContact: '60199887766',
    imageUrl: programGeranInkubasiImg,
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'evt-3',
    title: 'Hari Terbuka Pemadanan Pelabur & Demo Day Belia',
    category: 'pitching',
    date: '14 Februari 2027',
    time: '9.30 PG - 1.00 PTG',
    district: 'Kota Bharu',
    location: 'Auditorium Hab Digital Kota Bharu',
    organizer: 'Pusat Hab Usahawan K-Belia',
    boothsAvailable: 4,
    totalBooths: 12,
    fee: 'Percuma (Atas Jemputan)',
    description: 'Sesi pembentangan 5-minit pitch di hadapan panel pembiayaan mikro, geran digital dan pelabur untuk pembiayaan sehingga RM50,000.',
    whatsappContact: '60133445566',
    imageUrl: programGeranInkubasiImg,
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cal-2',
    title: 'Festival Seni Batik, Kraf & Songket Tradisi Pantai Timur',
    category: 'expo',
    date: '15 - 17 Januari 2027',
    time: '10.00 PG - 10.00 MLM',
    district: 'Kota Bharu',
    location: 'Pusat Kraftangan Pantai Cahaya Bulan (PCB), Kota Bharu',
    organizer: 'Rakan Industri Kraf & Budaya Kelantan',
    boothsAvailable: 8,
    totalBooths: 35,
    fee: 'RM50 (Deposit Tapak)',
    description: 'Pameran fesyen belia, bengkel canting batik percuma dan jualan langsung produk seni kraf tempatan.',
    whatsappContact: '601120508890',
    imageUrl: batikCantingHidupImg,
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'cal-3',
    title: 'Ekspo Agropreneur Belia Gua Musang & Jeli',
    category: 'expo',
    date: '12 - 13 Februari 2027',
    time: '8.30 PG - 6.00 PTG',
    district: 'Gua Musang',
    location: 'Dewan Sivik Gua Musang',
    organizer: 'Hab Usahawan Jeli & Rakan Industri Agro',
    boothsAvailable: 20,
    totalBooths: 50,
    fee: 'Kemasukan Percuma',
    description: 'Pameran dron pertanian, jualan madu kelulut & teknologi fertigasi moden untuk usahawan agro belia.',
    whatsappContact: '60145556677',
    imageUrl: maduKelulutHidupImg,
    createdAt: '2026-03-01T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'evt-6',
    title: 'Pasar Malam Artisan Pantai Irama & Kopi Anak Muda',
    category: 'karnival',
    date: '26 - 27 Disember 2026',
    time: '5.00 PTG - 11.30 MLM',
    district: 'Bachok',
    location: 'Dataran Pantai Irama, Bachok',
    organizer: 'Komuniti Usahawan Belia Bachok',
    boothsAvailable: 6,
    totalBooths: 30,
    fee: 'RM25 (Sewaan Tapak & Lampu)',
    description: 'Himpunan vendor kopi artisan, pastri bakar, seni jalanan serta persembahan muzik akustik tempatan.',
    whatsappContact: '601123456789',
    imageUrl: kopiNissemHidupImg,
    createdAt: '2026-04-05T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'evt-7',
    title: 'Klinik TikTok Shop & Rakaman Studio Kiosk Tumpat',
    category: 'bengkel',
    date: '30 Januari 2027',
    time: '9.00 PG - 1.00 PTG',
    district: 'Tumpat',
    location: 'Pusat Komuniti Wakaf Bharu, Tumpat',
    organizer: 'Studio Belia Multimedia & K-Belia Tumpat',
    boothsAvailable: 12,
    totalBooths: 25,
    fee: 'Percuma',
    description: 'Sesi praktikal penyediaan akaun kedai TikTok, pengiraan kos penghantaran dan suntingan video ringkas.',
    whatsappContact: '60139988776',
    imageUrl: kioskKosongServisInfoImg,
    createdAt: '2026-04-08T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'evt-8',
    title: 'Hari Padanan Pembekal Pasar Raya & Koperasi Kelantan',
    category: 'pitching',
    date: '25 Februari 2027',
    time: '9.00 PG - 4.00 PTG',
    district: 'Pasir Mas',
    location: 'Dewan Majlis Daerah Pasir Mas',
    organizer: 'Rangkaian Koperasi Usahawan Muda Kelantan',
    boothsAvailable: 9,
    totalBooths: 20,
    fee: 'Percuma (Bawa 3 Sampel Produk)',
    description: 'Sesi temuduga produk secara langsung bersama pengurus pembelian rangkaian pasar mini dan koperasi Pantai Timur.',
    whatsappContact: '60129773300',
    imageUrl: acaraKarnivalBeliaImg,
    createdAt: '2026-04-12T08:00:00.000Z',
    updatedAt: '2026-11-15T09:00:00.000Z'
  }
];

export const LIFELIKE_EVENT_BOOKINGS: EventBooking[] = Array.from({ length: 10 }, (_, i) => {
  const belia = ALL_BELIA_BLUEPRINTS[i];
  const evt = LIFELIKE_YOUTH_EVENTS[i % LIFELIKE_YOUTH_EVENTS.length];
  return {
    id: `${belia.uid}__${evt.id}`,
    eventId: evt.id,
    eventTitle: evt.title,
    userId: belia.uid,
    userName: belia.fullName,
    status: 'booked',
    createdAt: `2026-11-${String((i % 12) + 1).padStart(2, '0')}T10:00:00.000Z`,
    updatedAt: '2026-11-15T09:00:00.000Z'
  };
});

export const LIFELIKE_NOTIFICATIONS: YouthNotification[] = [
  {
    id: 'notif-01',
    title: 'Permohonan Kiosk Aktif',
    message: 'Perjanjian sewaan digital D’Kelate Artisan Coffee & Pastry telah disahkan.',
    category: 'status',
    sender: 'Admin K-Belia',
    senderRole: 'admin',
    targetRole: 'youth',
    targetUserId: 'demo-tenant-1',
    timestamp: '2026-11-15T08:30:00.000Z',
    isRead: false,
    actionTab: 'academic:manage',
    updatedAt: '2026-11-15T08:30:00.000Z'
  },
  {
    id: 'notif-02',
    title: 'Perakuan Geran Diluluskan',
    message: 'Prof. Madya Dr. Wan Azhar telah melengkapkan surat perakuan geran rasmi.',
    category: 'status',
    sender: 'Prof. Madya Dr. Wan Azhar',
    senderRole: 'mentor',
    targetRole: 'youth',
    targetUserId: 'demo-tenant-1',
    timestamp: '2026-11-14T16:15:00.000Z',
    isRead: false,
    actionTab: 'ceed',
    updatedAt: '2026-11-14T16:15:00.000Z'
  },
  {
    id: 'notif-03',
    title: 'Tempahan Klinik Mentor Baharu',
    message: 'Ahmad Faizul memohon sesi bimbingan pemasaran digital.',
    category: 'reminder',
    sender: 'Ahmad Faizul Bin Razak',
    senderRole: 'user',
    targetRole: 'mentor',
    targetUserId: 'user-mentor-1',
    timestamp: '2026-11-14T09:30:00.000Z',
    isRead: false,
    actionTab: 'mentor:sessions',
    updatedAt: '2026-11-14T09:30:00.000Z'
  },
  {
    id: 'notif-04',
    title: 'Rekod Usahawan & Mentor Aktif',
    message: 'Ekosistem data langsung K-Belia Kelantan kini disegerakkan.',
    category: 'announcement',
    sender: 'Sistem K-Belia',
    senderRole: 'system',
    targetRole: 'admin',
    targetUserId: 'admin-nabil-01',
    timestamp: '2026-11-15T09:00:00.000Z',
    isRead: false,
    actionTab: 'admin:queue',
    updatedAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'notif-05',
    title: 'Karnival Niaga Belia Kelantan',
    message: 'Tempahan reruai dibuka di Dataran Muhammadi, Kota Bharu.',
    category: 'announcement',
    sender: 'Admin K-Belia',
    senderRole: 'admin',
    targetRole: 'all',
    targetUserId: '',
    timestamp: '2026-11-12T10:00:00.000Z',
    isRead: true,
    actionTab: 'events',
    updatedAt: '2026-11-12T10:00:00.000Z'
  }
];
