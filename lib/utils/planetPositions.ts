import { altAzFromRaDec, julianDate } from "./altAz";
import type { AltAz } from "./altAz";

function toRad(deg: number) { return deg * Math.PI / 180; }
function toDeg(rad: number) { return rad * 180 / Math.PI; }
function rev(x: number)     { return ((x % 360) + 360) % 360; }

function solveKepler(M: number, e: number): number {
  const Mrad = toRad(M);
  let E = Mrad;
  for (let i = 0; i < 20; i++) {
    const dE = (Mrad - E + e * Math.sin(E)) / (1 - e * Math.cos(E));
    E += dE;
    if (Math.abs(dE) < 1e-9) break;
  }
  return E;
}

interface Elements { N: number; i: number; w: number; a: number; e: number; M: number; }

function getElements(d: number): Record<string, Elements> {
  return {
    mercury: { N: rev(48.3313 + 3.24587e-5*d), i: rev(7.0047 + 5.00e-8*d),   w: rev(29.1241 + 1.01444e-5*d),  a: 0.387098, e: 0.205635 + 5.59e-10*d,   M: rev(168.6562 + 4.0923344368*d) },
    venus:   { N: rev(76.6799 + 2.46590e-5*d), i: rev(3.3946 + 2.75e-8*d),    w: rev(54.8910 + 1.38374e-5*d),  a: 0.723330, e: 0.006773 - 1.302e-9*d,    M: rev(48.0052  + 1.6021302244*d) },
    mars:    { N: rev(49.5574 + 2.11081e-5*d), i: rev(1.8497 - 1.78e-8*d),    w: rev(286.5016 + 2.92961e-5*d), a: 1.523688, e: 0.093405 + 2.516e-9*d,   M: rev(18.6021  + 0.5240207766*d) },
    jupiter: { N: rev(100.4542 + 2.76854e-5*d),i: rev(1.3030 - 1.557e-7*d),   w: rev(273.8777 + 1.64505e-5*d), a: 5.20256,  e: 0.048498 + 4.469e-9*d,   M: rev(19.8950  + 0.0830853001*d) },
    saturn:  { N: rev(113.6634 + 2.38980e-5*d),i: rev(2.4886 - 1.081e-7*d),   w: rev(339.3939 + 2.97661e-5*d), a: 9.55475,  e: 0.055546 - 9.499e-9*d,   M: rev(316.9670 + 0.0334442282*d) },
  };
}

function helioXYZ(el: Elements): { x: number; y: number; z: number } {
  const E = solveKepler(el.M, el.e);
  const xv = el.a * (Math.cos(E) - el.e);
  const yv = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(E);
  const v = toDeg(Math.atan2(yv, xv));
  const r = Math.sqrt(xv * xv + yv * yv);
  const vwr = toRad(rev(v + el.w));
  const Nr = toRad(el.N), ir = toRad(el.i);
  return {
    x: r * (Math.cos(Nr) * Math.cos(vwr) - Math.sin(Nr) * Math.sin(vwr) * Math.cos(ir)),
    y: r * (Math.sin(Nr) * Math.cos(vwr) + Math.cos(Nr) * Math.sin(vwr) * Math.cos(ir)),
    z: r * Math.sin(vwr) * Math.sin(ir),
  };
}

function earthXYZ(d: number): { x: number; y: number; z: number } {
  const ws = 282.9404 + 4.70935e-5 * d;
  const es = 0.016709 - 1.151e-9 * d;
  const Ms = rev(356.0470 + 0.9856002585 * d);
  const E  = solveKepler(Ms, es);
  const xv = Math.cos(E) - es;
  const yv = Math.sqrt(1 - es * es) * Math.sin(E);
  const v  = toDeg(Math.atan2(yv, xv));
  const r  = Math.sqrt(xv * xv + yv * yv);
  const ls = rev(v + ws);
  return { x: r * Math.cos(toRad(ls)), y: r * Math.sin(toRad(ls)), z: 0 };
}

function eclipticToRaDec(lon: number, lat: number, d: number): { ra: number; dec: number } {
  const ecl  = toRad(23.4393 - 3.563e-7 * d);
  const lonr = toRad(lon), latr = toRad(lat);
  const x = Math.cos(latr) * Math.cos(lonr);
  const y = Math.cos(ecl) * Math.cos(latr) * Math.sin(lonr) - Math.sin(ecl) * Math.sin(latr);
  const z = Math.sin(ecl) * Math.cos(latr) * Math.sin(lonr) + Math.cos(ecl) * Math.sin(latr);
  return { ra: rev(toDeg(Math.atan2(y, x))), dec: toDeg(Math.asin(z)) };
}

export function getPlanetRaDec(id: string, date: Date): { ra: number; dec: number } | null {
  const jd = julianDate(date);
  const d  = jd - 2451543.5;
  const els = getElements(d);
  const el  = els[id];
  if (!el) return null;

  const ph = helioXYZ(el);
  const eh = earthXYZ(d);
  const dx = ph.x - eh.x, dy = ph.y - eh.y, dz = ph.z - eh.z;
  const r  = Math.sqrt(dx*dx + dy*dy + dz*dz);
  const lon = rev(toDeg(Math.atan2(dy, dx)));
  const lat = toDeg(Math.asin(dz / r));
  return eclipticToRaDec(lon, lat, d);
}

export function getPlanetAltAz(id: string, date: Date, latDeg: number, lonDeg: number): AltAz | null {
  const raDec = getPlanetRaDec(id, date);
  if (!raDec) return null;
  return altAzFromRaDec(raDec.ra, raDec.dec, latDeg, lonDeg, date);
}
