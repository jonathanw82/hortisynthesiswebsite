# Decisions

## 2026-12-21 — Static site, no build step
**Decision:** plain HTML/CSS/JS, deployed to GitHub Pages through a workflow that copies only the public files.
**Why:** it matches the Lichen site (`~/lichen`), so there's one way of working across both. It's fast, cheap to host and has nothing to maintain.
**Rejected:** React/Astro (adds a build step for no content need yet); a CMS/backend (there's no editable content yet).

## 2026-12-21 — "Dynamic" means motion, not a server
**Decision:** dynamism comes from a canvas growth animation, scroll reveals, auto-advancing product tabs, counters, a scroll-drawn timeline and pointer effects.
All of it respects `prefers-reduced-motion` and pauses when off-screen.
**Rejected:** heavy animation libraries such as GSAP or Three.js, because vanilla JS covers it in about 15 KB.

## 2026-12-21 — Own identity with shared DNA
**Decision:** the palette comes from the Hortisynthesis logo (forest green, leaf, sun amber). The fonts are the same as Lichen's (Montserrat/Inter).
The Lichen section uses Lichen's teal.
**Rejected:** copying Lichen exactly (the parent brand would disappear); the old dark-glow Lichen style (doesn't suit the logo).

## 2026-12-21 — Contact form falls back to mailto
**Decision:** EmailJS is wired up but off until keys are added. Until then the form opens the visitor's email app.
**Why:** Hortisynthesis has a separate inbox from Lichen and needs its own EmailJS template. The form must never silently drop a message.

## 2026-12-21 — Workflow publishes an allowlist
**Decision:** the Pages workflow copies named files into `_site` instead of publishing the repo root.
**Why:** it keeps `CLAUDE.md`, `docs/`, `scripts/` and the original image paths off the public site.
