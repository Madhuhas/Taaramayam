"use client";
import { useState, useEffect } from "react";
import { fetchISSData, type ISSData } from "@/lib/api/issPasses";

export type ISSStatus = "idle" | "loading" | "loaded" | "failed";

export interface ISSState {
  data:   ISSData | null;
  status: ISSStatus;
}

export function useISSPasses(
  lat: number | null,
  lon: number | null,
): ISSState {
  const [state, setState] = useState<ISSState>({ data: null, status: "idle" });

  useEffect(() => {
    if (lat === null || lon === null) return;
    setState({ data: null, status: "loading" });

    fetchISSData(lat, lon).then((data) =>
      setState(data ? { data, status: "loaded" } : { data: null, status: "failed" }),
    );
  }, [lat, lon]);

  return state;
}
