import type { Maneuver } from '@contracts/index';
import {
  t,
  formatManeuverKind,
  formatManeuverStatus,
  formatScenarioName,
  type MessageKey,
} from '@i18n/index';

export interface PanelCallbacks {
  onPlayPause(): void;
  onRate(rate: number): void;
  onStep(): void;
  onReset(): void;
  onExecute(targetAltitudeKm: number): void;
  onResetTLE(): void;
  onScenario(id: string): void;
  onCamera(preset: string): void;
}

export interface ControlPanel {
  root: HTMLElement;
  playPause: HTMLButtonElement;
  rate: HTMLSelectElement;
  step: HTMLButtonElement;
  reset: HTMLButtonElement;
  targetAltitude: HTMLInputElement;
  execute: HTMLButtonElement;
  resetTLE: HTMLButtonElement;
  scenario: HTMLSelectElement;
  planning: HTMLElement;
  postWarning: HTMLElement;
  setPlaying(playing: boolean): void;
  showPlanning(maneuver: Maneuver | undefined): void;
  showError(message: string | undefined): void;
  setScenarios(scenarios: readonly { id: string; name: string }[]): void;
  setPostWarningVisible(visible: boolean): void;
  /** Re-render every static label in the current language. */
  rerender(): void;
}

const TIME_BUTTONS = [
  ['play', 'action.play'],
  ['step', 'action.step'],
  ['reset', 'action.reset'],
] as const;

const RATES = ['1', '10', '60', '300'] as const;
const CAMERAS = [
  ['overview', 'camera.overview'],
  ['topDown', 'camera.topDown'],
  ['followSatellite', 'camera.followSatellite'],
] as const;

function rateKey(rate: string): MessageKey {
  return `rate.${rate}` as MessageKey;
}

export function createPanel(parent: HTMLElement, cb: PanelCallbacks): ControlPanel {
  const root = document.createElement('div');
  root.className = 'ow-panel';
  parent.appendChild(root);

  const q = (role: string) => root.querySelector(`[data-role="${role}"]`) as HTMLElement;

  let playing = false;
  let planning: Maneuver | undefined;
  let errorMessage: string | undefined;
  let scenarios: readonly { id: string; name: string }[] = [];

  function renderStatic(): void {
    root.innerHTML = `
      <h1>${t('app.title')}</h1>
      <div class="ow-section ow-time">
        ${TIME_BUTTONS.map(([role, key]) => `<button data-role="${role}" type="button">${t(key)}</button>`).join('')}
        <label>${t('label.speed')} <select data-role="rate">
          ${RATES.map((rate) => `<option value="${rate}"${rate === '60' ? ' selected' : ''}>${t(rateKey(rate))}</option>`).join('')}
        </select></label>
      </div>
      <div class="ow-section">
        <label>${t('label.scenario')} <select data-role="scenario"></select></label>
        <label>${t('label.camera')} <select data-role="camera">
          ${CAMERAS.map(([value, key]) => `<option value="${value}">${t(key)}</option>`).join('')}
        </select></label>
      </div>
      <div class="ow-section">
        <label>${t('label.targetAltitude')} <input data-role="altitude" type="number" value="800" min="200" step="50" /></label>
        <button data-role="execute" type="button">${t('action.execute')}</button>
        <button data-role="reset-tle" type="button">${t('action.resetTLE')}</button>
      </div>
      <div class="ow-error" data-role="error" style="display:none"></div>
      <div class="ow-planning" data-role="planning"></div>
      <div class="ow-post-warning" data-role="post-warning" style="display:none">${t('warning.postManeuver')}</div>
    `;
    bindEvents();
    applyPlaying();
    applyScenarios();
    applyPlanning();
    applyError();
    // Preserve the visible warning state across a re-render.
    (q('post-warning') as HTMLElement).style.display = warningVisible ? 'block' : 'none';
  }

  function bindEvents(): void {
    q('play').addEventListener('click', cb.onPlayPause);
    q('step').addEventListener('click', cb.onStep);
    q('reset').addEventListener('click', cb.onReset);
    (q('rate') as HTMLSelectElement).addEventListener('change', () =>
      cb.onRate(Number((q('rate') as HTMLSelectElement).value)),
    );
    (q('execute') as HTMLButtonElement).addEventListener('click', () =>
      cb.onExecute(Number((q('altitude') as HTMLInputElement).value)),
    );
    q('reset-tle').addEventListener('click', cb.onResetTLE);
    (q('scenario') as HTMLSelectElement).addEventListener('change', () =>
      cb.onScenario((q('scenario') as HTMLSelectElement).value),
    );
    (q('camera') as HTMLSelectElement).addEventListener('change', () =>
      cb.onCamera((q('camera') as HTMLSelectElement).value),
    );
  }

  let warningVisible = false;

  function applyPlaying(): void {
    (q('play') as HTMLElement).textContent = playing ? t('action.pause') : t('action.play');
  }

  function applyScenarios(): void {
    const select = q('scenario') as HTMLSelectElement;
    const previous = select.value;
    select.innerHTML = scenarios
      .map((s) => `<option value="${s.id}">${formatScenarioName(s.id)}</option>`)
      .join('');
    if (previous && scenarios.some((s) => s.id === previous)) select.value = previous;
  }

  function applyPlanning(): void {
    const box = q('planning') as HTMLElement;
    if (!planning) {
      box.textContent = '';
      return;
    }
    box.innerHTML = `
      <strong>${t('planning.title', { kind: formatManeuverKind(planning.kind) })}</strong>
      <div>${t('planning.burnEpoch', { epoch: planning.burnEpoch })}</div>
      <div>${t('planning.deltaV', { value: planning.deltaVMagnitudeKmS.toFixed(4) })}</div>
      <div>${t('planning.flightTime', { value: planning.durationS.toFixed(0) })}</div>
      <div>${t('planning.propellant', { value: planning.propellantUsedKg.toFixed(2) })}</div>
      <div>${t('planning.status', { status: formatManeuverStatus(planning.status) })}</div>
    `;
  }

  function applyError(): void {
    const box = q('error') as HTMLElement;
    box.style.display = errorMessage ? 'block' : 'none';
    box.textContent = errorMessage ?? '';
  }

  renderStatic();

  return {
    root,
    playPause: q('play') as HTMLButtonElement,
    rate: q('rate') as HTMLSelectElement,
    step: q('step') as HTMLButtonElement,
    reset: q('reset') as HTMLButtonElement,
    targetAltitude: q('altitude') as HTMLInputElement,
    execute: q('execute') as HTMLButtonElement,
    resetTLE: q('reset-tle') as HTMLButtonElement,
    scenario: q('scenario') as HTMLSelectElement,
    planning: q('planning'),
    postWarning: q('post-warning'),
    setPlaying(value) {
      playing = value;
      applyPlaying();
    },
    showPlanning(maneuver) {
      planning = maneuver;
      applyPlanning();
    },
    showError(message) {
      errorMessage = message;
      applyError();
    },
    setScenarios(list) {
      scenarios = list;
      applyScenarios();
    },
    rerender() {
      const rateValue = (q('rate') as HTMLSelectElement).value;
      const altitudeValue = (q('altitude') as HTMLInputElement).value;
      const cameraValue = (q('camera') as HTMLSelectElement).value;
      renderStatic();
      (q('rate') as HTMLSelectElement).value = rateValue;
      (q('altitude') as HTMLInputElement).value = altitudeValue;
      (q('camera') as HTMLSelectElement).value = cameraValue;
    },
    // expose a setter so main.ts can sync the warning visibility without reaching into DOM
    setPostWarningVisible(visible: boolean) {
      warningVisible = visible;
      const el = q('post-warning') as HTMLElement;
      if (el) el.style.display = visible ? 'block' : 'none';
    },
  };
}
