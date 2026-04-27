"use client";
import { useMemo } from "react";
import { ObjectCard } from "./ObjectCard";
import { filterObjects } from "@/lib/utils/objectFilter";
import { SKY_OBJECTS } from "@/data/objects";
import { altAzFromRaDec } from "@/lib/utils/altAz";
import { getPlanetAltAz } from "@/lib/utils/planetPositions";
import type { AltAz } from "@/lib/utils/altAz";
import type { SkyScoreLabel } from "@/types/settings";

interface ObjectListProps {
  skyScoreLabel: SkyScoreLabel;
  month?: number;
  lat?: number | null;
  lon?: number | null;
  sliderDate?: Date | null;
}

const PLANET_IDS = new Set(["mercury", "venus", "mars", "jupiter", "saturn"]);

export function ObjectList({ skyScoreLabel, month, lat, lon, sliderDate }: ObjectListProps) {
  const currentMonth = month ?? (new Date().getMonth() + 1);
  const sorted = useMemo(
    () => filterObjects(SKY_OBJECTS, "telescope", currentMonth, skyScoreLabel),
    [currentMonth, skyScoreLabel],
  );

  const altAzMap = useMemo<Map<string, AltAz>>(() => {
    const map = new Map<string, AltAz>();
    if (lat == null || lon == null) return map;
    const date = sliderDate ?? new Date();

    for (const { object } of sorted) {
      if (PLANET_IDS.has(object.id)) {
        const aa = getPlanetAltAz(object.id, date, lat, lon);
        if (aa) map.set(object.id, aa);
      } else if (object.ra != null && object.dec != null) {
        map.set(object.id, altAzFromRaDec(object.ra, object.dec, lat, lon, date));
      }
    }
    return map;
  }, [sorted, lat, lon, sliderDate]);

  if (sorted.length === 0) {
    return (
      <div className="rounded-xl border border-[#1e293b] bg-[#0a1628]/40 px-6 py-10 text-center">
        <p className="text-slate-500 text-sm">No objects in season for this month.</p>
        <p className="text-slate-600 text-xs mt-1">Try a different date.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {sorted.map(({ object, challenging }, index) => (
        <ObjectCard
          key={object.id}
          object={object}
          challenging={challenging}
          index={index}
          altAz={altAzMap.get(object.id)}
        />
      ))}
    </div>
  );
}
