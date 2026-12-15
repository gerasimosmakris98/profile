# g-makris.com — Reference Engineering Architecture (`v2.16.0`)

This document outlines the production architecture patterns used in `g-makris.com` for technical reviewers, hiring teams, and engineering partners.

## 1. Live Firestore SSR with Zero-Downtime Static Fallback

Primary routes (`/`, `/work`, `/work/[slug]`, `/services`, `/services/[slug]`, `/resume`, `/bio`, `/legal/*`, `/sitemap.xml`, `/llms.txt`, `/api/search-index`) run as **`force-dynamic` Next.js 16 App Router Server Components**:

1. **Primary read:** `content-server.ts` queries Cloud Firestore (`Content/main/*`) via Firebase Admin SDK with a **30-second in-memory TTL cache** (`publishDate <= now` enforcement).
2. **Offline build fallback:** When `firestoreAdmin` credentials are intentionally absent (e.g., isolated CI/local `npm run qa:gate`), `generate-local-db.ts` compiles versioned JSON/Markdown sources into `db-local.ts` cleanly.
3. **Storage & Surface Hygiene:** No Firebase Storage buckets, public login forms, or raw scrapeable `mailto:` links exist anywhere in the runtime; contact triggers use client-assembled click-to-copy actions (`ProtectedEmailAction`).

## 2. Rule 0 Reusable UI Primitives & Non-Uniform Showcase Shells

- Shared card/list/grid/detail chrome lives once under Rule 0 primitives (`ContentCollectionGrid`, `CollectionToolbar`, `SegmentedControl`, `DetailPageShell`, `DetailSequenceNav`, `CompanionPairCallout`, `UniversalTableOfContents` synchronized with bottom-right `FloatingSectionNav`).
- Interactive Starter Blueprints (`tpl-001`..`tpl-013`) break uniform template boilerplate via `PilotBespokeLayouts.tsx` (**8 distinct navigation shells**: `ide-rail`, `broadsheet`, `hero-glass`, `swiss-sidebar`, `spine-editorial`, `zen-minimal`, `bottom-dock`, `brutalist-poster`) rendered inside one merged `#template-preview` live showcase (`Desktop` + `390px Mobile`, `Dark` + `Light`, `EN`/`EL`/`ES`).

## 3. Accessibility & Visual Token Architecture (`accessibility-v2.3` · `v2.16.0`)

- Calibrated CSS custom properties unite **Dark Matte Obsidian** (`--primary: 34 40% 74%` Champagne Gold) and **Light Warm Limestone** (`--primary: 28 50% 33%` Burnished Bronze on `42 44% 99%` parchment elevation) while guaranteeing `WCAG AA/AAA` contrast (`>= 6.19:1` Light, `>= 10.46:1` Dark) and **`21:1`** pure `#000`/`#FFF`/`#FF0` High Contrast overrides.
- Eight Accessibility toggles synchronize bidirectionally between global UI state and `/legal/accessibility` (`accessibility-v2.3`).

## 4. Zero-Cost Verification Pipeline (`npm run qa:gate`)

Every production pull request must pass locally before merge:
- `tsc --noEmit` + `eslint .` + `next build --webpack`
- Content & translation integrity guard (`verify:content`: media files, EN/EL/ES parity, Greek `.uppercase` diacritic checks, legal versions, symmetric companion pairs)
- Ephemeral `next start` HTTP `200`/`308`/`404` smoke checks + `160`-route sitemap speed & broken-link crawler
- Edge Playwright (`Dark`/`Light`/`HC`/`Reading`/`Mobile` `0`-overflow checks) + Mobile & Desktop Lighthouse (`100` Accessibility / Best Practices / SEO, `CLS = 0`).
