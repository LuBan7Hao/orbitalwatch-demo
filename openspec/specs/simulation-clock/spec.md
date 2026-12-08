# simulation-clock Specification

## Purpose

Drives the demo's simulation time and owns the maneuver lifecycle so that time controls, maneuver planning, and execution state are centralized and visible to the UI and renderer.

## Requirements

### Requirement: Time control
The simulation clock SHALL support play, pause, selectable speed multipliers, single-step, and reset to the scenario epoch.

#### Scenario: Play and pause
- **WHEN** the user plays or pauses the clock
- **THEN** the clock's playing state changes accordingly and the reported epoch advances only while playing

#### Scenario: Speed multiplier
- **WHEN** a speed multiplier is selected
- **THEN** simulated seconds advance at that multiple of wall-clock seconds

#### Scenario: Single step
- **WHEN** the user requests a single step while paused
- **THEN** the epoch advances by the configured step size without entering playing state

#### Scenario: Reset
- **WHEN** the user resets the clock
- **THEN** the epoch returns to the scenario's initial epoch and playback stops

### Requirement: Maneuver lifecycle
The simulation SHALL track a maneuver through planned, burning, completed, and aborted states and SHALL apply the delta-V at the planned burn epoch.

#### Scenario: Plan a maneuver
- **WHEN** a Hohmann maneuver is planned with a target altitude and burn epoch
- **THEN** the maneuver enters the planned state and exposes its delta-V, flight time, and propellant estimate

#### Scenario: Execute burn
- **WHEN** simulated time reaches the planned burn epoch while playing
- **THEN** the maneuver transitions to burning, then to completed after its duration elapses, and the satellite state uses the post-maneuver orbit

#### Scenario: Abort a maneuver
- **WHEN** a planned or burning maneuver is aborted
- **THEN** no further delta-V is applied and the maneuver records an aborted state

### Requirement: Telemetry snapshot
The simulation SHALL expose a read-only snapshot containing the current clock, satellite state, active maneuver, altitude, speed, mass, and remaining propellant for downstream consumers.

#### Scenario: Snapshot reflects current state
- **WHEN** a consumer requests a telemetry snapshot at a given instant
- **THEN** the snapshot's epoch matches the clock and its state reflects propagation at that epoch

#### Scenario: Propellant decreases after burn
- **WHEN** a maneuver completes
- **THEN** the snapshot's remaining propellant is reduced by the maneuver's estimated usage and mass is updated accordingly

### Requirement: GNC seam
The simulation SHALL define a controller interface through which a future guidance and control implementation can supply delta-V commands, without requiring changes to the clock or telemetry contracts.

#### Scenario: Controller boundary exists
- **WHEN** a controller implementing the defined interface is provided
- **THEN** the simulation can consume its delta-V command in place of a precomputed maneuver without altering consumers

#### Scenario: Demo runs without controller
- **WHEN** no external controller is provided
- **THEN** the simulation uses precomputed maneuvers and remains fully functional
