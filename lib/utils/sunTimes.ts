// Sunrise/sunset calculator based on NOAA's algorithm.
// Accurate to ±1 minute for most latitudes.

function toRad(deg: number) { return (deg * Math.PI) / 180; }
function toDeg(rad: number) { return (rad * 180) / Math.PI; }
function mod(n: number, m: number) { return ((n % m) + m) % m; }

function calcSunUTC(date: Date, lat: number, lon: number, isRise: boolean): number | null {
  // Day of year
  const start = new Date(Date.UTC(date.getFullYear(), 0, 0));
  const diff = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - start.getTime();
  const dayOfYear = diff / 86_400_000;

  const lngHour = lon / 15;
  const t = dayOfYear + ((isRise ? 6 : 18) - lngHour) / 24;

  const M = 0.9856 * t - 3.289;
  let L = M + 1.916 * Math.sin(toRad(M)) + 0.020 * Math.sin(toRad(2 * M)) + 282.634;
  L = mod(L, 360);

  let RA = toDeg(Math.atan(0.91764 * Math.tan(toRad(L))));
  RA = mod(RA, 360);
  RA += Math.floor(L / 90) * 90 - Math.floor(RA / 90) * 90;
  RA /= 15;

  const sinDec = 0.39782 * Math.sin(toRad(L));
  const cosDec = Math.cos(Math.asin(sinDec));

  // zenith = 90.833° accounts for refraction and solar disc size
  const cosH =
    (Math.cos(toRad(90.833)) - sinDec * Math.sin(toRad(lat))) /
    (cosDec * Math.cos(toRad(lat)));

  if (cosH > 1) return null; // never rises (polar night)
  if (cosH < -1) return null; // never sets (midnight sun)

  let H = toDeg(Math.acos(cosH));
  if (isRise) H = 360 - H;
  H /= 15;

  let T = H + RA - 0.06571 * t - 6.622;
  let UT = mod(T - lngHour, 24);
  return UT; // hours in UTC
}

function utcHoursToLocalIso(date: Date, utcHours: number): string {
  const ms = utcHours * 3_600_000;
  const result = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) + ms
  );
  // Format as local time string (matches Open-Meteo's "2024-04-25T06:15" style)
  const y = result.getFullYear();
  const mo = String(result.getMonth() + 1).padStart(2, "0");
  const d = String(result.getDate()).padStart(2, "0");
  const h = String(result.getHours()).padStart(2, "0");
  const mi = String(result.getMinutes()).padStart(2, "0");
  return `${y}-${mo}-${d}T${h}:${mi}`;
}

export interface SunTimes {
  sunrise: string; // local ISO datetime e.g. "2024-04-25T06:14"
  sunset: string;
}

export function computeSunTimes(lat: number, lon: number, date?: Date): SunTimes {
  const d = date ?? new Date();

  const riseUTC = calcSunUTC(d, lat, lon, true);
  const setUTC  = calcSunUTC(d, lat, lon, false);

  return {
    sunrise: riseUTC !== null ? utcHoursToLocalIso(d, riseUTC) : "",
    sunset:  setUTC  !== null ? utcHoursToLocalIso(d, setUTC)  : "",
  };
}
