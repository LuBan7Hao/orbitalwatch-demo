# Tasks

## 1. Project Scaffolding

- [x] 1.1 Create the monorepo-style directories `apps/web`, `packages/contracts`, `packages/core`, `packages/sim`, `packages/render`, `packages/ui`, `packages/scenarios`, `tests/core`, `public/textures/earth`, `docs`, and verify the expected folder structure exists.
- [x] 1.2 Add `package.json` with TypeScript, Vite, Three.js, satellite.js, and Vitest dependencies pinned to explicit versions, plus dev/build/test/typecheck scripts, and verify `npm install` completes successfully.
- [x] 1.3 Add TypeScript and Vite configuration files and verify `npm run typecheck` passes on an empty source tree.

## 2. Shared Contracts

- [x] 2.1 Define `Vec3` and `Frame` in `packages/contracts/frame.ts` and verify typecheck passes.
- [x] 2.2 Define `ClassicalElements`, `OrbitalState`, `Maneuver`, `SimClock`, `TelemetrySnapshot`, and `ScenarioDescriptor` in `packages/contracts/` per design.md D6, and verify typecheck passes with no render or sim imports in that package.

## 3. Orbital Mechanics Core

- [x] 3.1 Implement `parseTLE` in `packages/core/tle.ts` with checksum validation and descriptive errors, and verify unit tests accept a valid TLE and reject malformed input (covers TLE parsing spec).
- [x] 3.2 Wrap `satellite.js` behind `packages/core/sgp4.ts` to propagate a TLE to a UTC epoch into TEME position (km) and velocity (km/s), and verify a published SGP4 reference vector matches within tolerance (covers SGP4 propagation spec).
- [x] 3.3 Implement `core/frames.ts` GMST computation and `core/elements.ts` conversions between classical elements and TEME Cartesian state, plus Kepler+J2 secular propagation, and verify round-trip tests pass (covers coordinate basis spec).
- [x] 3.4 Implement Hohmann transfer computation in `packages/core/maneuver.ts` returning both delta-V magnitudes, transfer ellipse, flight time, and Tsiolkovsky propellant estimate (Isp 300 s, g0 9.80665), and verify tests for a circular raise and an invalid target (covers Hohmann transfer spec).
- [x] 3.5 Add `source` labeling (`TLE_SGP4` / `POST_MANEUVER_KEPLER`) to every propagated state and verify no state from post-maneuver propagation is marked as TLE-derived (covers frame/time labeling and post-maneuver spec).

## 4. Simulation Clock and GNC

- [x] 4.1 Implement `SimClock` in `packages/sim/clock.ts` with play, pause, selectable rates, single-step, and reset to scenario epoch, and verify unit tests advance and reset the epoch as specified.
- [x] 4.2 Implement a propagator dispatcher in `packages/sim/propagator.ts` that routes `TLE_SGP4` states to SGP4 and `POST_MANEUVER_KEPLER` states to Kepler+J2, and verify the correct path is chosen per source.
- [x] 4.3 Implement the maneuver state machine in `packages/sim/maneuver-executor.ts` with planned/burning/completed/aborted transitions and delta-V application at the planned epoch, and verify a plan-to-completion test produces a new orbit and reduced propellant (covers maneuver lifecycle and telemetry spec).
- [x] 4.4 Define the controller seam in `packages/sim/gncs/controller.ts` as an interface that can supply delta-V commands, provide a stub no-op implementation, and verify the demo runs fully with the stub in place (covers GNC seam spec).
- [x] 4.5 Expose `TelemetrySnapshot` from the simulation and verify a snapshot's epoch, state, mass, and propellant match the clock and completed burns (covers telemetry display spec).

## 5. 3D Visualization

- [x] 5.1 Build the Three.js scene in `packages/render/scene.ts` with renderer, camera, lighting, star background, and a resize loop, and verify the page renders an empty scene without console errors.
- [x] 5.2 Render an Earth sphere with a texture and GMST-driven rotation in `packages/render/earth.ts`, and verify the texture loads and the rotation changes with epoch.
- [x] 5.3 Render a satellite model and a sampled orbit line from simulation data in `packages/render/satellite.ts` and `packages/render/orbit-line.ts`, and verify the line updates when the fed trajectory changes (covers scene rendering and purity spec).
- [x] 5.4 Render the transfer ellipse and burn arc during a maneuver in `packages/render/burn-arc.ts`, and verify they appear when a maneuver is burning or coasting and disappear after completion (covers orbit redraw spec).
- [x] 5.5 Add camera presets and scenario-driven viewpoint application in `packages/render/camera.ts`, and verify selecting a preset or loading a scenario moves the camera as configured (covers camera spec).

## 6. UI Control Panel

- [x] 6.1 Build the control panel layout in `packages/ui/panel.ts` with time controls, speed selector, step, reset, target-altitude input, execute button, reset-to-TLE button, and scenario selector, and verify all controls are present in the DOM.
- [x] 6.2 Implement the telemetry HUD in `packages/ui/telemetry.ts` displaying UTC epoch, altitude, speed, apogee, perigee, mass, and propellant, and verify values update as the clock advances and after a burn (covers telemetry display spec).
- [x] 6.3 Centralize always-visible demo disclaimers in `packages/ui/labels.ts` covering coordinate frame, UTC-only time basis, and post-maneuver non-TLE model, and verify they remain visible in every simulation state (covers disclaimers spec).
- [x] 6.4 Show maneuver planning details (delta-V, flight time, propellant estimate) before execution and a post-maneuver warning after completion, and verify both appear at the correct lifecycle stages.
- [x] 6.5 Wire scenario loading in the UI to reset the clock and camera and reload the selected scenario's TLE, and verify switching scenarios produces the expected starting state (covers scenario switching spec).

## 7. Preset Scenarios

- [x] 7.1 Add the LEO scenario in `packages/scenarios/iss-leo.ts` with a valid TLE, initial UTC epoch, camera viewpoint, talking points, recommended maneuver, dry mass, and propellant, and verify its TLE parses via `parseTLE`.
- [x] 7.2 Add the GEO scenario in `packages/scenarios/geo-comsat.ts` with the same required fields, and verify it parses and yields a geostationary-class orbit.
- [x] 7.3 Add an optional polar/SSO scenario and a scenario index in `packages/scenarios/index.ts`, and verify the catalogue exposes at least two loadable scenarios (covers bundled scenarios spec).
- [x] 7.4 Verify each scenario's TLE and epoch can be imported directly by a core regression test, and verify the data files contain no executable logic (covers scenario purity spec).

## 8. Integration and Verification

- [x] 8.1 Wire the composition root in `apps/web/main.ts` so UI commands drive the simulation and simulation telemetry drives the renderer and HUD, and verify the app builds with `npm run build`.
- [x] 8.2 Run the full demo end-to-end in a browser: open page, select a scenario, play at 60x, execute a Hohmann raise, observe transfer arc and new orbit, and verify no console errors and no snap-back to the original orbit.
- [x] 8.3 Run `npm run typecheck`, `npm test`, and `npm run build` together and verify all pass before finishing.
- [x] 8.4 Write a short `docs/README.md` explaining how to run the demo, its demo-level limitations, and which modules are reusable for real GNC/digital-twin work, and verify the documented commands run as written.
