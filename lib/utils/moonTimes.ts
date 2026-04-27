// Moonrise/moonset calculator — iterative hour-by-hour altitude method.
// Accuracy: ±5–15 minutes for most latitudes.

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

function mod360(x: number) { return ((x % 360) + 360) % 360; }

function julianDayUTC(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000 + 2440587.5;
}

/** Moon's geocentric ecliptic coordinates from simplified VSOP */
function moonEcliptic(jd: number): { lambda: number; beta: number } {
  const T = (jd - 2451545.0) / 36525;
  const D  = mod360(297.8501921 + 445267.1114034 * T);
  const M  = mod360(357.5291092 +  35999.0502909 * T);
  const Mp = mod360(134.9633964 + 477198.8675055 * T);
  const F  = mod360( 93.2720950 + 483202.0175233 * T);
  const L0 = mod360(218.3164477 + 481267.88123421 * T);

  const lambda = L0
    + 6.2888 * Math.sin(Mp * DEG)
    + 1.2740 * Math.sin((2 * D - Mp) * DEG)
    + 0.6583 * Math.sin(2 * D * DEG)
    + 0.2136 * Math.sin(2 * Mp * DEG)
    - 0.1851 * Math.sin(M * DEG)
    - 0.1143 * Math.sin(2 * F * DEG)
    + 0.0588 * Math.sin((2 * D - 2 * Mp) * DEG)
    + 0.0572 * Math.sin((2 * D - M - Mp) * DEG)
    + 0.0533 * Math.sin((2 * D + Mp) * DEG);

  const beta =
      5.1282 * Math.sin(F * DEG)
    + 0.2806 * Math.sin((Mp + F) * DEG)
    + 0.2777 * Math.sin((Mp - F) * DEG)
    - 0.1732 * Math.sin((2 * D - F) * DEG);

  return { lambda, beta };
}

/** Ecliptic → equatorial (RA in degrees, Dec in degrees) */
function eclipticToEquatorial(lambda: number, beta: number, T: number) {
  const eps = 23.439291 - 0.013004 * T;
  const lr = lambda * DEG, br = beta * DEG, er = eps * DEG;
  const dec = Math.asin(Math.sin(br) * Math.cos(er) + Math.cos(br) * Math.sin(er) * Math.sin(lr)) * RAD;
  const ra  = mod360(Math.atan2(
    Math.sin(lr) * Math.cos(er) - Math.tan(br) * Math.sin(er),
    Math.cos(lr)
  ) * RAD);
  return { ra, dec };
}

/** Greenwich Mean Sidereal Time at midnight UTC for the given JD (degrees) */
function GMST0(jd: number): number {
  const T = (jd - 2451545.0) / 36525;
  return mod360(100.4606184 + 36000.77004 * T + 0.000387933 * T * T);
}

/** UTC fractional day → local ISO string */
function utcFracToLocalISO(date: Date, utcFrac: number): string {
  const ms = utcFrac * 86_400_000;
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) + ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Moon's altitude (degrees) at given UTC fraction of day */
function moonAlt(
  utcFrac: number, jd0: number,
  lat: number, lon: number,
  gmst0: number
): number {
  const jd = jd0 + utcFrac;
  const T = (jd - 2451545.0) / 36525;
  const { lambda, beta } = moonEcliptic(jd);
  const { ra, dec } = eclipticToEquatorial(lambda, beta, T);

  // LST in degrees
  const lst = mod360(gmst0 + 360.98564724 * utcFrac + lon);
  const ha  = (lst - ra + 360) % 360;

  const sinAlt =
    Math.sin(lat * DEG) * Math.sin(dec * DEG) +
    Math.cos(lat * DEG) * Math.cos(dec * DEG) * Math.cos(ha * DEG);
  return Math.asin(sinAlt) * RAD;
}

const H0 = -0.8333; // standard horizon depression for moon

export function computeMoonTimes(
  lat: number,
  lon: number,
  date: Date
): { moonrise: string | null; moonset: string | null } {
  const jd0 = julianDayUTC(date);
  const gmst = GMST0(jd0);

  let moonrise: string | null = null;
  let moonset: string | null = null;

  const STEPS = 48; // 30-min increments — good balance of speed vs. accuracy
  let prevAlt = moonAlt(0, jd0, lat, lon, gmst) - H0;

  for (let i = 1; i <= STEPS; i++) {
    const t = i / STEPS;
    const currAlt = moonAlt(t, jd0, lat, lon, gmst) - H0;

    if (prevAlt * currAlt < 0) {
      // Linear interpolation to find zero crossing
      const tc = (i - 1 + (-prevAlt) / (currAlt - prevAlt)) / STEPS;

      if (prevAlt < 0 && !moonrise) {
        moonrise = utcFracToLocalISO(date, tc);
      } else if (prevAlt > 0 && !moonset) {
        moonset = utcFracToLocalISO(date, tc);
      }
    }
    prevAlt = currAlt;
  }

  return { moonrise, moonset };
}
