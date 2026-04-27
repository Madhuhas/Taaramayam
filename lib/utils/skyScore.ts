import type { SkyScore } from "@/types/settings";

export function computeSkyScore(
  cloudcover: number,
  moonIllumination: number,
  isNight: boolean,
  bortleScale = 5,
  moonAboveHorizon = true,
): SkyScore {
  if (!isNight) {
    return { label: "Poor", points: 0, reasons: ["Daytime — no stargazing"] };
  }

  const reasons: string[] = [];
  let points = 100;

  if (cloudcover >= 80) {
    return { label: "Poor", points: 10, reasons: ["Heavy cloud cover"] };
  }
  if (cloudcover >= 50) {
    points -= 45;
    reasons.push(`${cloudcover}% cloud cover`);
  } else if (cloudcover >= 25) {
    points -= 20;
    reasons.push(`${cloudcover}% cloud cover`);
  } else if (cloudcover > 0) {
    points -= Math.round(cloudcover * 0.3);
  }

  if (moonAboveHorizon) {
    if (moonIllumination >= 90) {
      points -= 25;
      reasons.push("Near full moon");
    } else if (moonIllumination >= 60) {
      points -= 15;
      reasons.push(`Moon ${moonIllumination}% illuminated`);
    } else if (moonIllumination >= 35) {
      points -= 8;
    }
  }

  // Bortle scale — light pollution
  if (bortleScale >= 8) {
    points -= 30;
    reasons.push("Heavy light pollution");
  } else if (bortleScale >= 6) {
    points -= 18;
    reasons.push("Suburban skies");
  } else if (bortleScale >= 4) {
    points -= 8;
  } else {
    // Bortle 1-3 dark sky bonus
    points = Math.min(100, points + 5);
  }

  points = Math.max(0, Math.min(100, points));

  const label = points >= 70 ? "Great" : points >= 40 ? "Good" : "Poor";

  if (label === "Great" && reasons.length === 0) {
    reasons.push("Clear skies, low moon, dark site");
  }

  return { label, points, reasons };
}
