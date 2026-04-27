// 7timer.info ASTRO API — real astronomical seeing + transparency forecast.
// Free, global, no API key required. Updates every 24 h.
// Seeing scale 1-8 (1 = best <0.5 arcsec, 8 = worst >2.5 arcsec)
// Transparency scale 1-8 (1 = best <0.3 mag extinction)

export interface SeeingForecast {
  seeing:       number; // 1-8 (lower = better)
  transparency: number; // 1-8 (lower = better)
  cloudcover:   number; // 1-9 (lower = better)
  temp2m:       number; // °C
  timeUTC:      Date;
}

function parseInit(s: string): Date {
  return new Date(Date.UTC(
    parseInt(s.slice(0, 4)),
    parseInt(s.slice(4, 6)) - 1,
    parseInt(s.slice(6, 8)),
    parseInt(s.slice(8, 10)),
  ));
}

export async function fetchSeeingForecast(
  lat: number,
  lon: number,
): Promise<SeeingForecast | null> {
  try {
    const ctrl  = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10_000);
    const res = await fetch(
      `https://www.7timer.info/bin/astro.php?lon=${lon}&lat=${lat}&ac=0&unit=metric&output=json&tzshift=0`,
      { signal: ctrl.signal },
    );
    clearTimeout(timer);
    if (!res.ok) return null;

    const json    = await res.json();
    const initMs  = parseInit(json.init).getTime();
    const nowMs   = Date.now();

    // Pick the timepoint closest to now
    let closest:  (typeof json.dataseries)[0] = json.dataseries[0];
    let bestDiff  = Infinity;
    for (const pt of json.dataseries) {
      const diff = Math.abs(initMs + pt.timepoint * 3_600_000 - nowMs);
      if (diff < bestDiff) { bestDiff = diff; closest = pt; }
    }

    return {
      seeing:       closest.seeing,
      transparency: closest.transparency,
      cloudcover:   closest.cloudcover,
      temp2m:       closest.temp2m,
      timeUTC:      new Date(initMs + closest.timepoint * 3_600_000),
    };
  } catch {
    return null;
  }
}
