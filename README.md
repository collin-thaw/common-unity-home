# Common Unity Home

Open-source, decentralized home for **Common Unity** (`wearecommonunity.com`) — featuring the **December 6 (K)new Foundation** Front Porch landing page (`/`), the interactive Light House **Virtual Tour** (`/tour`), and the lightweight open-source **Steward Studio** (`/studio/`).

Built on the exact same **Vite + React + TypeScript + Tailwind CSS** stack as **The Common Network**, packaged as a portable Caddy Docker container for **FluxCloud**, **Akash**, or **Umbrel Home**.

## Visual World: Daylight ↔ Hearthlight

Toggle smoothly between **Daylight** (warm sunlit linen `#FAF7F2`, river-stone dividers, deep forest ink `#1F2A24`) and **Hearthlight** (deep charcoal-pine `#161D1A`, soft lantern-amber glow `#E8A849`) from the header on any page.

## Routes

- `/` — **The Front Porch**: Hero, Why We Gather, The Six Living Moments, The Common Fund, Come In, and the Chalkboard Whisper footer. All copy lives in `src/data/home.json`.
- `/tour` — **Virtual Tour**: Interactive 8-room sanctuary walk with Day/Night transitions (`Commons Club` and `The Back Garden`), glowing story hotspots, room doors, lantern navigation, and the generative Mycelial Network view. Powered by `src/data/tour.json` and `public/tour/`.
- `/studio/` — **Steward Studio**: Zero-Netlify browser editor for `home.json` and `tour.json` (including click-to-add and drag-to-position room hotspots). Seeded with the authorized Steward Pubky key (`mxd5aef8nca6917cpdtbtzqmp7xrwswr9meqzshf6pcau6iquzto`), WebAuthn Passkey support, and automatic local development mode on `localhost`.

## Local Development

```bash
npm install
npm run dev
```

Open:
- Landing Page: `http://localhost:5173/`
- Virtual Tour: `http://localhost:5173/tour`
- Steward Studio: `http://localhost:5173/studio/`

While running `npm run dev`, clicking **Save Locally** inside `/studio/` writes changes directly to `src/data/home.json` and `src/data/tour.json`.

## Dual Git Remotes (Codeberg + GitHub)

This repository mirrors to both Codeberg (primary open-source home) and GitHub (automated GHCR Docker image builds):

- `codeberg`: `https://codeberg.org/Common_Unity/common-unity-home.git`
- `github`: `https://github.com/collin-thaw/common-unity-home.git`

Push `main` to both remotes in one step:

```bash
npm run push:all
```

## Deployment

See [`DEPLOY.md`](./DEPLOY.md) for the complete plain-English guide to publishing `ghcr.io/collin-thaw/common-unity-home:latest`, deploying `commonunityhome` on **FluxCloud**, connecting `wearecommonunity.com` via **deSEC**, and publishing the **Pubky PKARR** record.

## License

Released under **AGPL-3.0-or-later** (`LICENSE`) — held in common.
