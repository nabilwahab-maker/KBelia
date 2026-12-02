import { CommunityCategory, CommunityPost, CommunityReply, KelantanDistrict } from '../types';
import {
  LIFELIKE_COMMUNITY_POSTS,
  LIFELIKE_COMMUNITY_REPLIES
} from './lifelikeSeedDataset';

export const COMMUNITY_CATEGORIES: CommunityCategory[] = [
  'Soal Jawab Geran',
  'Operasi Kapsul',
  'Pemasaran & Jualan',
  'Lesen & SSM',
  'Jaringan Daerah'
];

export const COMMUNITY_DISTRICTS: KelantanDistrict[] = [
  'Kota Bharu',
  'Bachok',
  'Pasir Mas',
  'Tumpat',
  'Tanah Merah',
  'Machang',
  'Pasir Puteh',
  'Kuala Krai',
  'Gua Musang',
  'Jeli'
];

export const INITIAL_COMMUNITY_POSTS: CommunityPost[] = LIFELIKE_COMMUNITY_POSTS;

export const INITIAL_COMMUNITY_REPLIES: CommunityReply[] = LIFELIKE_COMMUNITY_REPLIES;
