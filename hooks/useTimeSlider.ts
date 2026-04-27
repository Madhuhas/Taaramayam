"use client";
import { useState, useEffect } from "react";

function defaultNightHour(): number {
  const h = new Date().getHours();
  // If currently nighttime (8pm–5am), use current hour; else default to 22
  return h >= 20 || h <= 5 ? h : 22;
}

export function useTimeSlider() {
  const [hour, setHour] = useState<number>(defaultNightHour);

  useEffect(() => {
    setHour(defaultNightHour());
  }, []);

  const isNight = hour >= 19 || hour <= 6;

  return { hour, setHour, isNight };
}
