## Standing Project Rules (PetaByteMind)
- **Visual System:** 32-bit arcade-tech HUD (`#00A8E8`, `#1A3A63`, `#FF7A29`, `#FFD23F`, `#6CC4EE`), beveled metallic frames, corner bolts, custom pixel SVGs (never emoji), optional `arcadeSfx` feedback when SFX is ON.
- **Typography & RTL:** Latin UI uses `Press Start 2P` / `Silkscreen`; Arabic uses `Changa` Bold + `IBM Plex Sans Arabic` with strict `letter-spacing: 0` (iOS Safari letter-joining). Keep EN/AR routes and language switcher in sync.
- **Layout & Motion:** Zero horizontal overflow across `360px`–`1440px` (EN & AR), GPU-composited `transform`/`opacity` only, Safari `bfcache` safe, and full `prefers-reduced-motion: reduce` support.
- **Security & Privacy:** Never commit secrets, never fall back to Turnstile test keys in production, and only expose public `@petabytemind.com` addresses in UI/code.
- **Verification Gate:** Before committing, run `npx tsc --noEmit`, lint, Next.js + Cloudflare OpenNext builds, full Playwright suite, and Worker smoke test until 100% green. Commit locally; do not push unless asked.
