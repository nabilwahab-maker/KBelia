import { NewsCategory, PortalNews } from '../types';
import {
  cleanBatikCantingImg,
  cleanBazarKomunitiImg,
  cleanKopiNissemImg,
  cleanKrafArtisanImg,
  cleanMaduKelulutImg,
  kioskKosongPameranPopupImg,
  kioskKosongRetailFnbImg,
  kioskKosongServisInfoImg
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
  { label: 'Hab Bazar Usahawan Belia', url: cleanBazarKomunitiImg },
  { label: 'Batik & Kraf Belia', url: cleanBatikCantingImg },
  { label: 'Kraf Anyaman Tradisional', url: cleanKrafArtisanImg },
  { label: 'Produk Kopi & Pastri Lokal', url: cleanKopiNissemImg },
  { label: 'Agrotek Madu Kelulut', url: cleanMaduKelulutImg }
];

export const INITIAL_PORTAL_NEWS: PortalNews[] = LIFELIKE_PORTAL_NEWS;
