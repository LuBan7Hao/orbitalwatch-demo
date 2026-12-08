# OrbitalWatch-Demo

A self-contained browser demo that propagates a satellite orbit with SGP4, visualizes it in 3D with Three.js, and animates a simplified Hohmann transfer. It is a **presentation / teaching aid**, not an operational tool.

## Run

Requires Node.js 22+ and npm.

```bash
npm install
npm run dev        # start the dev server, open the printed URL
```

Other commands:

```bash
npm run typecheck  # strict TypeScript check
npm test           # Vitest unit + regression suite
npm run build      # typecheck + production bundle into dist/
npm run preview    # serve the production bundle locally
```

## Use the demo

1. Pick a scenario in the **Scenario** dropdown (LEO / GEO / polar). This resets the clock, camera, and TLE-derived orbit.
2. Set **Speed** (1x–300x), press **Play**, and watch the satellite and ground-relative Earth rotation.
3. Enter a target altitude and press **Execute Hohmann Raise**. A planned maneuver shows Δv, burn duration, and propellant estimate; the transfer ellipse and burn arc appear during the burn.
4. Watch the satellite settle onto the new (higher) orbit. It does **not** snap back to the original TLE orbit.
5. **Reset to original TLE** or **Reset** returns to the starting state.

Mouse: drag to orbit the camera, wheel to zoom, or use the camera preset dropdown.

## Demo-level limitations (always shown in the UI)

- **Frame**: positions/velocities are in TEME (ECI); Earth is rotated by GMST for display. No ECI/J2000 vs TEME subtleties are hidden.
- **Time**: UTC only. No leap seconds, TAI, or GPS time offsets are modeled.
- **Post-maneuver orbit**: after a burn the orbit is a two-body + J2 Kepler model initialized from the maneuver result. It is **not** a new TLE, not SGP4, and is not suitable for real operations. An extra warning appears once a maneuver completes.
- **Maneuvers**: impulsive Hohmann raise only, with Isp 300 s and simple Tsiolkovsky propellant estimates. No finite burns, attitude dynamics, drag, third-body effects, or station keeping.
- **TLEs**: bundled TLEs are illustrative published-style examples; their epochs are not current.

## What is reusable for real GNC / digital-twin work

The layers are separated by one-way dependencies with a single composition root (`apps/web/main.ts`):

- `packages/contracts` — framework-neutral TypeScript contracts (state, clock, maneuver, scenario, telemetry).
- `packages/core` — TLE parsing/validation, SGP4 wrapper (satellite.js), GMST/frame helpers, Cartesian↔classical-element conversions, Kepler+J2 propagation, Hohmann analysis.
- `packages/sim` — simulation clock, propagator dispatcher, maneuver state machine, a controller seam (`gncs/controller.ts`) for plugging in real guidance logic, and telemetry snapshots.
- `packages/render` — Three.js scene, Earth/satellite models, orbit and transfer-line rendering, camera presets. Consumes data only; contains no orbital mechanics.
- `packages/ui` — control panel, telemetry HUD, and centralized disclaimers.
- `packages/scenarios` — declarative preset scenarios only (no logic).

A real system would replace the post-maneuver Kepler+J2 model with a high-fidelity propagator, supply fresh TLEs / state vectors, add a real controller behind the `Controller` interface, and model time scales properly. The contracts and separation of concerns are the transferable parts.
