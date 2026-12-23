import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import {
  CityLocation,
  IslamicDayData,
  MonthlyCalendarEntry,
} from '../types/weather';
import {
  calculateQibla,
  formatClock12,
  parseHhmmToMinutes,
  PRAYER_METHODS,
} from '../utils/weatherCodes';
import { fetchMonthlyIslamicCalendar } from '../services/weatherApi';

interface IslamicTabProps {
  city: CityLocation;
  islamicData: IslamicDayData | null;
  loading: boolean;
  error: string | null;
  timezone: string;
  nowClock: { hours: number; minutes: number; seconds: number; formatted: string; dateKey: string };
  methodId: number;
  school: number;
  hijriAdjustment: number;
  onChangeMethod: (id: number) => void;
  onChangeSchool: (school: number) => void;
  onChangeHijriAdjustment: (adj: number) => void;
  onOpenSearch: () => void;
  onRefresh: () => void;
}

const PRAYER_LIST = [
  { key: 'Fajr' as const, label: 'Fajr', arabic: 'الفجر', desc: 'Dawn prayer' },
  { key: 'Sunrise' as const, label: 'Sunrise', arabic: 'الشروق', desc: 'Fajr ends' },
  { key: 'Dhuhr' as const, label: 'Dhuhr', arabic: 'الظهر', desc: 'Midday prayer' },
  { key: 'Asr' as const, label: 'Asr', arabic: 'العصر', desc: 'Afternoon prayer' },
  { key: 'Maghrib' as const, label: 'Maghrib', arabic: 'المغرب', desc: 'Sunset prayer' },
  { key: 'Isha' as const, label: 'Isha', arabic: 'العشاء', desc: 'Night prayer' },
];

const OBLIGATORY_KEYS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;

export function IslamicTab({
  city,
  islamicData,
  loading,
  error,
  nowClock,
  methodId,
  school,
  hijriAdjustment,
  onChangeMethod,
  onChangeSchool,
  onChangeHijriAdjustment,
  onOpenSearch,
  onRefresh,
}: IslamicTabProps) {
  const [viewYear, setViewYear] = useState(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getMonth() + 1);
  const [calendarRows, setCalendarRows] = useState<MonthlyCalendarEntry[]>([]);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [showCalendar, setShowCalendar] = useState(true);

  const qibla = useMemo(() => calculateQibla(city.latitude, city.longitude), [city.latitude, city.longitude]);

  // Fetch real monthly Islamic / Prayer calendar when city, month, or method changes
  useEffect(() => {
    const controller = new AbortController();
    setCalendarLoading(true);
    fetchMonthlyIslamicCalendar(
      city.latitude,
      city.longitude,
      viewYear,
      viewMonth,
      methodId,
      school,
      hijriAdjustment,
      controller.signal
    )
      .then((rows) => setCalendarRows(rows))
      .catch((err) => {
        if ((err as Error).name !== 'AbortError') {
          setCalendarRows([]);
        }
      })
      .finally(() => setCalendarLoading(false));

    return () => controller.abort();
  }, [city.latitude, city.longitude, viewYear, viewMonth, methodId, school, hijriAdjustment]);

  // Compute live Next Prayer & countdown in city's local time
  const nextPrayerInfo = useMemo(() => {
    if (!islamicData) return null;
    const nowSec = nowClock.hours * 3600 + nowClock.minutes * 60 + nowClock.seconds;
    const schedule = OBLIGATORY_KEYS.map((key) => ({
      key,
      timeStr: islamicData.timings[key],
      sec: parseHhmmToMinutes(islamicData.timings[key]) * 60,
    }));

    let nextIdx = schedule.findIndex((p) => p.sec > nowSec);
    let prevSec = 0;
    let remainingSec = 0;
    let isTomorrow = false;

    if (nextIdx === -1) {
      nextIdx = 0;
      prevSec = schedule[schedule.length - 1].sec;
      remainingSec = 86400 - nowSec + schedule[0].sec;
      isTomorrow = true;
    } else {
      prevSec = nextIdx === 0 ? schedule[schedule.length - 1].sec - 86400 : schedule[nextIdx - 1].sec;
      remainingSec = schedule[nextIdx].sec - nowSec;
    }

    const totalInterval = Math.max(
      isTomorrow ? 86400 - prevSec + schedule[0].sec : schedule[nextIdx].sec - prevSec,
      60
    );
    const elapsedInInterval = Math.max(0, totalInterval - remainingSec);
    const progressPct = Math.min(100, Math.max(0, (elapsedInInterval / totalInterval) * 100));

    const hrs = Math.floor(remainingSec / 3600);
    const mins = Math.floor((remainingSec % 3600) / 60);
    const secs = remainingSec % 60;
    const countdown = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const activePrayerKey = isTomorrow
      ? 'Isha'
      : nextIdx === 0
      ? 'Isha'
      : schedule[nextIdx - 1].key;

    return {
      nextKey: schedule[nextIdx].key,
      nextTime: schedule[nextIdx].timeStr,
      activeKey: activePrayerKey,
      countdown,
      progressPct,
    };
  }, [islamicData, nowClock]);

  const monthLabel = useMemo(() => {
    const dt = new Date(Date.UTC(viewYear, viewMonth - 1, 1));
    return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dt);
  }, [viewYear, viewMonth]);

  const handleShiftMonth = (delta: number) => {
    const dt = new Date(Date.UTC(viewYear, viewMonth - 1 + delta, 1));
    setViewYear(dt.getUTCFullYear());
    setViewMonth(dt.getUTCMonth() + 1);
  };

  if (loading && !islamicData) {
    return (
      <div className="space-y-5 animate-panel-enter">
        <div className="weather-panel rounded-2xl p-8 h-52" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 weather-panel rounded-2xl p-6 h-80" />
          <div className="lg:col-span-4 weather-panel rounded-2xl p-6 h-80" />
        </div>
      </div>
    );
  }

  if (error && !islamicData) {
    return (
      <div data-interactive-ui="true" className="weather-panel rounded-2xl p-8 text-center animate-panel-enter pointer-events-auto">
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
          Unable to load prayer times
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{error}</p>
        <button
          type="button"
          onClick={onRefresh}
          className="mt-5 px-4 py-2 rounded-lg text-sm font-medium bg-teal-700 text-white hover:bg-teal-800 cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!islamicData) return null;

  return (
    <div data-interactive-ui="true" className="space-y-5 animate-panel-enter pointer-events-auto">
      {/* Hijri Date & Next Prayer Countdown Hero */}
      <section className="weather-panel rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
              <button
                type="button"
                onClick={onOpenSearch}
                className="inline-flex items-center gap-1.5 font-medium text-slate-900 dark:text-white hover:text-teal-700 dark:hover:text-teal-300 transition-colors cursor-pointer"
              >
                <MapPin className="h-4 w-4 text-teal-700 dark:text-teal-400 shrink-0" />
                <span>{city.name}</span>
              </button>
              <span aria-hidden="true">·</span>
              <span>{city.country}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{nowClock.formatted}</span>
            </div>

            <div>
              <h1 className="font-display text-3xl sm:text-4xl md:text-[2.75rem] font-semibold tracking-tight text-slate-950 dark:text-white leading-tight">
                {islamicData.hijri.day} {islamicData.hijri.monthEn} {islamicData.hijri.year} {islamicData.hijri.designation}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-arabic text-xl sm:text-2xl text-teal-800 dark:text-teal-300" dir="rtl">
                  {islamicData.hijri.weekdayAr}، {islamicData.hijri.day} {islamicData.hijri.monthAr} {islamicData.hijri.year}
                </span>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="text-sm text-slate-600 dark:text-slate-300">
                  {islamicData.gregorian.weekdayEn}, {islamicData.gregorian.day} {islamicData.gregorian.monthEn} {islamicData.gregorian.year}
                </span>
              </div>
            </div>

            {islamicData.hijri.holidays.length > 0 && (
              <p className="text-sm font-medium text-teal-700 dark:text-teal-300">
                Observance: {islamicData.hijri.holidays.join(' · ')}
              </p>
            )}

            {/* Hijri day adjustment for local moon sighting */}
            <div className="pt-1 flex flex-wrap items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
              <span>Islamic date adjustment</span>
              <div className="inline-flex items-center rounded-lg p-0.5 weather-subtle" role="group" aria-label="Hijri date adjustment">
                {[-1, 0, 1].map((adj) => (
                  <button
                    key={adj}
                    type="button"
                    onClick={() => onChangeHijriAdjustment(adj)}
                    className={`px-2.5 py-1 rounded-md font-mono-num text-xs font-medium transition-colors cursor-pointer ${
                      hijriAdjustment === adj
                        ? 'bg-teal-700 text-white dark:bg-teal-400 dark:text-slate-950'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-900/6 dark:hover:bg-white/10'
                    }`}
                  >
                    {adj > 0 ? `+${adj}` : adj}d
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onRefresh}
                aria-label="Refresh prayer times"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg weather-subtle text-slate-700 dark:text-slate-200 hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer"
              >
                <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Live Next Prayer Countdown */}
          {nextPrayerInfo && (
            <div className="weather-subtle rounded-2xl p-5 min-w-[260px] shrink-0">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Clock className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" />
                  Next Prayer
                </span>
                <span className="font-mono-num">{formatClock12(nextPrayerInfo.nextTime)}</span>
              </div>
              <div className="mt-1.5 flex items-baseline justify-between gap-4">
                <span className="font-display text-2xl font-semibold text-teal-800 dark:text-teal-300">
                  {nextPrayerInfo.nextKey}
                </span>
                <span className="font-mono-num text-2xl font-semibold text-slate-950 dark:text-white tracking-tight">
                  {nextPrayerInfo.countdown}
                </span>
              </div>
              <div className="mt-3 h-1.5 w-full rounded-full bg-slate-300/75 dark:bg-slate-700/80 overflow-hidden">
                <div
                  className="h-full rounded-full bg-teal-600 dark:bg-teal-400 transition-all duration-500"
                  style={{ width: `${nextPrayerInfo.progressPct}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 font-mono-num">
                <span>Suhoor / Imsak {formatClock12(islamicData.timings.Imsak)}</span>
                <span>Midnight {formatClock12(islamicData.timings.Midnight)}</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Main Split: Daily Namaz Timetable + Qibla Compass & Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Daily Prayer Times */}
        <section className="lg:col-span-7 weather-panel rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-200/80 dark:border-slate-700/60">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Daily Namaz Times
              </h2>
              <span className="text-xs text-slate-600 dark:text-slate-400">
                {PRAYER_METHODS.find((m) => m.id === methodId)?.shortName ?? 'Standard'}
                <span aria-hidden="true"> · </span>
                {school === 1 ? 'Hanafi' : "Shafi'i / Standard"}
              </span>
            </div>

            <div className="divide-y divide-slate-200/75 dark:divide-slate-700/55 mt-1">
              {PRAYER_LIST.map((prayer) => {
                const isNext = nextPrayerInfo?.nextKey === prayer.key;
                const isCurrent = nextPrayerInfo?.activeKey === prayer.key;
                const rawTime = islamicData.timings[prayer.key];
                return (
                  <div
                    key={prayer.key}
                    className={`flex items-center justify-between gap-4 px-3 py-3.5 rounded-xl transition-colors ${
                      isNext
                        ? 'bg-teal-700/12 dark:bg-teal-400/14'
                        : isCurrent
                        ? 'bg-slate-900/4 dark:bg-white/5'
                        : ''
                    }`}
                  >
                    <div className="flex items-baseline gap-3 min-w-0">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`font-display text-base font-semibold ${isNext ? 'text-teal-800 dark:text-teal-300' : 'text-slate-900 dark:text-white'}`}>
                            {prayer.label}
                          </span>
                          {isNext && (
                            <span className="text-xs font-medium text-teal-700 dark:text-teal-300">
                              · Upcoming
                            </span>
                          )}
                          {isCurrent && !isNext && (
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              · Current
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">{prayer.desc}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 sm:gap-6 shrink-0">
                      <span className="hidden sm:inline font-arabic text-lg text-slate-500 dark:text-slate-400" dir="rtl">
                        {prayer.arabic}
                      </span>
                      <span className={`font-mono-num text-lg sm:text-xl font-semibold ${isNext ? 'text-teal-800 dark:text-teal-200' : 'text-slate-900 dark:text-white'}`}>
                        {formatClock12(rawTime)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Calculation Settings */}
          <div className="mt-5 pt-4 border-t border-slate-200/80 dark:border-slate-700/60 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prayer-method" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Calculation Method
              </label>
              <select
                id="prayer-method"
                value={methodId}
                onChange={(e) => onChangeMethod(Number(e.target.value))}
                className="w-full rounded-lg px-3 py-2 text-sm weather-subtle text-slate-900 dark:text-white cursor-pointer"
              >
                {PRAYER_METHODS.map((m) => (
                  <option key={m.id} value={m.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                    {m.shortName} — {m.region}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Asr Juristic School
              </div>
              <div className="grid grid-cols-2 p-0.5 rounded-lg weather-subtle" role="group" aria-label="Asr calculation school">
                <button
                  type="button"
                  onClick={() => onChangeSchool(1)}
                  className={`py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    school === 1
                      ? 'bg-teal-700 text-white dark:bg-teal-400 dark:text-slate-950'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/10'
                  }`}
                >
                  Hanafi
                </button>
                <button
                  type="button"
                  onClick={() => onChangeSchool(0)}
                  className={`py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    school === 0
                      ? 'bg-teal-700 text-white dark:bg-teal-400 dark:text-slate-950'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-900/5 dark:hover:bg-white/10'
                  }`}
                >
                  Shafi&apos;i
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Qibla Direction Compass */}
        <section className="lg:col-span-5 weather-panel rounded-2xl p-5 sm:p-6 flex flex-col justify-between items-center text-center">
          <div className="w-full flex items-baseline justify-between pb-4 border-b border-slate-200/80 dark:border-slate-700/60 text-left">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white inline-flex items-center gap-2">
              <Compass className="h-4.5 w-4.5 text-teal-700 dark:text-teal-400" />
              Qibla Direction
            </h2>
            <span className="font-mono-num text-xs text-slate-600 dark:text-slate-400">
              {qibla.distanceKm.toLocaleString()} km to Makkah
            </span>
          </div>

          <div className="py-5 flex items-center justify-center">
            <svg viewBox="0 0 240 240" className="w-52 h-52 sm:w-56 sm:h-56" role="img" aria-label={`Qibla bearing is ${Math.round(qibla.bearing)} degrees ${qibla.cardinal}`}>
              {/* Outer dial */}
              <circle
                cx="120"
                cy="120"
                r="102"
                fill="none"
                className="stroke-slate-300 dark:stroke-slate-600"
                strokeWidth="1.5"
              />
              <circle
                cx="120"
                cy="120"
                r="82"
                fill="none"
                className="stroke-slate-300/70 dark:stroke-slate-700"
                strokeWidth="1"
                strokeDasharray="3 4"
              />

              {/* Degree ticks */}
              {Array.from({ length: 36 }).map((_, i) => {
                const angle = i * 10;
                const rad = ((angle - 90) * Math.PI) / 180;
                const isMajor = angle % 90 === 0;
                const r1 = isMajor ? 92 : 97;
                const r2 = 102;
                return (
                  <line
                    key={angle}
                    x1={120 + Math.cos(rad) * r1}
                    y1={120 + Math.sin(rad) * r1}
                    x2={120 + Math.cos(rad) * r2}
                    y2={120 + Math.sin(rad) * r2}
                    className={isMajor ? 'stroke-slate-700 dark:stroke-slate-200' : 'stroke-slate-400/70 dark:stroke-slate-600'}
                    strokeWidth={isMajor ? 2 : 1}
                  />
                );
              })}

              {/* Cardinal labels */}
              <text x="120" y="34" textAnchor="middle" className="fill-slate-900 dark:fill-white font-display text-xs font-semibold">N</text>
              <text x="208" y="124" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 font-display text-xs">E</text>
              <text x="120" y="213" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 font-display text-xs">S</text>
              <text x="32" y="124" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 font-display text-xs">W</text>

              {/* Qibla Bearing Needle */}
              <g transform={`rotate(${qibla.bearing} 120 120)`}>
                <line
                  x1="120"
                  y1="120"
                  x2="120"
                  y2="38"
                  className="stroke-teal-700 dark:stroke-teal-400"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <polygon
                  points="120,26 111,48 129,48"
                  className="fill-teal-700 dark:fill-teal-400"
                />
                <line
                  x1="120"
                  y1="120"
                  x2="120"
                  y2="165"
                  className="stroke-slate-400/70 dark:stroke-slate-500"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                {/* Stylized Kaaba marker */}
                <rect
                  x="114"
                  y="54"
                  width="12"
                  height="12"
                  rx="2"
                  className="fill-slate-900 dark:fill-slate-100"
                />
                <line x1="114" y1="58" x2="126" y2="58" className="stroke-amber-400" strokeWidth="1.5" />
              </g>

              <circle cx="120" cy="120" r="6" className="fill-teal-700 dark:fill-teal-400 stroke-white dark:stroke-slate-900" strokeWidth="2" />
            </svg>
          </div>

          <div className="space-y-1">
            <div className="font-display font-mono-num text-2xl font-semibold text-slate-900 dark:text-white">
              {Math.round(qibla.bearing)}° {qibla.cardinal}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xs">
              Measured clockwise from true North for {city.name} ({city.latitude.toFixed(2)}° N, {city.longitude.toFixed(2)}° E).
            </p>
          </div>
        </section>
      </div>

      {/* Monthly Islamic & Prayer Calendar */}
      <section className="weather-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-700/60">
          <div className="flex items-center gap-2">
            <Calendar className="h-4.5 w-4.5 text-teal-700 dark:text-teal-400" />
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Monthly Islamic &amp; Prayer Calendar
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleShiftMonth(-1)}
              aria-label="Previous month"
              className="p-1.5 rounded-lg weather-subtle text-slate-700 dark:text-slate-200 hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-medium text-sm text-slate-900 dark:text-white min-w-[128px] text-center">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={() => handleShiftMonth(1)}
              aria-label="Next month"
              className="p-1.5 rounded-lg weather-subtle text-slate-700 dark:text-slate-200 hover:text-teal-700 dark:hover:text-teal-300 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowCalendar((s) => !s)}
              className="ml-1 px-3 py-1.5 rounded-lg text-xs font-medium weather-subtle text-slate-700 dark:text-slate-200 whitespace-nowrap cursor-pointer"
            >
              {showCalendar ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        {showCalendar && (
          <div className="mt-4 overflow-x-auto thin-scroll max-h-[380px] overflow-y-auto">
            {calendarLoading ? (
              <p className="py-10 text-center text-sm text-slate-600 dark:text-slate-400">
                Loading monthly schedule...
              </p>
            ) : calendarRows.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-600 dark:text-slate-400">
                Monthly calendar is currently unavailable.
              </p>
            ) : (
              <table className="w-full min-w-[680px] text-left border-collapse">
                <thead className="sticky top-0 weather-panel-strong">
                  <tr className="border-b border-slate-300/70 dark:border-slate-700/80 text-xs font-medium text-slate-600 dark:text-slate-400">
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Islamic Date</th>
                    <th className="py-2.5 px-3 text-right">Fajr</th>
                    <th className="py-2.5 px-3 text-right">Sunrise</th>
                    <th className="py-2.5 px-3 text-right">Dhuhr</th>
                    <th className="py-2.5 px-3 text-right">Asr</th>
                    <th className="py-2.5 px-3 text-right">Maghrib</th>
                    <th className="py-2.5 px-3 text-right">Isha</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-700/50 text-sm">
                  {calendarRows.map((row) => {
                    const isToday = row.gregorianDate === nowClock.dateKey;
                    return (
                      <tr
                        key={row.gregorianDate}
                        className={
                          isToday
                            ? 'bg-teal-700/14 dark:bg-teal-400/16 font-semibold'
                            : 'hover:bg-slate-900/4 dark:hover:bg-white/5'
                        }
                      >
                        <td className="py-2.5 px-3 whitespace-nowrap font-mono-num text-slate-900 dark:text-white">
                          {row.gregorianDay} {row.weekdayShort}
                          {isToday && <span className="ml-1.5 text-[11px] font-medium text-teal-700 dark:text-teal-300">· Today</span>}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-slate-700 dark:text-slate-300">
                          <span className="font-mono-num">{row.hijriDay}</span> {row.hijriMonthEn} {row.hijriYear}
                          {row.holidays.length > 0 && (
                            <span className="ml-1.5 text-xs text-teal-700 dark:text-teal-300">
                              ({row.holidays[0]})
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono-num text-slate-800 dark:text-slate-200">{formatClock12(row.timings.Fajr)}</td>
                        <td className="py-2.5 px-3 text-right font-mono-num text-slate-600 dark:text-slate-400">{formatClock12(row.timings.Sunrise)}</td>
                        <td className="py-2.5 px-3 text-right font-mono-num text-slate-800 dark:text-slate-200">{formatClock12(row.timings.Dhuhr)}</td>
                        <td className="py-2.5 px-3 text-right font-mono-num text-slate-800 dark:text-slate-200">{formatClock12(row.timings.Asr)}</td>
                        <td className="py-2.5 px-3 text-right font-mono-num text-slate-800 dark:text-slate-200">{formatClock12(row.timings.Maghrib)}</td>
                        <td className="py-2.5 px-3 text-right font-mono-num text-slate-800 dark:text-slate-200">{formatClock12(row.timings.Isha)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
