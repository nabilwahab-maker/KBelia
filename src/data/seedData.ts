import { BusinessListing, CapsuleSlot, ProductItem, YouthProgram } from '../types';
import {
  LIFELIKE_BUSINESSES,
  LIFELIKE_CAPSULE_SLOTS,
  LIFELIKE_PRODUCTS,
  LIFELIKE_PROGRAMS
} from './lifelikeSeedDataset';

export const LEGACY_CAPSULE_NAME_BY_ID: Record<string, string> = {
  'cap-umk-01': 'Kiosk Kafe Bachok 01',
  'cap-kb-01': 'Kiosk Pameran Sentral 01',
  'cap-jeli-01': 'Kiosk Agro Jeli 01',
  'cap-tumpat-01': 'Kiosk Pameran Tumpat 01',
  'cap-kb-02': 'Kiosk Digital Sentral 02',
  'cap-pm-01': 'Kiosk Kulinari Pasir Mas 01',
  'cap-kb-03': 'Kiosk Kulinari Kerian 03',
  'cap-kb-04': 'Kiosk Dapur Kerian 04',
  'cap-bch-02': 'Kiosk Servis Bachok 02',
  'cap-bch-03': 'Kiosk Pantai Irama 03',
  'cap-pp-01': 'Kiosk Runcit Tok Bali 01',
  'cap-pp-02': 'Kiosk Info Pasir Puteh 02',
  'cap-tm-01': 'Kiosk Pameran Tanah Merah 01',
  'cap-mcg-01': 'Kiosk Pameran Machang 01',
  'cap-kk-01': 'Kiosk Kafe Kuala Krai 01',
  'cap-gm-01': 'Kiosk Agro Gua Musang 01',
  'cap-pm-02': 'Kiosk Runcit Pasir Mas 02',
  'cap-tumpat-02': 'Kiosk Kraf Wakaf Bharu 02'
};

export const LEGACY_CAPSULE_NAME_MAP: Record<string, string> = {
  'kiosk inkubator f&b a1': 'Kiosk Kafe Bachok 01',
  'kiosk belia kb sentral b1': 'Kiosk Pameran Sentral 01',
  'kiosk agrotek & produk lokal c1': 'Kiosk Agro Jeli 01',
  'kiosk kraf & batik tumpat t1': 'Kiosk Pameran Tumpat 01',
  'kiosk kreatif & digital kb b2': 'Kiosk Digital Sentral 02',
  'kiosk makanan tradisi pasir mas p1': 'Kiosk Kulinari Pasir Mas 01',
  'kapsul niaga belia bachok 01': 'Kiosk Kafe Bachok 01',
  'kapsul niaga belia kota bharu 01': 'Kiosk Pameran Sentral 01',
  'kapsul niaga belia jeli 01': 'Kiosk Agro Jeli 01',
  'kapsul niaga belia tumpat 01': 'Kiosk Pameran Tumpat 01',
  'kapsul niaga belia kota bharu 02': 'Kiosk Digital Sentral 02',
  'kapsul niaga belia pasir mas 01': 'Kiosk Kulinari Pasir Mas 01',
  'kapsul niaga belia kota bharu 03': 'Kiosk Kulinari Kerian 03',
  'kapsul niaga belia kota bharu 04': 'Kiosk Dapur Kerian 04',
  'kapsul niaga belia bachok 02': 'Kiosk Servis Bachok 02',
  'kapsul niaga belia bachok 03': 'Kiosk Pantai Irama 03',
  'kapsul niaga belia pasir puteh 01': 'Kiosk Runcit Tok Bali 01',
  'kapsul niaga belia pasir puteh 02': 'Kiosk Info Pasir Puteh 02',
  'kapsul niaga belia tanah merah 01': 'Kiosk Pameran Tanah Merah 01',
  'kapsul niaga belia machang 01': 'Kiosk Pameran Machang 01',
  'kapsul niaga belia kuala krai 01': 'Kiosk Kafe Kuala Krai 01',
  'kapsul niaga belia gua musang 01': 'Kiosk Agro Gua Musang 01',
  'kapsul niaga belia pasir mas 02': 'Kiosk Runcit Pasir Mas 02',
  'kapsul niaga belia tumpat 02': 'Kiosk Kraf Wakaf Bharu 02'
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
    return (slotIdOrCode && LEGACY_CAPSULE_NAME_BY_ID[slotIdOrCode]) || 'Kiosk Niaga Belia';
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

export const INITIAL_CAPSULE_SLOTS: CapsuleSlot[] = LIFELIKE_CAPSULE_SLOTS;

export const INITIAL_BUSINESSES: BusinessListing[] = LIFELIKE_BUSINESSES;

export const INITIAL_PRODUCTS: ProductItem[] = LIFELIKE_PRODUCTS;

export const INITIAL_PROGRAMS: YouthProgram[] = LIFELIKE_PROGRAMS;
