import type { Maneuver } from '@contracts/index';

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
}

export function createPanel(parent: HTMLElement, cb: PanelCallbacks): ControlPanel {
  const root = document.createElement('div');
  root.className = 'ow-panel';
  root.innerHTML = `
    <h1>OrbitalWatch <small>Demo</small></h1>
    <div class="ow-section ow-time">
      <button data-role="play" type="button">▶ Play</button>
      <button data-role="step" type="button">Step</button>
      <button data-role="reset" type="button">Reset</button>
      <label>Speed <select data-role="rate">
        <option value="1">1x</option>
        <option value="10">10x</option>
        <option value="60" selected>60x</option>
        <option value="300">300x</option>
      </select></label>
    </div>
    <div class="ow-section">
      <label>Scenario <select data-role="scenario"></select></label>
      <label>Camera <select data-role="camera">
        <option value="overview">Overview</option>
        <option value="topDown">Top-down</option>
        <option value="followSatellite">Follow</option>
      </select></label>
    </div>
    <div class="ow-section">
      <label>Target altitude (km) <input data-role="altitude" type="number" value="800" min="200" step="50" /></label>
      <button data-role="execute" type="button">Execute Hohmann Raise</button>
      <button data-role="reset-tle" type="button">Reset to original TLE</button>
    </div>
    <div class="ow-error" data-role="error" style="display:none"></div>
    <div class="ow-planning" data-role="planning"></div>
    <div class="ow-post-warning" data-role="post-warning" style="display:none">⚠ Current orbit is a demonstration model — not suitable for real operations</div>
  `;
  parent.appendChild(root);

  const q = (role: string) => root.querySelector(`[data-role="${role}"]`) as HTMLElement;
  const playPause = q('play') as HTMLButtonElement;
  const step = q('step') as HTMLButtonElement;
  const reset = q('reset') as HTMLButtonElement;
  const rate = q('rate') as HTMLSelectElement;
  const targetAltitude = q('altitude') as HTMLInputElement;
  const execute = q('execute') as HTMLButtonElement;
  const resetTLE = q('reset-tle') as HTMLButtonElement;
  const scenario = q('scenario') as HTMLSelectElement;
  const camera = q('camera') as HTMLSelectElement;
  const planning = q('planning');
  const postWarning = q('post-warning');
  const errorBox = q('error');

  playPause.addEventListener('click', cb.onPlayPause);
  step.addEventListener('click', cb.onStep);
  reset.addEventListener('click', cb.onReset);
  rate.addEventListener('change', () => cb.onRate(Number(rate.value)));
  execute.addEventListener('click', () => cb.onExecute(Number(targetAltitude.value)));
  resetTLE.addEventListener('click', cb.onResetTLE);
  scenario.addEventListener('change', () => cb.onScenario(scenario.value));
  camera.addEventListener('change', () => cb.onCamera(camera.value));

  return {
    root,
    playPause,
    rate,
    step,
    reset,
    targetAltitude,
    execute,
    resetTLE,
    scenario,
    planning,
    postWarning,
    setPlaying(playing) {
      playPause.textContent = playing ? '⏸ Pause' : '▶ Play';
    },
    showPlanning(maneuver) {
      if (!maneuver) {
        planning.textContent = '';
        return;
      }
      planning.innerHTML = `
        <strong>Maneuver plan (${maneuver.kind})</strong>
        <div>Burn epoch: ${maneuver.burnEpoch}</div>
        <div>Δv total: ${maneuver.deltaVMagnitudeKmS.toFixed(4)} km/s</div>
        <div>Flight time: ${maneuver.durationS.toFixed(0)} s burn</div>
        <div>Propellant estimate: ${maneuver.propellantUsedKg.toFixed(2)} kg</div>
        <div>Status: ${maneuver.status}</div>
      `;
    },
    showError(message) {
      errorBox.style.display = message ? 'block' : 'none';
      errorBox.textContent = message ?? '';
    },
    setScenarios(scenarios) {
      scenario.innerHTML = scenarios
        .map((s) => `<option value="${s.id}">${s.name}</option>`)
        .join('');
    },
  };
}
