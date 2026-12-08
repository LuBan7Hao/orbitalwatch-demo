# Design

## Context

See `proposal.md` for motivation. The repository currently contains no application code (only `LoopGoal/` and `MultiAgent/`), so this is a greenfield build. The author is one person with a 2-3 week MVP budget. The system must look like a real OD/OC layered architecture to a knowledgeable audience while remaining a non-operational demo: no real telemetry, no real command parsing, no integrator-grade precision.

## Goals / Non-Goals

**Goals:**

- Single-page browser demo that runs with `npm install && npm run dev`.
- Strict one-way dependency flow: core mechanics are pure TypeScript and never import rendering or UI code.
- A visible, explainable Hohmann transfer with plan -> burn -> coast -> new orbit stages.
- Stable data contracts that can survive a future swap to a real GNC controller or digital-twin data source.
- Honest on-screen labeling of every demo-level approximation.

**Non-Goals:**

- Real station interfaces, real telecommand parsing, or real flight dynamics fidelity.
- Finite-thrust spiral transfers (only an interface seam is provided).
- SGP4 reimplementation (use `satellite.js`).
- TAI/GPS/leap-second modeling; UTC only.

## Decisions

### D1: Five-layer architecture with a single composition root

```
                    +-----------------------------+
                    |       scenarios/            |
                    |   预设场景（纯数据/配置）       |
                    +--------------+--------------+
                                   | ScenarioDescriptor
                                   v
+------------------+        +-----------------------------+
|   ui/panel       |  cmd   |        app/main.ts          |
|   控制面板        | -----> |   装配层 / composition root  |
|                  | <----- |   (唯一知道所有层的地方)       |
+------------------+  state +------+----------+-----------+
                                |          |          |
              cmd/state         |          |          | 注入场景
       +------------------------+          |          +----------+
       v                                   v                     v
+------------------+  TrajectorySample[]  +------------------+  +---------+
|  render/three    | <------------------- | sim/clock + gnc  |  |  core/  |
|   3D 渲染         |                      | 仿真时钟与 GNC     |->| orbit   |
| Earth/Sat/Line   |                      | Maneuver 状态机    |  | 力学内核|
+------------------+                      +------------------+  +---------+
        ^                                          |                ^
        +------------------------------------------+----------------+
                    共享类型 contracts/*.ts (type-only, zero deps)
```

Invariant: `core/` imports nothing from upper layers; `render/` consumes simulation data only. `app/main.ts` is the only place that knows all layers. Rationale: matches the OD/OC layering the audience expects and makes the kernel unit-testable and reusable server-side. Alternative rejected: keep everything in a single module — fastest to start but fails the "real layering" requirement and blocks reuse.

### D2: Maneuver visualization — precomputed burn point + thrust arc (option b)

Chosen over instant element swap (a) and finite-thrust integration (c).

| Dimension | (a) Instant swap | (b) Burn point + arc | (c) Finite thrust |
|---|---|---|---|
| Demo effect | Abrupt, invites "teleport" questions | Best: where/when/how long to burn, countdown + highlighted arc | Most realistic but slow, not "one-click changes" |
| Cost | 0.5 day | 2-3 days | 1-2 weeks plus an integrator |
| Fidelity | Low | Medium (impulse approx + precomputed transfer + J2) | High |
| GNC reuse | Low (no burn time/direction/duration concepts) | High (maneuver is a plan: epoch + direction + duration + Δv) | Highest but violates precision-out-of-scope constraint |

Option (b) fits the 2-3 week budget, gives the best explanation story, and produces a `Maneuver` contract that a real controller can later fill in. Option (a) is retained as an internal `instant` debug path for side-by-side explanation. Option (c) is explicitly deferred to a `sim/gncs/` interface seam.

### D3: SGP4 via satellite.js, post-maneuver Kepler+J2

Before any maneuver, propagation uses `satellite.js` SGP4 in TEME. After a burn, the state's `source` becomes `POST_MANEUVER_KEPLER` and propagation uses two-body plus J2 secular drift on RAAN and argument of perigee. Rationale: a TLE is epoch-specific and invalid after Δv; continuing to use it makes the satellite snap back to the old orbit. A "reset to original TLE" button restores the initial state. Rejected alternative: fabricate a new "post-maneuver TLE" — dishonest and misleading to a knowledgeable audience.

### D4: UTC-only time basis

All epochs are ISO 8601 UTC strings. No TAI/GPS switching, no leap-second model. TAI-UTC and GPS-UTC offsets are deliberately not applied. The UI states this explicitly. Rationale: mixing time scales produces tens-of-seconds errors that undermine credibility; the demo does not need that fidelity.

### D5: TEME frame with GMST-driven Earth rotation

SGP4 outputs TEME; the scene renders the Earth rotating by GMST so TEME positions stay consistent with the surface. Ground track is explicitly labeled illustrative. Rationale: avoids the classic "satellite drifts relative to the ground" artifact of treating TEME vectors as ECEF.

### D6: Core data contracts

```ts
// contracts/frame.ts
export type Frame = 'TEME' | 'ECI-J2000' | 'ECEF';
export type Vec3 = readonly [number, number, number];

// contracts/orbital-state.ts
export interface ClassicalElements {
  semiMajorAxisKm: number;
  eccentricity: number;
  inclinationDeg: number;
  raanDeg: number;
  argPerigeeDeg: number;
  trueAnomalyDeg: number;
}
export interface OrbitalState {
  satelliteId: string;
  epoch: string;            // ISO 8601 UTC
  frame: 'TEME';
  positionKm: Vec3;
  velocityKmS: Vec3;
  elements: ClassicalElements;
  massKg: number;
  propellantKg: number;
  source: 'TLE_SGP4' | 'POST_MANEUVER_KEPLER';
}

// contracts/maneuver.ts
export type ManeuverKind = 'HOHMANN_RAISE' | 'HOHMANN_LOWER'
                         | 'CIRCULARIZE' | 'CUSTOM_DELTA_V';
export type ManeuverStatus = 'PLANNED' | 'BURNING' | 'COMPLETED' | 'ABORTED';
export interface Maneuver {
  id: string;
  kind: ManeuverKind;
  burnEpoch: string;
  durationS: number;        // 0 = impulsive approximation
  deltaV: Vec3;
  deltaVMagnitudeKmS: number;
  propellantUsedKg: number; // Tsiolkovsky, Isp ~ 300 s, g0 = 9.80665
  transferOrbit?: ClassicalElements;
  targetOrbit?: ClassicalElements;
  status: ManeuverStatus;
}

// contracts/sim-clock.ts
export interface SimClock {
  epoch: string;
  rate: number;             // sim seconds per wall-clock second
  playing: boolean;
  direction: 1 | -1;
  stepSeconds: number;
}

export interface TelemetrySnapshot {
  clock: SimClock;
  state: OrbitalState;
  activeManeuver?: Maneuver;
  altitudeKm: number;
  speedKmS: number;
}

export interface ScenarioDescriptor {
  id: string;
  name: string;
  tle: readonly [string, string];
  initialEpoch: string;
  cameraViewpoint: string;
  talkingPoints: readonly string[];
  recommendedManeuver: ManeuverKind;
  dryMassKg: number;
  initialPropellantKg: number;
}
```

### D7: Directory layout and reuse boundary

```
orbitalwatch-demo/
├── apps/web/
├── packages/
│   ├── contracts/   # orbital-state, maneuver, sim-clock, scenario (type-only)
│   ├── core/        # tle, sgp4, frames, elements, maneuver
│   ├── sim/         # clock, propagator, maneuver-executor, gncs/ (stub)
│   ├── render/      # scene, earth, satellite, orbit-line, burn-arc
│   ├── ui/          # panel, telemetry, labels (disclaimers centralized here)
│   └── scenarios/   # iss-leo, geo-comsat, polar-sso, index
├── public/textures/earth/
├── tests/core/
└── docs/
```

Reuse on real GNC/digital-twin integration: `contracts/*`, `core/*`, `sim/clock`, `sim/propagator`, and `scenarios/*` are directly reusable; `sim/gncs/*` is a replaceable stub; `render/*` and `ui/telemetry` can become a monitoring dashboard; burn-arc animation, demo disclaimers, and reset-to-TLE are demo-only and should be removed.

## Risks / Trade-offs

- **Coordinate-system mixing (TEME / ECI-J2000 / ECEF)** -> Fix the scene to TEME, rotate Earth by GMST, label ground track as illustrative; keep frame explicit on every state.
- **Time-scale mixing (UTC / TAI / GPS)** -> Use UTC only; add a permanent UI label stating leap seconds and offsets are not modeled.
- **TLE invalid after maneuver** -> Switch propagation source to Kepler+J2 after burn; add "reset to original TLE"; warn in UI that post-maneuver orbit is not TLE-derived.
- **Hohmann formula assumes near-circular start** -> Label the assumption; for elliptical starting orbits, disable the button and explain, or use the general transfer formula in P1.
- **satellite.js API drift** -> Pin the dependency version and wrap it behind `core/sgp4.ts` so upper layers never call it directly.
- **Browser performance with long orbit sampling** -> Sample a bounded number of points per orbit and reuse buffer geometry; verify with a metrics check before claiming smoothness.

## Migration Plan

Not applicable for a greenfield demo. Future GNC integration: implement the `sim/gncs/controller.ts` interface and have `maneuver-executor` consume controller-issued delta-V commands in place of precomputed ones; keep contracts unchanged.

## Open Questions

None that would change specs, approach, or tasks. Minor P1/P2 aesthetic choices (Earth texture source, GLTF satellite model) are deferred to implementation.
