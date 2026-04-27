"use client";
import { Card } from "@/components/ui/Card";
import { SectionTitle } from "@/components/ui/SectionTitle";
import type { WeatherSnapshot } from "@/types/weather";
import { formatWindSpeed, formatVisibility } from "@/lib/utils/formatters";

interface WeatherCardProps {
  snapshot: WeatherSnapshot | null;
  loading: boolean;
  error?: string | null;
  isUS?: boolean;
}

function Gauge({ value, label, unit = "%" }: { value: number; label: string; unit?: string }) {
  const pct = Math.min(100, Math.max(0, value));
  const color = pct < 25 ? "#38bdf8" : pct < 60 ? "#f59e0b" : "#f87171";
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-xs">
        <span className="text-slate-500">{label}</span>
        <span className="text-slate-300 tabular-nums">{pct}{unit}</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-[#1e293b]">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}

function tempColor(c: number): string {
  if (c <= 0)  return "#93c5fd"; // freezing — blue
  if (c <= 10) return "#7dd3fc"; // cold
  if (c <= 20) return "#34d399"; // mild — green
  if (c <= 30) return "#f59e0b"; // warm — amber
  return "#f87171";              // hot — red
}

export function WeatherCard({ snapshot, loading, error, isUS = false }: WeatherCardProps) {
  if (loading) {
    return (
      <Card className="flex flex-col gap-4">
        <div className="h-3 w-20 rounded bg-[#1e293b] animate-pulse" />
        <div className="h-8 w-16 rounded bg-[#1e293b] animate-pulse" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col gap-1">
            <div className="h-2 w-full rounded bg-[#1e293b] animate-pulse" />
            <div className="h-1.5 w-full rounded-full bg-[#1e293b] animate-pulse" />
          </div>
        ))}
      </Card>
    );
  }

  if (error || !snapshot) {
    return (
      <Card className="flex flex-col gap-3 items-center justify-center py-8">
        <span className="text-2xl">⚠️</span>
        <p className="text-xs text-slate-500 text-center">Weather unavailable</p>
      </Card>
    );
  }

  const tc = tempColor(snapshot.temperature);

  return (
    <Card>
      <div className="flex flex-col gap-4">
        <SectionTitle label="Conditions" icon="☁" />

        {/* Temperature */}
        <div className="flex items-end gap-2">
          {isUS ? (
            <>
              <span className="text-3xl font-bold tabular-nums leading-none" style={{ color: tc }}>
                {Math.round(snapshot.temperature * 9 / 5 + 32)}°F
              </span>
              <span className="text-sm text-slate-500 mb-0.5 tabular-nums">
                / {snapshot.temperature}°C
              </span>
            </>
          ) : (
            <>
              <span className="text-3xl font-bold tabular-nums leading-none" style={{ color: tc }}>
                {snapshot.temperature}°C
              </span>
              <span className="text-sm text-slate-500 mb-0.5 tabular-nums">
                / {Math.round(snapshot.temperature * 9 / 5 + 32)}°F
              </span>
            </>
          )}
        </div>

        {/* Gauges */}
        <div className="flex flex-col gap-2.5">
          <Gauge value={snapshot.cloudcover}               label="Cloud cover" />
          <Gauge value={snapshot.humidity}                 label="Humidity"    />
          <Gauge value={snapshot.precipitationProbability} label="Rain chance" />
        </div>

        {/* Dew point */}
        {(() => {
          const dp   = Math.round(snapshot.temperature - (100 - snapshot.humidity) / 5);
          const dpF  = Math.round(dp * 9 / 5 + 32);
          const diff = snapshot.temperature - dp;

          const { level, icon, title, note } =
            diff < 1 ? {
              level: "critical",
              icon:  "🔴",
              title: "Lenses fogging now",
              note:  "Wipe every 2–3 min or use a dew heater",
            } : diff < 2 ? {
              level: "high",
              icon:  "🟠",
              title: "Dew in ~10 minutes",
              note:  "Start dew heater now — optics will fog soon",
            } : diff < 3 ? {
              level: "med",
              icon:  "🟡",
              title: "Dew risk tonight",
              note:  "Keep an eye on your eyepieces",
            } : {
              level: "ok",
              icon:  "💧",
              title: "Dew point",
              note:  null,
            };

          return (
            <div className={`rounded-lg px-3 py-2.5 flex flex-col gap-1 text-xs ${
              level === "critical" ? "bg-red-500/10 border border-red-500/20"
            : level === "high"     ? "bg-orange-500/10 border border-orange-500/20"
            : level === "med"      ? "bg-amber-500/10 border border-amber-500/20"
            : "bg-[#0a1628]/40 border border-[#1e293b]"
            }`}>
              <div className="flex items-center justify-between">
                <span className={
                  level === "critical" ? "font-medium text-red-400"
                : level === "high"     ? "font-medium text-orange-400"
                : level === "med"      ? "font-medium text-amber-400"
                : "text-slate-500"
                }>
                  {icon} {title}
                </span>
                <span className={`tabular-nums font-medium ${
                  level === "critical" ? "text-red-300"
                : level === "high"     ? "text-orange-300"
                : level === "med"      ? "text-amber-300"
                : "text-slate-300"
                }`}>
                  {dp}°C / {dpF}°F
                </span>
              </div>
              {note && (
                <p className={
                  level === "critical" ? "text-red-400/70"
                : level === "high"     ? "text-orange-400/70"
                : "text-amber-400/70"
                }>
                  {note}
                </p>
              )}
            </div>
          );
        })()}

        {/* Wind + Visibility */}
        <div className="grid grid-cols-2 gap-3 border-t border-[#1e293b] pt-3">
          <div>
            <p className="text-xs text-slate-500">Wind</p>
            <p className="text-sm font-medium text-slate-200 tabular-nums">
              {isUS
                ? `${Math.round(snapshot.windspeed * 0.621371)} mph`
                : formatWindSpeed(snapshot.windspeed)}
            </p>
            <p className="text-xs text-slate-600 tabular-nums">
              {isUS
                ? formatWindSpeed(snapshot.windspeed)
                : `${Math.round(snapshot.windspeed * 0.621371)} mph`}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Visibility</p>
            <p className="text-sm font-medium text-slate-200 tabular-nums">
              {isUS
                ? (snapshot.visibility >= 10000 ? ">6 mi" : `${(snapshot.visibility * 0.000621371).toFixed(1)} mi`)
                : formatVisibility(snapshot.visibility)}
            </p>
            <p className="text-xs text-slate-600 tabular-nums">
              {isUS
                ? formatVisibility(snapshot.visibility)
                : (snapshot.visibility >= 10000 ? ">6 mi" : `${(snapshot.visibility * 0.000621371).toFixed(1)} mi`)}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
