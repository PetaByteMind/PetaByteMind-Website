<div align="center">
  <img src="./public/assets/hud-banner.svg" alt="PetaByteMind banner" width="100%" />
</div>

# PetaByteMind

> **"Where engineering meets infinite curiosity."**
> Mohammed Falah's hub for tech knowledge, engineering projects and community Q&A videos, in English and Arabic.

| Route | Page |
| :--- | :--- |
| `/en`, `/ar` | 32-bit RPG homepage (`src/components/landing`, text in `src/data/landing.ts`) |
| `/en/about`, `/ar/about` | Interactive engineer dossier, described below (text in `src/data/about.ts`) |
| `/en/m11f20`, `/ar/m11f20` | Mohammed's personal links (`src/components/portal`, links and text in `src/data/portal.ts`) |
| `/en/info`, `/ar/info` | Contact addresses and what PetaByteMind is (`src/components/info`, text in `src/data/info.ts`, addresses in `src/data/contact.ts`) |

`/` redirects to `/ar` for Arabic browsers and to `/en` for everyone else. The dossier's old addresses, `/ide` and `/[lang]/ide`, redirect permanently to `/about`. `/m11f20` and `/info` pick a language the same way as `/`, and `/[lang]/links` redirects to `/[lang]/m11f20`.

---

# The Engineer Dossier

Mohammed Falah's interactive profile: one app-like page with four tabs and a command palette. Every string lives in `src/data/about.ts`, typed so that a missing Arabic or English version fails the typecheck.

1. **`01 CMD` (Overview)**: introduction, quick-jump buttons, and the skill map. Choosing one of its five nodes updates the inspector beside it.
2. **`02 VAULT` (Projects)**: project cards with status, stack and repository links.
3. **`03 DOSSIER` (CV & Stack)**: education, certifications, tools and the CV button.
4. **`04 NETWORK` (Work & Collab)**: request form (Turnstile → zod → rate limit → D1 → Slack webhook), live visitor count from a Durable Object (country and Cloudflare location only, no IPs stored), and collaborators once D1 has verified members. Video questions are sent to the Orange Phone at `/[lang]#ask`.

**Navbar**: the circuit-brain emblem opens the site menu on every page, in the bar and once it floats (`SiteNav.tsx`); Home in that menu and the footer emblem reload the homepage. The homepage, the dossier and the personal links share one bar and one orange language switcher, in `src/components/nav`. On the dossier, switching language keeps the open tab.

**Scroll motion**: `src/components/motion` decides when things move and `src/app/motion.css` decides how. Mark an element with `data-reveal="key"` to lock it in on scroll, `data-fill="key"` for a segmented bar, or `data-once="key"` for a one-shot extra. Content is visible in the HTML and only hidden by script while it is still below the screen, so nothing can get stuck. Reduced motion turns all of it off except the progress trace.

**Sound effects**: `src/lib/arcadeSfx.ts` synthesises them with Web Audio (no files). They are off until the visitor presses the speaker button.

**Adding the CV**: save it as `public/cv/mohammed-falah-cv.pdf` and rebuild. The CV tab then links to it; until then it shows a button that opens the request form.

---

## Design System: 32-Bit Retro-Tech

Colours are defined once, as CSS variables in `src/app/globals.css`, and used through Tailwind classes such as `bg-panel` and `text-ink`. Do not write hex values in components.

| Token | Hex | Role |
| :--- | :--- | :--- |
| `ground` | `#0E1F34` | Page background; text on accent, action and spark |
| `panel` | `#1A3A63` | Cards, bars, panels |
| `accent` | `#00A8E8` | Selected states, icons, fills. Not for small text on `panel` |
| `accent-soft` | `#6CC4EE` | Small accent text, hover |
| `action` | `#FF7A29` | Calls to action, HUD corners |
| `spark` | `#FFD23F` | Badges, values, focus ring |
| `frame` | `#062D50` | Homepage panel outlines; text on accent, action and spark |
| `shade` | `#07111C` | Homepage hard offset shadows |
| `paper` | `#F3F4EF` | Homepage text |

- **Type**: `type-hero` and `type-title` (Press Start 2P, or Changa Bold in Arabic) for short titles; `type-label` (Silkscreen 16px) for labels and buttons; IBM Plex Sans Arabic for body text; JetBrains Mono for code and telemetry.
- **Shape**: square corners, 1-2px borders, hard offset shadows (`shadow-pixel`). No blur or gradients.
- **Arabic**: Changa Bold for headings, buttons, navigation and labels; IBM Plex Sans Arabic only for paragraphs, notes and the question box. Do not bring back Handjet: its font file has no Arabic script entry, so Safari shows its letters unjoined.
- **Sprites**: `<PixelSprite name="data-cube" />` in the dossier, at multiples of 16px; SVG files in `public/brand/sprites` on the homepage.
- **Direction**: CSS logical properties (`ms-*`, `pe-*`, `start-*`) mirror the layout for Arabic. Code, coordinates and timecodes stay left to right.

---

## Edge Architecture (100% Cloudflare)

```
Browser ──HTTPS──▶ Worker (workers/entry.ts)
                    ├── /api/presence  ──WebSocket──▶ Durable Object `PresenceRoom` (hibernatable)
                    └── everything else ─▶ Next.js 16 via OpenNext
                          ├── /en, /ar, /*/about SSG, served from static assets
                          ├── /api/turnstile     Public site key, from the Worker's settings
                          ├── /api/intake        Rate Limit → Turnstile → D1 → Slack (waitUntil)
                          ├── /api/telemetry     GET: request.cf edge info + p75 Web Vitals (KV 60s)
                          │                      POST: RUM beacon sink → D1
                          ├── /api/github        Latest commit + CI run (KV 120s)
                          └── /api/members       Verified spotlights (D1, KV 300s)
Cron 03:17 UTC ─▶ prune Web Vitals older than 30 days
```

| Concern | Service | Binding |
| :--- | :--- | :--- |
| Relational data | D1 + Drizzle ORM | `DB` |
| Read-heavy cache | Workers KV | `CACHE` |
| Real-time presence | Durable Objects (SQLite-backed) | `PRESENCE` |
| Abuse protection | Workers Rate Limiting + Turnstile | `INTAKE_LIMITER`, `TELEMETRY_LIMITER` |

Dossier content ships in the JS bundle (`src/data/about.ts`): the CDN serves them with zero lookups, which beats any KV read.

**Every number shown is measured or labeled.** Build status comes from the GitHub API. RTT is `request.cf.clientTcpRtt` and POP is `request.cf.colo`. FPS comes from `requestAnimationFrame`, the live count from the DO, and P75 LCP/INP/CLS from real visitors.

---

## Quickstart

```bash
npm ci
cp .dev.vars.example .dev.vars          # Turnstile always-pass test keys, local only
npm run db:migrate:local
npm run dev                             # Next.js dev with D1/KV/rate-limit bindings via Miniflare
npm run preview                         # Full Worker incl. Durable Object WebSockets on :8787
```

### Quality gates
```bash
npm run typecheck && npm run lint
npm run build && npm run test:e2e       # Playwright: EN/AR × desktop/tablet/mobile, overflow + content integrity
npm run cf:build && scripts/smoke.sh    # Real Worker: D1, KV, DO, rate limits
```

### Database
```bash
# edit src/server/db/schema.ts, then:
npm run db:generate
npm run db:migrate:local
# approve a request / show a collaborator:
npx wrangler d1 execute petabytemind --remote --command "UPDATE intake_requests SET status='approved' WHERE id=1"
npx wrangler d1 execute petabytemind --remote --command "INSERT INTO members (handle,display_name,location,hub,discipline,project,project_url,approved_at) VALUES ('handle','Name','Baghdad, IQ','MENA','Distributed Systems','Project','https://github.com/...',unixepoch()*1000)"
```

### CI/CD

| Stage | Owner | What runs |
| :--- | :--- | :--- |
| Quality gate | GitHub Actions (`.github/workflows/ci.yml`) | tsc, eslint (0 warnings), schema↔migration drift, Playwright EN/AR × 3 viewports, real-Worker smoke test |
| Preview | Cloudflare Workers Builds (default `npx wrangler versions upload`) | Non-`main` branches: build hook → preview version. Never touches production or the DB schema |
| Production | Cloudflare Workers Builds (default `npx wrangler deploy`) | `main`: build hook → ensure D1 exists → migrations → deploy |

The build hook (`wrangler.jsonc` → `build.command` → `scripts/build-worker.sh`) makes Cloudflare's **default** build settings work with no dashboard commands. `cloudflare/open-next.config.ts` lives outside the repo root on purpose: a root-level `open-next.config.*` makes wrangler hand `deploy` off to `opennextjs-cloudflare deploy`, which skips the build.

**One-time Cloudflare setup** (Workers & Pages → `petabytemind` → Settings):

| Where | Setting | Value |
| :--- | :--- | :--- |
| Build | Build / deploy commands | Defaults (build empty, `npx wrangler deploy`, `npx wrangler versions upload`) |
| Variables & Secrets | `TURNSTILE_SITE_KEY` (Text) | Site key of the Turnstile widget for `petabytemind.com` |
| Variables & Secrets | `TURNSTILE_SECRET_KEY` (Secret) | Secret key of the same widget |
| Variables & Secrets | `SLACK_WEBHOOK_URL` | *(optional)* Slack Incoming Webhook |
| Variables & Secrets | `GITHUB_TOKEN` | *(optional)* read-only token for higher GitHub API limits |

The contact form is switched off, and offers the email address instead, until both Turnstile keys are set. Cloudflare's test keys are refused on the real Worker. Changing a key needs no new build.

**When the form fails**, run `npx wrangler tail petabytemind` and send a request. Each fault logs one line with a `code`:

| Code | Meaning |
| :--- | :--- |
| `turnstile_secret_missing`, `turnstile_site_key_missing` | The key is not set on the Worker |
| `turnstile_secret_is_test_key`, `turnstile_site_key_is_test_key` | A Cloudflare test key was pasted instead of a real one |
| `turnstile_secret_invalid` | Cloudflare does not know the secret |
| `turnstile_rejected` | The visitor's check failed, or the two keys are from different widgets |
| `turnstile_unreachable` | Cloudflare's verification did not answer |
| `d1_binding_missing`, `d1_table_missing`, `d1_schema_mismatch`, `d1_insert_failed` | The request passed, but D1 could not save it |

In GitHub, mark the `CI` jobs as required checks on `main`.

### Keyboard Shortcuts
- `Cmd + K` or `Ctrl + K`: Open the command palette (on the dossier)
- `Alt + H`: Rewind to Hub, back to the homepage (on the dossier, except while typing)
- `Esc`: Close the command palette
