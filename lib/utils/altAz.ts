function toRad(deg: number) { return deg * Math.PI / 180; }
function toDeg(rad: number) { return rad * 180 / Math.PI; }

export interface AltAz {
  alt: number;
  az: number;
}

export function julianDate(date: Date): number {
  return date.getTime() / 86_400_000 + 2440587.5;
}

function gmstDeg(jd: number): number {
  const gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0);
  return ((gmst % 360) + 360) % 360;
}

function lstDeg(jd: number, lonDeg: number): number {
  return ((gmstDeg(jd) + lonDeg) % 360 + 360) % 360;
}

export function altAzFromRaDec(
  raDeg: number,
  decDeg: number,
  latDeg: number,
  lonDeg: number,
  date: Date,
): AltAz {
  const jd  = julianDate(date);
  const lst = lstDeg(jd, lonDeg);
  const ha  = toRad(((lst - raDeg) % 360 + 360) % 360);
  const dec = toRad(decDeg);
  const lat = toRad(latDeg);

  const sinAlt = Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(ha);
  const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  const cosAlt = Math.cos(altRad);

  let az = 0;
  if (cosAlt > 1e-10) {
    const cosAz = (Math.sin(dec) - Math.sin(altRad) * Math.sin(lat)) / (cosAlt * Math.cos(lat));
    az = toDeg(Math.acos(Math.max(-1, Math.min(1, cosAz))));
    if (Math.sin(ha) > 0) az = 360 - az;
  }

  return { alt: Math.round(toDeg(altRad)), az: Math.round(az) };
}

const COMPASS = ["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
export function compassPoint(azDeg: number): string {
  return COMPASS[Math.round(azDeg / 22.5) % 16];
}
