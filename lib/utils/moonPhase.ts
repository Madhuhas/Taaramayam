import type { MoonPhaseName } from "@/types/astronomy";

interface MoonPhaseResult {
  name: MoonPhaseName;
  emoji: string;
  ageInDays: number;
  illumination: number;
}

const LUNAR_CYCLE = 29.53058867;

// Known new moon reference: Jan 6 2000 18:14 UTC → JD 2451549.756
const REFERENCE_JD = 2451549.756;

export function getMoonPhase(date: Date, apiPhaseFraction?: number): MoonPhaseResult {
  // Julian date for age-in-days (always computed locally for accuracy)
  const jd = date.getTime() / 86400000 + 2440587.5;
  const rawAge = (jd - REFERENCE_JD) % LUNAR_CYCLE;
  const ageInDays = rawAge < 0 ? rawAge + LUNAR_CYCLE : rawAge;

  // Use the API's phase fraction (0–1) when available; fall back to computed
  // 0 = new moon, 0.25 = first quarter, 0.5 = full moon, 0.75 = last quarter
  const fraction =
    apiPhaseFraction !== undefined ? apiPhaseFraction : ageInDays / LUNAR_CYCLE;

  // Correct illumination formula: full moon (fraction=0.5) → 100%
  const illumination = Math.round(50 * (1 - Math.cos(2 * Math.PI * fraction)));

  let name: MoonPhaseName;
  let emoji: string;

  if (fraction < 0.0339 || fraction >= 1 - 0.0339) {
    name = "New Moon";         emoji = "🌑";
  } else if (fraction < 0.25 - 0.0339) {
    name = "Waxing Crescent";  emoji = "🌒";
  } else if (fraction < 0.25 + 0.0339) {
    name = "First Quarter";    emoji = "🌓";
  } else if (fraction < 0.5 - 0.0339) {
    name = "Waxing Gibbous";   emoji = "🌔";
  } else if (fraction < 0.5 + 0.0339) {
    name = "Full Moon";        emoji = "🌕";
  } else if (fraction < 0.75 - 0.0339) {
    name = "Waning Gibbous";   emoji = "🌖";
  } else if (fraction < 0.75 + 0.0339) {
    name = "Last Quarter";     emoji = "🌗";
  } else {
    name = "Waning Crescent";  emoji = "🌘";
  }

  return { name, emoji, ageInDays: Math.round(ageInDays), illumination };
}

export function getMoonNextPhases(ageInDays: number): {
  nextFullMoonDays: number;
  nextNewMoonDays: number;
} {
  const HALF = LUNAR_CYCLE / 2; // ~14.77
  const nextFull =
    ageInDays < HALF
      ? Math.round(HALF - ageInDays)
      : Math.round(LUNAR_CYCLE - ageInDays + HALF);
  const nextNew = Math.round(LUNAR_CYCLE - ageInDays);
  return { nextFullMoonDays: nextFull, nextNewMoonDays: nextNew };
}
