"use client";
import { useState, useEffect } from "react";
import { fetchSeeingForecast, type SeeingForecast } from "@/lib/api/seeing";

export function useSeeing(
  lat: number | null,
  lon: number | null,
): SeeingForecast | null {
  const [data, setData] = useState<SeeingForecast | null>(null);

  useEffect(() => {
    if (lat === null || lon === null) return;
    fetchSeeingForecast(lat, lon).then(setData);
  }, [lat, lon]);

  return data;
}
