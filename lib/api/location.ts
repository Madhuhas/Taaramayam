export async function reverseGeocode(lat: number, lon: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
      {
        headers: { "Accept-Language": "en" },
        next: { revalidate: 86400 },
      }
    );
    if (!res.ok) return `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
    const json = await res.json();
    const addr = json.address;
    const city =
      addr.city || addr.town || addr.village || addr.county || "";
    const country = addr.country_code?.toUpperCase() ?? "";
    return city ? `${city}, ${country}` : json.display_name ?? "Unknown";
  } catch {
    return `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
  }
}

export async function geocode(query: string): Promise<{ lat: number; lon: number; name: string } | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`,
      { headers: { "Accept-Language": "en" } }
    );
    if (!res.ok) return null;
    const json = await res.json();
    if (!json.length) return null;
    const r = json[0];
    return {
      lat: parseFloat(r.lat),
      lon: parseFloat(r.lon),
      name: r.display_name.split(",").slice(0, 2).join(",").trim(),
    };
  } catch {
    return null;
  }
}
