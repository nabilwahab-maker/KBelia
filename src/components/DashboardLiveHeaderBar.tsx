import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  Clock,
  Sun,
  CloudSun,
  Cloud,
  CloudDrizzle,
  CloudRain,
  CloudLightning,
  Droplets,
  Wind,
  RefreshCw,
  CheckCircle2,
  CalendarClock,
  MapPin
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { DashboardRole, getRoleTheme } from '../utils/roleTheme';
import { KelantanDistrict } from '../types';
import { parseSingle12hToken, toTotalMinutes } from './ModernDateTimePicker';

export interface KelantanDistrictWeatherMeta {
  district: Exclude<KelantanDistrict, 'Semua Jajahan'>;
  lat: number;
  lng: number;
  fallbackTemp: number;
  fallbackHumidity: number;
  fallbackWind: number;
  fallbackCode: number;
}

export const KELANTAN_WEATHER_DISTRICTS: KelantanDistrictWeatherMeta[] = [
  { district: 'Kota Bharu', lat: 6.1254, lng: 102.2386, fallbackTemp: 31, fallbackHumidity: 72, fallbackWind: 11, fallbackCode: 2 },
  { district: 'Bachok', lat: 6.0094, lng: 102.4169, fallbackTemp: 30, fallbackHumidity: 75, fallbackWind: 14, fallbackCode: 2 },
  { district: 'Pasir Mas', lat: 6.0425, lng: 102.1422, fallbackTemp: 31, fallbackHumidity: 73, fallbackWind: 10, fallbackCode: 1 },
  { district: 'Tumpat', lat: 6.2244, lng: 102.1319, fallbackTemp: 30, fallbackHumidity: 76, fallbackWind: 15, fallbackCode: 2 },
  { district: 'Pasir Puteh', lat: 5.8935, lng: 102.4785, fallbackTemp: 30, fallbackHumidity: 74, fallbackWind: 13, fallbackCode: 1 },
  { district: 'Machang', lat: 5.7647, lng: 102.2156, fallbackTemp: 31, fallbackHumidity: 71, fallbackWind: 9, fallbackCode: 2 },
  { district: 'Tanah Merah', lat: 5.8083, lng: 102.1497, fallbackTemp: 32, fallbackHumidity: 70, fallbackWind: 8, fallbackCode: 1 },
  { district: 'Jeli', lat: 5.7445, lng: 101.8697, fallbackTemp: 28, fallbackHumidity: 80, fallbackWind: 7, fallbackCode: 3 },
  { district: 'Kuala Krai', lat: 5.5308, lng: 102.2019, fallbackTemp: 30, fallbackHumidity: 78, fallbackWind: 8, fallbackCode: 3 },
  { district: 'Gua Musang', lat: 4.8842, lng: 101.9647, fallbackTemp: 29, fallbackHumidity: 79, fallbackWind: 7, fallbackCode: 2 }
];

const QUICK_DISTRICTS: Exclude<KelantanDistrict, 'Semua Jajahan'>[] = [
  'Kota Bharu',
  'Bachok',
  'Pasir Mas'
];

interface MalaysiaClockParts {
  dateLabel: string;
  timeLabel: string;
  hour24: number;
  minute: number;
  weekdayIndex: number; // 0 = Sun, 1 = Mon, ... 5 = Fri, 6 = Sat
}

function getMalaysiaClockParts(now: Date, language: 'ms' | 'en'): MalaysiaClockParts {
  const tz = 'Asia/Kuala_Lumpur';

  const partsFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    weekday: 'short',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });

  const parts = partsFormatter.formatToParts(now);
  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }

  const rawHour = Number(map.hour ?? 0);
  const hour24 = rawHour === 24 ? 0 : rawHour;
  const minute = Number(map.minute ?? 0);
  const second = Number(map.second ?? 0);

  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6
  };
  const weekdayIndex = weekdayMap[map.weekday ?? 'Mon'] ?? 1;

  const hour12 = hour24 % 12 || 12;
  const hh = String(hour12).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  const ss = String(second).padStart(2, '0');

  let period: string;
  if (language === 'ms') {
    if (hour24 < 12) period = 'PG';
    else if (hour24 < 19) period = 'PTG';
    else period = 'MLM';
  } else {
    period = hour24 < 12 ? 'AM' : 'PM';
  }

  const locale = language === 'ms' ? 'ms-MY' : 'en-MY';
  const dateLabel = new Intl.DateTimeFormat(locale, {
    timeZone: tz,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(now);

  return {
    dateLabel,
    timeLabel: `${hh}:${mm}:${ss} ${period}`,
    hour24,
    minute,
    weekdayIndex
  };
}

export function useLiveKelantanClock(): MalaysiaClockParts {
  const { language } = useLanguage();
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return useMemo(() => getMalaysiaClockParts(now, language), [now, language]);
}

/* ============================================================================
 * 1. DASHBOARD LIVE CLOCK (PENJURU ATAS KANAN DI ATAS ILUSTRASI SVG HERO)
 * ============================================================================ */
export const DashboardLiveClock: React.FC<{
  role: DashboardRole;
  align?: 'right' | 'left';
  surface?: 'default' | 'banner';
  className?: string;
}> = ({ role, align = 'right', surface = 'default', className = '' }) => {
  const clock = useLiveKelantanClock();
  const theme = getRoleTheme(role);

  if (surface === 'banner') {
    return (
      <div
        className={`inline-flex flex-col rounded-xl bg-black/40 backdrop-blur-md border border-white/15 px-3.5 py-2 shadow-sm ${
          align === 'right' ? 'items-start md:items-end text-left md:text-right' : 'items-start text-left'
        } ${className}`}
        aria-label={`${clock.dateLabel}, ${clock.timeLabel}`}
      >
        <span className="text-[11px] font-medium text-white/80 tracking-normal whitespace-nowrap">
          {clock.dateLabel}
        </span>
        <div className="mt-0.5 inline-flex items-center gap-1.5 font-mono tabular-nums text-sm sm:text-base font-bold tracking-tight text-white whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0 text-white/90" aria-hidden="true" />
          <span>{clock.timeLabel}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col ${
        align === 'right' ? 'items-start md:items-end text-left md:text-right' : 'items-start text-left'
      } ${className}`}
      aria-label={`${clock.dateLabel}, ${clock.timeLabel}`}
    >
      <span className="text-xs font-medium text-slate-600 dark:text-stone-400 tracking-normal whitespace-nowrap">
        {clock.dateLabel}
      </span>
      <div className="mt-0.5 inline-flex items-center gap-1.5 font-mono tabular-nums text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-[#F4F1EA] whitespace-nowrap">
        <Clock className={`w-3.5 h-3.5 shrink-0 ${theme.accentTextClass}`} aria-hidden="true" />
        <span>{clock.timeLabel}</span>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. KELANTAN WEATHER & OPERATIONAL STATUS WIDGET
 * ============================================================================ */
interface CachedWeatherReading {
  tempC: number;
  humidity: number;
  windKmh: number;
  weatherCode: number;
  fetchedAt: number;
  isLive: boolean;
}

const WEATHER_CACHE_TTL_MS = 15 * 60 * 1000;
const DISTRICT_STORAGE_KEY = 'kbelia_selected_weather_district_v1';

function resolveValidDistrict(input?: string | null): Exclude<KelantanDistrict, 'Semua Jajahan'> {
  if (!input) return 'Kota Bharu';
  const normalized = input.trim().toLowerCase();
  const matched = KELANTAN_WEATHER_DISTRICTS.find(
    (d) => d.district.toLowerCase() === normalized || normalized.includes(d.district.toLowerCase())
  );
  return matched ? matched.district : 'Kota Bharu';
}

function getWeatherConditionMeta(code: number, language: 'ms' | 'en') {
  if (code === 0) {
    return {
      label: language === 'ms' ? 'Cerah' : 'Clear Sky',
      Icon: Sun
    };
  }
  if (code === 1 || code === 2) {
    return {
      label: language === 'ms' ? 'Cerah Berawan' : 'Partly Cloudy',
      Icon: CloudSun
    };
  }
  if (code === 3 || code === 45 || code === 48) {
    return {
      label: language === 'ms' ? 'Mendung' : 'Overcast',
      Icon: Cloud
    };
  }
  if ((code >= 51 && code <= 57) || code === 80) {
    return {
      label: language === 'ms' ? 'Hujan Renyai' : 'Light Rain',
      Icon: CloudDrizzle
    };
  }
  if ((code >= 61 && code <= 67) || code === 81 || code === 82) {
    return {
      label: language === 'ms' ? 'Hujan Lebat' : 'Heavy Rain',
      Icon: CloudRain
    };
  }
  if (code >= 95) {
    return {
      label: language === 'ms' ? 'Ribut Petir' : 'Thunderstorm',
      Icon: CloudLightning
    };
  }
  return {
    label: language === 'ms' ? 'Cerah Berawan' : 'Partly Cloudy',
    Icon: CloudSun
  };
}

function parseOperatingHoursRange(raw?: string | null): {
  mode: '24h' | 'closed' | 'range' | 'unknown';
  startMins?: number;
  endMins?: number;
} {
  if (!raw || !raw.trim()) return { mode: 'unknown' };
  const normalized = raw.trim();
  const lower = normalized.toLowerCase();

  if (lower.includes('tutup sementara') || lower.includes('temporarily closed') || lower === 'tutup' || lower === 'closed') {
    return { mode: 'closed' };
  }
  if (lower.includes('24 jam') || lower.includes('24 hour') || lower.includes('24/7')) {
    return { mode: '24h' };
  }

  // Remove weekday prefix like "Setiap Hari: " or "Ahad - Khamis: "
  const timePortion = normalized.replace(/^[A-Za-z\s\-–,&]+:\s*(?=\d)/, '').trim();
  const parts = timePortion.split(/\s*[-–]\s*/);
  if (parts.length >= 2) {
    const s = parseSingle12hToken(parts[0]);
    const e = parseSingle12hToken(parts[1]);
    if (s && e) {
      return {
        mode: 'range',
        startMins: toTotalMinutes(s),
        endMins: toTotalMinutes(e)
      };
    }
  }
  return { mode: 'unknown' };
}

function isWithinOperatingWindow(nowMins: number, startMins: number, endMins: number): boolean {
  if (endMins >= startMins) {
    return nowMins >= startMins && nowMins <= endMins;
  }
  // Overnight shift (e.g. 06:00 PTG - 02:00 PG)
  return nowMins >= startMins || nowMins <= endMins;
}

function getRoleOperationStatus(
  role: DashboardRole,
  clock: MalaysiaClockParts,
  language: 'ms' | 'en',
  customOperatingHours?: string | null,
  isTemporarilyClosed?: boolean
): {
  title: string;
  hours: string;
  statusLabel: string;
  isOpen: boolean;
} {
  const totalMinutes = clock.hour24 * 60 + clock.minute;
  const isKelantanWeekend = clock.weekdayIndex === 5 || clock.weekdayIndex === 6; // Jumaat & Sabtu
  const customTrimmed = customOperatingHours?.trim() || '';
  const parsedCustom = parseOperatingHoursRange(customTrimmed);

  if (role === 'belia') {
    const defaultHours = language === 'ms' ? '08:30 PG – 09:30 PTG' : '8:30 AM – 9:30 PM';
    const displayHours = customTrimmed || defaultHours;

    if (isTemporarilyClosed || parsedCustom.mode === 'closed') {
      return {
        title: language === 'ms' ? 'Waktu Operasi Kiosk' : 'Kiosk Operating Hours',
        hours: displayHours,
        statusLabel: language === 'ms' ? 'Tutup Sementara' : 'Temporarily Closed',
        isOpen: false
      };
    }

    const isOpen =
      parsedCustom.mode === '24h'
        ? true
        : parsedCustom.mode === 'range' && parsedCustom.startMins !== undefined && parsedCustom.endMins !== undefined
        ? isWithinOperatingWindow(totalMinutes, parsedCustom.startMins, parsedCustom.endMins)
        : totalMinutes >= 8 * 60 + 30 && totalMinutes <= 21 * 60 + 30;

    return {
      title: language === 'ms' ? 'Waktu Operasi Kiosk' : 'Kiosk Operating Hours',
      hours: displayHours,
      statusLabel: isOpen
        ? language === 'ms'
          ? 'Operasi Dibuka'
          : 'Open Now'
        : language === 'ms'
        ? 'Di Luar Waktu Operasi'
        : 'After Operating Hours',
      isOpen
    };
  }

  if (role === 'mentor') {
    const defaultHours = language === 'ms' ? '09:00 PG – 05:30 PTG' : '9:00 AM – 5:30 PM';
    const displayHours = customTrimmed || defaultHours;

    if (parsedCustom.mode === 'closed') {
      return {
        title: language === 'ms' ? 'Jadual Klinik Mentor' : 'Mentor Clinic Hours',
        hours: displayHours,
        statusLabel: language === 'ms' ? 'Klinik Ditutup Sementara' : 'Clinic Temporarily Closed',
        isOpen: false
      };
    }

    const isLunchBreak = !isKelantanWeekend && totalMinutes >= 13 * 60 && totalMinutes < 14 * 60;
    const withinWindow =
      parsedCustom.mode === '24h'
        ? true
        : parsedCustom.mode === 'range' && parsedCustom.startMins !== undefined && parsedCustom.endMins !== undefined
        ? isWithinOperatingWindow(totalMinutes, parsedCustom.startMins, parsedCustom.endMins)
        : totalMinutes >= 9 * 60 && totalMinutes <= 17 * 60 + 30;
    const isOpen = !isKelantanWeekend && withinWindow && !isLunchBreak;

    return {
      title: language === 'ms' ? 'Jadual Klinik Mentor' : 'Mentor Clinic Hours',
      hours: displayHours,
      statusLabel: isKelantanWeekend
        ? language === 'ms'
          ? 'Sesi Atas Talian Sahaja'
          : 'Online Appointment Only'
        : isLunchBreak
        ? language === 'ms'
          ? 'Waktu Rehat Klinik'
          : 'Midday Break'
        : isOpen
        ? language === 'ms'
          ? 'Klinik Sesi Aktif'
          : 'Clinic Active'
        : language === 'ms'
        ? 'Tutup Selepas Waktu Klinik'
        : 'Closed After Clinic Hours',
      isOpen
    };
  }

  // Admin / Urusetia
  const defaultHours = language === 'ms' ? '08:00 PG – 05:00 PTG' : '8:00 AM – 5:00 PM';
  const displayHours = customTrimmed || defaultHours;

  if (parsedCustom.mode === 'closed') {
    return {
      title: language === 'ms' ? 'Waktu Operasi Urusetia' : 'Secretariat Hours',
      hours: displayHours,
      statusLabel: language === 'ms' ? 'Kaunter Ditutup Sementara' : 'Desk Temporarily Closed',
      isOpen: false
    };
  }

  const isLunchBreak = !isKelantanWeekend && totalMinutes >= 13 * 60 && totalMinutes < 14 * 60;
  const withinWindow =
    parsedCustom.mode === '24h'
      ? true
      : parsedCustom.mode === 'range' && parsedCustom.startMins !== undefined && parsedCustom.endMins !== undefined
      ? isWithinOperatingWindow(totalMinutes, parsedCustom.startMins, parsedCustom.endMins)
      : totalMinutes >= 8 * 60 && totalMinutes <= 17 * 60;
  const isOpen = !isKelantanWeekend && withinWindow && !isLunchBreak;

  return {
    title: language === 'ms' ? 'Waktu Operasi Urusetia' : 'Secretariat Hours',
    hours: displayHours,
    statusLabel: isKelantanWeekend
      ? language === 'ms'
        ? 'Hujung Minggu Kelantan'
        : 'Kelantan Weekend'
      : isLunchBreak
      ? language === 'ms'
        ? 'Waktu Rehat Pejabat'
        : 'Office Break'
      : isOpen
      ? language === 'ms'
        ? 'Kaunter Semakan Aktif'
        : 'Review Desk Active'
      : language === 'ms'
      ? 'Tutup Selepas Waktu Pejabat'
      : 'Closed After Office Hours',
    isOpen
  };
}

export const KelantanWeatherOpsWidget: React.FC<{
  role: DashboardRole;
  defaultDistrict?: string | null;
  customOperatingHours?: string | null;
  isTemporarilyClosed?: boolean;
  onOpenSettings?: () => void;
  className?: string;
}> = ({ role, defaultDistrict, customOperatingHours, isTemporarilyClosed, onOpenSettings, className = '' }) => {
  const { language } = useLanguage();
  const theme = getRoleTheme(role);
  const clock = useLiveKelantanClock();
  const [livePortalHours, setLivePortalHours] = useState<string | null>(null);

  useEffect(() => {
    if (role !== 'admin') return;
    const handlePortalUpdate = (event: Event) => {
      const detail = (event as CustomEvent)?.detail;
      if (detail && typeof detail.portalOperatingHours === 'string') {
        setLivePortalHours(detail.portalOperatingHours);
      }
    };
    window.addEventListener('kbelia_portal_settings_updated', handlePortalUpdate);
    return () => window.removeEventListener('kbelia_portal_settings_updated', handlePortalUpdate);
  }, [role]);

  const [selectedDistrict, setSelectedDistrict] = useState<Exclude<KelantanDistrict, 'Semua Jajahan'>>(() => {
    try {
      const saved = window.localStorage.getItem(DISTRICT_STORAGE_KEY);
      if (saved) return resolveValidDistrict(saved);
    } catch {
      // ignore storage failure
    }
    return resolveValidDistrict(defaultDistrict);
  });

  const districtMeta = useMemo(
    () =>
      KELANTAN_WEATHER_DISTRICTS.find((d) => d.district === selectedDistrict) ||
      KELANTAN_WEATHER_DISTRICTS[0],
    [selectedDistrict]
  );

  const [reading, setReading] = useState<CachedWeatherReading>(() => ({
    tempC: districtMeta.fallbackTemp,
    humidity: districtMeta.fallbackHumidity,
    windKmh: districtMeta.fallbackWind,
    weatherCode: districtMeta.fallbackCode,
    fetchedAt: 0,
    isLive: false
  }));
  const [isLoading, setIsLoading] = useState(false);

  const fetchDistrictWeather = useCallback(
    async (targetMeta: KelantanDistrictWeatherMeta, forceRefresh = false) => {
      const cacheKey = `kbelia_weather_${targetMeta.district.toLowerCase().replace(/\s+/g, '_')}_v1`;
      if (!forceRefresh) {
        try {
          const cachedRaw = window.localStorage.getItem(cacheKey);
          if (cachedRaw) {
            const parsed = JSON.parse(cachedRaw) as CachedWeatherReading;
            if (Date.now() - parsed.fetchedAt < WEATHER_CACHE_TTL_MS) {
              setReading(parsed);
              return;
            }
          }
        } catch {
          // ignore cache parse errors
        }
      }

      setIsLoading(true);
      try {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 5000);
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${targetMeta.lat}&longitude=${targetMeta.lng}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia%2FKuala_Lumpur`;
        const response = await fetch(url, { signal: controller.signal });
        window.clearTimeout(timeoutId);

        if (!response.ok) throw new Error('Weather response error');
        const json = await response.json();
        const current = json?.current;
        if (!current) throw new Error('Missing current weather payload');

        const nextReading: CachedWeatherReading = {
          tempC: Math.round(Number(current.temperature_2m ?? targetMeta.fallbackTemp)),
          humidity: Math.round(Number(current.relative_humidity_2m ?? targetMeta.fallbackHumidity)),
          windKmh: Math.round(Number(current.wind_speed_10m ?? targetMeta.fallbackWind)),
          weatherCode: Number(current.weather_code ?? targetMeta.fallbackCode),
          fetchedAt: Date.now(),
          isLive: true
        };
        setReading(nextReading);
        try {
          window.localStorage.setItem(cacheKey, JSON.stringify(nextReading));
        } catch {
          // ignore storage quota errors
        }
      } catch {
        setReading({
          tempC: targetMeta.fallbackTemp,
          humidity: targetMeta.fallbackHumidity,
          windKmh: targetMeta.fallbackWind,
          weatherCode: targetMeta.fallbackCode,
          fetchedAt: Date.now(),
          isLive: false
        });
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchDistrictWeather(districtMeta, false);
  }, [districtMeta, fetchDistrictWeather]);

  const handleDistrictChange = (next: Exclude<KelantanDistrict, 'Semua Jajahan'>) => {
    setSelectedDistrict(next);
    try {
      window.localStorage.setItem(DISTRICT_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  const condition = getWeatherConditionMeta(reading.weatherCode, language);
  const WeatherIcon = condition.Icon;
  const resolvedCustomHours = (role === 'admin' ? livePortalHours : null) ?? customOperatingHours;
  const ops = getRoleOperationStatus(role, clock, language, resolvedCustomHours, isTemporarilyClosed);

  return (
    <section
      aria-label={language === 'ms' ? 'Cuaca Daerah Kelantan dan Status Operasi' : 'Kelantan District Weather and Operating Status'}
      className={`rounded-2xl border backdrop-blur-xs px-4 py-3.5 sm:px-5 sm:py-4 transition-colors ${theme.surfaceClass} ${className}`}
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-0 items-center md:divide-x divide-stone-200/80 dark:divide-white/10">
        {/* 1. Cuaca Jajahan Semasa */}
        <div className="md:col-span-4 md:pr-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${theme.surfaceMutedClass} ${theme.accentTextClass}`}>
              <WeatherIcon className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-stone-400">
                <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{districtMeta.district}, Kelantan</span>
              </div>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-[#F4F1EA]">
                  {reading.tempC}°C
                </span>
                <span className="text-xs sm:text-[0.8125rem] font-medium text-slate-700 dark:text-stone-300 truncate">
                  {condition.label}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => fetchDistrictWeather(districtMeta, true)}
            disabled={isLoading}
            aria-label={language === 'ms' ? 'Kemas kini cuaca' : 'Refresh weather'}
            title={language === 'ms' ? 'Kemas kini cuaca semasa' : 'Refresh live weather'}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-stone-400 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer shrink-0 disabled:opacity-40"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          </button>
        </div>

        {/* 2. Kelembapan & Kelajuan Angin */}
        <div className="md:col-span-2 md:px-5 flex md:flex-col items-center md:items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-stone-400">
            <Droplets className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
            <span>{language === 'ms' ? 'Kelembapan' : 'Humidity'}</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-[#F4F1EA] ml-0.5">
              {reading.humidity}%
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-stone-400">
            <Wind className="w-3.5 h-3.5 shrink-0 opacity-75" aria-hidden="true" />
            <span>{language === 'ms' ? 'Angin' : 'Wind'}</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-[#F4F1EA] ml-0.5">
              {reading.windKmh} {language === 'ms' ? 'km/j' : 'km/h'}
            </span>
          </div>
        </div>

        {/* 3. Waktu Operasi & Status Mengikut Peranan */}
        <div className="md:col-span-3 md:px-5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-600 dark:text-stone-400 truncate">
              {ops.title}
            </p>
            {onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                className={`text-xs font-semibold hover:underline cursor-pointer shrink-0 ${theme.accentTextClass}`}
              >
                {language === 'ms' ? 'Tukar' : 'Change'}
              </button>
            )}
          </div>
          <p
            title={ops.hours}
            className="font-mono tabular-nums text-[0.8125rem] sm:text-sm font-bold text-slate-900 dark:text-[#F4F1EA] mt-0.5 truncate"
          >
            {ops.hours}
          </p>
          <div className={`inline-flex items-center gap-1.5 text-xs font-semibold mt-0.5 ${ops.isOpen ? theme.accentTextClass : 'text-amber-700 dark:text-amber-400'}`}>
            {ops.isOpen ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <CalendarClock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span className="truncate">{ops.statusLabel}</span>
          </div>
        </div>

        {/* 4. Penukar Jajahan Pantas (Semua 10 Daerah Kelantan) */}
        <div className="md:col-span-3 md:pl-5 flex flex-col gap-1.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={`weather-district-select-${role}`}
              className="text-xs font-medium text-slate-600 dark:text-stone-400 whitespace-nowrap"
            >
              {language === 'ms' ? 'Jajahan Kelantan' : 'Kelantan District'}
            </label>
            <select
              id={`weather-district-select-${role}`}
              value={selectedDistrict}
              onChange={(e) => handleDistrictChange(e.target.value as Exclude<KelantanDistrict, 'Semua Jajahan'>)}
              className={`text-xs font-semibold rounded-lg px-2 py-1 border cursor-pointer focus:outline-none ${theme.inputClass}`}
            >
              {KELANTAN_WEATHER_DISTRICTS.map((d) => (
                <option key={d.district} value={d.district}>
                  {d.district}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {QUICK_DISTRICTS.map((dist) => {
              const active = selectedDistrict === dist;
              return (
                <button
                  key={dist}
                  type="button"
                  onClick={() => handleDistrictChange(dist)}
                  className={`px-2.5 py-1 text-[0.75rem] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? theme.segmentedActiveClass
                      : `${theme.surfaceMutedClass} text-slate-700 dark:text-stone-300 hover:text-slate-900 dark:hover:text-white`
                  }`}
                >
                  {dist}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
