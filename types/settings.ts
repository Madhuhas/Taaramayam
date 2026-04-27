import type { ViewingMode } from "./objects";

export type SkyScoreLabel = "Great" | "Good" | "Poor";

export interface SkyScore {
  label: SkyScoreLabel;
  points: number;
  reasons: string[];
}

export interface UserSettings {
  viewingMode: ViewingMode;
  favoriteIds: string[];
  lastLat: number | null;
  lastLon: number | null;
  lastLocationName: string;
}
