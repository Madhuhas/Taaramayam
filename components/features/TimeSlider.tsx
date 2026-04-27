"use client";
import { Slider } from "@/components/ui/Slider";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { formatHour } from "@/lib/utils/formatters";

interface TimeSliderProps {
  hour: number;
  onChange: (hour: number) => void;
  condition?: string;
}

export function TimeSlider({ hour, onChange, condition }: TimeSliderProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#1e293b] bg-[#0f172a] px-4 py-4 sm:p-5">
      <SectionTitle label="Time — Tonight" icon="⏱" />
      <Slider
        min={18}
        max={29}
        value={hour <= 5 ? hour + 24 : hour}
        onChange={(v) => onChange(v >= 24 ? v - 24 : v)}
        label={(v) => formatHour(v >= 24 ? v - 24 : v)}
      />
      <p className="text-center text-xs text-slate-500">
        Viewing at{" "}
        <span className="text-[#38bdf8]">{formatHour(hour)}</span>
        {condition && (
          <>
            {" · "}
            <span className="text-slate-400">{condition}</span>
          </>
        )}
      </p>
    </div>
  );
}
