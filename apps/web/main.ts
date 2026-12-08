import { Simulation } from '@sim/simulation';
import { RenderView } from '@render/view';
import { getScenario, defaultScenario, SCENARIOS } from '@scenarios/index';
import {
  createPanel,
  createTelemetryHUD,
  createLabels,
  updatePostManeuverWarning,
  UI_CSS,
  t,
  getLocale,
  toggleLocale,
  onLocaleChange,
  localizeErrorMessage,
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
      const raw = err instanceof Error ? err.message : String(err);
      panel.showError(t('error.planningFailed', { message: localizeErrorMessage(raw) }));
      console.warn('Maneuver planning failed:', raw);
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

// Language switch — mounted in the document body, outside #app so it survives re-renders.
const langButton = document.createElement('button');
langButton.type = 'button';
langButton.className = 'ow-lang-switch';
langButton.setAttribute('data-role', 'locale');
document.body.appendChild(langButton);

function renderLangButton(): void {
  const next = getLocale() === 'zh-CN' ? 'en' : 'zh-CN';
  langButton.textContent = t(`locale.${next}` as Parameters<typeof t>[0]);
  langButton.title = t('label.language');
}
renderLangButton();
langButton.addEventListener('click', () => {
  toggleLocale();
});

// All static UI text is re-rendered on locale change; simulation state is untouched.
onLocaleChange(() => {
  renderLangButton();
  panel.rerender();
  hud.rerender();
  labels.rerender();
  panel.setPlaying(sim.clock.playing);
  panel.setPostWarningVisible(snapActiveCompleted());
  refresh();
});

function snapActiveCompleted(): boolean {
  return sim.snapshot().activeManeuver?.status === 'COMPLETED';
}

function refresh(): void {
  const snap = sim.snapshot();
  hud.update(snap);
  panel.showPlanning(snap.activeManeuver);
  const completed = snap.activeManeuver?.status === 'COMPLETED';
  updatePostManeuverWarning(labels.postManeuverWarning, snap.activeManeuver?.status);
  labels.setWarningVisible(completed);
  panel.setPostWarningVisible(completed);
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
      locale: () => string;
      setLocale: (locale: 'zh-CN' | 'en') => void;
    };
  }
}
window.__orbitalwatch = {
  sim,
  scenarioId: () => currentScenarioId,
  snapshot: () => sim.snapshot(),
  locale: () => getLocale(),
  setLocale: (loc) => {
    // Route through the same toggle path so listeners fire.
    if (loc !== getLocale()) toggleLocale();
  },
};
