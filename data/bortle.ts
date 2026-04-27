export interface BortleClass {
  level: number;
  name: string;
  description: string;
  milkyWay: string;
  limitingMagnitude: number;
  color: string;
}

export const BORTLE_SCALE: BortleClass[] = [
  {
    level: 1,
    name: "Exceptional Dark",
    description: "Zodiacal light, gegenschein, and zodiacal band all visible.",
    milkyWay: "Extremely detailed, causes shadows",
    limitingMagnitude: 7.6,
    color: "#000000",
  },
  {
    level: 2,
    name: "Truly Dark",
    description: "Airglow faintly visible on horizon. M33 easily seen naked eye.",
    milkyWay: "Rich structure, distinct clouds",
    limitingMagnitude: 7.1,
    color: "#1a1a2e",
  },
  {
    level: 3,
    name: "Rural Sky",
    description: "Some light pollution on horizon. Milky Way still impressive.",
    milkyWay: "Clearly visible, some detail",
    limitingMagnitude: 6.6,
    color: "#16213e",
  },
  {
    level: 4,
    name: "Rural/Suburban Transition",
    description: "Light domes visible. Milky Way complex structure reduced.",
    milkyWay: "Visible but washed near horizon",
    limitingMagnitude: 6.1,
    color: "#0f3460",
  },
  {
    level: 5,
    name: "Suburban Sky",
    description: "Milky Way visible but lacks detail. Light pollution obvious.",
    milkyWay: "Faint, lacks detail",
    limitingMagnitude: 5.6,
    color: "#1a3a5c",
  },
  {
    level: 6,
    name: "Bright Suburban",
    description: "Milky Way barely visible near zenith. M33 impossible.",
    milkyWay: "Barely visible near zenith",
    limitingMagnitude: 5.1,
    color: "#2d5a8e",
  },
  {
    level: 7,
    name: "Suburban/Urban Transition",
    description: "Milky Way invisible. Sky has grey appearance.",
    milkyWay: "Invisible",
    limitingMagnitude: 4.6,
    color: "#4a7fb5",
  },
  {
    level: 8,
    name: "City Sky",
    description: "Bright sky, only brightest stars visible. Bright nebulae possible.",
    milkyWay: "Invisible",
    limitingMagnitude: 4.1,
    color: "#6fa8dc",
  },
  {
    level: 9,
    name: "Inner City",
    description: "Only brightest stars visible, major constellations hard to trace.",
    milkyWay: "Invisible",
    limitingMagnitude: 3.6,
    color: "#9fc5e8",
  },
];

export function getBortleClass(level: number): BortleClass {
  const clamped = Math.max(1, Math.min(9, Math.round(level)));
  return BORTLE_SCALE[clamped - 1];
}

export function getLimitingMagnitude(bortleLevel: number): number {
  return getBortleClass(bortleLevel).limitingMagnitude;
}
