import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';
import { getWeatherInfo } from '../utils/weatherCodes';

interface WeatherIconProps {
  code: number;
  isDay?: boolean;
  className?: string;
  strokeWidth?: number;
}

export function WeatherIcon({ code, isDay = true, className = 'w-5 h-5', strokeWidth = 1.75 }: WeatherIconProps) {
  const { icon } = getWeatherInfo(code, isDay);

  switch (icon) {
    case 'sun':
      return <Sun className={`${className} text-amber-500 dark:text-amber-300`} strokeWidth={strokeWidth} />;
    case 'moon':
      return <Moon className={`${className} text-sky-600 dark:text-sky-200`} strokeWidth={strokeWidth} />;
    case 'cloud-sun':
      return <CloudSun className={`${className} text-amber-600 dark:text-amber-200`} strokeWidth={strokeWidth} />;
    case 'cloud-moon':
      return <CloudMoon className={`${className} text-slate-600 dark:text-sky-200`} strokeWidth={strokeWidth} />;
    case 'cloud':
      return <Cloud className={`${className} text-slate-500 dark:text-slate-300`} strokeWidth={strokeWidth} />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-500 dark:text-slate-300`} strokeWidth={strokeWidth} />;
    case 'drizzle':
      return <CloudDrizzle className={`${className} text-sky-600 dark:text-sky-300`} strokeWidth={strokeWidth} />;
    case 'rain':
      return <CloudRain className={`${className} text-sky-700 dark:text-sky-300`} strokeWidth={strokeWidth} />;
    case 'snow':
      return <CloudSnow className={`${className} text-cyan-600 dark:text-cyan-200`} strokeWidth={strokeWidth} />;
    case 'storm':
      return <CloudLightning className={`${className} text-indigo-600 dark:text-indigo-300`} strokeWidth={strokeWidth} />;
  }
}
