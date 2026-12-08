# demo-control-panel Specification

## Purpose

Gives the presenter controls for time, maneuvers, and scenarios, plus always-visible telemetry and disclaimer labels that state the demo-level approximations honestly.

## Requirements

### Requirement: Telemetry display
The control panel SHALL display current UTC epoch, altitude, speed, apogee, perigee, mass, and remaining propellant from the simulation snapshot.

#### Scenario: Telemetry updates with time
- **WHEN** the simulation clock advances
- **THEN** the displayed telemetry values update to match the current snapshot

#### Scenario: Post-maneuver mass and propellant
- **WHEN** a maneuver completes
- **THEN** the displayed mass and propellant reflect the post-burn values

### Requirement: Time and maneuver controls
The control panel SHALL expose play/pause, speed selection, single-step, reset, a target-altitude input, a Hohmann execute button, and a reset-to-original-TLE button.

#### Scenario: Change speed
- **WHEN** the presenter selects a different speed multiplier
- **THEN** the simulation clock adopts that multiplier

#### Scenario: Execute Hohmann transfer
- **WHEN** the presenter enters a valid target altitude and clicks execute
- **THEN** the system plans and begins the Hohmann maneuver and shows its delta-V and propellant estimate

#### Scenario: Reset to original TLE
- **WHEN** the presenter clicks reset-to-original-TLE
- **THEN** the satellite returns to the initial TLE-defined orbit and the post-maneuver propagation source is cleared

### Requirement: Scenario switching
The control panel SHALL allow the presenter to load any bundled preset scenario and SHALL reset the clock and visualization to that scenario.

#### Scenario: Load a different scenario
- **WHEN** a preset scenario is selected
- **THEN** the simulation loads its TLE and epoch, the camera adopts its viewpoint, and the clock resets

### Requirement: Always-visible demo disclaimers
The control panel SHALL keep visible labels stating the coordinate frame, the UTC time basis without leap-second or TAI/GPS modeling, and that post-maneuver orbits are demo two-body/J2 models not recomputed from TLE.

#### Scenario: Disclaimers always present
- **WHEN** the demo is running in any state
- **THEN** the disclaimer labels are continuously visible and do not disappear after a maneuver

#### Scenario: Post-maneuver warning
- **WHEN** a maneuver has completed
- **THEN** the UI additionally indicates that the current orbit is a demonstration model not suitable for real operations
