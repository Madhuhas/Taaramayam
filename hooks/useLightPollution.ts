"use client";
import { useState, useEffect } from "react";
import { fetchLightPollution, type LightPollutionResult } from "@/lib/api/lightPollution";

export type LightPollutionStatus = "idle" | "loading" | "detected" | "failed";

export interface LightPollutionState {
  result: LightPollutionResult | null;
  status: LightPollutionStatus;
}

export function useLightPollution(lat: number | null, lon: number | null): LightPollutionState {
  const [state, setState] = useState<LightPollutionState>({ result: null, status: "idle" });

  useEffect(() => {
    if (lat === null || lon === null) return;
    setState({ result: null, status: "loading" });

    fetchLightPollution(lat, lon).then((result) => {
      if (result) {
        setState({ result, status: "detected" });
      } else {
        setState({ result: null, status: "failed" });
      }
    });
  }, [lat, lon]);

  return state;
}
