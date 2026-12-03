import { NewsCategory, PortalNews } from '../types';
import {
  batikCantingHidupImg,
  kioskKosongPameranPopupImg,
  kioskKosongRetailFnbImg,
  kioskKosongServisInfoImg,
  kopiNissemHidupImg,
  maduKelulutHidupImg
} from '../utils/visualAssets';
import { LIFELIKE_PORTAL_NEWS } from './lifelikeSeedDataset';

export const NEWS_CATEGORIES: NewsCategory[] = [
  'Pengumuman',
  'Geran & Dana',
  'Program & Acara',
  'Kapsul Niaga',
  'Info Terkini'
];

export const NEWS_IMAGE_PRESETS: { label: string; url: string }[] = [
  { label: 'Kiosk Retail & F&B (Kosong)', url: kioskKosongRetailFnbImg },
  { label: 'Kiosk Servis & Digital (Kosong)', url: kioskKosongServisInfoImg },
  { label: 'Kiosk Pameran Pop-up (Kosong)', url: kioskKosongPameranPopupImg },
  { label: 'Mercu Tanda Kelantan', url: '/assets/generated/banner_kelantan_landmark_1793924253242.jpg' },
  { label: 'Batik & Kraf Belia', url: batikCantingHidupImg },
  { label: 'Produk Kopi & Pastri Lokal', url: kopiNissemHidupImg },
  { label: 'Agrotek Madu Kelulut', url: maduKelulutHidupImg }
];

export const INITIAL_PORTAL_NEWS: PortalNews[] = LIFELIKE_PORTAL_NEWS;
