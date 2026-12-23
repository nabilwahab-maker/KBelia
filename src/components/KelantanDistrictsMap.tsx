import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  AdvancedMarkerAnchorPoint,
  InfoWindow,
  CollisionBehavior,
  useAdvancedMarkerRef,
  useMap,
  useApiLoadingStatus,
  APILoadingStatus
} from '@vis.gl/react-google-maps';
import {
  MapPin,
  ArrowRight,
  Plus,
  Minus,
  RotateCcw,
  ExternalLink,
  AlertTriangle,
  Loader2,
  Layers,
  ChevronDown,
  Check,
  Store
} from 'lucide-react';
import { KelantanDistrict, CapsuleSlot } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { getDashboardRole, getRoleTheme } from '../utils/roleTheme';
import { ReferenceTableToolbar } from './ReferenceTableKit';
import {
  DEFAULT_SORT_VALUE,
  buildStandardSortOptions,
  getModifiedTimestamp,
  sortRecords
} from '../utils/sortUtils';
import { localizeSlotDisplay } from '../utils/i18nHelpers';
import { PortalImage } from './PortalImage';
import { resolveSlotImage } from '../utils/visualAssets';

interface KelantanDistrictsMapProps {
  slots: CapsuleSlot[];
  selectedDistrict: KelantanDistrict;
  onSelectDistrict: (district: KelantanDistrict) => void;
  onOpenBookingForDistrict?: (district: KelantanDistrict, slot?: CapsuleSlot) => void;
  onSelectSlot?: (slot: CapsuleSlot) => void;
  hasActiveBooking?: boolean;
  onGoToManageBooking?: () => void;
}

interface DistrictGeoData {
  district: Exclude<KelantanDistrict, 'Semua Jajahan'>;
  code: string;
  name: string;
  tagline: string;
  lat: number;
  lng: number;
  popularNiche: string;
  terrainType: 'urban' | 'green' | 'coastal';
  mainHubName: string;
}

const KELANTAN_DEFAULT_CENTER = { lat: 5.58, lng: 102.14 };
const KELANTAN_DEFAULT_ZOOM = 8;

// Grounded Kelantan kiosk hub coordinates for the 10 districts
const KELANTAN_DISTRICTS: DistrictGeoData[] = [
  {
    district: 'Tumpat',
    code: 'TPT',
    name: 'Tumpat',
    tagline: 'Zon Pesisir & Warisan Kraf Kelantan',
    popularNiche: 'Makanan Laut, Kraftangan & Dodol',
    lat: 6.2244,
    lng: 102.1319,
    terrainType: 'coastal',
    mainHubName: 'Hub Kraf & Budaya Tumpat (Pantai Sri Tujoh)'
  },
  {
    district: 'Kota Bharu',
    code: 'KBR',
    name: 'Kota Bharu',
    tagline: 'Pusat Pentadbiran & Perdagangan Komersial',
    popularNiche: 'Makanan & Minuman Moden, Butik Batik & Kafe Kiosk',
    lat: 6.1254,
    lng: 102.2386,
    terrainType: 'urban',
    mainHubName: 'Pusat Transformasi Belia Kota Bharu (Kota Bharu Sentral)'
  },
  {
    district: 'Bachok',
    code: 'BCK',
    name: 'Bachok',
    tagline: 'Hab Usahawan Bachok & Eko-Pelancongan',
    popularNiche: 'Servis Komuniti, Percetakan & Kopi Artisan',
    lat: 6.0094,
    lng: 102.4169,
    terrainType: 'coastal',
    mainHubName: 'Hab Usahawan Bachok (Zon Keusahawanan)'
  },
  {
    district: 'Pasir Mas',
    code: 'PMS',
    name: 'Pasir Mas',
    tagline: 'Hab Niaga Sempadan & Pasar Tradisi',
    popularNiche: 'Kain Ela, Runcit Borong & Bakeri',
    lat: 6.0425,
    lng: 102.1422,
    terrainType: 'urban',
    mainHubName: 'Hub Niaga Belia Bandar Pasir Mas'
  },
  {
    district: 'Pasir Puteh',
    code: 'PPH',
    name: 'Pasir Puteh',
    tagline: 'Hab Industri Nelayan, Agropreneur & Sempadan Terengganu',
    popularNiche: 'Keropok Lekor, Produk Sejukbeku & Baja',
    lat: 5.8935,
    lng: 102.4785,
    terrainType: 'green',
    mainHubName: 'Hab Agromart Tok Bali'
  },
  {
    district: 'Machang',
    code: 'MCH',
    name: 'Machang',
    tagline: 'Pusat Pengajian Tinggi & Komuniti Setempat',
    popularNiche: 'Peralatan Belajar, Makanan, Minuman & Gajet',
    lat: 5.7647,
    lng: 102.2156,
    terrainType: 'green',
    mainHubName: 'Hab Usahawan Siswa Machang'
  },
  {
    district: 'Tanah Merah',
    code: 'TMR',
    name: 'Tanah Merah',
    tagline: 'Zon Bebas Cukai & Transit Komersial',
    popularNiche: 'Pakaian Sukan, Aksesori Kereta & Logistik',
    lat: 5.8083,
    lng: 102.1497,
    terrainType: 'urban',
    mainHubName: 'Hab Niaga Transit Tanah Merah'
  },
  {
    district: 'Jeli',
    code: 'JLI',
    name: 'Jeli',
    tagline: 'Hab Usahawan Jeli & Eko-Teknologi Banjaran Titiwangsa',
    popularNiche: 'Produk Eko-Herba, Madu Kelulut & Servis Digital',
    lat: 5.7445,
    lng: 101.8697,
    terrainType: 'green',
    mainHubName: 'Hab Usahawan Jeli (Zon Komuniti)'
  },
  {
    district: 'Kuala Krai',
    code: 'KKR',
    name: 'Kuala Krai',
    tagline: 'Hab Agrotek, Perkayuan & Pertemuan Sungai Kelantan',
    popularNiche: 'Pertanian Cendawan, Bengkel Membaiki & Runcit',
    lat: 5.5308,
    lng: 102.2019,
    terrainType: 'green',
    mainHubName: 'Hab Agrotek Kuala Krai'
  },
  {
    district: 'Gua Musang',
    code: 'GMS',
    name: 'Gua Musang',
    tagline: 'Gerbang Selatan, Agropreneur Ladang Luas & Pelancongan Gua',
    popularNiche: 'Agro Buah-buahan, Kembara Gua & Minuman Segar',
    lat: 4.8842,
    lng: 101.9647,
    terrainType: 'green',
    mainHubName: 'Hab Komersial Bandar Gua Musang'
  }
];

const HUB_NAME_EN_MAP: Record<string, string> = {
  TPT: 'Tumpat Craft & Culture Hub (Pantai Sri Tujoh)',
  KBR: 'Kota Bharu Youth Transformation Center (Kota Bharu Sentral)',
  BCK: 'Bachok Entrepreneur Hub (Entrepreneurship Zone)',
  PMS: 'Pasir Mas Town Youth Business Hub',
  PPH: 'Tok Bali Agromart Hub',
  MCH: 'Machang Student Entrepreneur Hub',
  TMR: 'Tanah Merah Transit Business Hub',
  JLI: 'Jeli Entrepreneur Hub (Community Zone)',
  KKR: 'Kuala Krai Agrotech Hub',
  GMS: 'Gua Musang Town Commercial Hub'
};

const getHubDisplayName = (geo: DistrictGeoData, isEn: boolean): string =>
  isEn ? HUB_NAME_EN_MAP[geo.code] || geo.mainHubName : geo.mainHubName;

interface DistrictStats {
  total: number;
  available: number;
  occupied: number;
  reservedOrMaintenance: number;
  minMonthlyRate: number;
  latestModifiedMs: number;
  districtSlots: CapsuleSlot[];
}

interface HubMarkerProps {
  geo: DistrictGeoData;
  stats: DistrictStats;
  markerIndex: number;
  isSelected: boolean;
  isInfoOpen: boolean;
  selectedSlotId: string | null;
  zIndex: number;
  onSelect: (district: KelantanDistrict) => void;
  onHoverChange: (district: KelantanDistrict | null) => void;
  onCloseInfo: () => void;
  onSelectSlotFromMap: (district: KelantanDistrict, slot: CapsuleSlot) => void;
}

const HubAdvancedMarker: React.FC<HubMarkerProps> = ({
  geo,
  stats,
  markerIndex,
  isSelected,
  isInfoOpen,
  selectedSlotId,
  zIndex,
  onSelect,
  onHoverChange,
  onCloseInfo,
  onSelectSlotFromMap
}) => {
  const { language } = useLanguage();
  const isEn = language === 'en';
  const [markerRef, marker] = useAdvancedMarkerRef();
  const availableSlots = stats.districtSlots.filter((s) => s.status === 'available');
  const visibleMapSlots = availableSlots.slice(0, 3);
  const hubLabel = getHubDisplayName(geo, isEn);

  const pinFill = isSelected ? '#EA4335' : '#059669';
  const pinInnerStroke = isSelected ? '#B31412' : '#047857';
  const basePulseDelay = -(markerIndex % 5) * 0.45;
  const secondaryDelay = basePulseDelay - (isSelected ? 0.97 : 1.2);
  const availableLabel = `${stats.available} ${isEn ? 'available' : 'tersedia'}`;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: geo.lat, lng: geo.lng }}
        anchorPoint={AdvancedMarkerAnchorPoint.BOTTOM}
        zIndex={zIndex}
        title={`${hubLabel} (${availableLabel})`}
        collisionBehavior={
          isSelected
            ? CollisionBehavior.REQUIRED
            : CollisionBehavior.OPTIONAL_AND_HIDES_LOWER_PRIORITY
        }
        onClick={() => onSelect(geo.district)}
      >
        <button
          type="button"
          className={`kbelia-hub-marker${isSelected ? ' kbelia-hub-marker--selected' : ''}`}
          aria-label={`${geo.name} — ${availableLabel}`}
          onMouseEnter={() => onHoverChange(geo.district)}
          onMouseLeave={() => onHoverChange(null)}
          onFocus={() => onHoverChange(geo.district)}
          onBlur={() => onHoverChange(null)}
        >
          {/* Floating Hover Hub Tooltip (hidden when InfoWindow is open) */}
          {!isInfoOpen && (
            <span className="kbelia-hub-tooltip" aria-hidden="true">
              <span>{geo.name}</span>
              <span className="mx-1.5 opacity-35">·</span>
              <span className={isSelected ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'}>
                {availableLabel}
              </span>
            </span>
          )}

          {/* Concentric Pulsing Radar Rings at Pin Tip */}
          <span className="kbelia-hub-pulse-layer" aria-hidden="true">
            <span
              className={`kbelia-hub-pulse-ring${isSelected ? ' kbelia-hub-pulse-ring--selected' : ''}`}
              style={{ animationDelay: `${basePulseDelay.toFixed(2)}s` }}
            />
            <span
              className={`kbelia-hub-pulse-ring${isSelected ? ' kbelia-hub-pulse-ring--selected' : ''}`}
              style={{ animationDelay: `${secondaryDelay.toFixed(2)}s` }}
            />
          </span>

          {/* Ground Contact Shadow */}
          <span className="kbelia-hub-pin-shadow" aria-hidden="true" />

          {/* Modern Teardrop Kiosk Pin Body */}
          <span className="kbelia-hub-pin-wrap" aria-hidden="true">
            <svg
              viewBox="0 0 40 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="kbelia-hub-pin-svg"
            >
              <path
                d="M20 46.5C20 46.5 36.5 30.8 36.5 18.2C36.5 9.087 29.113 1.7 20 1.7C10.887 1.7 3.5 9.087 3.5 18.2C3.5 30.8 20 46.5 20 46.5Z"
                fill={pinFill}
                stroke="#FFFFFF"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              <path
                d="M20 44.3C20 44.3 34.9 29.9 34.9 18.2C34.9 9.97 28.23 3.3 20 3.3C11.77 3.3 5.1 9.97 5.1 18.2C5.1 29.9 20 44.3 20 44.3Z"
                stroke={pinInnerStroke}
                strokeWidth="0.9"
                strokeOpacity="0.45"
                strokeLinejoin="round"
              />
              <circle cx="20" cy="18.2" r="10.2" fill="#FFFFFF" fillOpacity="0.16" />
            </svg>

            {/* Centered Storefront Kiosk Icon */}
            <Store
              className="absolute left-1/2 top-[15px] -translate-x-1/2 w-[17px] h-[17px] text-white drop-shadow-xs pointer-events-none"
              strokeWidth={2.25}
            />

            {/* Crisp Top-Right Unit Count Badge */}
            <span className="kbelia-hub-pin-badge">
              {stats.available}
            </span>
          </span>
        </button>
      </AdvancedMarker>

      {isInfoOpen && marker && (
        <InfoWindow
          anchor={marker}
          pixelOffset={[0, -56]}
          maxWidth={290}
          onCloseClick={onCloseInfo}
        >
          <div className="p-1 text-slate-900 space-y-2 min-w-[230px]">
            <div>
              <div className="text-xs font-bold text-blue-700">
                {geo.name}
              </div>
              <h4 className="text-sm font-bold text-slate-900 leading-snug mt-0.5">
                {hubLabel}
              </h4>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 tabular-nums">
              <span>
                <strong className="text-emerald-700">{stats.available}</strong>{' '}
                {isEn ? 'available' : 'tersedia'}
              </span>
              <span className="font-bold text-slate-800">
                RM {stats.minMonthlyRate} {isEn ? '/ mo' : '/ bln'}
              </span>
            </div>

            {visibleMapSlots.length > 0 ? (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden bg-white">
                {visibleMapSlots.map((slot, index) => {
                  const displaySlot = localizeSlotDisplay(slot, language);
                  const isSlotActive =
                    isSelected &&
                    (selectedSlotId ? selectedSlotId === slot.id : index === 0);
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => onSelectSlotFromMap(geo.district, slot)}
                      className={`w-full px-2.5 py-2 text-left flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                        isSlotActive
                          ? 'bg-blue-50 text-blue-800 font-semibold'
                          : 'text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <span className="truncate font-mono font-bold tabular-nums">
                        {slot.code}
                      </span>
                      <span className="truncate flex-1 text-slate-700 font-medium">
                        {displaySlot.name}
                      </span>
                      <span className="shrink-0 font-bold tabular-nums text-slate-900">
                        RM {slot.monthlyRate}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="text-xs text-slate-500 px-1 py-0.5">
                {isEn ? 'No available units' : 'Tiada unit tersedia'}
              </div>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
};

const MapCameraController: React.FC<{
  visibleDistricts: DistrictGeoData[];
  selectedDistrict: KelantanDistrict;
  resetSignal: number;
  zoomStepSignal: { delta: number; seq: number } | null;
}> = ({ visibleDistricts, selectedDistrict, resetSignal, zoomStepSignal }) => {
  const map = useMap();

  const fitVisibleHubs = useCallback(() => {
    if (!map) return;
    if (visibleDistricts.length === 0) {
      map.setCenter(KELANTAN_DEFAULT_CENTER);
      map.setZoom(KELANTAN_DEFAULT_ZOOM);
      return;
    }
    if (visibleDistricts.length === 1) {
      const only = visibleDistricts[0];
      map.panTo({ lat: only.lat, lng: only.lng });
      map.setZoom(12);
      return;
    }
    if (typeof google === 'undefined' || !google.maps?.LatLngBounds) return;
    const bounds = new google.maps.LatLngBounds();
    visibleDistricts.forEach((d) => bounds.extend({ lat: d.lat, lng: d.lng }));
    map.fitBounds(bounds, { top: 68, right: 48, bottom: 48, left: 48 });
  }, [map, visibleDistricts]);

  useEffect(() => {
    if (!map) return;
    if (selectedDistrict === 'Semua Jajahan') {
      fitVisibleHubs();
      return;
    }
    const target = visibleDistricts.find((d) => d.district === selectedDistrict);
    if (target) {
      map.panTo({ lat: target.lat, lng: target.lng });
      const currentZoom = map.getZoom() ?? KELANTAN_DEFAULT_ZOOM;
      if (currentZoom < 11) {
        map.setZoom(12);
      }
      return;
    }
    fitVisibleHubs();
  }, [map, selectedDistrict, visibleDistricts, fitVisibleHubs]);

  useEffect(() => {
    if (!map || resetSignal === 0) return;
    fitVisibleHubs();
  }, [map, resetSignal, fitVisibleHubs]);

  useEffect(() => {
    if (!map || !zoomStepSignal) return;
    const current = map.getZoom() ?? KELANTAN_DEFAULT_ZOOM;
    const next = Math.min(18, Math.max(7, current + zoomStepSignal.delta));
    map.setZoom(next);
  }, [map, zoomStepSignal]);

  return null;
};

interface LiveMapCanvasProps {
  mapTypeId: 'roadmap' | 'terrain' | 'hybrid';
  visibleDistricts: DistrictGeoData[];
  selectedDistrict: KelantanDistrict;
  infoWindowDistrict: KelantanDistrict | null;
  selectedSlotId: string | null;
  districtStatsMap: Record<string, DistrictStats>;
  resetSignal: number;
  zoomStepSignal: { delta: number; seq: number } | null;
  onMarkerSelect: (district: KelantanDistrict) => void;
  onCloseInfo: () => void;
  onSelectSlotFromMap: (district: KelantanDistrict, slot: CapsuleSlot) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onSwitchToGrid: () => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

const LiveMapCanvas: React.FC<LiveMapCanvasProps> = ({
  mapTypeId,
  visibleDistricts,
  selectedDistrict,
  infoWindowDistrict,
  selectedSlotId,
  districtStatsMap,
  resetSignal,
  zoomStepSignal,
  onMarkerSelect,
  onCloseInfo,
  onSelectSlotFromMap,
  onZoomIn,
  onZoomOut,
  onResetView,
  onSwitchToGrid,
  hasActiveFilters,
  onResetFilters
}) => {
  const { isAdmin, isMentor } = useAuth();
  const { language } = useLanguage();
  const isEn = language === 'en';
  const roleTheme = getRoleTheme(getDashboardRole(isAdmin, isMentor));
  const apiStatus = useApiLoadingStatus();
  const [mapLoadTimedOut, setMapLoadTimedOut] = useState(false);
  const [mapRetrySeed, setMapRetrySeed] = useState(0);
  const [hoveredDistrict, setHoveredDistrict] = useState<KelantanDistrict | null>(null);

  useEffect(() => {
    if (apiStatus === APILoadingStatus.LOADED) {
      setMapLoadTimedOut(false);
      return;
    }
    if (apiStatus === APILoadingStatus.FAILED || apiStatus === APILoadingStatus.AUTH_FAILURE) {
      return;
    }
    const timer = window.setTimeout(() => {
      setMapLoadTimedOut(true);
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [apiStatus, mapRetrySeed]);

  const sortedDistricts = useMemo(
    () => [...visibleDistricts].sort((a, b) => b.lat - a.lat),
    [visibleDistricts]
  );

  if (
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE ||
    (mapLoadTimedOut && apiStatus !== APILoadingStatus.LOADED)
  ) {
    return (
      <div className="w-full h-[460px] sm:h-[520px] flex flex-col items-center justify-center p-6 text-center bg-slate-50 dark:bg-slate-900 gap-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div className="max-w-md space-y-1">
          <h4 className="text-base font-bold text-black dark:text-white">
            {isEn
              ? 'Live Map Failed to Load'
              : 'Paparan Peta Langsung Tidak Dapat Dimuatkan'}
          </h4>
          <p className="text-sm text-black/75 dark:text-white/80">
            {isEn
              ? 'The interactive map service timed out or could not be reached. Retry loading the map or switch to district list mode.'
              : 'Perkhidmatan peta interaktif gagal disambungkan atau tamat masa. Cuba muat semula peta atau tukar ke mod senarai jajahan.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setMapLoadTimedOut(false);
              setMapRetrySeed((s) => s + 1);
            }}
            className={`px-4 py-2 text-sm inline-flex items-center gap-1.5 ${roleTheme.primaryButtonClass}`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isEn ? 'Retry' : 'Cuba Semula'}</span>
          </button>
          <button
            type="button"
            onClick={onSwitchToGrid}
            className={`px-4 py-2 text-sm ${roleTheme.secondaryButtonClass}`}
          >
            {isEn ? 'List Mode' : 'Mod Senarai'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div key={mapRetrySeed} className="relative w-full h-[460px] sm:h-[520px]">
      {apiStatus !== APILoadingStatus.LOADED && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-100/80 dark:bg-slate-900/80 backdrop-blur-xs pointer-events-none">
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 shadow-sm text-sm font-bold text-black dark:text-white">
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            <span>{isEn ? 'Loading map...' : 'Memuatkan peta...'}</span>
          </div>
        </div>
      )}

      {/* Floating Zoom & Reset Controls */}
      <div className="absolute bottom-24 right-3 z-20 flex flex-col gap-2">
        <button
          type="button"
          onClick={onZoomIn}
          title={isEn ? 'Zoom In' : 'Zum Masuk'}
          aria-label={isEn ? 'Zoom In' : 'Zum Masuk'}
          className="kbelia-hit-target w-9 h-9 rounded-xl bg-white/95 dark:bg-zinc-900/95 hover:bg-slate-50 dark:hover:bg-zinc-800 text-black dark:text-white shadow-xs border border-slate-200 dark:border-zinc-700 flex items-center justify-center transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onZoomOut}
          title={isEn ? 'Zoom Out' : 'Zum Keluar'}
          aria-label={isEn ? 'Zoom Out' : 'Zum Keluar'}
          className="kbelia-hit-target w-9 h-9 rounded-xl bg-white/95 dark:bg-zinc-900/95 hover:bg-slate-50 dark:hover:bg-zinc-800 text-black dark:text-white shadow-xs border border-slate-200 dark:border-zinc-700 flex items-center justify-center transition-colors cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onResetView}
          title={isEn ? 'Reset Kelantan View' : 'Pusat Peta Seluruh Kelantan'}
          aria-label={isEn ? 'Reset Kelantan View' : 'Pusat Peta Seluruh Kelantan'}
          className="kbelia-hit-target w-9 h-9 rounded-xl bg-white/95 dark:bg-zinc-900/95 hover:bg-slate-50 dark:hover:bg-zinc-800 text-black dark:text-white shadow-xs border border-slate-200 dark:border-zinc-700 flex items-center justify-center transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {apiStatus === APILoadingStatus.LOADED && sortedDistricts.length === 0 && (
        <div className="absolute inset-0 z-10 flex items-center justify-center p-4 pointer-events-none">
          <div className="pointer-events-auto max-w-xs w-full rounded-2xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xs border border-slate-200 dark:border-zinc-700 shadow-lg p-5 text-center space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
              <Store className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-black dark:text-white">
                {isEn ? 'No Available Hubs Found' : 'Tiada Hab Tersedia Ditemui'}
              </h4>
              <p className="text-xs text-black/65 dark:text-white/70">
                {isEn
                  ? 'Only hubs with available units are shown on the map.'
                  : 'Hanya hab yang mempunyai unit tersedia dipaparkan pada peta.'}
              </p>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className={`px-3.5 py-1.5 text-xs ${roleTheme.primaryButtonClass}`}
              >
                {isEn ? 'Reset Filters' : 'Reset Penapis'}
              </button>
            )}
          </div>
        </div>
      )}

      <GoogleMap
        mapId="DEMO_MAP_ID"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        defaultCenter={KELANTAN_DEFAULT_CENTER}
        defaultZoom={KELANTAN_DEFAULT_ZOOM}
        mapTypeId={mapTypeId}
        gestureHandling="greedy"
        mapTypeControl={false}
        streetViewControl={false}
        fullscreenControl={true}
        zoomControl={false}
        style={{ width: '100%', height: '100%' }}
      >
        <MapCameraController
          visibleDistricts={sortedDistricts}
          selectedDistrict={selectedDistrict}
          resetSignal={resetSignal}
          zoomStepSignal={zoomStepSignal}
        />

        {sortedDistricts.map((geo, idx) => {
          const isSelected = selectedDistrict === geo.district;
          const isHovered = hoveredDistrict === geo.district;
          const stats = districtStatsMap[geo.district];
          return (
            <HubAdvancedMarker
              key={geo.code}
              geo={geo}
              stats={stats}
              markerIndex={idx}
              isSelected={isSelected}
              isInfoOpen={infoWindowDistrict === geo.district}
              selectedSlotId={selectedSlotId}
              zIndex={isSelected ? 1000 : isHovered ? 999 : idx + 1}
              onSelect={onMarkerSelect}
              onHoverChange={setHoveredDistrict}
              onCloseInfo={onCloseInfo}
              onSelectSlotFromMap={onSelectSlotFromMap}
            />
          );
        })}
      </GoogleMap>
    </div>
  );
};

export const KelantanDistrictsMap: React.FC<KelantanDistrictsMapProps> = ({
  slots,
  selectedDistrict,
  onSelectDistrict,
  onOpenBookingForDistrict,
  onSelectSlot,
  hasActiveBooking = false,
  onGoToManageBooking
}) => {
  const { language } = useLanguage();
  const { isAdmin, isMentor } = useAuth();
  const roleTheme = getRoleTheme(getDashboardRole(isAdmin, isMentor));
  const isEn = language === 'en';
  const [viewMode, setViewMode] = useState<'map' | 'grid'>('map');
  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'terrain' | 'hybrid'>('roadmap');
  const [searchDistrictQuery, setSearchDistrictQuery] = useState('');
  const [selectedTerrain, setSelectedTerrain] = useState<'all' | 'urban' | 'coastal' | 'green'>('all');
  const [sortBy, setSortBy] = useState<string>(DEFAULT_SORT_VALUE);
  const [infoWindowDistrict, setInfoWindowDistrict] = useState<KelantanDistrict | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [zoomStepSignal, setZoomStepSignal] = useState<{ delta: number; seq: number } | null>(null);
  const [isViewMenuOpen, setIsViewMenuOpen] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const viewMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isViewMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (viewMenuRef.current && !viewMenuRef.current.contains(e.target as Node)) {
        setIsViewMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsViewMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isViewMenuOpen]);

  const mapsApiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';

  // Compute live statistics per district from real slots array
  const districtStatsMap = useMemo(() => {
    const record: Record<string, DistrictStats> = {};
    KELANTAN_DISTRICTS.forEach((geo) => {
      const districtSlots = (slots || []).filter((s) => s.district === geo.district);
      const available = districtSlots.filter((s) => s.status === 'available').length;
      const occupied = districtSlots.filter((s) => s.status === 'occupied').length;
      const reservedOrMaintenance = districtSlots.filter(
        (s) => s.status === 'reserved' || s.status === 'maintenance'
      ).length;
      const rates = districtSlots
        .map((s) => Number(s.monthlyRate))
        .filter((r) => Number.isFinite(r) && r > 0);
      const minMonthlyRate = rates.length > 0 ? Math.min(...rates) : 150;
      const latestModifiedMs = districtSlots.reduce(
        (maxMs, slot) => Math.max(maxMs, getModifiedTimestamp(slot)),
        0
      );

      record[geo.district] = {
        total: districtSlots.length,
        available,
        occupied,
        reservedOrMaintenance,
        minMonthlyRate,
        latestModifiedMs,
        districtSlots
      };
    });
    return record;
  }, [slots]);

  const mapSortOptions = useMemo(
    () =>
      buildStandardSortOptions(
        [
          {
            value: 'available_desc',
            label: isEn ? 'Available Units (Most)' : 'Kekosongan Unit (Terbanyak)'
          },
          {
            value: 'rate_asc',
            label: isEn ? 'Starting Rent (Lowest)' : 'Kadar Sewa (Terendah)'
          }
        ],
        isEn
      ),
    [isEn]
  );

  // Only hubs with available units (available > 0) are shown on the map and hub list
  const availableHubDistricts = useMemo(
    () => KELANTAN_DISTRICTS.filter((d) => districtStatsMap[d.district].available > 0),
    [districtStatsMap]
  );

  // Available districts matching search query and area zone (for map markers & list view)
  const visibleMapDistricts = useMemo(() => {
    const q = searchDistrictQuery.trim().toLowerCase();
    const filtered = availableHubDistricts.filter((d) => {
      const matchesSearch =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.mainHubName.toLowerCase().includes(q) ||
        d.tagline.toLowerCase().includes(q) ||
        d.popularNiche.toLowerCase().includes(q);

      const matchesTerrain =
        selectedTerrain === 'all' || d.terrainType === selectedTerrain;

      return matchesSearch && matchesTerrain;
    });

    return sortRecords(filtered, {
      sortBy,
      getName: (d) => d.name,
      getModified: (d) => districtStatsMap[d.district]?.latestModifiedMs || 0,
      customCompare: (a, b, mode) => {
        const statsA = districtStatsMap[a.district];
        const statsB = districtStatsMap[b.district];
        if (mode === 'available_desc') return statsB.available - statsA.available;
        if (mode === 'rate_asc') return statsA.minMonthlyRate - statsB.minMonthlyRate;
        return null;
      }
    });
  }, [availableHubDistricts, searchDistrictQuery, selectedTerrain, districtStatsMap, sortBy]);

  // Districts displayed in Grid/List view (also respects explicit district filter)
  const visibleGridDistricts = useMemo(() => {
    if (selectedDistrict === 'Semua Jajahan') return visibleMapDistricts;
    const matched = visibleMapDistricts.filter((d) => d.district === selectedDistrict);
    return matched.length > 0 ? matched : visibleMapDistricts;
  }, [visibleMapDistricts, selectedDistrict]);

  const effectiveSelectedDistrict = useMemo<KelantanDistrict>(() => {
    if (
      selectedDistrict !== 'Semua Jajahan' &&
      visibleMapDistricts.some((d) => d.district === selectedDistrict)
    ) {
      return selectedDistrict;
    }
    return 'Semua Jajahan';
  }, [selectedDistrict, visibleMapDistricts]);

  const activeDistrictData = useMemo<DistrictGeoData | null>(() => {
    if (visibleMapDistricts.length === 0) return null;
    if (effectiveSelectedDistrict !== 'Semua Jajahan') {
      return (
        visibleMapDistricts.find((d) => d.district === effectiveSelectedDistrict) ||
        visibleMapDistricts[0]
      );
    }
    return (
      visibleMapDistricts.find((d) => d.district === 'Kota Bharu') ||
      visibleMapDistricts[0]
    );
  }, [effectiveSelectedDistrict, visibleMapDistricts]);

  const activeStats = activeDistrictData
    ? districtStatsMap[activeDistrictData.district]
    : null;
  const availableDistrictSlots = useMemo(
    () => (activeStats ? activeStats.districtSlots.filter((slot) => slot.status === 'available') : []),
    [activeStats]
  );

  const activeSelectedSlot = useMemo(() => {
    if (availableDistrictSlots.length === 0) return undefined;
    return (
      availableDistrictSlots.find((slot) => slot.id === selectedSlotId) ||
      availableDistrictSlots[0]
    );
  }, [availableDistrictSlots, selectedSlotId]);

  const previewSlot = activeSelectedSlot || activeStats?.districtSlots[0];

  const activeMapFilterCount =
    (effectiveSelectedDistrict !== 'Semua Jajahan' ? 1 : 0) +
    (selectedTerrain !== 'all' ? 1 : 0) +
    (sortBy !== DEFAULT_SORT_VALUE ? 1 : 0);

  const hasActiveSearchOrFilter =
    Boolean(searchDistrictQuery.trim()) || activeMapFilterCount > 0;

  const handleSelectDistrictWithInfo = (district: KelantanDistrict) => {
    if (district !== selectedDistrict) {
      setSelectedSlotId(null);
    }
    onSelectDistrict(district);
    setInfoWindowDistrict(district === 'Semua Jajahan' ? null : district);
  };

  const handleSelectSlotFromMap = (district: KelantanDistrict, slot: CapsuleSlot) => {
    onSelectDistrict(district);
    setSelectedSlotId(slot.id);
    setInfoWindowDistrict(district);
  };

  const handleResetMapFilters = () => {
    setSearchDistrictQuery('');
    setSelectedTerrain('all');
    setSortBy(DEFAULT_SORT_VALUE);
    setSelectedSlotId(null);
    onSelectDistrict('Semua Jajahan');
    setInfoWindowDistrict(null);
    setResetSignal((s) => s + 1);
  };

  const handleBookHub = (district: KelantanDistrict, specificSlot?: CapsuleSlot) => {
    onSelectDistrict(district);
    if (specificSlot && onSelectSlot) {
      onSelectSlot(specificSlot);
      return;
    }
    if (onOpenBookingForDistrict) {
      onOpenBookingForDistrict(district, specificSlot);
    }
  };

  const mapLayerOptions: Array<{ value: 'roadmap' | 'terrain' | 'hybrid'; label: string }> = [
    { value: 'roadmap', label: isEn ? 'Road' : 'Jalan' },
    { value: 'terrain', label: isEn ? 'Terrain' : 'Rupa Bumi' },
    { value: 'hybrid', label: isEn ? 'Satellite' : 'Satelit' }
  ];
  const currentLayerLabel =
    mapLayerOptions.find((opt) => opt.value === mapTypeId)?.label || (isEn ? 'Road' : 'Jalan');
  const unifiedControlLabel =
    viewMode === 'map'
      ? isEn
        ? `View: Map · ${currentLayerLabel}`
        : `Paparan: Peta · ${currentLayerLabel}`
      : isEn
        ? 'View: List'
        : 'Paparan: Senarai';

  return (
    <div className="relative rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 p-5 sm:p-6 shadow-2xs overflow-visible w-full min-w-0 transition-colors">
      {/* 1. Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-zinc-700">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-extrabold text-black dark:text-white tracking-tight">
            {isEn ? 'Kiosk Hub Map' : 'Peta Hab Kiosk'}
          </h2>
          <p className="text-xs sm:text-sm text-black/60 dark:text-white/65 mt-0.5">
            {isEn
              ? 'Select a district hub to check available units.'
              : 'Pilih hab jajahan untuk semak kekosongan unit.'}
          </p>
        </div>

        {/* Single Unified View & Map Layer Control */}
        <div className="relative shrink-0" ref={viewMenuRef}>
          <button
            type="button"
            onClick={() => setIsViewMenuOpen((prev) => !prev)}
            aria-expanded={isViewMenuOpen}
            aria-haspopup="menu"
            className="min-h-[38px] px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 text-sm font-semibold text-black dark:text-white inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <span>{unifiedControlLabel}</span>
            <ChevronDown
              className={`w-4 h-4 text-black/50 dark:text-white/55 transition-transform ${
                isViewMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {isViewMenuOpen && (
            <div
              role="menu"
              className="animate-popover-enter absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 shadow-xl p-2 z-40 text-left space-y-2"
            >
              <div>
                <div className="px-2.5 py-1 text-[0.75rem] kbelia-small-caps text-black/45 dark:text-white/50">
                  {isEn ? 'Display Mode' : 'Mod Paparan'}
                </div>
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={viewMode === 'map'}
                  onClick={() => {
                    setViewMode('map');
                    setIsViewMenuOpen(false);
                  }}
                  className={`w-full px-2.5 py-1.5 rounded-xl text-sm flex items-center justify-between cursor-pointer transition-colors ${
                    viewMode === 'map'
                      ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-semibold'
                      : 'text-black dark:text-white hover:bg-slate-50 dark:hover:bg-zinc-800 font-medium'
                  }`}
                >
                  <span>{isEn ? 'Interactive Map' : 'Peta Interaktif'}</span>
                  {viewMode === 'map' && <Check className="w-4 h-4 shrink-0" />}
                </button>
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={viewMode === 'grid'}
                  onClick={() => {
                    setViewMode('grid');
                    setIsViewMenuOpen(false);
                  }}
                  className={`w-full px-2.5 py-1.5 rounded-xl text-sm flex items-center justify-between cursor-pointer transition-colors mt-0.5 ${
                    viewMode === 'grid'
                      ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-semibold'
                      : 'text-black dark:text-white hover:bg-slate-50 dark:hover:bg-zinc-800 font-medium'
                  }`}
                >
                  <span>{isEn ? 'District List' : 'Senarai Jajahan'}</span>
                  {viewMode === 'grid' && <Check className="w-4 h-4 shrink-0" />}
                </button>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-zinc-700">
                <div className="px-2.5 py-1 text-[0.75rem] kbelia-small-caps text-black/45 dark:text-white/50">
                  {isEn ? 'Map Layer' : 'Lapisan Peta'}
                </div>
                {mapLayerOptions.map((layer) => {
                  const isActiveLayer = viewMode === 'map' && mapTypeId === layer.value;
                  return (
                    <button
                      key={layer.value}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isActiveLayer}
                      onClick={() => {
                        setMapTypeId(layer.value);
                        setViewMode('map');
                        setIsViewMenuOpen(false);
                      }}
                      className={`w-full px-2.5 py-1.5 rounded-xl text-sm flex items-center justify-between cursor-pointer transition-colors mt-0.5 ${
                        isActiveLayer
                          ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-semibold'
                          : 'text-black dark:text-white hover:bg-slate-50 dark:hover:bg-zinc-800 font-medium'
                      }`}
                    >
                      <span>{layer.label}</span>
                      {isActiveLayer && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Integrated Search Bar & Single Filter Icon */}
      <div className="-mx-5 sm:-mx-6 px-1.5 sm:px-2">
        <ReferenceTableToolbar
          searchValue={searchDistrictQuery}
          onSearchChange={setSearchDistrictQuery}
          searchPlaceholder={
            isEn ? 'Search district or kiosk hub...' : 'Cari jajahan atau hab kiosk...'
          }
          filterCount={activeMapFilterCount}
          onResetFilters={handleResetMapFilters}
          sortOptions={mapSortOptions}
          sortValue={sortBy}
          onSortChange={setSortBy}
          sortLabel={isEn ? 'Sort By' : 'Susun Mengikut'}
          filterContent={
            <>
              <div>
                <label className="block text-[0.8125rem] font-bold text-black/70 dark:text-white/75 mb-1.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{isEn ? 'District' : 'Jajahan'}</span>
                </label>
                <select
                  value={effectiveSelectedDistrict}
                  onChange={(e) => {
                    const nextDistrict = e.target.value as KelantanDistrict;
                    handleSelectDistrictWithInfo(nextDistrict);
                    if (nextDistrict === 'Semua Jajahan') {
                      setResetSignal((s) => s + 1);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 text-black dark:text-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                >
                  <option value="Semua Jajahan">
                    {isEn ? 'All Available Hubs' : 'Semua Hab Tersedia'}
                  </option>
                  {availableHubDistricts.map((geo) => (
                    <option key={geo.code} value={geo.district}>
                      {geo.name} ({districtStatsMap[geo.district].available})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[0.8125rem] font-bold text-black/70 dark:text-white/75 mb-1.5 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 shrink-0" />
                  <span>{isEn ? 'Area Zone' : 'Zon Kawasan'}</span>
                </label>
                <select
                  value={selectedTerrain}
                  onChange={(e) =>
                    setSelectedTerrain(
                      e.target.value as 'all' | 'urban' | 'coastal' | 'green'
                    )
                  }
                  className="w-full px-3 py-2 rounded-xl text-sm bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 text-black dark:text-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                >
                  <option value="all">{isEn ? 'All Zones' : 'Semua Zon'}</option>
                  <option value="urban">
                    {isEn ? 'Urban & Commercial' : 'Bandar & Komersial'}
                  </option>
                  <option value="coastal">
                    {isEn ? 'Coastal & Youth Hub' : 'Pesisir & Hab Belia'}
                  </option>
                  <option value="green">
                    {isEn ? 'Agro & Eco-Tourism' : 'Agro & Eko-Pelancongan'}
                  </option>
                </select>
              </div>
            </>
          }
        />
      </div>

      {/* 3. Main Embedded Google Maps + Side Detail Panel */}
      {viewMode === 'map' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch mt-5 w-full min-w-0">
          {/* Left Column: Live Google Map (7 Cols) */}
          <div className="xl:col-span-7 flex flex-col w-full min-w-0">
            <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 flex flex-col">
              {mapsApiKey ? (
                <APIProvider
                  apiKey={mapsApiKey}
                  libraries={['marker']}
                  language={language === 'en' ? 'en' : 'ms'}
                  region="MY"
                >
                  <LiveMapCanvas
                    mapTypeId={mapTypeId}
                    visibleDistricts={visibleMapDistricts}
                    selectedDistrict={effectiveSelectedDistrict}
                    infoWindowDistrict={infoWindowDistrict}
                    selectedSlotId={selectedSlotId}
                    districtStatsMap={districtStatsMap}
                    resetSignal={resetSignal}
                    zoomStepSignal={zoomStepSignal}
                    onMarkerSelect={handleSelectDistrictWithInfo}
                    onCloseInfo={() => setInfoWindowDistrict(null)}
                    onSelectSlotFromMap={handleSelectSlotFromMap}
                    onZoomIn={() =>
                      setZoomStepSignal((prev) => ({ delta: 1, seq: (prev?.seq ?? 0) + 1 }))
                    }
                    onZoomOut={() =>
                      setZoomStepSignal((prev) => ({ delta: -1, seq: (prev?.seq ?? 0) + 1 }))
                    }
                    onResetView={() => {
                      onSelectDistrict('Semua Jajahan');
                      setInfoWindowDistrict(null);
                      setResetSignal((s) => s + 1);
                    }}
                    onSwitchToGrid={() => setViewMode('grid')}
                    hasActiveFilters={hasActiveSearchOrFilter}
                    onResetFilters={handleResetMapFilters}
                  />
                </APIProvider>
              ) : (
                <div className="w-full h-[460px] sm:h-[520px] flex flex-col items-center justify-center p-6 text-center bg-slate-50 dark:bg-zinc-950 gap-3">
                  <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${roleTheme.activeMiniBtnClass}`}>
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div className="max-w-md space-y-1">
                    <h4 className="text-base font-bold text-black dark:text-white">
                      {isEn ? 'Google Maps Not Configured' : 'Peta Google Maps Belum Dikonfigurasi'}
                    </h4>
                    <p className="text-sm text-black/70 dark:text-white/75">
                      {isEn
                        ? 'A map API key is not configured in this environment. You can still browse all hubs and kiosk units via the side panel or list mode.'
                        : 'Kunci API peta belum tersedia dalam persekitaran ini. Anda masih boleh meneroka semua hab dan unit kiosk melalui panel butiran di sisi atau mod senarai.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`px-4 py-2 text-sm ${roleTheme.primaryButtonClass}`}
                  >
                    {isEn ? 'District List' : 'Senarai Jajahan'}
                  </button>
                </div>
              )}

              {/* Formal Single-Line Status Indicator Bar */}
              <div className="w-full flex flex-wrap items-center justify-start gap-x-6 gap-y-2 text-xs font-semibold text-black/80 dark:text-white/85 px-4 py-3 bg-slate-50/80 dark:bg-zinc-950/80 border-t border-slate-200 dark:border-zinc-700">
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#EA4335] inline-block shrink-0" />
                  <span>{isEn ? 'Selected' : 'Dipilih'}</span>
                </span>
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block shrink-0" />
                  <span>{isEn ? 'Available' : 'Tersedia'}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Illustrated Preview & Numbered Radio Unit Selector (5 Cols) */}
          <div className="xl:col-span-5 flex flex-col w-full min-w-0">
            {activeDistrictData && activeStats ? (
              <div className="h-full rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 p-5 sm:p-6 flex flex-col justify-between gap-4">
                <div className="space-y-4">
                  {/* 1. Hub Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-lg sm:text-xl font-bold text-black dark:text-white leading-snug tracking-tight">
                        {activeDistrictData.name}
                      </h3>
                      <p className="text-sm text-black/65 dark:text-white/70 mt-0.5 leading-snug">
                        {getHubDisplayName(activeDistrictData, isEn)}
                      </p>
                    </div>

                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${activeDistrictData.lat},${activeDistrictData.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 shrink-0 whitespace-nowrap pt-1 transition-colors"
                    >
                      <span>{isEn ? 'Google Maps' : 'Peta Google'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  {/* 2. Dynamic Registered Photo Preview of Selected Unit */}
                  {(() => {
                    const previewDisplay = previewSlot
                      ? localizeSlotDisplay(previewSlot, language)
                      : null;
                    const previewImageUrl = resolveSlotImage(previewSlot);
                    return (
                      <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-950">
                        <PortalImage
                          key={previewSlot?.id || activeDistrictData.code}
                          src={previewImageUrl}
                          alt={
                            previewSlot && previewDisplay
                              ? `${previewSlot.code} · ${previewDisplay.name}`
                              : getHubDisplayName(activeDistrictData, isEn)
                          }
                          fallbackType="kiosk"
                          fallbackLabel={previewSlot?.code || activeDistrictData.name}
                          aspectRatio="16 / 9"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    );
                  })()}

                  {/* 3. Clean Numbered Radio Selector for All Available Units (No Extra Clutter) */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-black/55 dark:text-white/60">
                      <span>{isEn ? 'Select Unit' : 'Pilih Unit'}</span>
                      {availableDistrictSlots.length > 0 && (
                        <span className="tabular-nums">
                          {availableDistrictSlots.length} {isEn ? 'available' : 'tersedia'}
                        </span>
                      )}
                    </div>

                    {availableDistrictSlots.length > 0 ? (
                      <div
                        role="radiogroup"
                        aria-label={isEn ? 'Select kiosk unit' : 'Pilih unit kiosk'}
                        className="divide-y divide-slate-100 dark:divide-zinc-800 max-h-[190px] overflow-y-auto pr-1"
                      >
                        {availableDistrictSlots.map((slot, index) => {
                          const isSlotSelected = activeSelectedSlot?.id === slot.id;
                          const displaySlot = localizeSlotDisplay(slot, language);
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              role="radio"
                              aria-checked={isSlotSelected}
                              onClick={() => setSelectedSlotId(slot.id)}
                              className={`w-full text-left py-2.5 px-3 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                                isSlotSelected
                                  ? 'bg-blue-50/85 dark:bg-blue-950/35'
                                  : 'hover:bg-slate-50/90 dark:hover:bg-zinc-800/50'
                              }`}
                            >
                              <div className="min-w-0 flex items-center gap-2 text-sm">
                                <span className="font-mono font-bold tabular-nums text-black/55 dark:text-white/60 shrink-0">
                                  {index + 1}.
                                </span>
                                <span
                                  className={`font-mono font-bold tabular-nums shrink-0 ${
                                    isSlotSelected
                                      ? 'text-blue-700 dark:text-blue-300'
                                      : 'text-black dark:text-white'
                                  }`}
                                >
                                  {slot.code}
                                </span>
                                <span className="text-black/35 dark:text-white/35 shrink-0">·</span>
                                <span className="font-semibold text-black dark:text-white truncate">
                                  {displaySlot.name}
                                </span>
                              </div>

                              <span
                                aria-hidden="true"
                                className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                                  isSlotSelected
                                    ? 'border-blue-600 dark:border-blue-400 bg-blue-600 dark:bg-blue-500'
                                    : 'border-slate-300 dark:border-zinc-600 bg-transparent'
                                }`}
                              >
                                {isSlotSelected && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="py-3.5 px-3 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-sm text-black/65 dark:text-white/70">
                        {isEn ? 'No units available at this hub.' : 'Tiada unit tersedia di hab ini.'}
                      </div>
                    )}
                  </div>
                </div>

                {/* Single Primary Action CTA */}
                {hasActiveBooking && onGoToManageBooking ? (
                  <button
                    type="button"
                    onClick={onGoToManageBooking}
                    className={`w-full py-2.5 px-4 text-sm shadow-2xs flex items-center justify-center gap-2 whitespace-nowrap ${roleTheme.primaryButtonClass}`}
                  >
                    <span>{isEn ? 'Kiosk Management' : 'Pengurusan Kiosk'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!activeSelectedSlot}
                    onClick={() =>
                      activeSelectedSlot &&
                      handleBookHub(activeDistrictData.district, activeSelectedSlot)
                    }
                    className={`w-full py-2.5 px-4 text-sm shadow-2xs flex items-center justify-center gap-2 whitespace-nowrap ${
                      activeSelectedSlot
                        ? roleTheme.primaryButtonClass
                        : 'rounded-xl font-semibold text-black/45 dark:text-white/45 bg-slate-200 dark:bg-zinc-800 cursor-not-allowed'
                    }`}
                  >
                    <span>
                      {activeSelectedSlot
                        ? (isEn ? 'Book' : 'Tempah')
                        : (isEn ? 'Full' : 'Penuh')}
                    </span>
                    {activeSelectedSlot && <ArrowRight className="w-4 h-4" />}
                  </button>
                )}
              </div>
            ) : (
              <div className="h-full rounded-2xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-700 p-6 flex flex-col items-center justify-center text-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  <Store className="w-6 h-6" />
                </div>
                <div className="space-y-1 max-w-xs">
                  <h3 className="text-base font-bold text-black dark:text-white">
                    {isEn ? 'No Available Kiosk Hubs' : 'Tiada Hab Kiosk Tersedia'}
                  </h3>
                  <p className="text-sm text-black/65 dark:text-white/70">
                    {isEn
                      ? 'Hubs with open kiosk units will appear here automatically once published by admin.'
                      : 'Hab dengan unit kiosk kosong akan dipaparkan di sini secara automatik selepas ditambah oleh pentadbir.'}
                  </p>
                </div>
                {hasActiveSearchOrFilter && (
                  <button
                    type="button"
                    onClick={handleResetMapFilters}
                    className={`px-4 py-2 text-sm ${roleTheme.primaryButtonClass}`}
                  >
                    {isEn ? 'Reset Filters' : 'Reset Penapis'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Grid View Mode: Filtered Jajahan Cards */
        visibleGridDistricts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5 gap-3.5 mt-5 w-full min-w-0">
            {visibleGridDistricts.map((geo) => {
              const isSelected = selectedDistrict === geo.district;
              const stats = districtStatsMap[geo.district];

              return (
                <div
                  key={geo.code}
                  onClick={() => {
                    handleSelectDistrictWithInfo(geo.district);
                    setViewMode('map');
                  }}
                  className={`cursor-pointer rounded-2xl p-4 transition-colors border flex flex-col justify-between ${
                    isSelected
                      ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-500'
                      : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 hover:border-blue-400 dark:hover:border-zinc-500'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5 text-xs">
                      <span className="font-semibold text-black/60 dark:text-white/65">
                        {geo.terrainType === 'urban'
                          ? (isEn ? 'Urban' : 'Bandar')
                          : geo.terrainType === 'coastal'
                            ? (isEn ? 'Coastal' : 'Pesisir')
                            : 'Agro'}
                      </span>
                      <span
                        className={`font-bold tabular-nums ${
                          stats.available > 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-black/50 dark:text-white/55'
                        }`}
                      >
                        {stats.available} {isEn ? 'available' : 'kosong'}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-black dark:text-white mb-1 tracking-tight">
                      {geo.name}
                    </h4>
                    <p className="text-sm text-black/65 dark:text-white/70 line-clamp-2 mb-3">
                      {getHubDisplayName(geo, isEn)}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-200 dark:border-zinc-700 flex items-center justify-between text-xs sm:text-sm">
                    <span className="text-black/70 dark:text-white/75 font-medium tabular-nums">
                      RM {stats.minMonthlyRate} {isEn ? 'per month' : 'sebulan'}
                    </span>
                    <span className="font-semibold text-blue-600 dark:text-blue-400 inline-flex items-center gap-1">
                      {isEn ? 'View' : 'Lihat'} <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 p-8 text-center space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 flex items-center justify-center mx-auto text-slate-500">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-base font-bold text-black dark:text-white">
                {isEn ? 'No Matching Districts' : 'Tiada Jajahan Sepadan'}
              </h4>
              <p className="text-sm text-black/65 dark:text-white/70 max-w-md mx-auto">
                {isEn
                  ? 'Try adjusting your search keywords or filters above.'
                  : 'Cuba laraskan kata kunci carian atau penapis di atas.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetMapFilters}
              className={`px-4 py-2 text-sm ${roleTheme.primaryButtonClass}`}
            >
              {isEn ? 'Reset' : 'Reset'}
            </button>
          </div>
        )
      )}
    </div>
  );
};
