# ZenPay — Interactive Pitch Deck

## Original Problem
"Give me a zen particle intro of tiny dots like white sand forming this circle and spinning."
User clarified: sphere/orb (with sand pile, like reference), title = "zenpay" in white simple font, this is an interactive pitch deck — title slide first.

## Architecture
- Frontend: React 19 + Tailwind, single-page (no backend yet)
- Pure canvas 2D + manual perspective projection (no Three.js dep)
- Particles: 3200 white dots arranged on a Fibonacci sphere lattice, slow Y-axis rotation
- Sand stream: ~260 falling particles from sphere base, settling on a soft ground glow
- Wordmark "zenpay" + tagline "payments, in stillness" fade in at 1.6s

## Files
- `/app/frontend/src/components/ZenSphere.jsx` — particle sphere + sand stream
- `/app/frontend/src/pages/TitleSlide.jsx` — slide 01 (intro)
- `/app/frontend/src/App.js` — router (only `/` → TitleSlide for now)

## Implemented (2026-04-25)
- Slide 01: zen particle intro + zenpay wordmark

## Backlog (P0/P1/P2)
- P0: Slide 02+ content (problem, solution, market, product, traction, ask)
- P0: Keyboard navigation (Space / ArrowRight) + slide indexer
- P1: Slide-to-slide transitions (sphere morphs / particles reform into next visual)
- P1: Progress dots + presenter mode
- P2: Touch/swipe nav, fullscreen toggle, share/export PDF
