# PEDAL — This website pedals when you scroll

A dark, scroll-driven bike shop built with React 19 + TypeScript + Vite + Tailwind v4. Bilingual (English / Arabic with full RTL), all visuals are CSS/SVG — no external photos.

## What it does

- **Scroll-driven ride:** a tall sticky section with a large yellow SVG bicycle. As you scroll, the wheels spin and the crank/pedals rotate, driven by scroll progress computed from the section's bounding rect vs the viewport. A speed and distance readout climbs with progress, along with a ride-phase label (warming up / cruising / sprinting) and moving road dashes. `prefers-reduced-motion` shows a static bike instead.
- **Bike models:** Road Racer ($1,899), Trail Crusher ($2,499) and City Glider ($1,299), each with specs and its own accent color. Selecting a model recolors the big bike in the ride section.
- **Build-your-bike configurator:** frame color (Volt Yellow, Carbon Black, Crimson Red +$90, Ocean Blue +$90), gears (1x11, 2x10 +$140, single-speed −$150) and wheels (700c, 650b +$60) — price updates live from a $1,499 base, and the preview bike changes color.
- **Cart drawer:** add models or custom builds, change quantities, demo checkout (clearly labeled as demo — no payment is taken). Configurator choices and cart persist in `localStorage`.

## Honest note

**Cover-frame-only build.** Only the reel's cover frame was visible — Facebook's login wall blocked watching the video — so this is a faithful interpretation of the type (a dark bikes site with a yellow bicycle and a scroll-to-pedal interaction), not a frame-by-frame copy. All code is an original rebuild written for this project.

## Run

```bash
npm run build   # typecheck + production build
npm run dev     # local dev server
```

## Demo disclaimer

Demo store: all bikes, prices and orders are fictional and for demonstration only.
