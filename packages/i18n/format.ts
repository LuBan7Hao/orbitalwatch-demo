import type { ManeuverKind, ManeuverStatus } from '@contracts/index';
import { getLocale } from './locale';
import { t, type MessageKey } from './t';
import type { Locale } from './messages';

/** Format a UTC epoch with Intl; only presentation changes, the time instant does not. */
export function formatDate(iso: string, locale?: Locale): string {
  const active = locale ?? getLocale();
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const tag = active === 'zh-CN' ? 'zh-CN' : 'en-GB';
  return new Intl.DateTimeFormat(tag, {
    timeZone: 'UTC',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

/** Format a number with Intl.NumberFormat using the active locale. */
export function formatNumber(value: number, options?: Intl.NumberFormatOptions, locale?: Locale): string {
  const active = locale ?? getLocale();
  const tag = active === 'zh-CN' ? 'zh-CN' : 'en-US';
  return new Intl.NumberFormat(tag, options).format(value);
}

const KIND_KEYS: Record<ManeuverKind, MessageKey> = {
  HOHMANN_RAISE: 'maneuver.kind.HOHMANN_RAISE',
  HOHMANN_LOWER: 'maneuver.kind.HOHMANN_LOWER',
  CIRCULARIZE: 'maneuver.kind.CIRCULARIZE',
  CUSTOM_DELTA_V: 'maneuver.kind.CUSTOM_DELTA_V',
};

const STATUS_KEYS: Record<ManeuverStatus, MessageKey> = {
  PLANNED: 'maneuver.status.PLANNED',
  BURNING: 'maneuver.status.BURNING',
  COMPLETED: 'maneuver.status.COMPLETED',
  ABORTED: 'maneuver.status.ABORTED',
};

export function formatManeuverKind(kind: ManeuverKind, locale?: Locale): string {
  return t(KIND_KEYS[kind], undefined, locale);
}

export function formatManeuverStatus(status: ManeuverStatus, locale?: Locale): string {
  return t(STATUS_KEYS[status], undefined, locale);
}

export function formatScenarioName(id: string, locale?: Locale): string {
  const key = `scenario.${id}` as MessageKey;
  return t(key, undefined, locale);
}

/**
 * Conservative localization of core-layer error messages. Known messages are mapped
 * to dictionary entries; anything else is passed through verbatim (documented limitation).
 */
export function localizeErrorMessage(message: string, locale?: Locale): string {
  let match: RegExpMatchArray | null;
  if ((match = message.match(/^Hohmann raise requires a near-circular orbit \(e < 0\.05\), got e=(.+)$/))) {
    return t('error.nearCircular', { e: match[1] }, locale);
  }
  if ((match = message.match(/^invalid target altitude (.+) km$/))) {
    return t('error.invalidAltitude', { value: match[1] }, locale);
  }
  if ((match = message.match(/^target radius (.+) km must exceed current semi-major axis (.+) km$/))) {
    return t('error.targetRadius', { r2: match[1], r1: match[2] }, locale);
  }
  if ((match = message.match(/^insufficient propellant: need (.+) kg, have (.+) kg$/))) {
    return t('error.insufficientPropellant', { need: match[1], have: match[2] }, locale);
  }
  if (message === 'cannot plan a new maneuver while one is burning') {
    return t('error.burning', undefined, locale);
  }
  if (message === 'no scenario loaded') {
    return t('error.noScenario', undefined, locale);
  }
  return message;
}
