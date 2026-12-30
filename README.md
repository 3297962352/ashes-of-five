# Ashes of Five — 3D Five Dynasties Action Prototype

A browser-playable **Three.js 3D** action prototype set during the chaotic winter of the Five Dynasties (947–951). Built with **bundled Three.js (MIT)** and **CC0 rigged/animated 3D characters & modular ruin props (KayKit)**.

## Core Gameplay
- **Move & Auto-Slash**: Drag/hold pointer (mobile & desktop raycast) or `WASD` / Arrow keys. Approaching enemies triggers a 3-hit directional Tang Dao combo; the **3rd heavy strike breaks frontal shields and parries crossbow bolts**.
- **3 Active Skills**:
  - **Dash (`Space` / Right-Click / Double-Tap)**: Invulnerable piercing dash. Timing it through an incoming bolt or enemy windup triggers a **slow-motion Evade** (+18 Ember). Killing foes partially refunds cooldown.
  - **Whirlwind (`Q` / `2`)**: 360° blade vortex that breaks shields and deflects projectiles.
  - **Lantern Breaker (`E` / `3`)**: Spend full Ember (100%) for a massive shockwave and guard break.
- **3 Atmospheric 3D Stages & Tactical AI**:
  1. **Ruined Pass** — moonlit slate fortress, flickering corner torches, flanking Raiders, lunging Spearmen, guard-blocking Shieldmen
  2. **Burned Market** — dusk-amber fog, ruined barricades, crates & kiting Arbalests
  3. **Iron Citadel** — crimson-lit citadel & 2-phase **Iron Regent of Jin** boss (halberd sweeps, ring slams, radial bolts, double-plume crown)
- Includes **Shrine Rest** blessings between stages plus **Standard** and **Ruthless** difficulty.

## How to Play
- **Live / HTTP (Full Rigged CC0 3D Models)**: Open via GitHub Pages (or run **`play-local.cmd`** locally to launch a tiny Python HTTP server at `http://127.0.0.1:8765/`).
- **Direct `file://` double-click**: Runs gracefully in 3D procedural fallback mode (browsers block loading local `.glb` files via `fetch()` without HTTP).

## Version History
- **`v2.0-2.5d`** (Git tag): Original single-file Canvas 2.5D prototype snapshot.
- **`v3.0-3d`**: Upgraded to real Three.js 3D with 21 CC0 KayKit `.glb` models (unused animation clips trimmed: ~3.47 MB total), custom Five Dynasties Douli hat / Tang Dao / spear / shield / crossbow / halberd / boss crown attachments, ink-desaturated wanderer textures, dynamic shadows, and procedural slash-arc trails.

## Author Role, AI Collaboration & Open Assets
- **Human role**: Concept, historical mood & visual restraint direction, gameplay pacing & 3D immersion mandate, difficulty review, and final curation.
- **AI collaboration**: Three.js scene/combat implementation, animation trimming script, procedural SFX, shader/canvas FX, and automated visual/sandbox checks.
- **Third-Party Open-License Credits**: See [`assets/CREDITS-CC0.txt`](assets/CREDITS-CC0.txt) and [`vendor/THREE-LICENSE.txt`](vendor/THREE-LICENSE.txt). All bundled models are **CC0 1.0 Public Domain** (KayKit by Kay Lousberg); Three.js is **MIT**.

## Copyright / Usage Notice
Original game code, combat systems, lighting/VFX, and Five Dynasties art curation remain **All Rights Reserved**. Published publicly solely for gameplay preview and portfolio/recruiting review. No commercial license is granted without explicit permission. Third-party CC0/MIT assets retain their original licenses.
