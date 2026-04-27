"use client";
import { motion } from "framer-motion";

interface DaySelectorProps {
  selectedDate: Date;
  onChange: (date: Date) => void;
  days?: number;
}

function startOfLocalDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(d: Date, n: number): Date {
  const result = new Date(d);
  result.setDate(result.getDate() + n);
  return result;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export function DaySelector({ selectedDate, onChange, days = 7 }: DaySelectorProps) {
  const today = startOfLocalDay(new Date());
  const dates = Array.from({ length: days }, (_, i) => addDays(today, i));

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 px-1">
        ☽ This Week
      </p>
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {dates.map((date, i) => {
          const selected = isSameDay(date, selectedDate);
          const isToday = i === 0;
          return (
            <motion.button
              key={date.toISOString()}
              onClick={() => onChange(date)}
              whileTap={{ scale: 0.95 }}
              className={`flex flex-col items-center shrink-0 rounded-xl border px-3 py-2.5 sm:px-4 sm:py-3 text-center transition-all duration-200 min-w-[52px] sm:min-w-[64px] ${
                selected
                  ? "border-[#38bdf8]/50 bg-[#38bdf8]/10 text-[#38bdf8]"
                  : "border-[#1e293b] bg-[#0f172a] text-slate-400 hover:border-[#38bdf8]/20 hover:text-slate-200"
              }`}
            >
              <span className="text-[9px] sm:text-[10px] uppercase tracking-wider font-medium">
                {isToday ? "Today" : DAY_SHORT[date.getDay()]}
              </span>
              <span className="text-base sm:text-lg font-bold leading-tight mt-0.5">
                {date.getDate()}
              </span>
              <span className="text-[9px] sm:text-[10px] text-slate-500">
                {MONTH_SHORT[date.getMonth()]}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
