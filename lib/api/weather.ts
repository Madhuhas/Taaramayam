import type { WeatherData } from "@/types/weather";

// ─── METAR response → WeatherData (browser-direct fallback) ──────────────────

const METAR_COVER: Record<string, number> = {
  SKC: 0, CLR: 0, NSC: 0, CAVOK: 0,
  FEW: 15, SCT: 40, BKN: 75, OVC: 100,
};

function parseMETAR(json: unknown, lat: number, lon: number): WeatherData {
  if (!Array.isArray(json) || json.length === 0) throw new Error("no METAR stations nearby");

  const obs = json[0] as Record<string, unknown>;

  const clouds = obs.clouds as Array<{ cover: string }> | undefined;
  const cloudcover = clouds?.length
    ? clouds.reduce((max, c) => Math.max(max, METAR_COVER[c.cover] ?? 50), 0)
    : 50;

  const visMi = parseFloat((obs.visib as string) ?? "10");
  const visibility = isNaN(visMi) ? 10000 : Math.min(Math.round(visMi * 1609), 20000);

  const tempC  = (obs.temp     as number) ?? 20;
  const dewC   = (obs.dewpoint as number) ?? 10;
  const humidity = Math.round(
    100 * Math.exp((17.27 * dewC) / (dewC + 237.3)) /
          Math.exp((17.27 * tempC) / (tempC + 237.3))
  );

  const windspeed  = Math.round(((obs.wspd as number) ?? 0) * 1.852);
  const wx         = ((obs.wxString as string) ?? "").toLowerCase();
  const precipProb = /ra|sn|ts|dz|gr|sh/.test(wx) ? 70 : cloudcover > 80 ? 30 : 5;

  const now = new Date();
  const times: string[] = [];
  for (let i = 0; i < 48; i++) {
    const d = new Date(now.getTime() + i * 3_600_000);
    times.push(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}` +
      `-${String(d.getDate()).padStart(2, "0")}` +
      `T${String(d.getHours()).padStart(2, "0")}:00`
    );
  }

  return {
    hourly: {
      time:                      times,
      cloudcover:                Array(48).fill(cloudcover)  as number[],
      visibility:                Array(48).fill(visibility)  as number[],
      relativehumidity_2m:       Array(48).fill(humidity)    as number[],
      windspeed_10m:             Array(48).fill(windspeed)   as number[],
      precipitation_probability: Array(48).fill(precipProb)  as number[],
      temperature_2m:            Array(48).fill(tempC)       as number[],
    },
    timezone:  "local",
    latitude:  lat,
    longitude: lon,
  };
}

// ─── Main export ──────────────────────────────────────────────────────────────
// 1. Try the same-origin server proxy (/api/weather) — it races four sources
//    server-side and returns the first that succeeds.
// 2. If the proxy itself fails (network error, 502), fall back to
//    aviationweather.gov METAR directly from the browser. This is a US
//    government / NOAA endpoint that is reliably reachable even when European
//    API servers (Open-Meteo, Met.no, wttr.in) are blocked.

export async function fetchWeather(lat: number, lon: number): Promise<WeatherData> {
  // ── 1. Server proxy ────────────────────────────────────────────────────────
  try {
    const ctrl  = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 30_000);
    try {
      const res = await fetch(`/api/weather?lat=${lat}&lon=${lon}`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json() as Record<string, unknown>;
        if (!json.error) {
          const h = json.hourly as Record<string, unknown[]>;
          if (h?.time?.length) {
            return {
              hourly: {
                time:                      h.time                          as string[],
                cloudcover:                (h.cloudcover                ?? []) as number[],
                visibility:                (h.visibility                ?? []) as number[],
                relativehumidity_2m:       (h.relativehumidity_2m       ?? []) as number[],
                windspeed_10m:             (h.windspeed_10m             ?? []) as number[],
                precipitation_probability: (h.precipitation_probability ?? []) as number[],
                temperature_2m:            (h.temperature_2m            ?? []) as number[],
              },
              timezone:  json.timezone  as string,
              latitude:  json.latitude  as number,
              longitude: json.longitude as number,
            };
          }
        }
        // Proxy returned an error body — fall through to direct
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // Network error reaching proxy — fall through
  }

  // ── 2. Browser-direct METAR fallback ───────────────────────────────────────
  const bbox  = `${lat - 3},${lon - 3},${lat + 3},${lon + 3}`;
  const ctrl2 = new AbortController();
  const timer2 = setTimeout(() => ctrl2.abort(), 15_000);
  try {
    const res = await fetch(
      `https://aviationweather.gov/api/data/metar?bbox=${bbox}&format=json&hours=2`,
      { signal: ctrl2.signal },
    );
    clearTimeout(timer2);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return parseMETAR(json, lat, lon);
  } catch (e) {
    clearTimeout(timer2);
    const isAbort = e instanceof DOMException && e.name === "AbortError";
    throw new Error(
      isAbort
        ? "Weather request timed out — check your connection"
        : (e instanceof Error ? e.message : "Failed to load weather"),
    );
  }
}
