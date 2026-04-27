export function formatTime(isoString: string | null | undefined): string {
  if (!isoString) return "—";
  try {
    const date = new Date(isoString.replace("T", " "));
    if (isNaN(date.getTime())) return "—";
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "—";
  }
}

export function formatHour(hour: number): string {
  const period = hour < 12 ? "AM" : "PM";
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:00 ${period}`;
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString([], {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function formatWindSpeed(kmh: number): string {
  return `${Math.round(kmh)} km/h`;
}

export function formatVisibility(meters: number): string {
  if (meters >= 10000) return ">10 km";
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} km`;
  return `${Math.round(meters)} m`;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function shiftMinutes(isoStr: string, minutes: number): string {
  const [datePart, timePart] = isoStr.split("T");
  if (!timePart) return isoStr;
  const [h, m] = timePart.split(":").map(Number);
  let total = h * 60 + m + minutes;
  total = Math.max(0, Math.min(1439, total));
  return `${datePart}T${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function toLocalDateStr(d: Date): string {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}

/** Find the index in the NWS hourly `times` array for the given hour + date.
 *  Times are stored as "2026-04-26T22:00" (local time, no tz suffix). */
export function getHourIndex(
  times: string[],
  targetHour: number,
  selectedDate?: Date
): number {
  const now = new Date();
  const base = selectedDate ?? now;
  const dateStr = toLocalDateStr(base);
  const target = `${dateStr}T${String(targetHour).padStart(2, "0")}:00`;

  const idx = times.indexOf(target);
  if (idx >= 0) return idx;

  // Fallback: find any entry matching the hour pattern
  const hourPat = `T${String(targetHour).padStart(2, "0")}:00`;
  const fallback = times.findIndex((t) => t.includes(hourPat));
  return fallback >= 0 ? fallback : 0;
}

export function cloudCondition(cloudPct: number, popPct: number): string {
  if (popPct > 60) return "Heavy rain risk";
  if (popPct > 30) return "Rain likely";
  if (cloudPct >= 85) return "Overcast";
  if (cloudPct >= 70) return "Mostly cloudy";
  if (cloudPct >= 40) return "Partly cloudy";
  if (cloudPct >= 20) return "Mostly clear";
  return "Clear";
}
