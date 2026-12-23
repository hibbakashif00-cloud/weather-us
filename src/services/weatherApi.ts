import {
  CityLocation,
  DailyPoint,
  HourlyPoint,
  IslamicDayData,
  MonthlyCalendarEntry,
  WeatherData,
} from '../types/weather';

const DEFAULT_CITY: CityLocation = {
  id: 'lahore-pk',
  name: 'Lahore',
  country: 'Pakistan',
  admin1: 'Punjab',
  latitude: 31.5497,
  longitude: 74.3436,
  timezone: 'Asia/Karachi',
};

export const POPULAR_CITIES: CityLocation[] = [
  DEFAULT_CITY,
  { id: 'karachi-pk', name: 'Karachi', country: 'Pakistan', admin1: 'Sindh', latitude: 24.8607, longitude: 67.0011, timezone: 'Asia/Karachi' },
  { id: 'islamabad-pk', name: 'Islamabad', country: 'Pakistan', admin1: 'Islamabad', latitude: 33.6844, longitude: 73.0479, timezone: 'Asia/Karachi' },
  { id: 'makkah-sa', name: 'Makkah', country: 'Saudi Arabia', admin1: 'Makkah', latitude: 21.3891, longitude: 39.8579, timezone: 'Asia/Riyadh' },
  { id: 'dubai-ae', name: 'Dubai', country: 'United Arab Emirates', admin1: 'Dubai', latitude: 25.2048, longitude: 55.2708, timezone: 'Asia/Dubai' },
  { id: 'istanbul-tr', name: 'Istanbul', country: 'Turkey', admin1: 'Istanbul', latitude: 41.0082, longitude: 28.9784, timezone: 'Europe/Istanbul' },
  { id: 'london-gb', name: 'London', country: 'United Kingdom', admin1: 'England', latitude: 51.5072, longitude: -0.1276, timezone: 'Europe/London' },
  { id: 'new-york-us', name: 'New York', country: 'United States', admin1: 'New York', latitude: 40.7128, longitude: -74.006, timezone: 'America/New_York' },
];

export { DEFAULT_CITY };

export async function searchCities(query: string, signal?: AbortSignal): Promise<CityLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=8&language=en&format=json`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error('Unable to search cities right now.');
  const data = await res.json();
  if (!Array.isArray(data.results)) return [];
  return data.results.map((r: Record<string, unknown>) => ({
    id: `${r.id ?? `${r.latitude}-${r.longitude}`}`,
    name: String(r.name ?? ''),
    country: String(r.country ?? ''),
    admin1: r.admin1 ? String(r.admin1) : undefined,
    latitude: Number(r.latitude),
    longitude: Number(r.longitude),
    timezone: r.timezone ? String(r.timezone) : undefined,
  }));
}

export async function reverseGeocode(lat: number, lon: number): Promise<CityLocation> {
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      const city = data.city || data.locality || data.principalSubdivision || 'Current Location';
      const country = data.countryName || '';
      const admin1 = data.principalSubdivision && data.principalSubdivision !== city ? data.principalSubdivision : undefined;
      return {
        id: `gps-${lat.toFixed(3)}-${lon.toFixed(3)}`,
        name: city,
        country,
        admin1,
        latitude: lat,
        longitude: lon,
      };
    }
  } catch {
    // Fall through to coordinate fallback
  }
  return {
    id: `gps-${lat.toFixed(3)}-${lon.toFixed(3)}`,
    name: 'Current Location',
    country: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
    latitude: lat,
    longitude: lon,
  };
}

export async function fetchWeather(lat: number, lon: number, signal?: AbortSignal): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lon.toFixed(4),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'rain',
      'weather_code',
      'cloud_cover',
      'surface_pressure',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'dew_point_2m',
      'precipitation_probability',
      'weather_code',
      'uv_index',
      'wind_speed_10m',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
      'wind_direction_10m_dominant',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
  });

  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, { signal });
  if (!res.ok) {
    throw new Error('Could not load live weather data.');
  }
  const data = await res.json();
  const c = data.current;
  const h = data.hourly;
  const d = data.daily;

  // Match the current hour index for dew point & UV index
  const currentTimePrefix = String(c.time ?? '').slice(0, 13);
  let startIdx = 0;
  if (Array.isArray(h.time)) {
    const found = h.time.findIndex((t: string) => t.slice(0, 13) >= currentTimePrefix);
    startIdx = found >= 0 ? found : 0;
  }

  const hourly: HourlyPoint[] = [];
  for (let i = startIdx; i < Math.min(startIdx + 24, h.time.length); i++) {
    hourly.push({
      time: h.time[i],
      temperature: Number(h.temperature_2m[i] ?? 0),
      precipitationProbability: Number(h.precipitation_probability?.[i] ?? 0),
      weatherCode: Number(h.weather_code?.[i] ?? c.weather_code),
      humidity: Number(h.relative_humidity_2m?.[i] ?? c.relative_humidity_2m),
      windSpeed: Number(h.wind_speed_10m?.[i] ?? c.wind_speed_10m),
      isDay: Number(h.is_day?.[i] ?? 1) === 1,
    });
  }

  const daily: DailyPoint[] = d.time.map((dateStr: string, idx: number) => ({
    date: dateStr,
    weatherCode: Number(d.weather_code?.[idx] ?? 0),
    tempMax: Number(d.temperature_2m_max?.[idx] ?? 0),
    tempMin: Number(d.temperature_2m_min?.[idx] ?? 0),
    sunrise: String(d.sunrise?.[idx] ?? ''),
    sunset: String(d.sunset?.[idx] ?? ''),
    uvIndexMax: Number(d.uv_index_max?.[idx] ?? 0),
    precipitationSum: Number(d.precipitation_sum?.[idx] ?? 0),
    precipitationProbabilityMax: Number(d.precipitation_probability_max?.[idx] ?? 0),
    windSpeedMax: Number(d.wind_speed_10m_max?.[idx] ?? 0),
    windDirectionDominant: Number(d.wind_direction_10m_dominant?.[idx] ?? 0),
  }));

  const currentDewPoint = Number(h.dew_point_2m?.[startIdx] ?? c.temperature_2m - 4);
  const currentUv = Number(h.uv_index?.[startIdx] ?? 0);

  return {
    timezone: String(data.timezone ?? 'UTC'),
    timezoneAbbreviation: String(data.timezone_abbreviation ?? ''),
    utcOffsetSeconds: Number(data.utc_offset_seconds ?? 0),
    current: {
      time: String(c.time ?? ''),
      temperature: Number(c.temperature_2m ?? 0),
      apparentTemperature: Number(c.apparent_temperature ?? c.temperature_2m ?? 0),
      humidity: Number(c.relative_humidity_2m ?? 0),
      dewPoint: currentDewPoint,
      precipitation: Number(c.precipitation ?? 0),
      rain: Number(c.rain ?? 0),
      weatherCode: Number(c.weather_code ?? 0),
      cloudCover: Number(c.cloud_cover ?? 0),
      pressure: Number(c.surface_pressure ?? 1013),
      windSpeed: Number(c.wind_speed_10m ?? 0),
      windDirection: Number(c.wind_direction_10m ?? 0),
      windGusts: Number(c.wind_gusts_10m ?? c.wind_speed_10m ?? 0),
      uvIndex: currentUv,
      isDay: Number(c.is_day ?? 1) === 1,
    },
    hourly,
    daily,
    fetchedAt: Date.now(),
  };
}

export async function fetchIslamicDay(
  lat: number,
  lon: number,
  dateDDMMYYYY: string,
  methodId: number,
  school: number,
  hijriAdjustment: number,
  signal?: AbortSignal
): Promise<IslamicDayData> {
  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lon.toFixed(4),
    method: String(methodId),
    school: String(school),
    adjustment: String(hijriAdjustment),
  });
  const res = await fetch(`https://api.aladhan.com/v1/timings/${dateDDMMYYYY}?${params.toString()}`, { signal });
  if (!res.ok) {
    throw new Error('Could not load prayer times right now.');
  }
  const payload = await res.json();
  if (payload.code !== 200 || !payload.data) {
    throw new Error('Invalid prayer times response.');
  }
  const d = payload.data;
  const t = d.timings;
  const hj = d.date.hijri;
  const gr = d.date.gregorian;

  return {
    timings: {
      Fajr: String(t.Fajr),
      Sunrise: String(t.Sunrise),
      Dhuhr: String(t.Dhuhr),
      Asr: String(t.Asr),
      Sunset: String(t.Sunset),
      Maghrib: String(t.Maghrib),
      Isha: String(t.Isha),
      Imsak: String(t.Imsak),
      Midnight: String(t.Midnight),
    },
    hijri: {
      date: String(hj.date),
      day: String(hj.day),
      weekdayEn: String(hj.weekday?.en ?? ''),
      weekdayAr: String(hj.weekday?.ar ?? ''),
      monthNumber: Number(hj.month?.number ?? 1),
      monthEn: String(hj.month?.en ?? ''),
      monthAr: String(hj.month?.ar ?? ''),
      year: String(hj.year ?? ''),
      designation: String(hj.designation?.abbreviated ?? 'AH'),
      holidays: Array.isArray(hj.holidays) ? hj.holidays : [],
    },
    gregorian: {
      date: String(gr.date),
      day: String(gr.day),
      weekdayEn: String(gr.weekday?.en ?? ''),
      monthEn: String(gr.month?.en ?? ''),
      monthNumber: Number(gr.month?.number ?? 1),
      year: String(gr.year ?? ''),
    },
    methodName: String(d.meta?.method?.name ?? ''),
    timezone: String(d.meta?.timezone ?? 'UTC'),
    school,
    methodId,
  };
}

export async function fetchMonthlyIslamicCalendar(
  lat: number,
  lon: number,
  year: number,
  month: number,
  methodId: number,
  school: number,
  hijriAdjustment: number,
  signal?: AbortSignal
): Promise<MonthlyCalendarEntry[]> {
  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lon.toFixed(4),
    method: String(methodId),
    school: String(school),
    adjustment: String(hijriAdjustment),
  });
  const res = await fetch(`https://api.aladhan.com/v1/calendar/${year}/${month}?${params.toString()}`, { signal });
  if (!res.ok) {
    throw new Error('Could not load monthly Islamic calendar.');
  }
  const payload = await res.json();
  if (payload.code !== 200 || !Array.isArray(payload.data)) {
    throw new Error('Invalid calendar response.');
  }

  return payload.data.map((entry: Record<string, any>) => ({
    gregorianDate: String(entry.date?.gregorian?.date ?? ''),
    gregorianDay: String(entry.date?.gregorian?.day ?? ''),
    weekdayShort: String(entry.date?.gregorian?.weekday?.en ?? '').slice(0, 3),
    hijriDay: String(entry.date?.hijri?.day ?? ''),
    hijriMonthEn: String(entry.date?.hijri?.month?.en ?? ''),
    hijriYear: String(entry.date?.hijri?.year ?? ''),
    holidays: Array.isArray(entry.date?.hijri?.holidays) ? entry.date.hijri.holidays : [],
    timings: {
      Fajr: String(entry.timings?.Fajr ?? '').split(' ')[0],
      Sunrise: String(entry.timings?.Sunrise ?? '').split(' ')[0],
      Dhuhr: String(entry.timings?.Dhuhr ?? '').split(' ')[0],
      Asr: String(entry.timings?.Asr ?? '').split(' ')[0],
      Maghrib: String(entry.timings?.Maghrib ?? '').split(' ')[0],
      Isha: String(entry.timings?.Isha ?? '').split(' ')[0],
    },
  }));
}
