# demo-scenarios Specification

## Purpose

Defines the bundled scenario data that lets a presenter one-click load a realistic starting orbit and that serves as deterministic input for regression tests.

## Requirements

### Requirement: Bundled scenarios
The system SHALL ship at least two preset scenarios, one low-Earth-orbit example and one geostationary example, each containing a TLE, initial epoch, camera viewpoint, talking points, and a recommended maneuver.

#### Scenario: Scenario catalogue available
- **WHEN** the demo starts
- **THEN** at least the LEO and GEO scenarios are selectable

#### Scenario: Scenario fields complete
- **WHEN** any bundled scenario is inspected
- **THEN** it contains a valid TLE, an initial UTC epoch, a camera viewpoint, talking points, and a recommended maneuver

### Requirement: Scenario data purity
Scenarios SHALL be declarative data only, with no embedded simulation or rendering logic.

#### Scenario: Data-only scenario
- **WHEN** a scenario is loaded
- **THEN** it supplies configuration values only and does not execute code

#### Scenario: Reusable as test input
- **WHEN** a core regression test needs a known starting state
- **THEN** the scenario's TLE and epoch can be used directly as that input
