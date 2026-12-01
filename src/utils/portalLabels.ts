import type { UMKTab } from '../components/UMKHeader';
import type { AdminSubTab, MentorSubTab, MerchantSubTab } from '../types';
import type { DashboardRole } from './roleTheme';

export interface CanonicalHeaderParts {
  full: string;
  prefix: string;
  accent: string;
}

export interface ResolvePortalLabelParams {
  activeTab: UMKTab;
  role: DashboardRole;
  language: 'ms' | 'en';
  merchantSubTab?: MerchantSubTab;
  adminSubTab?: AdminSubTab;
  mentorSubTab?: MentorSubTab;
}

const makeParts = (prefix: string, accent: string): CanonicalHeaderParts => ({
  full: `${prefix}${accent}`.trim(),
  prefix,
  accent
});

export function getMerchantHeaderParts(
  subTab: MerchantSubTab,
  isMs: boolean
): CanonicalHeaderParts {
  switch (subTab) {
    case 'profile':
      return isMs ? makeParts('Profil ', 'Perniagaan') : makeParts('Business ', 'Profile');
    case 'products':
      return isMs ? makeParts('Katalog ', 'Produk') : makeParts('Product ', 'Catalog');
    case 'cashflow':
      return isMs ? makeParts('Rekod Jualan ', 'Harian') : makeParts('Daily Sales ', 'Log');
    case 'vault':
      return isMs ? makeParts('Dokumen ', 'Rasmi') : makeParts('Official ', 'Documents');
    case 'card':
      return isMs ? makeParts('Kad Digital ', 'Perniagaan') : makeParts('Digital Business ', 'Card');
    case 'overview':
    default:
      return isMs ? makeParts('Papan Pemuka ', 'Usahawan') : makeParts('Entrepreneur ', 'Dashboard');
  }
}

export function getAdminHeaderParts(
  subTab: AdminSubTab,
  isMs: boolean
): CanonicalHeaderParts {
  switch (subTab) {
    case 'bookings':
      return isMs ? makeParts('Permohonan ', 'Kiosk') : makeParts('Kiosk ', 'Applications');
    case 'slots':
      return isMs ? makeParts('Pengurusan ', 'Slot Kiosk') : makeParts('Kiosk Slot ', 'Management');
    case 'programs':
      return isMs ? makeParts('Urus Geran & ', 'Program') : makeParts('Manage Grants & ', 'Programs');
    case 'mentors':
      return isMs ? makeParts('Senarai ', 'Panel Mentor') : makeParts('Mentor ', 'Panel');
    case 'events':
      return isMs ? makeParts('Urus Acara & ', 'Karnival') : makeParts('Manage ', 'Events');
    case 'businesses':
      return isMs ? makeParts('Senarai ', 'Usahawan') : makeParts('Registered ', 'Entrepreneurs');
    case 'b2b':
      return isMs ? makeParts('Urus ', 'Pembekal B2B') : makeParts('Manage ', 'B2B Suppliers');
    case 'news':
      return isMs ? makeParts('Urus ', 'Berita Portal') : makeParts('Manage ', 'Portal News');
    case 'users':
      return isMs ? makeParts('Pengurusan ', 'Pengguna') : makeParts('User ', 'Management');
    case 'sync':
      return isMs ? makeParts('Penyelarasan ', 'Data') : makeParts('Data ', 'Sync');
    case 'settings':
      return isMs ? makeParts('Tetapan ', 'Operasi') : makeParts('Portal ', 'Operations');
    case 'queue':
    default:
      return isMs ? makeParts('Papan Pemuka ', 'Pentadbir') : makeParts('Admin ', 'Dashboard');
  }
}

export function getMentorHeaderParts(
  subTab: MentorSubTab,
  isMs: boolean
): CanonicalHeaderParts {
  switch (subTab) {
    case 'sessions':
      return isMs ? makeParts('Sesi ', 'Bimbingan') : makeParts('Advisory ', 'Sessions');
    case 'mentees':
      return isMs ? makeParts('Usahawan ', 'Bimbingan') : makeParts('Assigned ', 'Entrepreneurs');
    case 'logbook':
      return isMs ? makeParts('Rekod Sesi ', 'Bimbingan') : makeParts('Session ', 'Logbook');
    case 'schedule':
      return isMs ? makeParts('Jadual ', 'Bimbingan') : makeParts('Advisory ', 'Schedule');
    case 'readiness':
      return isMs ? makeParts('Semakan ', 'Kelayakan Geran') : makeParts('Grant ', 'Eligibility Check');
    case 'endorsements':
      return isMs ? makeParts('Surat Sokongan ', 'Geran') : makeParts('Grant ', 'Endorsements');
    case 'impact':
      return isMs ? makeParts('Laporan ', 'Bimbingan') : makeParts('Advisory ', 'Report');
    case 'profile':
      return isMs ? makeParts('Profil ', 'Mentor') : makeParts('Mentor ', 'Profile');
    case 'overview':
    default:
      return isMs ? makeParts('Papan Pemuka ', 'Mentor') : makeParts('Mentor ', 'Dashboard');
  }
}

export function resolvePortalPageLabel({
  activeTab,
  role,
  language,
  merchantSubTab = 'overview',
  adminSubTab = 'queue',
  mentorSubTab = 'overview'
}: ResolvePortalLabelParams): string {
  const isMs = language === 'ms';

  switch (activeTab) {
    case 'home':
      if (role === 'admin') return getAdminHeaderParts('queue', isMs).full;
      if (role === 'mentor') return getMentorHeaderParts('overview', isMs).full;
      return getMerchantHeaderParts('overview', isMs).full;
    case 'merchant':
      return getMerchantHeaderParts(merchantSubTab, isMs).full;
    case 'admin':
      return getAdminHeaderParts(adminSubTab, isMs).full;
    case 'mentor':
      return getMentorHeaderParts(mentorSubTab, isMs).full;
    case 'academic':
      if (role === 'admin') {
        return isMs ? 'Pemantauan Kiosk' : 'Kiosk Monitoring';
      }
      return isMs ? 'Kiosk Belia' : 'Youth Kiosks';
    case 'hepa':
      return isMs ? 'Direktori Usahawan' : 'Entrepreneur Directory';
    case 'ceed':
      return isMs ? 'Geran & Program Belia' : 'Youth Grants & Programs';
    case 'mentorship':
      return isMs ? 'Bimbingan Mentor' : 'Mentor Advisory';
    case 'b2b':
      return isMs ? 'Rangkaian Pembekal B2B' : 'B2B Supplier Network';
    case 'events':
      return isMs ? 'Acara & Karnival' : 'Events & Carnivals';
    case 'calculator':
      return isMs ? 'Kalkulator Kelayakan Geran' : 'Grant Eligibility Calculator';
    case 'news':
      return isMs ? 'Berita & Pengumuman' : 'News & Announcements';
    case 'community':
      return isMs ? 'Komuniti Usahawan' : 'Entrepreneur Community';
    case 'settings':
      return isMs ? 'Tetapan Akaun' : 'Account Settings';
    default:
      return isMs ? 'Utama' : 'Home';
  }
}
