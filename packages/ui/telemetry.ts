import type { TelemetrySnapshot } from '@contracts/index';
import { t, formatDate, formatNumber, type MessageKey } from '@i18n/index';

const FIELDS = [
  ['epoch', 'telemetry.epoch'],
  ['altitude', 'telemetry.altitude'],
  ['speed', 'telemetry.speed'],
  ['apogee', 'telemetry.apogee'],
  ['perigee', 'telemetry.perigee'],
  ['mass', 'telemetry.mass'],
  ['propellant', 'telemetry.propellant'],
] as const satisfies readonly (readonly [string, MessageKey])[];

export interface TelemetryHUD {
  root: HTMLElement;
  update(snapshot: TelemetrySnapshot): void;
  rerender(): void;
}

export function createTelemetryHUD(parent: HTMLElement): TelemetryHUD {
  const root = document.createElement('div');
  root.className = 'ow-telemetry';
  parent.appendChild(root);

  let lastSnapshot: TelemetrySnapshot | undefined;

  function renderStatic(): void {
    root.innerHTML = FIELDS.map(
      ([key, labelKey]) =>
        `<div class="ow-tel-row"><span class="ow-tel-label">${t(labelKey)}</span><span class="ow-tel-value" data-field="${key}">—</span></div>`,
    ).join('');
  }

  renderStatic();

  function apply(snapshot: TelemetrySnapshot): void {
    const { state } = snapshot;
    const a = state.elements.semiMajorAxisKm;
    const e = state.elements.eccentricity;
    const n2 = (value: number) => formatNumber(value, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const n1 = (value: number) => formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const n4 = (value: number) => formatNumber(value, { minimumFractionDigits: 4, maximumFractionDigits: 4 });
    root.querySelector('[data-field="epoch"]')!.textContent = formatDate(snapshot.clock.epoch);
    root.querySelector('[data-field="altitude"]')!.textContent = n1(snapshot.altitudeKm);
    root.querySelector('[data-field="speed"]')!.textContent = n4(snapshot.speedKmS);
    root.querySelector('[data-field="apogee"]')!.textContent = n1(a * (1 + e) - 6378.137);
    root.querySelector('[data-field="perigee"]')!.textContent = n1(a * (1 - e) - 6378.137);
    root.querySelector('[data-field="mass"]')!.textContent = n2(state.massKg);
    root.querySelector('[data-field="propellant"]')!.textContent = n2(state.propellantKg);
  }

  return {
    root,
    update(snapshot) {
      lastSnapshot = snapshot;
      apply(snapshot);
    },
    rerender() {
      renderStatic();
      if (lastSnapshot) apply(lastSnapshot);
    },
  };
}
