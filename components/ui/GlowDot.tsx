"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";

interface GlowDotProps {
  color?: "cyan" | "violet" | "emerald" | "amber" | "red";
  pulse?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const colorMap = {
  cyan: "bg-[#38bdf8] shadow-[0_0_8px_#38bdf8]",
  violet: "bg-[#a855f7] shadow-[0_0_8px_#a855f7]",
  emerald: "bg-emerald-400 shadow-[0_0_8px_theme(colors.emerald.400)]",
  amber: "bg-amber-400 shadow-[0_0_8px_theme(colors.amber.400)]",
  red: "bg-red-400 shadow-[0_0_8px_theme(colors.red.400)]",
};

const sizeMap = {
  sm: "h-1.5 w-1.5",
  md: "h-2 w-2",
  lg: "h-3 w-3",
};

export function GlowDot({ color = "cyan", pulse = true, size = "md", className }: GlowDotProps) {
  return (
    <motion.span
      animate={pulse ? { opacity: [1, 0.4, 1] } : {}}
      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      className={cn("inline-block rounded-full", colorMap[color], sizeMap[size], className)}
    />
  );
}
