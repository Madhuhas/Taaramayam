// ISS pass prediction using wheretheiss.at positions API.
// Samples 12 positions across ~96 min (one orbital period) and finds
// windows where the ISS is above 5° elevation from the observer.

const EARTH_R = 6371; // km
const ISS_ALT = 408;  // km nominal altitude

function elevationDeg(
  userLat: number, userLon: number,
  issLat: number,  issLon: number,
): number {
  const φ1 = (userLat * Math.PI) / 180;
  const φ2 = (issLat  * Math.PI) / 180;
  const dλ = ((issLon - userLon) * Math.PI) / 180;
  const cosC = Math.sin(φ1) * Math.sin(φ2) + Math.cos(φ1) * Math.cos(φ2) * Math.cos(dλ);
  const C    = Math.acos(Math.max(-1, Math.min(1, cosC)));
  const el   = Math.atan2(Math.cos(C) - EARTH_R / (EARTH_R + ISS_ALT), Math.sin(C));
  return (el * 180) / Math.PI;
}

export interface ISSPosition {
  latitude:   number;
  longitude:  number;
  altitude:   number;   // km
  velocity:   number;   // km/h
  visibility: "visible" | "daylight" | "eclipsed";
  timestamp:  number;   // unix seconds
}

export interface ISSPass {
  riseTime:     Date;
  maxElevation: number;   // degrees
  duration:     number;   // minutes (approximate)
  visible:      boolean;  // ISS sunlit + observer in darkness
}

export interface ISSData {
  current: ISSPosition;
  passes:  ISSPass[];
}

export async function fetchISSData(
  userLat: number,
  userLon: number,
): Promise<ISSData | null> {
  try {
    const now  = Math.floor(Date.now() / 1000);
    const STEP = 8 * 60; // 8-minute sample interval
    const timestamps = Array.from({ length: 12 }, (_, i) => now + i * STEP);

    const ctrl  = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12_000);
    const res = await fetch(
      `https://api.wheretheiss.at/v1/satellites/25544/positions?timestamps=${timestamps.join(",")}`,
      { signal: ctrl.signal },
    );
    clearTimeout(timer);
    if (!res.ok) return null;

    const positions: ISSPosition[] = await res.json();
    if (!positions.length) return null;

    const current = positions[0];
    const passes: ISSPass[] = [];

    let inPass    = false;
    let passStart = 0;
    let passMaxEl = 0;
    let passVis   = false;

    for (let i = 0; i < positions.length; i++) {
      const pos = positions[i];
      const el  = elevationDeg(userLat, userLon, pos.latitude, pos.longitude);

      if (el > 5) {
        if (!inPass) {
          inPass    = true;
          passStart = pos.timestamp;
          passMaxEl = el;
          passVis   = pos.visibility === "visible";
        } else {
          if (el > passMaxEl) passMaxEl = el;
          if (pos.visibility === "visible") passVis = true;
        }
      } else if (inPass) {
        const prev = positions[i - 1];
        passes.push({
          riseTime:     new Date(passStart * 1000),
          maxElevation: Math.round(passMaxEl),
          duration:     Math.max(1, Math.round((prev.timestamp - passStart) / 60)),
          visible:      passVis,
        });
        inPass = false; passMaxEl = 0; passVis = false;
        if (passes.length >= 2) break;
      }
    }

    // Close an open pass at the end of the sample window
    if (inPass) {
      const last = positions[positions.length - 1];
      passes.push({
        riseTime:     new Date(passStart * 1000),
        maxElevation: Math.round(passMaxEl),
        duration:     Math.max(1, Math.round((last.timestamp - passStart) / 60)),
        visible:      passVis,
      });
    }

    return { current, passes };
  } catch {
    return null;
  }
}
