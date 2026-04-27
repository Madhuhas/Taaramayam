export type MoonPhaseName =
  | "New Moon"
  | "Waxing Crescent"
  | "First Quarter"
  | "Waxing Gibbous"
  | "Full Moon"
  | "Waning Gibbous"
  | "Last Quarter"
  | "Waning Crescent";

export interface MoonData {
  illumination: number;
  phaseName: MoonPhaseName;
  phaseEmoji: string;
  ageInDays: number;
  nextFullMoonDays: number;
  nextNewMoonDays: number;
  moonrise: string | null;
  moonset: string | null;
}

export interface SunData {
  sunrise: string;
  sunset: string;
  civilDusk: string | null;
  nauticalDusk: string | null;
  astronomicalDusk: string | null;
  astronomicalDawn: string | null;
  nauticalDawn: string | null;
  civilDawn: string | null;
}

export interface AstronomyData {
  moon: MoonData;
  sun: SunData;
  date: string;
}
