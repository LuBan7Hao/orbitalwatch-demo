# orbit-3d-visualization Specification

## Purpose

Renders the Earth, satellite, orbit track, transfer segment, and burn arc in an interactive 3D scene so that orbit changes are visually understandable during a demonstration.

## Requirements

### Requirement: 3D scene rendering
The visualization SHALL display a textured Earth, a satellite model, and a continuous orbit line sampled from the propagated trajectory in a single WebGL scene.

#### Scenario: Scene initializes
- **WHEN** the demo page is opened
- **THEN** the scene shows the Earth, satellite, and orbit line without manual intervention

#### Scenario: Earth rotation basis
- **WHEN** the scene is rendered at an epoch
- **THEN** the Earth's orientation is derived from GMST so that the TEME satellite position stays consistent with the surface

### Requirement: Orbit redraw after maneuver
The visualization SHALL redraw the orbit line and satellite path when the active orbit changes, and SHALL show the transfer ellipse and burn arc during a maneuver.

#### Scenario: New orbit drawn
- **WHEN** a maneuver completes
- **THEN** the orbit line reflects the new post-maneuver trajectory and the satellite follows it

#### Scenario: Transfer visualization
- **WHEN** a maneuver is in the burning or coasting phase
- **THEN** the transfer ellipse and a marked burn arc are visible in the scene

### Requirement: Camera and scene interaction
The visualization SHALL provide camera presets and scenario-driven camera positioning, and SHALL allow the user to orbit and zoom the view.

#### Scenario: Camera preset applied
- **WHEN** a camera preset is selected
- **THEN** the view moves to the corresponding position focused on the Earth or satellite

#### Scenario: Scenario camera
- **WHEN** a preset scenario is loaded
- **THEN** the camera adopts that scenario's configured initial viewpoint

### Requirement: Visualization purity
The visualization SHALL NOT compute orbital mechanics itself and SHALL consume propagated states and sampled trajectories only.

#### Scenario: No local propagation
- **WHEN** a frame is rendered
- **THEN** satellite and orbit positions come from simulation data rather than from rendering-layer calculations
