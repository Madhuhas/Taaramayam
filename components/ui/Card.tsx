"use client";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";

interface CardProps {
  children: React.ReactNode;
  glow?: "cyan" | "violet" | "none";
  className?: string;
  onClick?: () => void;
}

export function Card({ children, glow = "none", className, onClick }: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      onClick={onClick}
      className={cn(
        "rounded-2xl border p-4 sm:p-5",
        "bg-[#0f172a] border-[#1e293b]",
        glow === "cyan" && "glow-cyan border-[#38bdf8]/20",
        glow === "violet" && "glow-violet border-[#a855f7]/20",
        onClick && "cursor-pointer",
        className
      )}
    >
      {children}
    </motion.div>
  );
}
