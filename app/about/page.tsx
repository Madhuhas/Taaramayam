import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About — Taaramayam",
  description: "About Taaramayam, a free stargazing companion app.",
};

const FEATURES = [
  {
    icon: "🌦",
    title: "Weather that actually matters",
    text: "Cloud cover, wind, humidity, rain chance, and a dew warning before it fogs your eyepiece.",
  },
  {
    icon: "🌙",
    title: "The moon situation",
    text: "Phase, illumination, moonrise and moonset. Because a 90% moon at 9 PM is a session killer.",
  },
  {
    icon: "☀️",
    title: "When does it actually get dark?",
    text: "Sunset is not dark. A colour-coded twilight bar shows exactly when the sky stops cheating.",
  },
  {
    icon: "🌀",
    title: "Is the atmosphere behaving?",
    text: "Seeing and transparency from 7timer.info. High seeing = stars that look like points, not blobs.",
  },
  {
    icon: "💡",
    title: "How bad is your sky?",
    text: "Bortle scale auto-detected from your location from pristine dark site to inner-city soup.",
  },
  {
    icon: "🪐",
    title: "Where the planets are right now",
    text: "Mercury through Saturn, live altitude and compass direction for any hour you pick.",
  },
  {
    icon: "🔭",
    title: "40+ things to actually look at",
    text: "Stars, clusters, nebulae, galaxies, double stars each with live altitude for your location.",
  },
  {
    icon: "🛸",
    title: "ISS the fast-moving dot",
    text: "Pass times, max elevation, and whether it's actually visible or hiding in Earth's shadow.",
  },
  {
    icon: "🔴",
    title: "Night mode that means it",
    text: "Full red, everywhere. Your eyes spent 30 minutes dark-adapting don't waste it on a white screen.",
  },
];


const SOURCES = [
  { name: "Open-Meteo",        role: "Primary weather" },
  { name: "Met.no",            role: "Weather fallback" },
  { name: "NWS / aviationweather.gov", role: "US weather + global fallback" },
  { name: "7timer.info",       role: "Seeing & transparency" },
  { name: "wheretheiss.at",    role: "ISS position & passes" },
  { name: "Nominatim / OSM",   role: "Location search" },
  { name: "Paul Schlyter ephemeris", role: "Planet positions" },
  { name: "Meeus algorithms",  role: "Sun & moon times" },
];

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-dvh" style={{ background: "var(--bg)" }}>

      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-[#1e293b] bg-[#020617]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-5 sm:py-4">
          <Link href="/" className="group">
            <h1 className="text-lg font-bold tracking-tight text-[#f8fafc] group-hover:text-[#38bdf8] transition-colors">
              ✦ Taaramayam
            </h1>
            <p className="text-xs text-slate-500 -mt-0.5">A sky full of stars</p>
          </Link>
          <Link
            href="/"
            className="text-xs text-slate-400 border border-[#1e293b] rounded-lg px-3 py-2 hover:border-[#38bdf8]/30 hover:text-[#38bdf8] transition-colors"
          >
            ← Back
          </Link>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-8 flex flex-col gap-8 sm:px-5 sm:py-12 sm:gap-12">

        {/* Hero */}
        <div className="flex flex-col gap-4">
          <p className="text-3xl sm:text-4xl leading-none">✦</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">Taaramayam</h2>
          <p className="text-slate-400 leading-relaxed text-sm sm:text-base">
            A minimal stargazing companion<br />
            built for people who love the night sky<br />
            but also love not being confused.<br />
            No accounts. No ads. No tracking.<br />
            Just you, the sky, and tonight&apos;s cast of cosmic characters.
          </p>
        </div>

        {/* What it does */}
        <div className="flex flex-col gap-4">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500">What it does</h3>
          <div className="flex flex-col gap-2">
            {FEATURES.map(({ icon, title, text }) => (
              <div
                key={title}
                className="rounded-2xl border border-[#1e293b] bg-[#0f172a] px-4 py-3.5 flex items-start gap-3"
              >
                <span className="text-xl leading-none mt-0.5 shrink-0 select-none">{icon}</span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-200">{title}</p>
                  <p className="text-xs text-slate-500 leading-relaxed mt-0.5">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Data sources */}
        <div className="flex flex-col gap-4">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500">Data sources</h3>
          <div className="rounded-2xl border border-[#1e293b] bg-[#0f172a] divide-y divide-[#1e293b]">
            {SOURCES.map(({ name, role }) => (
              <div key={name} className="flex items-center justify-between px-4 py-3 gap-3">
                <span className="text-sm text-slate-300 font-medium">{name}</span>
                <span className="text-xs text-slate-500 text-right shrink-0">{role}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-600">
            All data is fetched directly from public APIs no data is stored, proxied through our servers, or shared with third parties.
          </p>
        </div>

        {/* Built with */}
        <div className="flex flex-col gap-4">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500">Built with</h3>
          <div className="flex flex-wrap gap-2">
            {["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"].map((t) => (
              <span
                key={t}
                className="text-xs text-slate-400 border border-[#1e293b] rounded-full px-3 py-1 bg-[#0f172a]"
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Support */}
        <div className="rounded-2xl border border-[#1e293b] bg-[#0a1628]/60 px-5 py-5 flex flex-col gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-200">Support this project</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Taaramayam is free and always will be. If it&apos;s helped you find something
              beautiful in the sky, consider buying a coffee or sponsoring on GitHub.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href="https://ko-fi.com/madhuhas"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl border border-[#ff5e5b]/30 bg-[#ff5e5b]/10 px-5 py-3 text-sm font-medium text-[#ff5e5b] hover:bg-[#ff5e5b]/20 transition-colors"
            >
              <span>☕</span> Buy me a coffee
            </a>
            <a
              href="https://github.com/sponsors/Madhuhas"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl border border-[#ea4aaa]/30 bg-[#ea4aaa]/10 px-5 py-3 text-sm font-medium text-[#ea4aaa] hover:bg-[#ea4aaa]/20 transition-colors"
            >
              <span>♥</span> Sponsor on GitHub
            </a>
          </div>
        </div>

        {/* Creator */}
        <div className="flex flex-col gap-2 pb-2">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500">Made by</h3>
          <p className="text-sm text-slate-400">
            Madhuhas —{" "}
            <a
              href="https://github.com/Madhuhas"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#38bdf8] hover:underline"
            >
              github.com/Madhuhas
            </a>
          </p>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-[#1e293b] py-5 text-center">
        <p className="text-xs text-slate-600">
          Taaramayam · No accounts, no ads ·{" "}
          <Link href="/" className="hover:text-slate-500 transition-colors">
            Back to sky
          </Link>
        </p>
      </footer>
    </div>
  );
}
