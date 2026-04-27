"use client";
import { cn } from "@/lib/utils/cn";

interface SliderProps {
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
  label?: (value: number) => string;
  className?: string;
}

export function Slider({ min, max, value, onChange, label, className }: SliderProps) {
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {label && (
        <div className="flex justify-between text-xs text-slate-400">
          <span>{label(min)}</span>
          <span className="text-[#38bdf8] font-medium">{label(value)}</span>
          <span>{label(max)}</span>
        </div>
      )}
      <div className="relative h-3 rounded-full bg-[#1e293b]">
        <div
          className="absolute left-0 top-0 h-full rounded-full bg-gradient-to-r from-[#38bdf8] to-[#a855f7]"
          style={{ width: `${pct}%` }}
        />
        {/* Transparent input overlays full area — must be larger than track for touch */}
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          style={{ touchAction: "none" }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-[#38bdf8] border-2 border-[#020617] shadow-lg pointer-events-none"
          style={{ left: `calc(${pct}% - 10px)` }}
        />
      </div>
    </div>
  );
}
