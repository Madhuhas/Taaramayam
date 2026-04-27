export type ViewingMode = "naked-eye" | "binoculars" | "telescope";

export type ObjectType =
  | "planet"
  | "star"
  | "constellation"
  | "cluster"
  | "nebula"
  | "galaxy"
  | "double-star"
  | "meteor-shower";

export interface SkyObject {
  id: string;
  name: string;
  type: ObjectType;
  magnitude: number;
  description: string;
  bestMonths: number[];
  minMode: ViewingMode;
  tip?: string;
  constellation?: string;
  ra?: number;   // J2000 right ascension degrees (0-360); absent for planets (computed dynamically)
  dec?: number;  // J2000 declination degrees (-90 to +90)
}
