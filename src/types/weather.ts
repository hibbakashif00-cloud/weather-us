export type WeatherMood =
  | 'clear-day'
  | 'clear-night'
  | 'partly-cloudy'
  | 'cloudy'
  | 'rain'
  | 'storm'
  | 'snow'
  | 'fog';

export type TemperatureUnit = 'C' | 'F';
export type ThemeMode = 'light' | 'dark';
export type AppTab = 'weather' | 'islamic';

export interface CityLocation {
  id: string;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export interface CurrentWeather {
  time: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  dewPoint: number;
  precipitation: number;
  rain: number;
  weatherCode: number;
  cloudCover: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  windGusts: number;
  uvIndex: number;
  isDay: boolean;
}

export interface HourlyPoint {
  time: string;
  temperature: number;
  precipitationProbability: number;
  weatherCode: number;
  humidity: number;
  windSpeed: number;
  isDay: boolean;
}

export interface DailyPoint {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  sunrise: string;
  sunset: string;
  uvIndexMax: number;
  precipitationSum: number;
  precipitationProbabilityMax: number;
  windSpeedMax: number;
  windDirectionDominant: number;
}

export interface WeatherData {
  timezone: string;
  timezoneAbbreviation: string;
  utcOffsetSeconds: number;
  current: CurrentWeather;
  hourly: HourlyPoint[];
  daily: DailyPoint[];
  fetchedAt: number;
}

export interface PrayerTimings {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Sunset: string;
  Maghrib: string;
  Isha: string;
  Imsak: string;
  Midnight: string;
}

export interface HijriDateInfo {
  date: string;
  day: string;
  weekdayEn: string;
  weekdayAr: string;
  monthNumber: number;
  monthEn: string;
  monthAr: string;
  year: string;
  designation: string;
  holidays: string[];
}

export interface GregorianDateInfo {
  date: string;
  day: string;
  weekdayEn: string;
  monthEn: string;
  monthNumber: number;
  year: string;
}

export interface IslamicDayData {
  timings: PrayerTimings;
  hijri: HijriDateInfo;
  gregorian: GregorianDateInfo;
  methodName: string;
  timezone: string;
  school: number;
  methodId: number;
}

export interface MonthlyCalendarEntry {
  gregorianDate: string;
  gregorianDay: string;
  weekdayShort: string;
  hijriDay: string;
  hijriMonthEn: string;
  hijriYear: string;
  holidays: string[];
  timings: {
    Fajr: string;
    Sunrise: string;
    Dhuhr: string;
    Asr: string;
    Maghrib: string;
    Isha: string;
  };
}

export interface PrayerMethodOption {
  id: number;
  name: string;
  shortName: string;
  region: string;
}
