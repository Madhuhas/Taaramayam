"use client";
import { Card } from "@/components/ui/Card";
import { SectionTitle } from "@/components/ui/SectionTitle";
import type { SunData } from "@/types/astronomy";
import { formatTime } from "@/lib/utils/formatters";

interface SunCardProps {
  sun: SunData | null;
  loading: boolean;
  error?: string | null;
}

export function SunCard({ sun, loading, error }: SunCardProps) {
  if (loading) {
    return (
      <Card className="flex flex-col gap-4">
        <div className="h-3 w-16 rounded bg-[#1e293b] animate-pulse" />
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded bg-[#1e293b] animate-pulse" />
              <div className="h-3 w-20 rounded bg-[#1e293b] animate-pulse" />
            </div>
            <div className="h-3 w-12 rounded bg-[#1e293b] animate-pulse" />
          </div>
        ))}
      </Card>
    );
  }

  if (error || !sun) {
    return (
      <Card className="flex flex-col gap-3 items-center justify-center py-8">
        <span className="text-2xl">☀️</span>
        <p className="text-xs text-slate-500 text-center">Sun data unavailable</p>
      </Card>
    );
  }

  const rows: { label: string; value: string | null; icon: string; highlight?: boolean }[] = [
    { label: "Sunrise",     value: sun.sunrise,           icon: "🌅" },
    { label: "Sunset",      value: sun.sunset,            icon: "🌇", highlight: true },
    { label: "Civil Dusk",  value: sun.civilDusk,         icon: "🌆" },
    { label: "Astro Dusk",  value: sun.astronomicalDusk,  icon: "✨", highlight: true },
    { label: "Astro Dawn",  value: sun.astronomicalDawn,  icon: "🌌" },
  ];

  const visibleRows = rows.filter((r) => Boolean(r.value));

  return (
    <Card>
      <div className="flex flex-col gap-4">
        <SectionTitle label="Sun" icon="☀" />
        <div className="flex flex-col gap-3">
          {visibleRows.map(({ label, value, icon, highlight }) => (
            <div key={label} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-base leading-none">{icon}</span>
                <span className="text-sm text-slate-400">{label}</span>
              </div>
              <span
                className={`text-sm font-medium tabular-nums ${
                  highlight ? "text-[#38bdf8]" : "text-slate-200"
                }`}
              >
                {formatTime(value)}
              </span>
            </div>
          ))}
        </div>
        {(sun.civilDusk || sun.astronomicalDusk) && (
          <p className="text-xs text-slate-600 border-t border-[#1e293b] pt-3">
            Civil &amp; astro dusk are approximated
          </p>
        )}
      </div>
    </Card>
  );
}
