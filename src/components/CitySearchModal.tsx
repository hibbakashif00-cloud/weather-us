import { useEffect, useRef, useState } from 'react';
import { Loader2, MapPin, Navigation, Search, Star, X } from 'lucide-react';
import { CityLocation } from '../types/weather';
import { POPULAR_CITIES, reverseGeocode, searchCities } from '../services/weatherApi';

interface CitySearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCity: (city: CityLocation) => void;
  currentCity: CityLocation;
  savedCities: CityLocation[];
  onToggleSaveCity: (city: CityLocation) => void;
}

export function CitySearchModal({
  isOpen,
  onClose,
  onSelectCity,
  currentCity,
  savedCities,
  onToggleSaveCity,
}: CitySearchModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityLocation[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setResults([]);
    setError(null);
    const id = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(id);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      setError(null);
      try {
        const list = await searchCities(trimmed, controller.signal);
        setResults(list);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError('Could not search locations. Please try again.');
        }
      } finally {
        setSearching(false);
      }
    }, 280);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Location access is not supported by your browser.');
      return;
    }
    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const city = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
          onSelectCity(city);
          onClose();
        } catch {
          setError('Unable to determine your city name.');
        } finally {
          setLocating(false);
        }
      },
      () => {
        setError('Location permission was denied. Search for a city manually.');
        setLocating(false);
      },
      { timeout: 10000 }
    );
  };

  if (!isOpen) return null;

  const isSaved = (id: string) => savedCities.some((c) => c.id === id);

  const renderCityRow = (city: CityLocation) => {
    const active = city.id === currentCity.id;
    const saved = isSaved(city.id);
    const subtitle = [city.admin1, city.country].filter(Boolean).join(', ');
    return (
      <div
        key={city.id}
        className={`flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 transition-colors ${
          active
            ? 'bg-sky-500/14 text-slate-950 dark:text-white'
            : 'hover:bg-slate-900/5 dark:hover:bg-white/8 text-slate-800 dark:text-slate-100'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            onSelectCity(city);
            onClose();
          }}
          className="flex flex-1 min-w-0 items-center gap-3 text-left cursor-pointer"
        >
          <MapPin className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
          <div className="min-w-0">
            <div className="truncate text-sm font-medium">{city.name}</div>
            <div className="truncate text-xs text-slate-600 dark:text-slate-400">
              {subtitle || `${city.latitude.toFixed(2)}, ${city.longitude.toFixed(2)}`}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
            {city.latitude.toFixed(1)}°, {city.longitude.toFixed(1)}°
          </span>
          <button
            type="button"
            onClick={() => onToggleSaveCity(city)}
            aria-label={saved ? `Remove ${city.name} from saved cities` : `Save ${city.name}`}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              saved
                ? 'text-amber-500 hover:bg-amber-500/12'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-500/10'
            }`}
          >
            <Star className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-24 bg-slate-950/55"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      data-interactive-ui="true"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search city"
        className="w-full max-w-lg rounded-2xl weather-panel-strong overflow-hidden shadow-2xl animate-panel-enter"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200/80 dark:border-slate-700/70">
          <Search className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any city worldwide..."
            className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none"
          />
          {searching && <Loader2 className="h-4 w-4 shrink-0 animate-spin text-sky-600 dark:text-sky-400" />}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close city search"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-500/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-3 border-b border-slate-200/70 dark:border-slate-700/60">
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={locating}
            className="w-full flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors cursor-pointer disabled:opacity-60"
          >
            {locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Navigation className="h-4 w-4" />}
            <span>{locating ? 'Detecting location...' : 'Use Current Location'}</span>
          </button>
          {error && <p className="mt-2 text-xs text-rose-600 dark:text-rose-400 text-center">{error}</p>}
        </div>

        <div className="max-h-80 overflow-y-auto thin-scroll p-3 space-y-4">
          {query.trim().length >= 2 ? (
            <div>
              <h3 className="px-3 pb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                Search results
              </h3>
              {results.length === 0 && !searching ? (
                <p className="px-3 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                  No matching cities found for &ldquo;{query.trim()}&rdquo;.
                </p>
              ) : (
                <div className="space-y-0.5">{results.map(renderCityRow)}</div>
              )}
            </div>
          ) : (
            <>
              {savedCities.length > 0 && (
                <div>
                  <h3 className="px-3 pb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    Saved cities
                  </h3>
                  <div className="space-y-0.5">{savedCities.map(renderCityRow)}</div>
                </div>
              )}

              <div>
                <h3 className="px-3 pb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  Popular destinations
                </h3>
                <div className="space-y-0.5">{POPULAR_CITIES.map(renderCityRow)}</div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
