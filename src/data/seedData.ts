import { BusinessListing, CapsuleSlot, ProductItem, YouthProgram } from '../types';
import {
  LIFELIKE_BUSINESSES,
  LIFELIKE_CAPSULE_SLOTS,
  LIFELIKE_PRODUCTS,
  LIFELIKE_PROGRAMS
} from './lifelikeSeedDataset';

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

export const INITIAL_CAPSULE_SLOTS: CapsuleSlot[] = LIFELIKE_CAPSULE_SLOTS;

export const INITIAL_BUSINESSES: BusinessListing[] = LIFELIKE_BUSINESSES;

export const INITIAL_PRODUCTS: ProductItem[] = LIFELIKE_PRODUCTS;

export const INITIAL_PROGRAMS: YouthProgram[] = LIFELIKE_PROGRAMS;
