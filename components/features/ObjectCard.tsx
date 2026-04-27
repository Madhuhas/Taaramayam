"use client";
import { motion } from "framer-motion";
import type { SkyObject } from "@/types/objects";
import { compassPoint } from "@/lib/utils/altAz";
import type { AltAz } from "@/lib/utils/altAz";

const PLANET_SYMBOL: Record<string, string> = {
  mercury: "☿",
  venus:   "♀",
  mars:    "♂",
  jupiter: "♃",
  saturn:  "♄",
  uranus:  "♅",
  neptune: "♆",
};

const TYPE_ICON: Record<string, string> = {
  planet:         "🪐",
  star:           "⭐",
  constellation:  "✨",
  cluster:        "🌟",
  nebula:         "🌌",
  galaxy:         "🌀",
  "double-star":  "💫",
  "meteor-shower":"☄",
};

const TYPE_COLOR: Record<string, string> = {
  planet:         "text-amber-400",
  star:           "text-yellow-300",
  constellation:  "text-[#38bdf8]",
  cluster:        "text-emerald-400",
  nebula:         "text-violet-400",
  galaxy:         "text-rose-400",
  "double-star":  "text-sky-300",
  "meteor-shower":"text-orange-400",
};

const VIS_LABEL: Record<string, string> = {
  "naked-eye":  "Naked Eye",
  "binoculars": "Binoculars",
  "telescope":  "Telescope",
};

const VIS_COLOR: Record<string, string> = {
  "naked-eye":  "text-emerald-400/80",
  "binoculars": "text-[#38bdf8]/80",
  "telescope":  "text-violet-400/80",
};

// Pure brightness assessment — no equipment words
function brightnessLabel(mag: number): { label: string; color: string } {
  if (mag <= -2)  return { label: "Brilliant",   color: "text-yellow-300" };
  if (mag <= 0)   return { label: "Very bright", color: "text-yellow-400" };
  if (mag <= 2)   return { label: "Bright",      color: "text-amber-400"  };
  if (mag <= 4)   return { label: "Visible",     color: "text-slate-300"  };
  if (mag <= 6.5) return { label: "Faint",       color: "text-slate-400"  };
  if (mag <= 10)  return { label: "Very faint",  color: "text-slate-500"  };
  return               { label: "Deep sky",    color: "text-slate-600"  };
}

interface ObjectCardProps {
  object: SkyObject;
  challenging: boolean;
  index: number;
  altAz?: AltAz;
}

export function ObjectCard({ object, challenging, index, altAz }: ObjectCardProps) {
  const icon =
    object.type === "planet"
      ? (PLANET_SYMBOL[object.id] ?? TYPE_ICON.planet)
      : (TYPE_ICON[object.type] ?? "🔭");

  const typeColor = TYPE_COLOR[object.type] ?? "text-slate-400";
  const typeLabel = object.type.replace("-", " ");
  const isMeteor  = object.type === "meteor-shower";
  const bri       = !isMeteor ? brightnessLabel(object.magnitude) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 8) * 0.04, duration: 0.25 }}
      className={`rounded-xl border px-4 py-3.5 transition-colors duration-200 ${
        challenging
          ? "border-[#1e293b] bg-[#0a1628]/30 opacity-55 hover:opacity-75"
          : "border-[#1e293b] bg-[#0a1628]/60 hover:border-[#38bdf8]/20 hover:bg-[#0f172a]"
      }`}
    >
      <div className="flex items-start gap-2 sm:gap-3">

        {/* Icon */}
        <span className={`text-xl leading-none mt-0.5 select-none font-mono ${
          object.type === "planet" ? typeColor : ""
        }`}>
          {icon}
        </span>

        {/* Content */}
        <div className="flex-1 min-w-0">

          {/* Name + visibility + type + constellation */}
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className={`font-semibold text-sm leading-snug ${
              challenging ? "text-slate-400" : "text-slate-100"
            }`}>
              {object.name}
            </span>
            <span className={`text-xs font-medium ${VIS_COLOR[object.minMode] ?? "text-slate-500"}`}>
              ({VIS_LABEL[object.minMode] ?? object.minMode})
            </span>
            <span className={`text-xs font-medium capitalize ${typeColor}`}>
              {typeLabel}
            </span>
            {object.constellation && (
              <span className="text-xs text-slate-600">
                in {object.constellation}
              </span>
            )}
            {challenging && (
              <span className="text-xs text-red-400/70 font-medium">· challenging</span>
            )}
          </div>

          {/* Description */}
          <p className={`text-sm mt-0.5 leading-snug ${
            challenging ? "text-slate-500" : "text-slate-400"
          }`}>
            {object.description}
          </p>

          {/* Tip */}
          {object.tip && (
            <p className="mt-1.5 text-xs text-[#38bdf8]/70 flex items-start gap-1">
              <span className="mt-px shrink-0">💡</span>
              <span>{object.tip}</span>
            </p>
          )}
        </div>

        {/* Right column: altitude badge + magnitude */}
        <div className="shrink-0 text-right pl-1 flex flex-col items-end gap-1">
          {/* Altitude/direction badge */}
          {altAz != null && (
            altAz.alt >= 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums"
                style={{
                  background: altAz.alt >= 45 ? "#052e16" : altAz.alt >= 20 ? "#082f49" : "#1c1917",
                  color:      altAz.alt >= 45 ? "#34d399"  : altAz.alt >= 20 ? "#38bdf8"  : "#94a3b8",
                }}>
                {isMeteor ? "Radiant " : ""}{altAz.alt}° {compassPoint(altAz.az)}
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-medium bg-[#1e293b] text-slate-600">
                {isMeteor ? "Radiant below horizon" : "Below horizon"}
              </span>
            )
          )}
          {!isMeteor && (
            <>
              <p className="text-xs text-slate-500 tabular-nums font-medium">
                {object.magnitude > 0 ? "+" : ""}{object.magnitude.toFixed(1)}
              </p>
              {bri && (
                <p className={`text-xs font-medium ${bri.color}`}>{bri.label}</p>
              )}
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}
