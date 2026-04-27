"use client";
import { useState, useCallback } from "react";
import type { LocationState } from "@/types/location";
import { reverseGeocode, geocode } from "@/lib/api/location";

const DEFAULT_LOCATION: LocationState = {
  coords: null,
  name: "",
  loading: false,
  error: null,
};

export function useLocation() {
  const [state, setState] = useState<LocationState>(DEFAULT_LOCATION);

  const detectLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      setState((s) => ({ ...s, error: "Geolocation not supported" }));
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        const name = await reverseGeocode(lat, lon);
        setState({ coords: { lat, lon }, name, loading: false, error: null });
      },
      (err) => {
        setState((s) => ({
          ...s,
          loading: false,
          error: err.message ?? "Location denied",
        }));
      },
      { timeout: 10000 }
    );
  }, []);

  const searchLocation = useCallback(async (query: string) => {
    setState((s) => ({ ...s, loading: true, error: null }));
    const result = await geocode(query);
    if (!result) {
      setState((s) => ({ ...s, loading: false, error: "Location not found" }));
      return;
    }
    setState({
      coords: { lat: result.lat, lon: result.lon },
      name: result.name,
      loading: false,
      error: null,
    });
  }, []);

  return { ...state, detectLocation, searchLocation };
}
