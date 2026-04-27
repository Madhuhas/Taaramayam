# Taaramayam ✦

A stargazing companion for people who love the night sky but hate being confused.

No accounts. No ads. No tracking. Just open it, point it at the sky.

---

## What it does

- **Weather that matters** — cloud cover, wind, humidity, rain chance, dew warning
- **Moon phase** — illumination, moonrise/moonset so you know when to give up for the night
- **Twilight bar** — colour-coded breakdown of when the sky actually gets dark
- **Seeing & transparency** — atmospheric conditions from 7timer.info
- **Bortle scale** — auto-detected light pollution for your location
- **Planet positions** — Mercury through Saturn with live altitude and compass direction
- **40+ deep-sky objects** — stars, clusters, nebulae, galaxies, double stars, all with live altitude
- **ISS passes** — when it's overhead, how high, and whether Earth's shadow ruins it
- **Night mode** — full red everywhere, because your dark adaptation deserves respect

## Stack

- [Next.js](https://nextjs.org) (App Router)
- TypeScript
- Tailwind CSS
- Framer Motion

**Data from:** Open-Meteo · Met.no · NWS · 7timer.info · wheretheiss.at · Nominatim/OSM · Paul Schlyter ephemeris · Meeus algorithms

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) or [https://taaramayam.vercel.app/](https://taaramayam.vercel.app/).
