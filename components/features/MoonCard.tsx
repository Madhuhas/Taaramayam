"use client";
import { Card } from "@/components/ui/Card";
import { SectionTitle } from "@/components/ui/SectionTitle";
import type { MoonData } from "@/types/astronomy";
import { formatTime } from "@/lib/utils/formatters";

interface MoonCardProps {
  moon: MoonData | null;
  loading: boolean;
  error?: string | null;
}

function IlluminationBar({ pct }: { pct: number }) {
  return (
    <div className="mt-1 h-1 w-full rounded-full bg-[#1e293b]">
      <div
        className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] to-[#a855f7] transition-all duration-700"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function InfoCell({ label, value, dim }: { label: string; value: string; dim?: boolean }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-sm font-medium tabular-nums mt-0.5 ${dim ? "text-slate-500" : "text-slate-200"}`}>
        {value}
      </p>
    </div>
  );
}

export function MoonCard({ moon, loading, error }: MoonCardProps) {
  if (loading) {
    return (
      <Card className="flex flex-col gap-4">
        <div className="h-3 w-16 rounded bg-[#1e293b] animate-pulse" />
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-[#1e293b] animate-pulse shrink-0" />
          <div className="flex flex-col gap-2 flex-1">
            <div className="h-3 w-24 rounded bg-[#1e293b] animate-pulse" />
            <div className="h-6 w-14 rounded bg-[#1e293b] animate-pulse" />
            <div className="h-1.5 w-full rounded-full bg-[#1e293b] animate-pulse" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#1e293b]">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex flex-col gap-1.5">
              <div className="h-2 w-12 rounded bg-[#1e293b] animate-pulse" />
              <div className="h-4 w-16 rounded bg-[#1e293b] animate-pulse" />
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (error || !moon) {
    return (
      <Card className="flex flex-col gap-3 items-center justify-center py-8">
        <span className="text-2xl">🌑</span>
        <p className="text-xs text-slate-500 text-center">Moon data unavailable</p>
      </Card>
    );
  }

  const illuminationColor =
    moon.illumination < 25 ? "text-[#38bdf8]"
    : moon.illumination < 65 ? "text-amber-400"
    : "text-slate-100";

  const stargazingImpact =
    moon.illumination >= 80 ? "Bright — washes out faint objects"
    : moon.illumination >= 45 ? "Moderate glow — limits deep-sky"
    : "Low impact — good for stargazing";

  const nextFullText =
    moon.nextFullMoonDays === 0 ? "Tonight" :
    moon.nextFullMoonDays === 1 ? "Tomorrow" :
    `in ${moon.nextFullMoonDays}d`;

  const nextNewText =
    moon.nextNewMoonDays === 0 ? "Tonight" :
    moon.nextNewMoonDays === 1 ? "Tomorrow" :
    `in ${moon.nextNewMoonDays}d`;

  return (
    <Card glow="violet">
      <div className="flex flex-col gap-4">
        <SectionTitle label="Moon" icon="🌙" />

        <div className="flex items-center gap-3">
          <span className="text-4xl sm:text-5xl leading-none select-none shrink-0" role="img" aria-label={moon.phaseName}>
            {moon.phaseEmoji}
          </span>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-slate-200 text-sm">{moon.phaseName}</p>
            <p className={`text-2xl font-bold leading-tight ${illuminationColor}`}>
              {moon.illumination}%
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {moon.ageInDays} day{moon.ageInDays !== 1 ? "s" : ""} old
            </p>
            <IlluminationBar pct={moon.illumination} />
          </div>
        </div>

        <p className="text-xs text-slate-500">{stargazingImpact}</p>

        <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-[#1e293b] pt-4">
          <InfoCell label="🌅 Moonrise" value={formatTime(moon.moonrise)} dim={!moon.moonrise} />
          <InfoCell label="🌇 Moonset"  value={formatTime(moon.moonset)}  dim={!moon.moonset}  />
          <InfoCell label="🌕 Full Moon" value={nextFullText} />
          <InfoCell label="🌑 New Moon"  value={nextNewText}  />
        </div>
      </div>
    </Card>
  );
}
