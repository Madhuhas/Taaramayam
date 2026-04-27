"use client";
import type { SunData } from "@/types/astronomy";
import { formatTime } from "@/lib/utils/formatters";

function parseISO(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const d = new Date(iso.replace("T", " "));
  return isNaN(d.getTime()) ? null : d;
}

// If `t` is at or before `anchor`, treat it as next-day by adding 24 h
function nextDayIfBefore(t: Date, anchor: Date): Date {
  return t.getTime() <= anchor.getTime()
    ? new Date(t.getTime() + 86_400_000)
    : t;
}

function toPct(t: Date, start: Date, totalMs: number): number {
  return Math.max(0, Math.min(100, ((t.getTime() - start.getTime()) / totalMs) * 100));
}

// ── Segment colors (dark-sky palette) ────────────────────────────────────────
const CIVIL_COLOR  = "#5c2206"; // warm ember — sun just below horizon
const NAUT_COLOR   = "#112066"; // deep navy  — nautical twilight
const ASTRO_COLOR  = "#080d2e"; // near-black indigo
const DARK_COLOR   = "#020617"; // app bg — true darkness

// ── Legend ───────────────────────────────────────────────────────────────────
const LEGEND = [
  { color: CIVIL_COLOR,  label: "Civil"        },
  { color: NAUT_COLOR,   label: "Nautical"     },
  { color: ASTRO_COLOR,  label: "Astronomical" },
  { color: DARK_COLOR,   label: "True dark", border: true },
];

interface TwilightBarProps {
  sun: SunData | null;
  selectedTime?: Date | null;
}

export function TwilightBar({ sun, selectedTime }: TwilightBarProps) {
  if (!sun?.sunset || !sun.sunrise) return null;

  const sunset = parseISO(sun.sunset);
  if (!sunset) return null;

  // Parse morning times and shift to next day if they fall before sunset
  const civilDusk  = parseISO(sun.civilDusk);
  const nautDusk   = parseISO(sun.nauticalDusk);
  const astroDusk  = parseISO(sun.astronomicalDusk);

  const rawAstroDawn = parseISO(sun.astronomicalDawn);
  const rawNautDawn  = parseISO(sun.nauticalDawn);
  const rawCivilDawn = parseISO(sun.civilDawn);
  const rawSunrise   = parseISO(sun.sunrise);

  const astroDawn = rawAstroDawn ? nextDayIfBefore(rawAstroDawn, sunset) : null;
  const nautDawn  = rawNautDawn  ? nextDayIfBefore(rawNautDawn,  sunset) : null;
  const civilDawn = rawCivilDawn ? nextDayIfBefore(rawCivilDawn, sunset) : null;
  const sunrise   = rawSunrise   ? nextDayIfBefore(rawSunrise,   sunset) : null;

  if (!sunrise) return null;

  const totalMs = sunrise.getTime() - sunset.getTime();
  if (totalMs <= 0) return null;

  // Breakpoint percentages — fall back gracefully if a time is missing
  const p0 = 0;
  const p1 = civilDusk  ? toPct(civilDusk,  sunset, totalMs) : 8;
  const p2 = nautDusk   ? toPct(nautDusk,   sunset, totalMs) : 16;
  const p3 = astroDusk  ? toPct(astroDusk,  sunset, totalMs) : 24;
  const p4 = astroDawn  ? toPct(astroDawn,  sunset, totalMs) : 76;
  const p5 = nautDawn   ? toPct(nautDawn,   sunset, totalMs) : 84;
  const p6 = civilDawn  ? toPct(civilDawn,  sunset, totalMs) : 92;
  const p7 = 100;

  const segments = [
    { from: p0, to: p1, bg: CIVIL_COLOR  },
    { from: p1, to: p2, bg: NAUT_COLOR   },
    { from: p2, to: p3, bg: ASTRO_COLOR  },
    { from: p3, to: p4, bg: DARK_COLOR   },
    { from: p4, to: p5, bg: ASTRO_COLOR  },
    { from: p5, to: p6, bg: NAUT_COLOR   },
    { from: p6, to: p7, bg: CIVIL_COLOR  },
  ];

  // Slider "selected" marker (primary, cyan) + wall-clock "now" (secondary, white/dim)
  const markerDate = selectedTime ?? new Date();
  const markerPct  = ((markerDate.getTime() - sunset.getTime()) / totalMs) * 100;
  const showMarker = markerPct >= 0 && markerPct <= 100;

  const now     = new Date();
  const nowPct  = ((now.getTime() - sunset.getTime()) / totalMs) * 100;
  const showNow = !selectedTime && nowPct >= 0 && nowPct <= 100;

  const keyLabels: { pct: number; time: string }[] = [
    { pct: 0,   time: formatTime(sun.sunset)           },
    { pct: p3,  time: formatTime(sun.astronomicalDusk) },
    { pct: p4,  time: formatTime(sun.astronomicalDawn) },
    { pct: 100, time: formatTime(sun.sunrise)          },
  ];

  return (
    <div className="rounded-xl border border-[#1e293b] bg-[#0a1628]/60 px-4 py-3.5 flex flex-col gap-3">

      {/* Header */}
      <div className="flex items-center justify-end h-3">
        {showMarker && (
          <p className="text-xs text-slate-500 tabular-nums">
            {selectedTime ? "Selected: " : "Now: "}
            <span className="text-slate-300">{formatTime(markerDate.toISOString().replace("Z","").slice(0,16))}</span>
          </p>
        )}
      </div>

      {/* Bar */}
      <div
        className="relative h-5 rounded-full overflow-hidden border border-[#1e293b]"
        style={{ background: DARK_COLOR }}
      >
        {segments.map(({ from, to, bg }, i) => (
          <div
            key={i}
            className="absolute top-0 h-full"
            style={{ left: `${from}%`, width: `${to - from}%`, background: bg }}
          />
        ))}

        {/* Selected-time tick (cyan, prominent) */}
        {showMarker && (
          <div
            className="absolute top-0 h-full w-0.5 z-10 rounded-full"
            style={{ left: `${markerPct}%`, background: "#38bdf8" }}
          />
        )}
        {/* Wall-clock "now" tick (white, dim) — only when no selectedTime */}
        {showNow && (
          <div
            className="absolute top-0 h-full w-px bg-white/60 z-10"
            style={{ left: `${nowPct}%` }}
          />
        )}
      </div>

      {/* Time labels — desktop: absolute positioned, mobile: simple flex */}
      <div className="relative h-4 select-none hidden sm:block">
        {keyLabels.map(({ pct, time }) => (
          <span
            key={pct}
            className="absolute text-xs text-slate-500 tabular-nums whitespace-nowrap"
            style={{
              left: `${pct}%`,
              transform:
                pct === 0   ? "none" :
                pct === 100 ? "translateX(-100%)" :
                "translateX(-50%)",
            }}
          >
            {time}
          </span>
        ))}
      </div>
      <div className="sm:hidden flex justify-between text-xs text-slate-500 tabular-nums select-none">
        <span>{formatTime(sun.sunset)}</span>
        {sun.astronomicalDusk && sun.astronomicalDawn && (
          <span className="text-slate-600">{formatTime(sun.astronomicalDusk)}–{formatTime(sun.astronomicalDawn)}</span>
        )}
        <span>{formatTime(sun.sunrise)}</span>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 flex-wrap">
        {LEGEND.map(({ color, label, border }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div
              className="w-2.5 h-2.5 rounded-sm"
              style={{
                background: color,
                border: border ? "1px solid #1e293b" : undefined,
              }}
            />
            <span className="text-xs text-slate-600">{label}</span>
          </div>
        ))}
        {showMarker && (
          <div className="flex items-center gap-1.5">
            <div className="w-0.5 h-3.5 rounded" style={{ background: "#38bdf8" }} />
            <span className="text-xs text-slate-500">{selectedTime ? "Selected" : "Now"}</span>
          </div>
        )}
      </div>
    </div>
  );
}
