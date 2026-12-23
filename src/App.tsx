import { useCallback, useEffect, useMemo, useState } from 'react';
import { Moon, Search, Sun } from 'lucide-react';
import {
  AppTab,
  CityLocation,
  IslamicDayData,
  TemperatureUnit,
  ThemeMode,
  WeatherData,
  WeatherMood,
} from './types/weather';
import { DEFAULT_CITY, fetchIslamicDay, fetchWeather } from './services/weatherApi';
import { getLocalTimeParts, getMoodFromWeatherCode } from './utils/weatherCodes';
import { WeatherScene3D } from './components/WeatherScene3D';
import { WeatherTab } from './components/WeatherTab';
import { IslamicTab } from './components/IslamicTab';
import { CitySearchModal } from './components/CitySearchModal';

const STORAGE_KEYS = {
  theme: 'weatherus_theme',
  unit: 'weatherus_unit',
  city: 'weatherus_city',
  savedCities: 'weatherus_saved_cities',
  method: 'weatherus_prayer_method',
  school: 'weatherus_prayer_school',
  hijriAdj: 'weatherus_hijri_adj',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      if (saved === 'light' || saved === 'dark') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [activeTab, setActiveTab] = useState<AppTab>('weather');
  const [unit, setUnit] = useState<TemperatureUnit>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.unit);
      return saved === 'F' ? 'F' : 'C';
    } catch {
      return 'C';
    }
  });

  const [city, setCity] = useState<CityLocation>(() => readJson(STORAGE_KEYS.city, DEFAULT_CITY));
  const [savedCities, setSavedCities] = useState<CityLocation[]>(() =>
    readJson(STORAGE_KEYS.savedCities, [DEFAULT_CITY])
  );
  const [searchOpen, setSearchOpen] = useState(false);

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const [previewMood, setPreviewMood] = useState<WeatherMood | null>(null);
  const [zenMode, setZenMode] = useState(false);

  // Islamic tab state
  const [methodId, setMethodId] = useState<number>(() => readJson(STORAGE_KEYS.method, 1));
  const [school, setSchool] = useState<number>(() => readJson(STORAGE_KEYS.school, 1));
  const [hijriAdjustment, setHijriAdjustment] = useState<number>(() => readJson(STORAGE_KEYS.hijriAdj, 0));
  const [islamicData, setIslamicData] = useState<IslamicDayData | null>(null);
  const [islamicLoading, setIslamicLoading] = useState(false);
  const [islamicError, setIslamicError] = useState<string | null>(null);

  const [tick, setTick] = useState(0);

  // Sync Tailwind v4 `.dark` class on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Persist user preferences
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.unit, unit);
    } catch {
      // ignore
    }
  }, [unit]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.city, JSON.stringify(city));
    } catch {
      // ignore
    }
  }, [city]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.savedCities, JSON.stringify(savedCities));
    } catch {
      // ignore
    }
  }, [savedCities]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.method, JSON.stringify(methodId));
      localStorage.setItem(STORAGE_KEYS.school, JSON.stringify(school));
      localStorage.setItem(STORAGE_KEYS.hijriAdj, JSON.stringify(hijriAdjustment));
    } catch {
      // ignore
    }
  }, [methodId, school, hijriAdjustment]);

  // Live 1-second clock for selected city's timezone
  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const activeTimezone = weather?.timezone || city.timezone || 'UTC';
  const nowClock = useMemo(() => {
    void tick;
    return getLocalTimeParts(activeTimezone);
  }, [activeTimezone, tick]);

  // Load live weather data
  const loadWeather = useCallback(
    async (signal?: AbortSignal) => {
      setWeatherLoading(true);
      setWeatherError(null);
      try {
        const data = await fetchWeather(city.latitude, city.longitude, signal);
        setWeather(data);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setWeatherError((err as Error).message || 'Could not load weather data.');
        }
      } finally {
        setWeatherLoading(false);
      }
    },
    [city.latitude, city.longitude]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadWeather(controller.signal);
    return () => controller.abort();
  }, [loadWeather]);

  // Load live Islamic date & prayer times
  const loadIslamic = useCallback(
    async (signal?: AbortSignal) => {
      setIslamicLoading(true);
      setIslamicError(null);
      try {
        const dateKey = getLocalTimeParts(activeTimezone).dateKey;
        const data = await fetchIslamicDay(
          city.latitude,
          city.longitude,
          dateKey,
          methodId,
          school,
          hijriAdjustment,
          signal
        );
        setIslamicData(data);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setIslamicError((err as Error).message || 'Could not load prayer times.');
        }
      } finally {
        setIslamicLoading(false);
      }
    },
    [city.latitude, city.longitude, activeTimezone, methodId, school, hijriAdjustment]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadIslamic(controller.signal);
    return () => controller.abort();
  }, [loadIslamic]);

  const handleToggleSaveCity = (target: CityLocation) => {
    setSavedCities((prev) => {
      const exists = prev.some((c) => c.id === target.id);
      if (exists) return prev.filter((c) => c.id !== target.id);
      return [target, ...prev].slice(0, 8);
    });
  };

  const handleSelectCity = (nextCity: CityLocation) => {
    setCity(nextCity);
    setPreviewMood(null);
  };

  // Compute active 3D scene mood (switches smoothly with live weather or user preview)
  const liveMood: WeatherMood = useMemo(() => {
    if (!weather) return theme === 'dark' ? 'clear-night' : 'clear-day';
    return getMoodFromWeatherCode(weather.current.weatherCode, weather.current.isDay);
  }, [weather, theme]);

  const activeMood: WeatherMood = useMemo(() => {
    if (activeTab === 'weather' && previewMood) return previewMood;
    if (activeTab === 'islamic') {
      return theme === 'dark' ? 'clear-night' : liveMood === 'storm' ? 'cloudy' : liveMood;
    }
    return liveMood;
  }, [activeTab, previewMood, liveMood, theme]);

  return (
    <div className="relative min-h-screen flex flex-col text-slate-900 dark:text-slate-100">
      {/* Full-Bleed Interactive 3D Animated Sky Scene */}
      <WeatherScene3D
        mood={activeMood}
        theme={theme}
        windSpeed={weather?.current.windSpeed ?? 12}
        interactiveBoost={zenMode && activeTab === 'weather'}
      />

      {/* Sticky Clean 3-Zone Header */}
      <header
        data-interactive-ui="true"
        className="sticky top-0 z-30 border-b border-slate-900/10 dark:border-white/10 bg-white/82 dark:bg-slate-950/76 transition-colors"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand wordmark (single text element) */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('weather');
              setZenMode(false);
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Weather Us
          </button>

          {/* Zone 2: Clean single-line tabs (Weather & separate Islamic tab) */}
          <nav className="flex items-center gap-5 sm:gap-7" aria-label="Primary sections">
            <button
              type="button"
              onClick={() => setActiveTab('weather')}
              className={`relative py-4 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'weather'
                  ? 'text-slate-950 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Weather
              {activeTab === 'weather' && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-sky-600 dark:bg-sky-400 rounded-full" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('islamic');
                setZenMode(false);
              }}
              className={`relative py-4 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'islamic'
                  ? 'text-slate-950 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              Islamic
              {activeTab === 'islamic' && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-teal-600 dark:bg-teal-400 rounded-full" />
              )}
            </button>
          </nav>

          {/* Zone 3: City Search & Dark/Light Mode Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-900/8 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              {theme === 'dark' ? <Sun className="h-4.5 w-4.5 text-amber-300" /> : <Moon className="h-4.5 w-4.5 text-slate-700" />}
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">{city.name}</span>
              <span className="sm:hidden">City</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="relative z-10 flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-5 sm:py-7 pointer-events-none">
        <div>
        {activeTab === 'weather' ? (
          <WeatherTab
            city={city}
            weather={weather}
            loading={weatherLoading}
            error={weatherError}
            unit={unit}
            theme={theme}
            localTimeFormatted={nowClock.formatted}
            activeMood={activeMood}
            previewMood={previewMood}
            onSelectPreviewMood={setPreviewMood}
            onToggleUnit={() => setUnit((u) => (u === 'C' ? 'F' : 'C'))}
            onOpenSearch={() => setSearchOpen(true)}
            onRefresh={() => loadWeather()}
            zenMode={zenMode}
            onToggleZenMode={() => setZenMode((z) => !z)}
          />
        ) : (
          <IslamicTab
            city={city}
            islamicData={islamicData}
            loading={islamicLoading}
            error={islamicError}
            timezone={activeTimezone}
            nowClock={nowClock}
            methodId={methodId}
            school={school}
            hijriAdjustment={hijriAdjustment}
            onChangeMethod={setMethodId}
            onChangeSchool={setSchool}
            onChangeHijriAdjustment={setHijriAdjustment}
            onOpenSearch={() => setSearchOpen(true)}
            onRefresh={() => loadIslamic()}
          />
        )}
        </div>
      </main>

      {/* Quiet Footer */}
      {!zenMode && (
        <footer className="relative z-10 mt-auto py-4 px-4 sm:px-6">
          <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-2 text-xs text-slate-800/80 dark:text-slate-200/75">
            <span>Weather Us</span>
            <span>
              Live weather via Open-Meteo · Prayer times &amp; Hijri dates via Aladhan
            </span>
          </div>
        </footer>
      )}

      <CitySearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectCity={handleSelectCity}
        currentCity={city}
        savedCities={savedCities}
        onToggleSaveCity={handleToggleSaveCity}
      />
    </div>
  );
}
