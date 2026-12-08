import type { ClassicalElements } from '@contracts/orbital-state';

export interface ParsedTLE {
  line1: string;
  line2: string;
  satelliteId: string;
  epoch: string;
  elements: ClassicalElements;
}

export class TLEParseError extends Error {
  constructor(message: string) {
    super(`TLE parse error: ${message}`);
    this.name = 'TLEParseError';
  }
}

function checksum(line: string): number {
  let sum = 0;
  for (let i = 0; i < 68; i += 1) {
    const ch = line[i];
    if (ch === '1' || ch === '-') sum += 1;
    else if (ch >= '0' && ch <= '9') sum += Number(ch);
  }
  return sum % 10;
}

function validateLine(line: string, lineNumber: 1 | 2): void {
  if (line.length < 69) {
    throw new TLEParseError(`line ${lineNumber} is too short (expected >= 69 chars, got ${line.length})`);
  }
  const expectedPrefix = lineNumber === 1 ? '1 ' : '2 ';
  if (!line.startsWith(expectedPrefix)) {
    throw new TLEParseError(`line ${lineNumber} does not start with '${expectedPrefix.trim()}'`);
  }
  const stored = Number(line[68]);
  const computed = checksum(line);
  if (!Number.isInteger(stored) || stored !== computed) {
    throw new TLEParseError(
      `line ${lineNumber} checksum mismatch (stored ${line[68]}, computed ${computed})`,
    );
  }
}

function parseEpoch(line1: string): string {
  // TLE epoch format: YYDDD.DDDDDDDD (columns 19-32)
  const field = line1.slice(18, 32).trim();
  const match = /^(\d{2})(\d{3})(\.\d+)?$/.exec(field);
  if (!match) throw new TLEParseError(`invalid epoch field '${field}'`);
  const yy = Number(match[1]);
  const year = yy < 57 ? 2000 + yy : 1900 + yy;
  const doy = Number(match[2] + (match[3] ?? ''));
  if (doy < 1 || doy >= 367) throw new TLEParseError(`invalid day-of-year ${doy}`);
  const date = new Date(Date.UTC(year, 0, 1));
  date.setUTCDate(Math.floor(doy));
  const frac = doy - Math.floor(doy);
  date.setUTCSeconds(Math.round(frac * 86400));
  return date.toISOString();
}

/**
 * Parse a two-line TLE string into classical elements + UTC epoch.
 * Accepts either a single string with two/three lines or a tuple of two lines.
 */
export function parseTLE(input: string | readonly [string, string]): ParsedTLE {
  const lines = typeof input === 'string'
    ? input.split(/\r?\n/).map((l) => l.trimEnd()).filter((l) => l.length > 0)
    : [...input];

  if (lines.length < 2) {
    throw new TLEParseError(`expected two lines, got ${lines.length}`);
  }
  // Drop an optional title line ("ISS (ZARYA)").
  let pair = lines;
  if (!lines[0].startsWith('1 ')) pair = lines.slice(-2);
  const [line1, line2] = pair;

  validateLine(line1, 1);
  validateLine(line2, 2);

  const satelliteId = line1.slice(2, 7).trim() || line2.slice(2, 7).trim();
  const epoch = parseEpoch(line1);

  const eccentricity = Number(`0.${line2.slice(26, 33).trim()}`);
  const inclinationDeg = Number(line2.slice(8, 16).trim());
  const raanDeg = Number(line2.slice(17, 25).trim());
  const argPerigeeDeg = Number(line2.slice(34, 42).trim());
  const meanAnomalyDeg = Number(line2.slice(43, 51).trim());
  const meanMotionRevPerDay = Number(line2.slice(52, 63).trim());

  for (const [name, value] of Object.entries({
    eccentricity,
    inclinationDeg,
    raanDeg,
    argPerigeeDeg,
    meanAnomalyDeg,
    meanMotionRevPerDay,
  })) {
    if (!Number.isFinite(value)) throw new TLEParseError(`invalid numeric field ${name}`);
  }

  // Mean anomaly -> approximate true anomaly (good enough for display).
  const M = (meanAnomalyDeg * Math.PI) / 180;
  const E = M + eccentricity * Math.sin(M) * (1 + eccentricity * Math.cos(M));
  const trueAnomalyDeg = (
    (2 * Math.atan2(
      Math.sqrt(1 + eccentricity) * Math.sin(E / 2),
      Math.sqrt(1 - eccentricity) * Math.cos(E / 2),
    ) * 180) / Math.PI
  );

  // mean motion (rev/day) -> semi-major axis from Kepler's third law.
  const nRadS = (meanMotionRevPerDay * 2 * Math.PI) / 86400;
  const mu = 398600.4418;
  const semiMajorAxisKm = Math.cbrt(mu / (nRadS * nRadS));

  return {
    line1,
    line2,
    satelliteId,
    epoch,
    elements: {
      semiMajorAxisKm,
      eccentricity,
      inclinationDeg,
      raanDeg,
      argPerigeeDeg,
      trueAnomalyDeg,
    },
  };
}
