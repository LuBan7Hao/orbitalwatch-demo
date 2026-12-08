import { Simulation } from '@sim/simulation';
import { RenderView } from '@render/view';
import { getScenario, defaultScenario, SCENARIOS } from '@scenarios/index';
import {
  createPanel,
  createTelemetryHUD,
  createLabels,
  updatePostManeuverWarning,
  UI_CSS,
} from '@ui/index';

const app = document.getElementById('app')!;
app.innerHTML = `
  <style>${UI_CSS}</style>
  <div id="viewport" style="position:fixed;inset:0;"></div>
  <div id="overlay"></div>
`;

const viewport = document.getElementById('viewport')!;
const overlay = document.getElementById('overlay')!;

const sim = new Simulation(defaultScenario());
const view = new RenderView(viewport);
const hud = createTelemetryHUD(overlay);
const labels = createLabels(overlay);

let currentScenarioId = defaultScenario().id;

const panel = createPanel(overlay, {
  onPlayPause() {
    if (sim.clock.playing) sim.clock.pause();
    else sim.clock.play();
    panel.setPlaying(sim.clock.playing);
  },
  onRate(rate) {
    sim.clock.setRate(rate);
  },
  onStep() {
    sim.step();
    refresh();
  },
  onReset() {
    sim.resetToTLE();
    sim.clock.setRate(Number(panel.rate.value));
    panel.setPlaying(sim.clock.playing);
    panel.showPlanning(undefined);
    panel.showError(undefined);
    refresh();
  },
  onExecute(targetAltitudeKm) {
    try {
      const maneuver = sim.planHohmann(targetAltitudeKm);
      panel.showError(undefined);
      panel.showPlanning(maneuver);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      panel.showError(`Maneuver planning failed: ${message}`);
      console.warn('Maneuver planning failed:', message);
    }
    refresh();
  },
  onResetTLE() {
    sim.resetToTLE();
    panel.showPlanning(undefined);
    panel.showError(undefined);
    refresh();
  },
  onScenario(id) {
    const scenario = getScenario(id);
    if (!scenario) return;
    currentScenarioId = id;
    sim.loadScenario(scenario);
    sim.clock.setRate(Number(panel.rate.value));
    view.applyViewpoint(scenario.cameraViewpoint);
    panel.setPlaying(sim.clock.playing);
    panel.showPlanning(undefined);
    panel.showError(undefined);
    refresh();
  },
  onCamera(preset) {
    view.applyViewpoint(preset);
  },
});

panel.setScenarios(SCENARIOS.map((s) => ({ id: s.id, name: s.name })));
sim.clock.setRate(Number(panel.rate.value));
view.applyViewpoint(defaultScenario().cameraViewpoint);

function refresh(): void {
  const snap = sim.snapshot();
  hud.update(snap);
  panel.showPlanning(snap.activeManeuver);
  updatePostManeuverWarning(labels.postManeuverWarning, snap.activeManeuver?.status);
  // Keep the panel warning in sync too.
  panel.postWarning.style.display = snap.activeManeuver?.status === 'COMPLETED' ? 'block' : 'none';
  view.update(snap, sim);
}

let lastFrame = performance.now();
function frame(now: number): void {
  const wallDelta = (now - lastFrame) / 1000;
  lastFrame = now;
  if (sim.clock.playing) {
    sim.tick(wallDelta);
  }
  refresh();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

refresh();

// Expose a tiny debug hook for end-to-end verification in the browser.
declare global {
  interface Window {
    __orbitalwatch?: {
      sim: Simulation;
      scenarioId: () => string;
      snapshot: () => ReturnType<Simulation['snapshot']>;
    };
  }
}
window.__orbitalwatch = {
  sim,
  scenarioId: () => currentScenarioId,
  snapshot: () => sim.snapshot(),
};
