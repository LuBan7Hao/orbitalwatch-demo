import type { TelemetrySnapshot } from '@contracts/index';

const FIELDS = [
  ['epoch', 'UTC Epoch'],
  ['altitude', 'Altitude (km)'],
  ['speed', 'Speed (km/s)'],
  ['apogee', 'Apogee (km)'],
  ['perigee', 'Perigee (km)'],
  ['mass', 'Mass (kg)'],
  ['propellant', 'Propellant (kg)'],
] as const;

export interface TelemetryHUD {
  root: HTMLElement;
  update(snapshot: TelemetrySnapshot): void;
}

export function createTelemetryHUD(parent: HTMLElement): TelemetryHUD {
  const root = document.createElement('div');
  root.className = 'ow-telemetry';
  root.innerHTML = FIELDS.map(([key, label]) =>
    `<div class="ow-tel-row"><span class="ow-tel-label">${label}</span><span class="ow-tel-value" data-field="${key}">—</span></div>`,
  ).join('');
  parent.appendChild(root);

  const values = new Map<string, HTMLElement>();
  for (const [key] of FIELDS) {
    values.set(key, root.querySelector(`[data-field="${key}"]`) as HTMLElement);
  }

  return {
    root,
    update(snapshot) {
      const { state } = snapshot;
      const a = state.elements.semiMajorAxisKm;
      const e = state.elements.eccentricity;
      values.get('epoch')!.textContent = snapshot.clock.epoch.replace('T', ' ').replace('.000Z', 'Z');
      values.get('altitude')!.textContent = snapshot.altitudeKm.toFixed(1);
      values.get('speed')!.textContent = snapshot.speedKmS.toFixed(4);
      values.get('apogee')!.textContent = (a * (1 + e) - 6378.137).toFixed(1);
      values.get('perigee')!.textContent = (a * (1 - e) - 6378.137).toFixed(1);
      values.get('mass')!.textContent = state.massKg.toFixed(2);
      values.get('propellant')!.textContent = state.propellantKg.toFixed(2);
    },
  };
}
