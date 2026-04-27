// Estimates Bortle scale from Nominatim reverse geocode (settlement type → urban density).
// No external tile fetch or canvas required — works everywhere Nominatim is reachable.

export interface LightPollutionResult {
  bortle: number;
  sqm: number;
  source: "nominatim";
}

// Map Nominatim place types to approximate Bortle + SQM
// References: https://www.handprint.com/ASTRO/bortle.html
const PLACE_TYPE_BORTLE: Record<string, { bortle: number; sqm: number }> = {
  // Dense urban core
  city:          { bortle: 8, sqm: 17.5 },
  // Suburban / large town
  town:          { bortle: 6, sqm: 19.1 },
  // Small town / borough
  suburb:        { bortle: 7, sqm: 18.4 },
  borough:       { bortle: 7, sqm: 18.4 },
  // Village / rural
  village:       { bortle: 4, sqm: 20.5 },
  // Hamlet / rural settlement
  hamlet:        { bortle: 3, sqm: 21.3 },
  // Isolated locality
  locality:      { bortle: 2, sqm: 21.7 },
  isolated_dwelling: { bortle: 2, sqm: 21.7 },
};

function sqmFromBortle(b: number): number {
  // Midpoint SQM values per Bortle scale
  const map: Record<number, number> = {
    1: 22.0, 2: 21.8, 3: 21.5, 4: 20.9,
    5: 20.0, 6: 19.2, 7: 18.7, 8: 17.8, 9: 17.0,
  };
  return map[b] ?? 19.2;
}

export async function fetchLightPollution(
  lat: number,
  lon: number,
): Promise<LightPollutionResult | null> {
  if (typeof window === "undefined") return null;

  try {
    const ctrl  = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8_000);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
      {
        headers: { "Accept-Language": "en" },
        signal: ctrl.signal,
      },
    );
    clearTimeout(timer);
    if (!res.ok) return null;

    const json = await res.json();
    const addr        = json.address ?? {};
    const addressType = (json.addresstype as string | undefined) ?? "";
    const placeType   = (json.type as string | undefined) ?? "";

    // Priority: explicit addresstype → place type → address fields
    const key =
      PLACE_TYPE_BORTLE[addressType] ? addressType :
      PLACE_TYPE_BORTLE[placeType]   ? placeType   :
      addr.city    ? "city"   :
      addr.town    ? "town"   :
      addr.suburb  ? "suburb" :
      addr.village ? "village":
      addr.hamlet  ? "hamlet" :
      addr.locality? "locality":
      null;

    if (!key) return null;

    const { bortle, sqm } = PLACE_TYPE_BORTLE[key];
    return { bortle, sqm, source: "nominatim" };
  } catch {
    return null;
  }
}
