import { useMemo, useState } from 'react';
import {
  Cloud,
  Droplets,
  Eye,
  EyeOff,
  Gauge,
  MapPin,
  RefreshCw,
  Sunrise,
  Sunset,
  Thermometer,
  Umbrella,
  Wind,
} from 'lucide-react';
import {
  CityLocation,
  TemperatureUnit,
  ThemeMode,
  WeatherData,
  WeatherMood,
} from '../types/weather';
import {
  convertTempValue,
  formatFullDateInTimezone,
  formatHourLabel,
  formatShortDate,
  formatTemp,
  formatWeekday,
  getFlowerReaction,
  getHumidityLabel,
  getUvLabel,
  getWeatherInfo,
  getWindCompass,
  MOOD_LABELS,
} from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';
import { FlowerMascot3D } from './FlowerMascot3D';

interface WeatherTabProps {
  city: CityLocation;
  weather: WeatherData | null;
  loading: boolean;
  error: string | null;
  unit: TemperatureUnit;
  theme: ThemeMode;
  localTimeFormatted: string;
  activeMood: WeatherMood;
  previewMood: WeatherMood | null;
  onSelectPreviewMood: (mood: WeatherMood | null) => void;
  onToggleUnit: () => void;
  onOpenSearch: () => void;
  onRefresh: () => void;
  zenMode: boolean;
  onToggleZenMode: () => void;
}

export function WeatherTab({
  city,
  weather,
  loading,
  error,
  unit,
  theme,
  localTimeFormatted,
  activeMood,
  previewMood,
  onSelectPreviewMood,
  onToggleUnit,
  onOpenSearch,
  onRefresh,
  zenMode,
  onToggleZenMode,
}: WeatherTabProps) {
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [hoveredHourIdx, setHoveredHourIdx] = useState<number | null>(null);

  const hourlyChart = useMemo(() => {
    if (!weather || weather.hourly.length === 0) return null;
    const slice = weather.hourly.slice(0, 18);
    const temps = slice.map((h) => convertTempValue(h.temperature, unit));
    const minT = Math.min(...temps);
    const maxT = Math.max(...temps);
    const range = Math.max(maxT - minT, 4);
    const width = 760;
    const height = 148;
    const padX = 28;
    const padTop = 26;
    const padBottom = 34;
    const innerW = width - padX * 2;
    const innerH = height - padTop - padBottom;

    const points = slice.map((h, i) => {
      const x = padX + (i / Math.max(slice.length - 1, 1)) * innerW;
      const y = padTop + (1 - (temps[i] - minT) / range) * innerH;
      return { x, y, temp: temps[i], item: h, index: i };
    });

    // Smooth cubic path
    let linePath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const cx = (prev.x + curr.x) / 2;
      linePath += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`;
    }
    const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padBottom} L ${points[0].x} ${height - padBottom} Z`;

    return { width, height, padBottom, points, linePath, areaPath };
  }, [weather, unit]);

  // Daylight progress calculation (sunrise to sunset)
  const daylight = useMemo(() => {
    if (!weather || !weather.daily[0]) return null;
    const sr = weather.daily[0].sunrise.split('T')[1];
    const ss = weather.daily[0].sunset.split('T')[1];
    const nowT = weather.current.time.split('T')[1];
    if (!sr || !ss || !nowT) return null;
    const toMin = (s: string) => {
      const [h, m] = s.split(':').map(Number);
      return h * 60 + m;
    };
    const srM = toMin(sr);
    const ssM = toMin(ss);
    const nowM = toMin(nowT);
    const total = Math.max(ssM - srM, 1);
    const pct = Math.max(0, Math.min(1, (nowM - srM) / total));
    const hours = Math.floor(total / 60);
    const mins = total % 60;
    return { sr, ss, pct, durationLabel: `${hours}h ${mins}m daylight` };
  }, [weather]);

  // Weekly min/max range for proportional temperature bars
  const weeklyRange = useMemo(() => {
    if (!weather || weather.daily.length === 0) return { min: 0, max: 1 };
    return {
      min: Math.min(...weather.daily.map((d) => d.tempMin)),
      max: Math.max(...weather.daily.map((d) => d.tempMax)),
    };
  }, [weather]);

  if (loading && !weather) {
    return (
      <div className="space-y-5 animate-panel-enter">
        <div className="weather-panel rounded-2xl p-6 sm:p-8 h-60 flex flex-col justify-between">
          <div className="h-5 w-40 rounded bg-slate-400/25" />
          <div className="h-16 w-48 rounded bg-slate-400/25" />
          <div className="h-4 w-72 rounded bg-slate-400/20" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 weather-panel rounded-2xl p-6 h-72" />
          <div className="lg:col-span-5 weather-panel rounded-2xl p-6 h-72" />
        </div>
      </div>
    );
  }

  if (error && !weather) {
    return (
      <div data-interactive-ui="true" className="weather-panel rounded-2xl p-8 text-center animate-panel-enter pointer-events-auto">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Unable to load weather
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{error}</p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onRefresh}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
          >
            Try Again
          </button>
          <button
            type="button"
            onClick={onOpenSearch}
            className="px-4 py-2 rounded-lg text-sm font-medium weather-subtle text-slate-800 dark:text-slate-100 cursor-pointer"
          >
            Change City
          </button>
        </div>
      </div>
    );
  }

  if (!weather) return null;

  const info = getWeatherInfo(weather.current.weatherCode, weather.current.isDay);
  const uv = getUvLabel(weather.current.uvIndex);
  const today = weather.daily[0];
  const selectedDay = weather.daily[Math.min(selectedDayIdx, weather.daily.length - 1)];
  const activeHour =
    hoveredHourIdx !== null && hourlyChart
      ? hourlyChart.points[hoveredHourIdx]?.item
      : weather.hourly[0];

  // Compact bottom 3D scene switcher (kept unobtrusive in both Zen and standard modes)
  const sceneDock = (
    <div
      data-interactive-ui="true"
      className="weather-panel rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 pointer-events-auto"
    >
      <div className="flex items-center gap-2 overflow-x-auto thin-scroll max-w-full pb-0.5 sm:pb-0">
        <button
          type="button"
          onClick={() => onSelectPreviewMood(null)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            previewMood === null
              ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-900/6 dark:hover:bg-white/10'
          }`}
        >
          Live Sky
        </button>
        {MOOD_LABELS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => onSelectPreviewMood(m.id)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              previewMood === m.id
                ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-900/6 dark:hover:bg-white/10'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={onToggleZenMode}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium weather-subtle text-slate-800 dark:text-slate-200 hover:border-slate-400/50 whitespace-nowrap shrink-0 cursor-pointer"
      >
        {zenMode ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
        <span>{zenMode ? 'Show Forecast' : '3D Sky View'}</span>
      </button>
    </div>
  );

  // 3D Sky View (Zen mode) — full sky backdrop with compact floating card & flower companion
  if (zenMode) {
    return (
      <div className="min-h-[calc(100vh-140px)] flex flex-col justify-between animate-panel-enter">
        <div className="flex items-start justify-between gap-4 pt-2 pointer-events-none">
          <div data-interactive-ui="true" className="weather-panel rounded-2xl px-5 py-3.5 flex items-center gap-4 pointer-events-auto">
            <div>
              <div className="text-xs text-slate-600 dark:text-slate-300">
                {city.name}, {city.country}
                <span aria-hidden="true"> · </span>
                <span className="font-mono-num">{localTimeFormatted}</span>
              </div>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="font-display font-mono-num text-4xl font-semibold text-slate-950 dark:text-white">
                  {formatTemp(weather.current.temperature, unit)}
                </span>
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  {previewMood ? MOOD_LABELS.find((m) => m.id === previewMood)?.label : info.label}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {getFlowerReaction(activeMood, weather.current.temperature)}
              </p>
            </div>
            <FlowerMascot3D
              mood={activeMood}
              tempC={weather.current.temperature}
              theme={theme}
              className="w-[100px] h-[106px] shrink-0"
            />
          </div>
        </div>

        <div className="pb-4 space-y-2 pointer-events-none">
          <p className="text-center text-xs font-medium text-slate-900/80 dark:text-white/85 drop-shadow-sm">
            Drag anywhere on the sky to tilt · Tap the flower to bounce
          </p>
          <div className="pointer-events-auto">{sceneDock}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-panel-enter">
      {/* Clean Full-Width Hero Weather Card with Small Interactive 3D Flower on Sand (Right Box Area) */}
      <section
        data-interactive-ui="true"
        className="weather-panel rounded-2xl p-5 sm:p-7 space-y-5 pointer-events-auto"
      >
        <div className="flex items-start justify-between gap-4">
          {/* Top-left location & local time */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600 dark:text-slate-300 min-w-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex items-center gap-1.5 font-medium text-slate-900 dark:text-white hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
            >
              <MapPin className="h-4 w-4 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>{city.name}</span>
            </button>
            <span aria-hidden="true">·</span>
            <span>{[city.admin1, city.country].filter(Boolean).join(', ')}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">{localTimeFormatted}</span>
          </div>

          {/* Top-right unit switch & refresh */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="inline-flex items-center rounded-lg p-0.5 weather-subtle" role="group" aria-label="Temperature unit">
              <button
                type="button"
                onClick={() => unit !== 'C' && onToggleUnit()}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  unit === 'C'
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                °C
              </button>
              <button
                type="button"
                onClick={() => unit !== 'F' && onToggleUnit()}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  unit === 'F'
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                °F
              </button>
            </div>
            <button
              type="button"
              onClick={onRefresh}
              aria-label="Refresh weather data"
              className="p-1.5 rounded-lg weather-subtle text-slate-700 dark:text-slate-200 hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Middle Row: Temperature & Condition on Left + Small 3D Flower on Sand right beneath controls on Right */}
        <div className="flex items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <div className="font-display font-mono-num text-6xl sm:text-7xl md:text-[5rem] font-semibold tracking-tight leading-none text-slate-950 dark:text-white">
                {formatTemp(weather.current.temperature, unit)}
              </div>
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <WeatherIcon code={weather.current.weatherCode} isDay={weather.current.isDay} className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
                  <h1 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white truncate">
                    {info.label}
                  </h1>
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-300 font-mono-num">
                  Feels like {formatTemp(weather.current.apparentTemperature, unit)}
                  {today && (
                    <>
                      <span aria-hidden="true"> · </span>
                      <span>
                        H {formatTemp(today.tempMax, unit)} / L {formatTemp(today.tempMin, unit)}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {getFlowerReaction(activeMood, weather.current.temperature)}
            </p>
            <div className="text-xs text-slate-600 dark:text-slate-300">
              {formatFullDateInTimezone(weather.timezone)}
              <span aria-hidden="true"> · </span>
              <span>{weather.timezone}</span>
            </div>
          </div>

          {/* Small Interactive 3D Flower on Sand — placed cleanly in the exact right-side hero spot */}
          <div className="shrink-0 flex flex-col items-center">
            <FlowerMascot3D
              mood={activeMood}
              tempC={weather.current.temperature}
              theme={theme}
              className="w-[126px] h-[132px] sm:w-[152px] sm:h-[156px]"
            />
          </div>
        </div>

        {/* Bottom Primary Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-3 pt-4 border-t border-slate-300/60 dark:border-slate-700/70">
          <div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Humidity</div>
            <div className="font-mono-num text-lg font-semibold text-slate-900 dark:text-white">
              {Math.round(weather.current.humidity)}%
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Wind</div>
            <div className="font-mono-num text-lg font-semibold text-slate-900 dark:text-white">
              {Math.round(weather.current.windSpeed)} <span className="text-xs font-normal text-slate-600 dark:text-slate-400">km/h</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-600 dark:text-slate-400">UV Index</div>
            <div className="font-mono-num text-lg font-semibold text-slate-900 dark:text-white">
              {weather.current.uvIndex.toFixed(1)}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-600 dark:text-slate-400">Pressure</div>
            <div className="font-mono-num text-lg font-semibold text-slate-900 dark:text-white">
              {Math.round(weather.current.pressure)} <span className="text-xs font-normal text-slate-600 dark:text-slate-400">hPa</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Weather & Flower Mood Switcher */}
      {sceneDock}

      {/* Main Responsive Split: Hourly Trend + 7-Day Weekly Forecast */}
      <div data-interactive-ui="true" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch pointer-events-auto">
        {/* Hourly Forecast & Curve */}
        <section className="lg:col-span-7 weather-panel rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-200/80 dark:border-slate-700/60">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Hourly Forecast
              </h2>
              {activeHour && (
                <div className="text-xs text-slate-600 dark:text-slate-300 font-mono-num">
                  {formatHourLabel(activeHour.time)}
                  <span aria-hidden="true"> · </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formatTemp(activeHour.temperature, unit)}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>Rain {activeHour.precipitationProbability}%</span>
                  <span aria-hidden="true"> · </span>
                  <span>Humidity {activeHour.humidity}%</span>
                </div>
              )}
            </div>

            {hourlyChart && (
              <div className="mt-4 overflow-x-auto thin-scroll">
                <svg
                  viewBox={`0 0 ${hourlyChart.width} ${hourlyChart.height}`}
                  className="w-full min-w-[540px] h-36 sm:h-40 select-none"
                  role="img"
                  aria-label="Next 18 hours temperature trend chart"
                >
                  <defs>
                    <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="currentColor" stopOpacity="0.24" />
                      <stop offset="100%" stopColor="currentColor" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>
                  <path
                    d={hourlyChart.areaPath}
                    className="text-sky-500 dark:text-sky-400"
                    fill="url(#tempAreaGrad)"
                  />
                  <path
                    d={hourlyChart.linePath}
                    fill="none"
                    className="stroke-sky-600 dark:stroke-sky-400"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  {hourlyChart.points.map((pt, idx) => {
                    const showLabel = idx % 3 === 0 || hoveredHourIdx === idx;
                    const active = hoveredHourIdx === idx;
                    return (
                      <g
                        key={pt.item.time}
                        onMouseEnter={() => setHoveredHourIdx(idx)}
                        onMouseLeave={() => setHoveredHourIdx(null)}
                        onClick={() => setHoveredHourIdx(idx)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={pt.x - 20}
                          y={0}
                          width={40}
                          height={hourlyChart.height}
                          fill="transparent"
                        />
                        {active && (
                          <line
                            x1={pt.x}
                            y1={pt.y}
                            x2={pt.x}
                            y2={hourlyChart.height - hourlyChart.padBottom}
                            className="stroke-sky-500/45"
                            strokeDasharray="3 3"
                          />
                        )}
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={active ? 5.5 : showLabel ? 3.5 : 2}
                          className={
                            active
                              ? 'fill-sky-600 dark:fill-sky-300 stroke-white dark:stroke-slate-900'
                              : 'fill-white dark:fill-slate-900 stroke-sky-600 dark:stroke-sky-400'
                          }
                          strokeWidth="2"
                        />
                        {showLabel && (
                          <text
                            x={pt.x}
                            y={pt.y - 10}
                            textAnchor="middle"
                            className="fill-slate-900 dark:fill-slate-100 font-mono-num text-[11px] font-medium"
                          >
                            {Math.round(pt.temp)}°
                          </text>
                        )}
                        {idx % 3 === 0 && (
                          <text
                            x={pt.x}
                            y={hourlyChart.height - 10}
                            textAnchor="middle"
                            className="fill-slate-600 dark:fill-slate-400 font-mono-num text-[10px]"
                          >
                            {idx === 0 ? 'Now' : formatHourLabel(pt.item.time)}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}
          </div>

          {/* Scrollable 24-hour strip */}
          <div className="mt-4 flex gap-2 overflow-x-auto thin-scroll pb-1">
            {weather.hourly.slice(0, 18).map((h, idx) => {
              const selected = hoveredHourIdx === idx;
              return (
                <button
                  key={h.time}
                  type="button"
                  onClick={() => setHoveredHourIdx(idx)}
                  className={`flex flex-col items-center gap-1.5 min-w-[64px] rounded-xl px-2 py-2.5 transition-colors cursor-pointer shrink-0 ${
                    selected
                      ? 'bg-sky-600/14 border border-sky-500/45'
                      : 'weather-subtle hover:border-slate-400/45'
                  }`}
                >
                  <span className="font-mono-num text-[11px] text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {idx === 0 ? 'Now' : formatHourLabel(h.time)}
                  </span>
                  <WeatherIcon code={h.weatherCode} isDay={h.isDay} className="w-5 h-5" />
                  <span className="font-mono-num text-sm font-semibold text-slate-900 dark:text-white">
                    {formatTemp(h.temperature, unit)}
                  </span>
                  <span className="font-mono-num text-[10px] text-sky-700 dark:text-sky-300">
                    {h.precipitationProbability}%
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 7-Day Weekly Forecast */}
        <section className="lg:col-span-5 weather-panel rounded-2xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-slate-200/80 dark:border-slate-700/60">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              7-Day Forecast
            </h2>
            <span className="text-xs text-slate-600 dark:text-slate-400">
              Select a day for details
            </span>
          </div>

          <div className="divide-y divide-slate-200/75 dark:divide-slate-700/55 mt-1">
            {weather.daily.map((day, idx) => {
              const span = Math.max(weeklyRange.max - weeklyRange.min, 1);
              const leftPct = ((day.tempMin - weeklyRange.min) / span) * 100;
              const widthPct = Math.max(((day.tempMax - day.tempMin) / span) * 100, 8);
              const isSelected = idx === selectedDayIdx;
              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => setSelectedDayIdx(idx)}
                  className={`w-full flex items-center justify-between gap-3 py-2.5 px-2 -mx-2 rounded-lg text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-sky-600/12 dark:bg-sky-400/14'
                      : 'hover:bg-slate-900/5 dark:hover:bg-white/6'
                  }`}
                >
                  <div className="w-20 shrink-0">
                    <div className="text-sm font-medium text-slate-900 dark:text-white">
                      {formatWeekday(day.date, idx)}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                      {formatShortDate(day.date)}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 w-16">
                    <WeatherIcon code={day.weatherCode} isDay={true} className="w-5 h-5 shrink-0" />
                    <span className="font-mono-num text-[11px] text-sky-700 dark:text-sky-300">
                      {day.precipitationProbabilityMax}%
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
                    <span className="font-mono-num text-xs text-slate-600 dark:text-slate-400 w-8 text-right">
                      {formatTemp(day.tempMin, unit)}
                    </span>
                    <div className="relative h-1.5 w-full max-w-[92px] rounded-full bg-slate-300/70 dark:bg-slate-700/80 overflow-hidden">
                      <div
                        className="absolute inset-y-0 rounded-full bg-gradient-to-r from-sky-500 via-amber-400 to-orange-500"
                        style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      />
                    </div>
                    <span className="font-mono-num text-xs font-semibold text-slate-900 dark:text-white w-8 text-right">
                      {formatTemp(day.tempMax, unit)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedDay && (
            <div className="mt-4 pt-3.5 border-t border-slate-200/80 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {formatWeekday(selectedDay.date, selectedDayIdx)}:
                </span>{' '}
                {getWeatherInfo(selectedDay.weatherCode, true).label}
              </span>
              <span className="font-mono-num">
                Rain {selectedDay.precipitationSum.toFixed(1)} mm · Wind {Math.round(selectedDay.windSpeedMax)} km/h · UV {selectedDay.uvIndexMax.toFixed(1)}
              </span>
            </div>
          )}
        </section>
      </div>

      {/* Atmospheric Conditions Grid */}
      <section data-interactive-ui="true" className="grid grid-cols-2 md:grid-cols-4 gap-4 pointer-events-auto">
        <div className="weather-panel rounded-2xl p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <Droplets className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            <span>Humidity</span>
          </div>
          <div className="mt-2 font-display font-mono-num text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
            {Math.round(weather.current.humidity)}%
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {getHumidityLabel(weather.current.humidity)} · Dew point {formatTemp(weather.current.dewPoint, unit)}
          </p>
        </div>

        <div className="weather-panel rounded-2xl p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <Wind className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            <span>Wind</span>
          </div>
          <div className="mt-2 font-display font-mono-num text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
            {Math.round(weather.current.windSpeed)} <span className="text-sm font-normal text-slate-500 dark:text-slate-400">km/h</span>
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 font-mono-num">
            {getWindCompass(weather.current.windDirection)} · Gusts {Math.round(weather.current.windGusts)} km/h
          </p>
        </div>

        <div className="weather-panel rounded-2xl p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <Gauge className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            <span>Pressure</span>
          </div>
          <div className="mt-2 font-display font-mono-num text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
            {Math.round(weather.current.pressure)} <span className="text-sm font-normal text-slate-500 dark:text-slate-400">hPa</span>
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {weather.current.pressure >= 1015 ? 'High pressure · Steady' : weather.current.pressure <= 1005 ? 'Low pressure · Unsettled' : 'Normal atmospheric level'}
          </p>
        </div>

        <div className="weather-panel rounded-2xl p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <Thermometer className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            <span>Feels Like</span>
          </div>
          <div className="mt-2 font-display font-mono-num text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
            {formatTemp(weather.current.apparentTemperature, unit)}
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            UV {weather.current.uvIndex.toFixed(1)} · <span className={uv.colorClass}>{uv.label}</span>
          </p>
        </div>

        <div className="weather-panel rounded-2xl p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <Cloud className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            <span>Cloud Cover</span>
          </div>
          <div className="mt-2 font-display font-mono-num text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
            {Math.round(weather.current.cloudCover)}%
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-300/70 dark:bg-slate-700/80 overflow-hidden">
            <div
              className="h-full rounded-full bg-sky-600 dark:bg-sky-400 transition-all duration-300"
              style={{ width: `${Math.max(4, weather.current.cloudCover)}%` }}
            />
          </div>
        </div>

        <div className="weather-panel rounded-2xl p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <Umbrella className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            <span>Precipitation</span>
          </div>
          <div className="mt-2 font-display font-mono-num text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
            {weather.current.precipitation.toFixed(1)} <span className="text-sm font-normal text-slate-500 dark:text-slate-400">mm</span>
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 font-mono-num">
            {today ? `Today's chance: ${today.precipitationProbabilityMax}%` : 'Live radar reading'}
          </p>
        </div>

        {/* Daylight Sun Path Span */}
        {daylight && (
          <div className="weather-panel rounded-2xl p-4 sm:p-5 col-span-2 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Sunrise className="h-4 w-4 text-amber-500" />
                Sunrise
              </span>
              <span className="font-mono-num">{daylight.durationLabel}</span>
              <span className="inline-flex items-center gap-1.5">
                Sunset
                <Sunset className="h-4 w-4 text-orange-500" />
              </span>
            </div>

            <div className="my-2">
              <div className="relative h-2 w-full rounded-full bg-slate-300/70 dark:bg-slate-700/80">
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-500"
                  style={{ width: `${daylight.pct * 100}%` }}
                />
                <div
                  className="absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 -translate-x-1/2 rounded-full bg-amber-400 border-2 border-white dark:border-slate-900 shadow"
                  style={{ left: `${daylight.pct * 100}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between font-mono-num text-sm font-semibold text-slate-900 dark:text-white">
              <span>{formatHourLabel(`${today.date}T${daylight.sr}`)}</span>
              <span>{formatHourLabel(`${today.date}T${daylight.ss}`)}</span>
            </div>
          </div>
        )}
      </section>

    </div>
  );
}
