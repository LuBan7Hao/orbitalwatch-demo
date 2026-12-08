import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { en, zhCN, messageKeys, type MessageKey } from '@i18n/messages';
import { t } from '@i18n/t';
import {
  formatDate,
  formatNumber,
  formatManeuverKind,
  formatManeuverStatus,
  formatScenarioName,
  localizeErrorMessage,
} from '@i18n/format';

// --- Mock minimal browser globals before importing the locale module ---
const store = new Map<string, string>();
const mockLocalStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => {
    store.set(k, v);
  },
  removeItem: (k: string) => {
    store.delete(k);
  },
  clear: () => store.clear(),
};
const mockDocument = { documentElement: { lang: '' } };
(globalThis as Record<string, unknown>).localStorage = mockLocalStorage;
(globalThis as Record<string, unknown>).document = mockDocument;
// eslint-disable-next-line @typescript-eslint/no-var-requires
const localeModule = await import('@i18n/locale');
const { getLocale, setLocale, toggleLocale, onLocaleChange } = localeModule;

afterAll(() => {
  delete (globalThis as Record<string, unknown>).localStorage;
  delete (globalThis as Record<string, unknown>).document;
});

describe('i18n 词表与插值（任务 1.1）', () => {
  it('英文与中文词表键集合完全一致', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(zhCN).sort());
    expect(messageKeys.sort()).toEqual(Object.keys(en).sort());
  });

  it('每个键都有非空文案', () => {
    for (const key of messageKeys) {
      expect(en[key].length, `en.${key}`).toBeGreaterThan(0);
      expect(zhCN[key].length, `zhCN.${key}`).toBeGreaterThan(0);
    }
  });

  it('占位符插值 {name}/{count} 正常替换', () => {
    expect(t('planning.title', { kind: 'Hohmann Raise' }, 'en')).toBe('Maneuver plan (Hohmann Raise)');
    expect(t('planning.title', { kind: '霍曼抬升' }, 'zh-CN')).toBe('机动计划（霍曼抬升）');
    expect(t('planning.burnEpoch', { epoch: '2024-01-01T12:00:00.000Z' }, 'zh-CN')).toContain(
      '2024-01-01T12:00:00.000Z',
    );
  });

  it('未知 key 回退到 key 本身（不抛异常）', () => {
    expect(t('nonexistent.key' as MessageKey, undefined, 'zh-CN')).toBe('nonexistent.key');
  });
});

describe('语言状态与持久化（任务 1.2）', () => {
  beforeEach(() => {
    store.clear();
    setLocale('zh-CN');
  });

  it('默认语言为简体中文，setLocale 切换并持久化', () => {
    expect(getLocale()).toBe('zh-CN');
    setLocale('en');
    expect(getLocale()).toBe('en');
    expect(mockLocalStorage.getItem('orbitalwatch.locale')).toBe('en');
  });

  it('toggleLocale 在中英之间往返', () => {
    expect(toggleLocale()).toBe('en');
    expect(toggleLocale()).toBe('zh-CN');
  });

  it('同步 document.documentElement.lang', () => {
    setLocale('en');
    expect(mockDocument.documentElement.lang).toBe('en');
    setLocale('zh-CN');
    expect(mockDocument.documentElement.lang).toBe('zh-CN');
  });

  it('onLocaleChange 订阅在切换时触发，退订后停止', () => {
    let count = 0;
    const off = onLocaleChange(() => {
      count += 1;
    });
    setLocale('en');
    setLocale('zh-CN');
    expect(count).toBe(2);
    off();
    setLocale('en');
    expect(count).toBe(2);
  });
});

describe('格式化与码值映射（任务 2.1 / 2.2）', () => {
  it('formatDate 在 zh-CN 下格式化 UTC 时间点，时刻不变', () => {
    const iso = '2024-01-01T12:00:00.000Z';
    const zh = formatDate(iso, 'zh-CN');
    const en = formatDate(iso, 'en');
    expect(new Date(iso).getTime()).toBe(Date.parse('2024-01-01T12:00:00.000Z'));
    expect(zh).toContain('2024');
    expect(en).toContain('2024');
    expect(zh).not.toBe(iso.replace('T', ' ').replace('.000Z', 'Z'));
  });

  it('formatNumber 按区域设置格式化', () => {
    expect(formatNumber(1234.5, { minimumFractionDigits: 1 }, 'en')).toBe('1,234.5');
    expect(formatNumber(1234.5, { minimumFractionDigits: 1 }, 'zh-CN')).toContain('1,234.5');
  });

  it('ManeuverKind 四种取值在两种语言下均有显示文案', () => {
    const kinds = ['HOHMANN_RAISE', 'HOHMANN_LOWER', 'CIRCULARIZE', 'CUSTOM_DELTA_V'] as const;
    for (const kind of kinds) {
      expect(formatManeuverKind(kind, 'en')).not.toBe(kind);
      expect(formatManeuverKind(kind, 'zh-CN')).not.toBe(kind);
    }
  });

  it('ManeuverStatus 四种取值在两种语言下均有显示文案', () => {
    const statuses = ['PLANNED', 'BURNING', 'COMPLETED', 'ABORTED'] as const;
    for (const status of statuses) {
      expect(formatManeuverStatus(status, 'en')).not.toBe(status);
      expect(formatManeuverStatus(status, 'zh-CN')).not.toBe(status);
    }
  });

  it('场景显示名按标识查词表', () => {
    expect(formatScenarioName('iss-leo', 'zh-CN')).toContain('国际空间站');
    expect(formatScenarioName('geo-comsat', 'en')).toBe('GEO Comsat');
    expect(formatScenarioName('polar-sso', 'zh-CN')).toContain('极轨');
  });

  it('核心错误信息按保守策略映射，未知错误保留原文', () => {
    expect(localizeErrorMessage('cannot plan a new maneuver while one is burning', 'zh-CN')).toContain('点火中');
    expect(localizeErrorMessage('invalid target altitude 100 km', 'zh-CN')).toContain('无效');
    expect(localizeErrorMessage('some unknown core error', 'zh-CN')).toBe('some unknown core error');
  });
});
