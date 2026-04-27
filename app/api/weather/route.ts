import type { NextRequest } from "next/server";
import { setDefaultResultOrder } from "dns";
import https from "https";

// Force IPv4 — Node.js 17+ may prefer IPv6 which is unrouted on many networks
setDefaultResultOrder("ipv4first");

// ─── native https helper (bypasses undici / UND_ERR_CONNECT_TIMEOUT) ─────────

function httpsGetJson(
  url: string,
  headers: Record<string, string> = {},
  timeoutMs = 25_000,
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    let done = false;
    const finish = (fn: () => void) => { if (!done) { done = true; fn(); } };

    const req = https.get(
      { hostname: u.hostname, port: u.port || 443, path: u.pathname + u.search, headers },
      (res) => {
        if ((res.statusCode ?? 0) >= 400) {
          res.resume();
          finish(() => reject(new Error(`HTTP ${res.statusCode}`)));
          return;
        }
        const chunks: Buffer[] = [];
        res.on("data", (c: Buffer) => chunks.push(c));
        res.on("end", () => {
          try { finish(() => resolve(JSON.parse(Buffer.concat(chunks).toString()))); }
          catch { finish(() => reject(new Error("invalid JSON"))); }
        });
        res.on("error", (e) => finish(() => reject(e)));
      },
    );

    const timer = setTimeout(() => {
      finish(() => reject(new Error("timeout")));
      req.destroy();
    }, timeoutMs);

    req.on("error",  (e) => { clearTimeout(timer); finish(() => reject(e)); });
    req.on("close",  ()  => clearTimeout(timer));
  });
}

// ─── shared ──────────────────────────────────────────────────────────────────

function visFromCloud(cc: number): number {
  if (cc < 30) return 15000;
  if (cc < 60) return 10000;
  if (cc < 85) return 6000;
  return 2000;
}

function msToLocalISO(utcMs: number, offsetH: number): string {
  const d = new Date(utcMs + offsetH * 3_600_000);
  return (
    [d.getUTCFullYear(), String(d.getUTCMonth() + 1).padStart(2, "0"),
     String(d.getUTCDate()).padStart(2, "0")].join("-") +
    "T" + String(d.getUTCHours()).padStart(2, "0") + ":00"
  );
}

// ─── Open-Meteo ──────────────────────────────────────────────────────────────

async function tryOpenMeteo(lat: string, lon: string) {
  const json = await httpsGetJson(
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${lat}&longitude=${lon}` +
    `&hourly=temperature_2m,cloud_cover,cloudcover,visibility,` +
    `relative_humidity_2m,relativehumidity_2m,wind_speed_10m,windspeed_10m,` +
    `precipitation_probability&timezone=auto&forecast_days=2`,
  ) as Record<string, unknown>;

  if (json.error) throw new Error((json.reason as string) ?? "API error");
  const h = json.hourly as Record<string, unknown[]>;
  if (!h?.time?.length) throw new Error("empty response");

  return {
    hourly: {
      time:                      h.time as string[],
      cloudcover:                (h.cloud_cover  ?? h.cloudcover  ?? []) as number[],
      visibility:                (h.visibility   ?? []) as number[],
      relativehumidity_2m:       (h.relative_humidity_2m ?? h.relativehumidity_2m ?? []) as number[],
      windspeed_10m:             (h.wind_speed_10m ?? h.windspeed_10m ?? []) as number[],
      precipitation_probability: (h.precipitation_probability ?? []) as number[],
      temperature_2m:            (h.temperature_2m ?? []) as number[],
    },
    timezone:  json.timezone as string,
    latitude:  json.latitude  as number,
    longitude: json.longitude as number,
  };
}

// ─── Met.no ──────────────────────────────────────────────────────────────────

function precipProb(mm: number): number {
  if (mm <= 0)  return 5;
  if (mm < 0.5) return 40;
  if (mm < 2)   return 65;
  return 85;
}

async function tryMetNo(lat: string, lon: string) {
  const json = await httpsGetJson(
    `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lon}`,
    { "User-Agent": "Taaramayam/1.0 (astronomy-app; github.com/Madhuhas)" },
  ) as Record<string, unknown>;

  const series = (json.properties as Record<string, unknown>)
    ?.timeseries as Record<string, unknown>[];
  if (!series?.length) throw new Error("empty response");

  const tzOff = Math.round(parseFloat(lon) / 15);
  const t: string[] = [], cc: number[] = [], vis: number[] = [],
        hum: number[] = [], ws: number[] = [], pop: number[] = [], temp: number[] = [];

  for (const e of series) {
    if (t.length >= 48) break;
    const ms  = new Date(e.time as string).getTime();
    const det = ((e.data as Record<string, unknown>)
                  ?.instant as Record<string, unknown>)
                  ?.details as Record<string, number> | undefined;
    if (!det) continue;
    const cloud = det.cloud_area_fraction ?? 50;
    const mm    = (((e.data as Record<string, unknown>)?.next_1_hours as Record<string, unknown>)
                    ?.details as Record<string, number>)?.precipitation_amount ?? 0;
    t.push(msToLocalISO(ms, tzOff));
    cc.push(cloud); vis.push(visFromCloud(cloud));
    hum.push(det.relative_humidity ?? 50);
    ws.push((det.wind_speed ?? 0) * 3.6);
    pop.push(precipProb(mm));
    temp.push(det.air_temperature ?? 20);
  }
  if (!t.length) throw new Error("no usable entries");

  return {
    hourly: { time: t, cloudcover: cc, visibility: vis, relativehumidity_2m: hum,
              windspeed_10m: ws, precipitation_probability: pop, temperature_2m: temp },
    timezone: "local", latitude: parseFloat(lat), longitude: parseFloat(lon),
  };
}

// ─── wttr.in (independent CDN) ───────────────────────────────────────────────

async function tryWttr(lat: string, lon: string) {
  const json = await httpsGetJson(
    `https://wttr.in/${lat},${lon}?format=j1`,
    { "User-Agent": "Taaramayam/1.0" },
  ) as Record<string, unknown>;

  const days = json.weather as Array<{
    date: string;
    hourly: Array<{
      time: string; cloudcover: string; visibility: string;
      humidity: string; windspeedKmph: string; chanceofrain: string; tempC: string;
    }>;
  }>;
  if (!days?.length) throw new Error("empty response");

  const t: string[] = [], cc: number[] = [], vis: number[] = [],
        hum: number[] = [], ws: number[] = [], pop: number[] = [], temp: number[] = [];

  for (const day of days.slice(0, 2)) {
    for (const h of day.hourly) {
      const hour = Math.floor(parseInt(h.time) / 100);
      const cloud = parseInt(h.cloudcover);

      for (let off = 0; off < 3 && hour + off < 24; off++) {
        const hr = hour + off;
        t.push(`${day.date}T${String(hr).padStart(2, "0")}:00`);
        cc.push(cloud);
        vis.push(parseInt(h.visibility) * 1000);
        hum.push(parseInt(h.humidity));
        ws.push(parseInt(h.windspeedKmph));
        pop.push(parseInt(h.chanceofrain));
        temp.push(parseInt(h.tempC));
      }
      if (t.length >= 48) break;
    }
    if (t.length >= 48) break;
  }
  if (!t.length) throw new Error("no usable entries");

  return {
    hourly: { time: t, cloudcover: cc, visibility: vis, relativehumidity_2m: hum,
              windspeed_10m: ws, precipitation_probability: pop, temperature_2m: temp },
    timezone: "local", latitude: parseFloat(lat), longitude: parseFloat(lon),
  };
}

// ─── aviationweather.gov METAR (US government, globally accessible) ──────────

const METAR_COVER: Record<string, number> = {
  SKC: 0, CLR: 0, NSC: 0, CAVOK: 0,
  FEW: 15, SCT: 40, BKN: 75, OVC: 100,
};

async function tryAviationWeather(lat: string, lon: string) {
  const latN = parseFloat(lat);
  const lonN = parseFloat(lon);
  // bbox: minLat,minLon,maxLat,maxLon
  const bbox = `${latN - 3},${lonN - 3},${latN + 3},${lonN + 3}`;

  const json = await httpsGetJson(
    `https://aviationweather.gov/api/data/metar?bbox=${bbox}&format=json&hours=2`,
    { "User-Agent": "Taaramayam/1.0 (astronomy-app)" },
    20_000,
  ) as Array<Record<string, unknown>>;

  if (!Array.isArray(json) || json.length === 0) throw new Error("no METAR stations nearby");

  const obs = json[0];

  // Cloud cover from highest layer
  const clouds = obs.clouds as Array<{ cover: string }> | undefined;
  const cloudcover = clouds?.length
    ? clouds.reduce((max, c) => Math.max(max, METAR_COVER[c.cover] ?? 50), 0)
    : 50;

  // Visibility: statute miles string → metres
  const visMi = parseFloat((obs.visib as string) ?? "10");
  const visibility = isNaN(visMi) ? 10000 : Math.min(Math.round(visMi * 1609), 20000);

  // Humidity from Magnus formula (temp/dewpoint in °C)
  const tempC   = (obs.temp     as number) ?? 20;
  const dewC    = (obs.dewpoint as number) ?? 10;
  const humidity = Math.round(
    100 * Math.exp((17.27 * dewC) / (dewC + 237.3)) /
          Math.exp((17.27 * tempC) / (tempC + 237.3))
  );

  // Wind: knots → km/h
  const windspeed = Math.round(((obs.wspd as number) ?? 0) * 1.852);

  // Precip probability from present weather string
  const wx = ((obs.wxString as string) ?? "").toLowerCase();
  const precipProb2 = /ra|sn|ts|dz|gr|sh/.test(wx) ? 70 : cloudcover > 80 ? 30 : 5;

  // Fill 48 hours from now with current conditions (current obs, no forecast)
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
      time: times,
      cloudcover:                Array(48).fill(cloudcover)  as number[],
      visibility:                Array(48).fill(visibility)  as number[],
      relativehumidity_2m:       Array(48).fill(humidity)    as number[],
      windspeed_10m:             Array(48).fill(windspeed)   as number[],
      precipitation_probability: Array(48).fill(precipProb2) as number[],
      temperature_2m:            Array(48).fill(tempC)       as number[],
    },
    timezone: "local",
    latitude:  latN,
    longitude: lonN,
  };
}

// ─── Handler — all four race in parallel ─────────────────────────────────────

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");
  if (!lat || !lon) {
    return Response.json({ error: "lat and lon are required" }, { status: 400 });
  }

  // Promise.any returns the first fulfilled; if all reject, AggregateError carries all reasons
  try {
    const data = await Promise.any([
      tryOpenMeteo(lat, lon),
      tryMetNo(lat, lon),
      tryWttr(lat, lon),
      tryAviationWeather(lat, lon),
    ]);
    return Response.json(data);
  } catch (agg) {
    const errors = agg instanceof AggregateError
      ? (agg.errors as Error[]).map((e, i) => `${["open-meteo","met.no","wttr.in","metar"][i]}:${e.message}`).join("; ")
      : String(agg);
    return Response.json({ error: `Weather unavailable (${errors})` }, { status: 502 });
  }
}
