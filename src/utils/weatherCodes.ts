import { PrayerMethodOption, TemperatureUnit, WeatherMood } from '../types/weather';

export interface WeatherCodeInfo {
  label: string;
  shortLabel: string;
  moodDay: WeatherMood;
  moodNight: WeatherMood;
  icon: 'sun' | 'moon' | 'cloud-sun' | 'cloud-moon' | 'cloud' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm';
}

const WMO_MAP: Record<number, WeatherCodeInfo> = {
  0: { label: 'Clear Sky', shortLabel: 'Clear', moodDay: 'clear-day', moodNight: 'clear-night', icon: 'sun' },
  1: { label: 'Mainly Clear', shortLabel: 'Mostly Clear', moodDay: 'clear-day', moodNight: 'clear-night', icon: 'sun' },
  2: { label: 'Partly Cloudy', shortLabel: 'Partly Cloudy', moodDay: 'partly-cloudy', moodNight: 'partly-cloudy', icon: 'cloud-sun' },
  3: { label: 'Overcast', shortLabel: 'Cloudy', moodDay: 'cloudy', moodNight: 'cloudy', icon: 'cloud' },
  45: { label: 'Fog', shortLabel: 'Foggy', moodDay: 'fog', moodNight: 'fog', icon: 'fog' },
  48: { label: 'Rime Fog', shortLabel: 'Fog', moodDay: 'fog', moodNight: 'fog', icon: 'fog' },
  51: { label: 'Light Drizzle', shortLabel: 'Drizzle', moodDay: 'rain', moodNight: 'rain', icon: 'drizzle' },
  53: { label: 'Moderate Drizzle', shortLabel: 'Drizzle', moodDay: 'rain', moodNight: 'rain', icon: 'drizzle' },
  55: { label: 'Dense Drizzle', shortLabel: 'Drizzle', moodDay: 'rain', moodNight: 'rain', icon: 'drizzle' },
  56: { label: 'Freezing Drizzle', shortLabel: 'Sleet', moodDay: 'snow', moodNight: 'snow', icon: 'snow' },
  57: { label: 'Heavy Freezing Drizzle', shortLabel: 'Sleet', moodDay: 'snow', moodNight: 'snow', icon: 'snow' },
  61: { label: 'Light Rain', shortLabel: 'Light Rain', moodDay: 'rain', moodNight: 'rain', icon: 'rain' },
  63: { label: 'Moderate Rain', shortLabel: 'Rain', moodDay: 'rain', moodNight: 'rain', icon: 'rain' },
  65: { label: 'Heavy Rain', shortLabel: 'Heavy Rain', moodDay: 'rain', moodNight: 'rain', icon: 'rain' },
  66: { label: 'Freezing Rain', shortLabel: 'Freezing Rain', moodDay: 'snow', moodNight: 'snow', icon: 'snow' },
  67: { label: 'Heavy Freezing Rain', shortLabel: 'Ice Rain', moodDay: 'snow', moodNight: 'snow', icon: 'snow' },
  71: { label: 'Light Snowfall', shortLabel: 'Light Snow', moodDay: 'snow', moodNight: 'snow', icon: 'snow' },
  73: { label: 'Moderate Snowfall', shortLabel: 'Snow', moodDay: 'snow', moodNight: 'snow', icon: 'snow' },
  75: { label: 'Heavy Snowfall', shortLabel: 'Heavy Snow', moodDay: 'snow', moodNight: 'snow', icon: 'snow' },
  77: { label: 'Snow Grains', shortLabel: 'Snow', moodDay: 'snow', moodNight: 'snow', icon: 'snow' },
  80: { label: 'Rain Showers', shortLabel: 'Showers', moodDay: 'rain', moodNight: 'rain', icon: 'rain' },
  81: { label: 'Moderate Showers', shortLabel: 'Showers', moodDay: 'rain', moodNight: 'rain', icon: 'rain' },
  82: { label: 'Violent Showers', shortLabel: 'Downpour', moodDay: 'storm', moodNight: 'storm', icon: 'storm' },
  85: { label: 'Snow Showers', shortLabel: 'Snow Showers', moodDay: 'snow', moodNight: 'snow', icon: 'snow' },
  86: { label: 'Heavy Snow Showers', shortLabel: 'Snowstorm', moodDay: 'snow', moodNight: 'snow', icon: 'snow' },
  95: { label: 'Thunderstorm', shortLabel: 'Storm', moodDay: 'storm', moodNight: 'storm', icon: 'storm' },
  96: { label: 'Thunderstorm with Hail', shortLabel: 'Hail Storm', moodDay: 'storm', moodNight: 'storm', icon: 'storm' },
  99: { label: 'Severe Thunderstorm', shortLabel: 'Severe Storm', moodDay: 'storm', moodNight: 'storm', icon: 'storm' },
};

export function getWeatherInfo(code: number, isDay = true): WeatherCodeInfo {
  const base = WMO_MAP[code] ?? WMO_MAP[2];
  if (!isDay) {
    if (base.icon === 'sun') return { ...base, icon: 'moon' };
    if (base.icon === 'cloud-sun') return { ...base, icon: 'cloud-moon' };
  }
  return base;
}

export function getMoodFromWeatherCode(code: number, isDay: boolean): WeatherMood {
  const info = getWeatherInfo(code, isDay);
  return isDay ? info.moodDay : info.moodNight;
}

export const MOOD_LABELS: { id: WeatherMood; label: string }[] = [
  { id: 'clear-day', label: 'Sunny' },
  { id: 'clear-night', label: 'Clear Night' },
  { id: 'partly-cloudy', label: 'Partly Cloudy' },
  { id: 'cloudy', label: 'Overcast' },
  { id: 'rain', label: 'Rain' },
  { id: 'storm', label: 'Storm' },
  { id: 'snow', label: 'Snow' },
  { id: 'fog', label: 'Fog' },
];

export function getFlowerReaction(mood: WeatherMood, tempC?: number): string {
  const isCold = tempC !== undefined && tempC <= 16;
  const isVeryCold = tempC !== undefined && tempC <= 10;
  const isHot = tempC !== undefined && tempC >= 30;
  const isWarm = tempC !== undefined && tempC >= 25;

  if (mood === 'storm') return 'Holding tight under an umbrella in the storm';
  if (mood === 'rain') return 'Staying dry beneath a teal umbrella';
  if (mood === 'snow') return 'Bundled up in a muffler & beanie in the snow';

  if (mood === 'clear-night') {
    return isCold
      ? 'Sleeping warmly in a cozy muffler under the stars'
      : 'Resting peacefully under the moonlight';
  }

  if (mood === 'clear-day') {
    if (isHot) return 'Wearing sunglasses & a sun-hat in the summer heat';
    if (isVeryCold) return 'Wearing a cozy muffler & beanie in crisp sun';
    if (isCold) return 'Enjoying the sun wrapped in a cozy muffler';
    return 'Soaking up the sunshine with shades on';
  }

  if (mood === 'fog') {
    return isCold
      ? 'Wrapped in a warm muffler in the chilly mist'
      : 'Glowing softly through the morning mist';
  }

  if (isVeryCold) return 'Bundled up in a muffler & beanie';
  if (isCold) return 'Staying cozy in a knitted muffler';
  if (isWarm && mood === 'partly-cloudy') return 'Sunny breeze with shades on';
  return mood === 'cloudy' ? 'Looking up at the drifting clouds' : 'Swaying gently in the breeze';
}

export function formatTemp(celsius: number, unit: TemperatureUnit): string {
  if (unit === 'F') {
    return `${Math.round((celsius * 9) / 5 + 32)}°`;
  }
  return `${Math.round(celsius)}°`;
}

export function convertTempValue(celsius: number, unit: TemperatureUnit): number {
  return unit === 'F' ? (celsius * 9) / 5 + 32 : celsius;
}

export function getWindCompass(degrees: number): string {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const idx = Math.round(((degrees % 360) + 360) % 360 / 22.5) % 16;
  return dirs[idx];
}

export function getUvLabel(uv: number): { label: string; colorClass: string } {
  if (uv < 3) return { label: 'Low', colorClass: 'text-emerald-700 dark:text-emerald-400' };
  if (uv < 6) return { label: 'Moderate', colorClass: 'text-amber-700 dark:text-amber-400' };
  if (uv < 8) return { label: 'High', colorClass: 'text-orange-700 dark:text-orange-400' };
  if (uv < 11) return { label: 'Very High', colorClass: 'text-rose-700 dark:text-rose-400' };
  return { label: 'Extreme', colorClass: 'text-purple-700 dark:text-purple-400' };
}

export function getHumidityLabel(humidity: number): string {
  if (humidity < 30) return 'Dry';
  if (humidity < 60) return 'Comfortable';
  if (humidity < 75) return 'Humid';
  return 'Very humid';
}

export function formatHourLabel(isoTime: string): string {
  // Open-Meteo returns local wall-clock ISO strings like "2026-12-22T14:00"
  const timePart = isoTime.split('T')[1];
  if (!timePart) return isoTime;
  const [hStr, mStr] = timePart.split(':');
  const h = parseInt(hStr, 10);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return mStr && mStr !== '00' ? `${h12}:${mStr} ${suffix}` : `${h12} ${suffix}`;
}

export function formatClock12(hhmm: string): string {
  // Strip timezone tags like "(PKT)" returned by Aladhan API
  const clean = hhmm.split(' ')[0].trim();
  const [hStr, mStr] = clean.split(':');
  if (hStr === undefined || mStr === undefined) return clean;
  const h = parseInt(hStr, 10);
  if (Number.isNaN(h)) return clean;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr.padStart(2, '0')} ${suffix}`;
}

export function formatWeekday(isoDate: string, index: number): string {
  if (index === 0) return 'Today';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(date);
}

export function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(date);
}

export function formatFullDateInTimezone(timezone: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      timeZone: timezone,
    }).format(new Date());
  } catch {
    return new Date().toDateString();
  }
}

export function getLocalTimeParts(timezone: string): { hours: number; minutes: number; seconds: number; formatted: string; dateKey: string } {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour12: false,
      timeZone: timezone,
    }).formatToParts(now);

    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
    const hours = parseInt(get('hour'), 10) % 24;
    const minutes = parseInt(get('minute'), 10);
    const seconds = parseInt(get('second'), 10);
    const formatted = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
      timeZone: timezone,
    }).format(now);
    const dateKey = `${get('day')}-${get('month')}-${get('year')}`;
    return { hours, minutes, seconds, formatted, dateKey };
  } catch {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    return {
      hours: now.getHours(),
      minutes: now.getMinutes(),
      seconds: now.getSeconds(),
      formatted: now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' }),
      dateKey: `${dd}-${mm}-${yyyy}`,
    };
  }
}

export function parseHhmmToMinutes(hhmm: string): number {
  const clean = hhmm.split(' ')[0].trim();
  const [h, m] = clean.split(':').map((n) => parseInt(n, 10));
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function calculateQibla(lat: number, lon: number): { bearing: number; distanceKm: number; cardinal: string } {
  const kaabaLat = 21.422487;
  const kaabaLon = 39.826206;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const φ1 = toRad(lat);
  const φ2 = toRad(kaabaLat);
  const Δλ = toRad(kaabaLon - lon);

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  const bearing = (toDeg(Math.atan2(y, x)) + 360) % 360;

  // Haversine great-circle distance
  const R = 6371;
  const Δφ = φ2 - φ1;
  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(R * c);

  return { bearing, distanceKm, cardinal: getWindCompass(bearing) };
}

export const PRAYER_METHODS: PrayerMethodOption[] = [
  { id: 1, name: 'University of Islamic Sciences, Karachi', shortName: 'Karachi', region: 'Pakistan, India, Bangladesh' },
  { id: 2, name: 'Islamic Society of North America', shortName: 'ISNA', region: 'North America' },
  { id: 3, name: 'Muslim World League', shortName: 'MWL', region: 'Global, Europe, Far East' },
  { id: 4, name: 'Umm Al-Qura University, Makkah', shortName: 'Makkah', region: 'Saudi Arabia & Gulf' },
  { id: 5, name: 'Egyptian General Authority of Survey', shortName: 'Egypt', region: 'Egypt, Africa, Levant' },
  { id: 13, name: 'Diyanet İşleri Başkanlığı', shortName: 'Diyanet', region: 'Turkey' },
  { id: 11, name: 'Majlis Ugama Islam Singapura', shortName: 'Singapore', region: 'Southeast Asia' },
];
