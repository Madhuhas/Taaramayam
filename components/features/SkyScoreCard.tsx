"use client";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { GlowDot } from "@/components/ui/GlowDot";
import type { SkyScore } from "@/types/settings";

interface SkyScoreCardProps {
  score: SkyScore | null;
  loading: boolean;
}

const scoreConfig = {
  Great: {
    color: "emerald" as const,
    glow: "cyan" as const,
    textColor: "text-emerald-400",
    bg: "from-emerald-500/10 to-transparent",
    tagline: "Perfect conditions for tonight",
  },
  Good: {
    color: "amber" as const,
    glow: "violet" as const,
    textColor: "text-amber-400",
    bg: "from-amber-500/10 to-transparent",
    tagline: "Decent viewing, some limitations",
  },
  Poor: {
    color: "red" as const,
    glow: "none" as const,
    textColor: "text-red-400",
    bg: "from-red-500/10 to-transparent",
    tagline: "Conditions not ideal tonight",
  },
};

// Fixed star positions — deterministic to avoid hydration mismatches
const STARS = [
  { left: "12%",  top: "18%", size: 2,   delay: 0 },
  { left: "80%",  top: "14%", size: 1.5, delay: 0.5 },
  { left: "62%",  top: "72%", size: 2.5, delay: 0.9 },
  { left: "27%",  top: "68%", size: 1.5, delay: 1.3 },
  { left: "91%",  top: "52%", size: 2,   delay: 0.2 },
  { left: "44%",  top: "28%", size: 1.5, delay: 0.7 },
  { left: "73%",  top: "88%", size: 2,   delay: 1.1 },
  { left: "8%",   top: "54%", size: 1.5, delay: 1.5 },
  { left: "54%",  top: "10%", size: 2,   delay: 0.35 },
  { left: "34%",  top: "84%", size: 1.5, delay: 1.0 },
  { left: "50%",  top: "50%", size: 1,   delay: 0.6 },
  { left: "18%",  top: "38%", size: 1.5, delay: 0.85 },
];

const CLOUDS = [
  { startX: "-15%", width: 130, top: "22%", delay: 0,  duration: 16 },
  { startX: "30%",  width: 100, top: "44%", delay: 5,  duration: 20 },
  { startX: "60%",  width: 150, top: "62%", delay: 2,  duration: 18 },
];

function StarField() {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[inherit] pointer-events-none">
      {STARS.map((s, i) => (
        <motion.div
          key={i}
          style={{
            position: "absolute",
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            borderRadius: "50%",
            background: "white",
          }}
          animate={{ opacity: [0.15, 0.9, 0.15], scale: [1, 1.4, 1] }}
          transition={{
            duration: 2.5 + s.delay * 0.4,
            delay: s.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

function CloudField() {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[inherit] pointer-events-none">
      {CLOUDS.map((c, i) => (
        <motion.div
          key={i}
          style={{
            position: "absolute",
            top: c.top,
            width: c.width,
            height: 44,
          }}
          initial={{ x: c.startX, opacity: 0 }}
          animate={{ x: ["100%", "-160px"], opacity: [0, 0.55, 0.55, 0] }}
          transition={{
            duration: c.duration,
            delay: c.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {/* simple cloud blob */}
          <svg viewBox="0 0 130 44" fill="none" width={c.width} height={44}>
            <ellipse cx="65" cy="30" rx="55" ry="14" fill="rgba(148,163,184,0.13)" />
            <ellipse cx="42" cy="26" rx="30" ry="18" fill="rgba(148,163,184,0.11)" />
            <ellipse cx="88" cy="24" rx="26" ry="16" fill="rgba(148,163,184,0.10)" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

export function SkyScoreCard({ score, loading }: SkyScoreCardProps) {
  if (loading || !score) {
    return (
      <Card className="flex flex-col items-center justify-center py-12 gap-3">
        <div className="h-16 w-16 rounded-full bg-[#1e293b] animate-pulse" />
        <div className="h-4 w-32 rounded bg-[#1e293b] animate-pulse" />
        <div className="h-3 w-48 rounded bg-[#1e293b] animate-pulse" />
      </Card>
    );
  }

  const cfg = scoreConfig[score.label];
  const isGood = score.label !== "Poor";

  return (
    <Card glow={cfg.glow} className={`relative overflow-hidden bg-gradient-to-b ${cfg.bg} bg-[#0f172a]`}>
      {/* Background animation layer */}
      {isGood ? <StarField /> : <CloudField />}

      <div className="relative flex flex-col items-center gap-3 py-4 sm:gap-4 sm:py-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-slate-500">
          <GlowDot color={cfg.color} />
          Sky Tonight
        </div>

        <motion.div
          key={score.label}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className={`text-5xl sm:text-6xl font-bold tracking-tight glow-text-cyan ${cfg.textColor}`}
        >
          {score.label}
        </motion.div>

        <p className="text-sm text-slate-400 text-center px-2">{cfg.tagline}</p>

        {score.reasons.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2 mt-1">
            {score.reasons.map((r) => (
              <span
                key={r}
                className="rounded-full border border-[#1e293b] bg-[#1e293b]/50 px-3 py-0.5 text-xs text-slate-400"
              >
                {r}
              </span>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
