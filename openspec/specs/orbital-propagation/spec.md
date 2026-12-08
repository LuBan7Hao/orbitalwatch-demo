# orbital-propagation Specification

## Purpose

Provides the pure-TypeScript orbital mechanics kernel that parses TLEs, propagates satellite states with SGP4 or a Kepler+J2 demo model, and computes Hohmann transfer parameters with no dependency on any rendering layer.

## Requirements

### Requirement: TLE parsing
The kernel SHALL parse a two-line TLE into classical orbital elements and a UTC epoch, and SHALL reject malformed input with a descriptive error rather than producing silent garbage.

#### Scenario: Valid TLE parsed
- **WHEN** a valid two-line TLE string is submitted to the parser
- **THEN** the kernel returns the six classical elements and the epoch as an ISO 8601 UTC string

#### Scenario: Malformed TLE rejected
- **WHEN** a TLE with an invalid checksum or wrong line count is submitted
- **THEN** the kernel returns an error identifying the offending line and does not emit a state

### Requirement: SGP4 propagation
The kernel SHALL propagate a parsed TLE to any requested epoch and SHALL return position in km and velocity in km/s expressed in TEME (ECI) frame.

#### Scenario: Propagate to target epoch
- **WHEN** a parsed TLE and a target UTC epoch are given
- **THEN** the kernel returns a state whose position and velocity are TEME vectors at that epoch

#### Scenario: Standard vector consistency
- **WHEN** a known reference TLE is propagated to a reference epoch
- **THEN** the resulting position and velocity match the published SGP4 test vector within the documented tolerance

### Requirement: Demonstration propagation after a maneuver
After a maneuver, the kernel SHALL propagate the new orbit with a two-body model plus J2 secular drift, and SHALL NOT re-propagate using the original TLE.

#### Scenario: Post-maneuver state source
- **WHEN** a maneuver has completed and a later epoch is requested
- **THEN** the returned state is marked with a post-maneuver source and is derived from Kepler+J2 propagation

#### Scenario: No snap-back to original orbit
- **WHEN** time advances well past a completed maneuver
- **THEN** the satellite position does not return to the original TLE-defined trajectory

### Requirement: Hohmann transfer computation
The kernel SHALL compute the two impulsive delta-V magnitudes, transfer ellipse, flight time, and propellant usage for a Hohmann transfer from the current orbit to a target altitude, using a rocket-equation estimate with a documented specific impulse.

#### Scenario: Raise from circular orbit
- **WHEN** a near-circular starting orbit and a higher target altitude are given
- **THEN** the kernel returns two delta-V values, a transfer ellipse, a flight time, and a propellant mass estimate

#### Scenario: Invalid target rejected
- **WHEN** the target altitude is below the starting orbit's perigee or otherwise non-physical
- **THEN** the kernel returns a validation error instead of a delta-V

### Requirement: Coordinate and time basis labeling
Every propagated state SHALL explicitly declare its reference frame and its time basis as UTC, and SHALL NOT silently mix TEME, J2000, or ECEF coordinates.

#### Scenario: Frame declared on output
- **WHEN** any state is produced by the kernel
- **THEN** the state includes an explicit frame field set to TEME and an epoch expressed in UTC

#### Scenario: No hidden time-scale conversion
- **WHEN** a UTC epoch is supplied for propagation
- **THEN** propagation uses that UTC value without applying undisclosed TAI or GPS offsets
