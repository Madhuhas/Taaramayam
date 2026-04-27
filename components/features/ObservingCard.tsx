"use client";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { TwilightBar } from "@/components/features/TwilightBar";
import { getBortleClass } from "@/data/bortle";
import type { WeatherSnapshot } from "@/types/weather";
import type { SunData } from "@/types/astronomy";
import type { LightPollutionStatus } from "@/hooks/useLightPollution";
import type { SeeingForecast } from "@/lib/api/seeing";
import { formatTime } from "@/lib/utils/formatters";

// 7timer seeing/transparency: 1=best, 8=worst
const SEVEN_TIMER_MAP: Record<number, { label: string; score: number; color: string }> = {
  1: { label: "Excellent", score: 5, color: "#34d399" },
  2: { label: "Excellent", score: 5, color: "#34d399" },
  3: { label: "Good",      score: 4, color: "#34d399" },
  4: { label: "Good",      score: 4, color: "#34d399" },
  5: { label: "Fair",      score: 3, color: "#f59e0b" },
  6: { label: "Poor",      score: 2, color: "#f97316" },
  7: { label: "Poor",      score: 2, color: "#f97316" },
  8: { label: "Very Poor", score: 1, color: "#f87171" },
};

interface ObservingCardProps {
  snapshot:          WeatherSnapshot | null;
  sun:               SunData | null;
  bortleScale:       number;
  lpStatus:          LightPollutionStatus;
  lpSQM?:            number | null;
  seeing7timer?:     SeeingForecast | null;
  selectedTime?:     Date | null;
  moonIllumination?: number;
  moonAboveHorizon?: boolean;
}

// ── Derived condition helpers ─────────────────────────────────────────────────

function seeingRating(windKmh: number, humidityPct: number) {
  const wp = windKmh > 30 ? 3 : windKmh > 18 ? 2 : windKmh > 9 ? 1 : 0;
  const hp = humidityPct > 85 ? 2 : humidityPct > 70 ? 1 : 0;
  const total = wp + hp;
  if (total === 0) return { score: 5, label: "Excellent", color: "#34d399" };
  if (total === 1) return { score: 4, label: "Good",      color: "#34d399" };
  if (total === 2) return { score: 3, label: "Fair",      color: "#f59e0b" };
  if (total === 3) return { score: 2, label: "Poor",      color: "#f97316" };
  return             { score: 1, label: "Very Poor",  color: "#f87171" };
}

function transparencyRating(cloudPct: number, humidityPct: number) {
  const v = cloudPct * 0.65 + humidityPct * 0.35;
  if (v < 18) return { label: "Excellent", score: 5, color: "#34d399" };
  if (v < 35) return { label: "Good",      score: 4, color: "#34d399" };
  if (v < 55) return { label: "Fair",      score: 3, color: "#f59e0b" };
  if (v < 75) return { label: "Poor",      score: 2, color: "#f97316" };
  return       { label: "Very Poor",  score: 1, color: "#f87171" };
}

const BORTLE_LABELS: Record<number, string> = {
  1: "Excellent dark sky", 2: "Truly dark sky",   3: "Rural sky",
  4: "Rural/suburban",     5: "Suburban sky",      6: "Bright suburban",
  7: "Suburban/urban",     8: "City sky",          9: "Inner city",
};

function bortleColor(b: number) {
  if (b <= 3) return "#34d399";
  if (b <= 5) return "#38bdf8";
  if (b <= 7) return "#f59e0b";
  return "#f87171";
}

function parseSunTime(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const d = new Date(iso.replace("T", " "));
  return isNaN(d.getTime()) ? null : d;
}

function darknessDuration(dusk?: string | null, dawn?: string | null): string | null {
  const d = parseSunTime(dusk);
  let a = parseSunTime(dawn);
  if (!d || !a) return null;
  if (a <= d) a = new Date(a.getTime() + 86_400_000);
  const h = Math.floor((a.getTime() - d.getTime()) / 3_600_000);
  const m = Math.floor(((a.getTime() - d.getTime()) % 3_600_000) / 60_000);
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

// ── Sub-components ────────────────────────────────────────────────────────────

function DotRating({ score, color }: { score: number; color: string }) {
  return (
    <div className="flex gap-1 mt-1">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="w-2 h-2 rounded-full"
          style={{ background: i < score ? color : "#1e293b" }} />
      ))}
    </div>
  );
}

function MetricBlock({ icon, label, value, score, color }: {
  icon: string; label: string; value: string; score: number; color: string;
}) {
  return (
    <div>
      <p className="text-xs text-slate-500 flex items-center gap-1"><span>{icon}</span>{label}</p>
      <p className="text-sm font-semibold mt-0.5" style={{ color }}>{value}</p>
      <DotRating score={score} color={color} />
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export function ObservingCard({ snapshot, sun, bortleScale, lpStatus, lpSQM, seeing7timer, selectedTime, moonIllumination = 0, moonAboveHorizon = true }: ObservingCardProps) {
  const [showDarkAdapt, setShowDarkAdapt] = useState(false);
  // Prefer 7timer forecast; fall back to weather-derived estimate
  const seeing = seeing7timer
    ? (SEVEN_TIMER_MAP[seeing7timer.seeing] ?? null)
    : (snapshot ? seeingRating(snapshot.windspeed, snapshot.humidity) : null);

  const transparency = seeing7timer
    ? (SEVEN_TIMER_MAP[seeing7timer.transparency] ?? null)
    : (snapshot ? transparencyRating(snapshot.cloudcover, snapshot.humidity) : null);
  const darkness     = darknessDuration(sun?.astronomicalDusk, sun?.astronomicalDawn);
  const duskTime     = formatTime(sun?.astronomicalDusk);
  const dawnTime     = formatTime(sun?.astronomicalDawn);
  const col          = bortleColor(bortleScale);

  // Effective limiting magnitude: bortle base minus cloud and moon penalties
  const bortleBase    = getBortleClass(bortleScale).limitingMagnitude;
  const cloudPenalty  = (snapshot?.cloudcover ?? 0) >= 75 ? 2.0
                      : (snapshot?.cloudcover ?? 0) >= 50 ? 1.2
                      : (snapshot?.cloudcover ?? 0) >= 25 ? 0.5 : 0;
  const moonPenalty   = moonAboveHorizon
                      ? (moonIllumination >= 90 ? 2.5 : moonIllumination >= 60 ? 1.5
                      : moonIllumination >= 35 ? 0.8 : 0.3) : 0;
  const limitingMag   = Math.max(2.0, Math.round((bortleBase - cloudPenalty - moonPenalty) * 10) / 10);

  const bortleInfo = getBortleClass(bortleScale);

  return (
    <Card>
      <div className="flex flex-col gap-5">
        <SectionTitle label="Observing Conditions" icon="🔭" />

        {/* Source badge */}
        {seeing7timer && (
          <p className="text-xs text-slate-600 -mt-1">
            Seeing forecast from{" "}
            <a href="https://7timer.info" target="_blank" rel="noopener noreferrer"
              className="text-slate-500 hover:text-slate-400 transition-colors">
              7timer.info
            </a>
          </p>
        )}

        {/* Seeing + Transparency */}
        <div className="grid grid-cols-2 gap-4">
          {seeing ? (
            <MetricBlock icon="🌀" label="Atmospheric Seeing"
              value={seeing.label} score={seeing.score} color={seeing.color} />
          ) : (
            <div><p className="text-xs text-slate-500">🌀 Atmospheric Seeing</p>
            <p className="text-xs text-slate-600 mt-1">No data</p></div>
          )}
          {transparency ? (
            <MetricBlock icon="💎" label="Sky Transparency"
              value={transparency.label} score={transparency.score} color={transparency.color} />
          ) : (
            <div><p className="text-xs text-slate-500">💎 Sky Transparency</p>
            <p className="text-xs text-slate-600 mt-1">No data</p></div>
          )}
        </div>

        {/* Twilight timeline */}
        {sun?.sunset && sun.sunrise && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="text-xs text-slate-500">🌌 Night Window</p>
              {darkness && (
                <p className="text-xs font-semibold text-[#38bdf8] shrink-0">{darkness} darkness</p>
              )}
            </div>
            <TwilightBar sun={sun} selectedTime={selectedTime} />
          </div>
        )}

        {/* Light Pollution — auto only, no manual input */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <span>💡</span>Light Pollution
            </p>
            {lpStatus === "loading" && (
              <span className="text-xs text-slate-600 animate-pulse">Detecting…</span>
            )}
            {lpStatus === "detected" && (
              <span className="text-xs font-semibold tabular-nums" style={{ color: col }}>
                Bortle {bortleScale} — {BORTLE_LABELS[bortleScale]}
                {lpSQM != null && <span className="text-slate-500 font-normal"> · SQM {lpSQM}</span>}
              </span>
            )}
            {(lpStatus === "idle" || lpStatus === "failed") && (
              <span className="text-xs text-slate-600">—</span>
            )}
          </div>
          {lpStatus === "detected" && (
            <p className="text-xs text-slate-600">
              Estimated from your location type
            </p>
          )}
          {/* Visual Bortle bar */}
          {lpStatus === "detected" && (
            <div className="flex gap-0.5 mt-1">
              {Array.from({ length: 9 }, (_, i) => (
                <div key={i} className="flex-1 h-1.5 rounded-full transition-colors"
                  style={{ background: i < bortleScale ? bortleColor(i + 1) : "#1e293b" }} />
              ))}
            </div>
          )}
        </div>

        {/* Sky quality summary */}
        <div className="rounded-xl bg-[#0a1628]/60 border border-[#1e293b] px-4 py-3 flex flex-col gap-2.5">
          <p className="text-xs text-slate-500">✨ Sky Quality</p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <div>
              <p className="text-xs text-slate-600">Naked-eye limit</p>
              <p className="text-sm font-semibold text-slate-200 tabular-nums">
                {limitingMag >= 6.5 ? "6.5+ mag" : `~${limitingMag} mag`}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-600">Milky Way</p>
              <p className="text-sm font-semibold" style={{ color: bortleColor(bortleScale) }}>
                {bortleInfo.milkyWay}
              </p>
            </div>
          </div>
        </div>

        {/* Dark adaptation — collapsed info popover */}
        <div className="flex flex-col gap-1.5">
          <button
            onClick={() => setShowDarkAdapt((v) => !v)}
            className="flex items-center gap-1.5 w-fit"
            aria-expanded={showDarkAdapt}
          >
            <p className="text-xs text-slate-500">🌑 Dark Adaptation</p>
            <span className="w-4 h-4 rounded-full border border-slate-600 text-slate-500 text-[10px] flex items-center justify-center hover:border-slate-400 hover:text-slate-300 transition-colors">
              {showDarkAdapt ? "✕" : "?"}
            </span>
          </button>
          {showDarkAdapt && (
            <div className="rounded-xl bg-[#0a1628]/40 border border-[#1e293b] px-4 py-3 flex flex-col gap-1">
              <div className="flex gap-4 mt-0.5">
                <div className="text-center">
                  <p className="text-sm font-semibold text-slate-300">5 min</p>
                  <p className="text-xs text-slate-600">Cone vision</p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-[#38bdf8]">20 min</p>
                  <p className="text-xs text-slate-600">Initial rods</p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-emerald-400">45 min</p>
                  <p className="text-xs text-slate-600">Full sensitivity</p>
                </div>
              </div>
              <p className="text-xs text-slate-700 mt-0.5">Avoid white light — use red only to preserve adaptation.</p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
