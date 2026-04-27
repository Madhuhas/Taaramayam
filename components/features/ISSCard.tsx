"use client";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { SectionTitle } from "@/components/ui/SectionTitle";
import type { ISSData, ISSPass } from "@/lib/api/issPasses";
import type { ISSStatus } from "@/hooks/useISSPasses";

interface ISSCardProps {
  data:   ISSData | null;
  status: ISSStatus;
  isUS?:  boolean;
}

function formatPassTime(d: Date): string {
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function elevationLabel(deg: number): string {
  if (deg >= 60) return "High pass";
  if (deg >= 30) return "Good pass";
  return "Low pass";
}

function PassRow({ pass }: { pass: ISSPass }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 border-t border-[#1e293b] first:border-0">
      <div className="flex items-center gap-2.5">
        <span className={`w-2 h-2 rounded-full shrink-0 ${
          pass.visible ? "bg-emerald-400" : "bg-slate-600"
        }`} />
        <div>
          <p className="text-sm font-medium text-slate-200 tabular-nums">
            {formatPassTime(pass.riseTime)}
          </p>
          <p className="text-xs text-slate-500">
            {pass.visible ? "Naked-eye visible" : "In Earth's shadow"}
          </p>
        </div>
      </div>
      <div className="text-right shrink-0">
        <p className="text-sm font-semibold tabular-nums" style={{
          color: pass.maxElevation >= 60 ? "#34d399"
               : pass.maxElevation >= 30 ? "#38bdf8"
               : "#94a3b8",
        }}>
          {pass.maxElevation}° max
        </p>
        <p className="text-xs text-slate-500">
          {elevationLabel(pass.maxElevation)} · ~{pass.duration} min
        </p>
      </div>
    </div>
  );
}

function passSummary(data: ISSData | null): string {
  if (!data) return "No data";
  const n = data.passes.length;
  if (n === 0) return "No passes in next 96 min";
  const next = formatPassTime(data.passes[0].riseTime);
  const vis  = data.passes[0].visible;
  return `${n} pass${n > 1 ? "es" : ""} · next at ${next}${vis ? " · visible" : ""}`;
}

export function ISSCard({ data, status, isUS = false }: ISSCardProps) {
  const [open, setOpen] = useState(false);

  if (status === "idle") return null;

  // Collapsed header — always shown once loaded/failed/loading
  const summary =
    status === "loading" ? "Loading…" :
    status === "failed"  ? "Unavailable" :
    passSummary(data);

  return (
    <Card className="overflow-hidden">
      {/* Header row — always visible, toggles expansion */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 text-left"
      >
        <SectionTitle label="ISS Passes" icon="🛸" />
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs text-slate-500 tabular-nums hidden sm:block">{summary}</span>
          <span className="text-slate-600 text-sm select-none">{open ? "▲" : "▼"}</span>
        </div>
      </button>

      {/* Expandable body */}
      {open && (
        <div className="mt-4 flex flex-col gap-4">
          {/* Summary on small screens */}
          <p className="text-xs text-slate-500 sm:hidden">{summary}</p>

          {status === "loading" && (
            <>
              <div className="h-12 rounded bg-[#1e293b]/60 animate-pulse" />
              <div className="h-12 rounded bg-[#1e293b]/60 animate-pulse" />
            </>
          )}

          {status === "failed" && (
            <div className="py-4 text-center flex flex-col gap-1">
              <p className="text-xs text-slate-500">ISS pass data unavailable</p>
              <a href="https://heavens-above.com" target="_blank" rel="noopener noreferrer"
                className="text-xs text-[#38bdf8]/70 hover:text-[#38bdf8] transition-colors">
                heavens-above.com →
              </a>
            </div>
          )}

          {status === "loaded" && data && (
            <>
              {/* Current position strip */}
              <div className="rounded-xl bg-[#0a1628]/60 border border-[#1e293b] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500 mb-0.5">Current position</p>
                  <p className="text-sm font-medium text-slate-200 tabular-nums">
                    {Math.abs(data.current.latitude).toFixed(1)}°{data.current.latitude >= 0 ? "N" : "S"},{" "}
                    {Math.abs(data.current.longitude).toFixed(1)}°{data.current.longitude >= 0 ? "E" : "W"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500 mb-0.5">Altitude</p>
                  <p className="text-sm font-medium text-slate-200 tabular-nums">
                    {Math.round(data.current.altitude)} km
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500 mb-0.5">Speed</p>
                  {isUS ? (
                    <>
                      <p className="text-sm font-medium text-slate-200 tabular-nums">
                        {Math.round(data.current.velocity * 0.621371).toLocaleString()} mph
                      </p>
                      <p className="text-xs text-slate-600 tabular-nums">
                        {Math.round(data.current.velocity).toLocaleString()} km/h
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-medium text-slate-200 tabular-nums">
                        {Math.round(data.current.velocity).toLocaleString()} km/h
                      </p>
                      <p className="text-xs text-slate-600 tabular-nums">
                        {Math.round(data.current.velocity / 1.852).toLocaleString()} kn
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* Passes */}
              <div>
                <p className="text-xs text-slate-500 mb-1">Next passes (~96 min window)</p>
                {data.passes.length === 0 ? (
                  <div className="py-3 text-center">
                    <p className="text-xs text-slate-600">No passes over your location in the next 96 minutes.</p>
                    <a href="https://heavens-above.com" target="_blank" rel="noopener noreferrer"
                      className="text-xs text-[#38bdf8]/70 hover:text-[#38bdf8] transition-colors mt-1 inline-block">
                      Extended forecast → heavens-above.com
                    </a>
                  </div>
                ) : (
                  <div>
                    {data.passes.map((pass, i) => <PassRow key={i} pass={pass} />)}
                  </div>
                )}
              </div>

              <p className="text-xs text-slate-700">Times are approximate ±5 min</p>
            </>
          )}
        </div>
      )}
    </Card>
  );
}
