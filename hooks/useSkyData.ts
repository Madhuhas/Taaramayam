"use client";
import { useState, useEffect } from "react";
import type { WeatherData } from "@/types/weather";
import { fetchWeather } from "@/lib/api/weather";

export interface SkyData {
  weather: WeatherData | null;
  loading: boolean;
  error: string | null;
}

// ── US bounds check ──────────────────────────────────────────────────────────

export function isWithinUS(lat: number, lon: number): boolean {
  // Contiguous US
  if (lat >= 24 && lat <= 50 && lon >= -125 && lon <= -67) return true;
  // Alaska
  if (lat >= 51 && lat <= 72 && lon >= -180 && lon <= -130) return true;
  // Hawaii
  if (lat >= 18 && lat <= 23 && lon >= -162 && lon <= -154) return true;
  return false;
}

// ── NWS helpers ──────────────────────────────────────────────────────────────

const NWS_HEADERS = { "User-Agent": "SaiSky/1.0 (saisky-app)" };

async function fetchJson(url: string, timeoutMs = 12000) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: NWS_HEADERS });
    if (!r.ok) throw new Error(`HTTP ${r.status} from ${url}`);
    return await r.json();
  } finally {
    clearTimeout(id);
  }
}

function cloudCoverFromForecast(forecast: string): number {
  const f = forecast.toLowerCase();
  if (
    f.includes("thunder") || f.includes("shower") ||
    f.includes("rain") || f.includes("snow") || f.includes("drizzle")
  ) return 95;
  if (f.includes("overcast")) return 90;
  if (f.includes("mostly cloudy")) return 75;
  if (f.includes("partly cloudy") || f.includes("partly sunny")) return 45;
  if (f.includes("mostly clear") || f.includes("mostly sunny")) return 15;
  if (f.includes("clear") || f.includes("sunny")) return 5;
  return 35;
}

function visibilityFromCloud(cloudPct: number): number {
  if (cloudPct < 30) return 15000;
  if (cloudPct < 60) return 10000;
  if (cloudPct < 85) return 6000;
  return 2000;
}

function windToKmh(windStr: string): number {
  const m = windStr.match(/(\d+)/);
  return m ? parseFloat(m[1]) * 1.60934 : 0;
}

// NWS startTime "2026-04-25T23:00:00-05:00" → "2026-04-25T23:00" (local time as-is)
function nwsLocalTime(startTime: string): string {
  return startTime.substring(0, 16);
}

// ─────────────────────────────────────────────────────────────────────────────

export function useSkyData(lat: number | null, lon: number | null): SkyData {
  const [state, setState] = useState<SkyData>({
    weather: null,
    loading: false,
    error: null,
  });

  useEffect(() => {
    if (lat === null || lon === null) return;
    let cancelled = false;

    setState((s) => ({ ...s, loading: true, error: null }));

    async function load() {
      let weather: WeatherData;

      if (isWithinUS(lat!, lon!)) {
        // ── NWS path (US only) ────────────────────────────────────
        const pointData = await fetchJson(
          `https://api.weather.gov/points/${lat},${lon}`,
          10000
        );
        const hourlyUrl: string = pointData.properties.forecastHourly;
        if (!hourlyUrl) throw new Error("NWS did not return forecast URL");

        const hourlyData = await fetchJson(hourlyUrl, 12000);
        const periods: Record<string, unknown>[] = hourlyData.properties.periods ?? [];
        if (periods.length === 0) throw new Error("NWS returned empty forecast");

        const times: string[] = [];
        const cloudcover: number[] = [];
        const visibility: number[] = [];
        const humidity: number[] = [];
        const windspeed: number[] = [];
        const precip: number[] = [];
        const temperature: number[] = [];

        for (const p of periods) {
          const cc = cloudCoverFromForecast((p.shortForecast as string) ?? "");
          const tempF = (p.temperature as number) ?? 0;
          times.push(nwsLocalTime(p.startTime as string));
          cloudcover.push(cc);
          visibility.push(visibilityFromCloud(cc));
          humidity.push((p.relativeHumidity as { value: number })?.value ?? 0);
          windspeed.push(windToKmh((p.windSpeed as string) ?? "0 mph"));
          precip.push((p.probabilityOfPrecipitation as { value: number })?.value ?? 0);
          temperature.push(Math.round((tempF - 32) * 5 / 9));
        }

        weather = {
          hourly: {
            time: times,
            cloudcover,
            visibility,
            relativehumidity_2m: humidity,
            windspeed_10m: windspeed,
            precipitation_probability: precip,
            temperature_2m: temperature,
          },
          timezone: "local",
          latitude: lat!,
          longitude: lon!,
        };
      } else {
        // ── Open-Meteo path (rest of world) ───────────────────────
        weather = await fetchWeather(lat!, lon!);
      }

      if (!cancelled) {
        setState({ weather, loading: false, error: null });
      }
    }

    load().catch((e: unknown) => {
      if (cancelled) return;
      const isAbort = e instanceof DOMException && e.name === "AbortError";
      setState({
        weather: null,
        loading: false,
        error: isAbort
          ? "Request timed out — check connection"
          : (e instanceof Error ? e.message : "Failed to load sky data"),
      });
    });

    return () => { cancelled = true; };
  }, [lat, lon]);

  return state;
}
