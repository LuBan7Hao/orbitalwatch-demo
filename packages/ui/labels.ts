import type { ManeuverStatus } from '@contracts/index';

export interface DisclaimerLabels {
  root: HTMLElement;
  postManeuverWarning: HTMLElement;
}

/** Centralized, always-visible demo disclaimers. */
export function createLabels(parent: HTMLElement): DisclaimerLabels {
  const root = document.createElement('div');
  root.className = 'ow-disclaimers';
  root.innerHTML = `
    <div class="ow-disclaimer-line">Frame: TEME (ECI) — Earth rotated by GMST</div>
    <div class="ow-disclaimer-line">Time: UTC only — no leap seconds / TAI / GPS offsets modeled</div>
    <div class="ow-disclaimer-line">Demo model: post-maneuver orbit is two-body + J2, not recomputed from TLE</div>
  `;
  parent.appendChild(root);

  const postManeuverWarning = document.createElement('div');
  postManeuverWarning.className = 'ow-post-warning';
  postManeuverWarning.textContent =
    '⚠ Current orbit is a demonstration model — not suitable for real operations';
  postManeuverWarning.style.display = 'none';
  parent.appendChild(postManeuverWarning);

  return { root, postManeuverWarning };
}

/** Show the extra warning only after a maneuver has completed. */
export function updatePostManeuverWarning(
  warning: HTMLElement,
  status: ManeuverStatus | undefined,
): void {
  warning.style.display = status === 'COMPLETED' ? 'block' : 'none';
}
