import type { ManeuverStatus } from '@contracts/index';
import { t, type MessageKey } from '@i18n/index';

export interface DisclaimerLabels {
  root: HTMLElement;
  postManeuverWarning: HTMLElement;
  rerender(): void;
  setWarningVisible(visible: boolean): void;
}

const DISCLAIMER_KEYS: readonly MessageKey[] = [
  'disclaimer.frame',
  'disclaimer.time',
  'disclaimer.demoModel',
];

/** Centralized, always-visible demo disclaimers. */
export function createLabels(parent: HTMLElement): DisclaimerLabels {
  const root = document.createElement('div');
  root.className = 'ow-disclaimers';
  parent.appendChild(root);

  let warningVisible = false;

  function render(): void {
    root.innerHTML = DISCLAIMER_KEYS.map(
      (key) => `<div class="ow-disclaimer-line">${t(key)}</div>`,
    ).join('');
  }

  render();

  const postManeuverWarning = document.createElement('div');
  postManeuverWarning.className = 'ow-post-warning';
  postManeuverWarning.textContent = t('warning.postManeuver');
  postManeuverWarning.style.display = 'none';
  parent.appendChild(postManeuverWarning);

  return {
    root,
    postManeuverWarning,
    rerender() {
      render();
      postManeuverWarning.textContent = t('warning.postManeuver');
      postManeuverWarning.style.display = warningVisible ? 'block' : 'none';
    },
    // used by caller to remember visibility before rerender
    setWarningVisible(visible: boolean) {
      warningVisible = visible;
      postManeuverWarning.style.display = visible ? 'block' : 'none';
    },
  };
}

/** Show the extra warning only after a maneuver has completed. */
export function updatePostManeuverWarning(
  warning: HTMLElement,
  status: ManeuverStatus | undefined,
): void {
  warning.style.display = status === 'COMPLETED' ? 'block' : 'none';
}
