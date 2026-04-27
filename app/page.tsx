"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { useLocation } from "@/hooks/useLocation";
import { useSkyData, isWithinUS } from "@/hooks/useSkyData";
import { useTimeSlider } from "@/hooks/useTimeSlider";
import { useLightPollution } from "@/hooks/useLightPollution";
import { useSeeing } from "@/hooks/useSeeing";
import { useISSPasses } from "@/hooks/useISSPasses";
import { getMoonPhase, getMoonNextPhases } from "@/lib/utils/moonPhase";
import { computeSunTimes } from "@/lib/utils/sunTimes";
import { computeMoonTimes } from "@/lib/utils/moonTimes";
import { computeSkyScore } from "@/lib/utils/skyScore";
import { getHourIndex, cloudCondition, shiftMinutes } from "@/lib/utils/formatters";
import type { WeatherSnapshot } from "@/types/weather";
import type { AstronomyData } from "@/types/astronomy";
import { LocationBar } from "@/components/features/LocationBar";
import { SkyScoreCard } from "@/components/features/SkyScoreCard";
import { WeatherCard } from "@/components/features/WeatherCard";
import { MoonCard } from "@/components/features/MoonCard";
import { SunCard } from "@/components/features/SunCard";
import { ObjectList } from "@/components/features/ObjectList";
import { TimeSlider } from "@/components/features/TimeSlider";
import { DaySelector } from "@/components/features/DaySelector";
import { ObservingCard } from "@/components/features/ObservingCard";
import { ISSCard } from "@/components/features/ISSCard";

function startOfLocalDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export default function Home() {
  const [selectedDate, setSelectedDate] = useState<Date>(() => startOfLocalDay(new Date()));
  const [bortleScale, setBortleScale] = useState(5);
  const [nightMode, setNightMode] = useState(false);

  const location = useLocation();
  const { hour, setHour, isNight } = useTimeSlider();

  const lat = location.coords?.lat ?? null;
  const lon = location.coords?.lon ?? null;

  const { weather, loading, error } = useSkyData(lat, lon);
  const isUS = lat !== null && lon !== null && isWithinUS(lat, lon);
  const iss = useISSPasses(lat, lon);
  const lp      = useLightPollution(lat, lon);
  const seeing7 = useSeeing(lat, lon);

  // Apply auto-detected Bortle — no manual override
  useEffect(() => {
    if (lp.status === "detected" && lp.result) {
      setBortleScale(lp.result.bortle);
    }
  }, [lp.status, lp.result]);

  // Night vision mode — persisted + applies CSS class to <html>
  useEffect(() => {
    const stored = localStorage.getItem("taaramayam-night");
    if (stored === "true") setNightMode(true);
  }, []);

  useEffect(() => {
    localStorage.setItem("taaramayam-night", String(nightMode));
    if (nightMode) {
      document.documentElement.classList.add("night");
    } else {
      document.documentElement.classList.remove("night");
    }
  }, [nightMode]);

  // ── Astronomy — fully local, updates with selectedDate ────────────────────
  const astronomy = useMemo((): AstronomyData => {
    const { name, emoji, ageInDays, illumination } = getMoonPhase(selectedDate);
    const { nextFullMoonDays, nextNewMoonDays } = getMoonNextPhases(ageInDays);

    let sunrise = "", sunset = "";
    let moonrise: string | null = null, moonset: string | null = null;
    if (lat !== null && lon !== null) {
      ({ sunrise, sunset } = computeSunTimes(lat, lon, selectedDate));
      ({ moonrise, moonset } = computeMoonTimes(lat, lon, selectedDate));
    }

    return {
      date: selectedDate.toISOString().split("T")[0],
      moon: { illumination, phaseName: name, phaseEmoji: emoji, ageInDays, nextFullMoonDays, nextNewMoonDays, moonrise, moonset },
      sun: {
        sunrise,
        sunset,
        civilDusk:        sunset  ? shiftMinutes(sunset,   30) : null,
        nauticalDusk:     sunset  ? shiftMinutes(sunset,   60) : null,
        astronomicalDusk: sunset  ? shiftMinutes(sunset,   90) : null,
        astronomicalDawn: sunrise ? shiftMinutes(sunrise, -90) : null,
        nauticalDawn:     sunrise ? shiftMinutes(sunrise, -60) : null,
        civilDawn:        sunrise ? shiftMinutes(sunrise, -30) : null,
      },
    };
  }, [selectedDate, lat, lon]);

  // ── Weather snapshot for selected hour + date ─────────────────────────────
  const snapshot = useMemo<WeatherSnapshot | null>(() => {
    if (!weather) return null;
    const idx = getHourIndex(weather.hourly.time, hour, selectedDate);
    return {
      cloudcover:               weather.hourly.cloudcover[idx]               ?? 0,
      visibility:               weather.hourly.visibility[idx]               ?? 10000,
      humidity:                 weather.hourly.relativehumidity_2m[idx]      ?? 0,
      windspeed:                weather.hourly.windspeed_10m[idx]            ?? 0,
      precipitationProbability: weather.hourly.precipitation_probability[idx] ?? 0,
      temperature:              weather.hourly.temperature_2m[idx]           ?? 0,
      hour,
    };
  }, [weather, hour, selectedDate]);

  // ── Slider date (for TwilightBar marker) ─────────────────────────────────
  const sliderDate = useMemo(() => {
    const d = new Date(selectedDate);
    d.setHours(hour, 0, 0, 0);
    return d;
  }, [selectedDate, hour]);

  // ── Moon above horizon at the selected time ───────────────────────────────
  const moonAboveHorizon = useMemo(() => {
    const { moonrise, moonset } = astronomy.moon;
    if (!moonrise && !moonset) return true;
    const rise = moonrise ? new Date(moonrise.replace("T", " ")) : null;
    const set  = moonset  ? new Date(moonset.replace("T", " "))  : null;
    if (rise && !set)  return sliderDate >= rise;
    if (!rise && set)  return sliderDate <= set;
    if (!rise || !set) return true;
    if (set < rise) return sliderDate >= rise || sliderDate <= set;
    return sliderDate >= rise && sliderDate <= set;
  }, [astronomy.moon, sliderDate]);

  // ── Sky score ─────────────────────────────────────────────────────────────
  const skyScore = useMemo(
    () => computeSkyScore(snapshot?.cloudcover ?? 0, astronomy.moon.illumination, isNight, bortleScale, moonAboveHorizon),
    [snapshot, astronomy, isNight, bortleScale, moonAboveHorizon]
  );

  const sliderCondition = snapshot
    ? cloudCondition(snapshot.cloudcover, snapshot.precipitationProbability)
    : undefined;

  const retry = useCallback(() => window.location.reload(), []);
  const hasLocation = lat !== null;

  return (
    <div className="flex flex-col min-h-dvh" style={{ background: "var(--bg)" }}>

      {/* ── Header ─────────────────────────────────────────── */}
      <header className="sticky top-0 z-10 border-b border-[#1e293b] bg-[#020617]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-5 sm:py-4">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[#f8fafc]">✦ Taaramayam</h1>
            <p className="text-xs text-slate-500 -mt-0.5">A sky full of stars</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Night vision toggle */}
            <button
              onClick={() => setNightMode((n) => !n)}
              title={nightMode ? "Exit night vision" : "Enable night vision (preserves dark adaptation)"}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-medium transition-colors duration-200 ${
                nightMode
                  ? "border-red-900 bg-red-950 text-red-400 hover:bg-red-900/60"
                  : "border-[#1e293b] bg-[#0f172a] text-slate-400 hover:border-red-900/50 hover:text-red-400"
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${nightMode ? "bg-red-500" : "bg-slate-600"}`} />
              {nightMode ? "Night On" : "Night"}
            </button>

            <LocationBar
              name={location.name}
              loading={location.loading}
              error={location.error}
              onDetect={location.detectLocation}
              onSearch={location.searchLocation}
            />
          </div>
        </div>
      </header>

      {/* ── Main ───────────────────────────────────────────── */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-5 flex flex-col gap-5 sm:px-5 sm:py-8 sm:gap-7">

        {/* No-location prompt */}
        {!hasLocation && !location.loading && (
          <div className="rounded-2xl border border-[#1e293b] bg-[#0f172a] p-6 sm:p-10 text-center">
            <p className="text-4xl mb-3">🌌</p>
            <p className="text-slate-300 font-medium">Set your location to begin</p>
            <p className="text-slate-500 text-sm mt-1 mb-5">
              Taaramayam shows you the sky from exactly where you are.
            </p>
            <button
              onClick={location.detectLocation}
              className="rounded-xl bg-[#38bdf8]/10 border border-[#38bdf8]/30 px-6 py-2.5 text-[#38bdf8] text-sm font-medium hover:bg-[#38bdf8]/20 transition-colors"
            >
              Use my location
            </button>
          </div>
        )}

        {/* Weather error banner */}
        {hasLocation && error && !loading && (
          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 px-5 py-4 flex items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="text-amber-400 text-lg">⚠</span>
              <div>
                <p className="text-sm font-medium text-amber-400">Weather data unavailable</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {error ?? "Moon and sun times are computed locally."}
                </p>
              </div>
            </div>
            <button onClick={retry}
              className="shrink-0 text-xs text-[#38bdf8] border border-[#38bdf8]/30 rounded-lg px-3 py-1.5 hover:bg-[#38bdf8]/10 transition-colors">
              Retry
            </button>
          </div>
        )}

        {/* Day selector */}
        {hasLocation && (
          <DaySelector selectedDate={selectedDate} onChange={setSelectedDate} />
        )}

        {/* Sky score */}
        {hasLocation && (
          <SkyScoreCard score={loading ? null : skyScore} loading={loading} />
        )}

        {/* Time slider */}
        {hasLocation && !loading && weather && (
          <TimeSlider hour={hour} onChange={setHour} condition={sliderCondition} />
        )}

        {/* Condition cards */}
        {hasLocation && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <WeatherCard snapshot={snapshot} loading={loading} error={error} isUS={isUS} />
            <MoonCard moon={astronomy.moon} loading={false} error={null} />
            <SunCard sun={astronomy.sun} loading={false} error={null} />
          </div>
        )}

        {/* Observing conditions */}
        {hasLocation && (
          <ObservingCard
            snapshot={snapshot}
            sun={astronomy.sun}
            bortleScale={bortleScale}
            lpStatus={lp.status}
            lpSQM={lp.result?.sqm ?? null}
            seeing7timer={seeing7}
            selectedTime={sliderDate}
            moonIllumination={astronomy.moon.illumination}
            moonAboveHorizon={moonAboveHorizon}
          />
        )}

        {/* What's in the sky */}
        {hasLocation && !loading && (
          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 px-1">
              ✦ What&apos;s in the Sky
            </p>
            <ObjectList
              skyScoreLabel={skyScore?.label ?? "Good"}
              month={selectedDate.getMonth() + 1}
              lat={lat}
              lon={lon}
              sliderDate={sliderDate}
            />
          </div>
        )}

        {/* ISS passes — collapsed by default */}
        {hasLocation && (
          <ISSCard data={iss.data} status={iss.status} isUS={isUS} />
        )}
      </main>

      {/* ── Footer ─────────────────────────────────────────── */}
      <footer className="border-t border-[#1e293b] py-6 text-center flex flex-col items-center gap-3">
        <a
          href="/about"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#38bdf8]/30 bg-[#38bdf8]/10 px-4 py-1.5 text-xs font-medium text-[#38bdf8] hover:bg-[#38bdf8]/20 transition-colors"
        >
          ✦ About Taaramayam
        </a>
        <p className="text-xs text-slate-700">
          No accounts, no ads ·{" "}
          <a href="https://ko-fi.com/madhuhas" target="_blank" rel="noopener noreferrer" className="hover:text-slate-500 transition-colors">Ko-fi</a>
          {" · "}
          <a href="https://github.com/sponsors/Madhuhas" target="_blank" rel="noopener noreferrer" className="hover:text-slate-500 transition-colors">Sponsor</a>
        </p>
      </footer>
    </div>
  );
}
