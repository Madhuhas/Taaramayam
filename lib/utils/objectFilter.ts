import type { SkyObject, ViewingMode } from "@/types/objects";

const MODE_MAGNITUDE: Record<ViewingMode, number> = {
  "naked-eye": 6.5,
  binoculars: 10.0,
  telescope: 14.0,
};

const MODE_ORDER: ViewingMode[] = ["naked-eye", "binoculars", "telescope"];

function modeRank(mode: ViewingMode): number {
  return MODE_ORDER.indexOf(mode);
}

export interface FilteredObject {
  object: SkyObject;
  challenging: boolean; // true when conditions make it harder to see
}

export function filterObjects(
  objects: SkyObject[],
  mode: ViewingMode,
  currentMonth: number,
  skyScoreLabel: "Great" | "Good" | "Poor"
): FilteredObject[] {
  const limitMag = MODE_MAGNITUDE[mode];
  const currentRank = modeRank(mode);

  const results: FilteredObject[] = [];

  for (const obj of objects) {
    // Meteor showers: always include if in season and mode allows
    if (obj.type === "meteor-shower") {
      if (obj.bestMonths.includes(currentMonth) && modeRank(obj.minMode) <= currentRank) {
        results.push({ object: obj, challenging: skyScoreLabel === "Poor" });
      }
      continue;
    }

    // Must require this mode or less (e.g. binoculars shows naked-eye + binocular objects)
    if (modeRank(obj.minMode) > currentRank) continue;

    // Must be in season
    if (!obj.bestMonths.includes(currentMonth)) continue;

    // Must be bright enough for the selected mode
    if (obj.magnitude > limitMag) continue;

    // Object is visible — mark as challenging if sky conditions are poor
    const challenging =
      skyScoreLabel === "Poor" ||
      (skyScoreLabel === "Good" && obj.magnitude > 5.0);

    results.push({ object: obj, challenging });
  }

  // Sort: non-challenging first, then by brightness
  results.sort((a, b) => {
    if (a.challenging !== b.challenging) return a.challenging ? 1 : -1;
    return a.object.magnitude - b.object.magnitude;
  });

  return results;
}
