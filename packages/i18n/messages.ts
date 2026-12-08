/** 界面文案词表：英文为基准键集合，中文按相同键集合镜像。代码路径与专业术语保留英文原文。 */

export const en = {
  'app.demo': 'Demo',
  'app.title': 'OrbitalWatch Demo',

  'action.play': '▶ Play',
  'action.pause': '⏸ Pause',
  'action.step': 'Step',
  'action.reset': 'Reset',
  'action.execute': 'Execute Hohmann Raise',
  'action.resetTLE': 'Reset to original TLE',

  'label.speed': 'Speed',
  'label.scenario': 'Scenario',
  'label.camera': 'Camera',
  'label.targetAltitude': 'Target altitude (km)',
  'label.language': 'Language',

  'rate.1': '1x',
  'rate.10': '10x',
  'rate.60': '60x',
  'rate.300': '300x',

  'camera.overview': 'Overview',
  'camera.topDown': 'Top-down',
  'camera.followSatellite': 'Follow',

  'locale.zh-CN': 'Chinese (Simplified)',
  'locale.en': 'English',

  'scenario.iss-leo': 'ISS — Low Earth Orbit',
  'scenario.geo-comsat': 'GEO Comsat',
  'scenario.polar-sso': 'Polar / SSO Earth Observer',

  'telemetry.epoch': 'UTC Epoch',
  'telemetry.altitude': 'Altitude (km)',
  'telemetry.speed': 'Speed (km/s)',
  'telemetry.apogee': 'Apogee (km)',
  'telemetry.perigee': 'Perigee (km)',
  'telemetry.mass': 'Mass (kg)',
  'telemetry.propellant': 'Propellant (kg)',

  'disclaimer.frame': 'Frame: TEME (ECI) — Earth rotated by GMST',
  'disclaimer.time': 'Time: UTC only — no leap seconds / TAI / GPS offsets modeled',
  'disclaimer.demoModel': 'Demo model: post-maneuver orbit is two-body + J2, not recomputed from TLE',
  'warning.postManeuver': '⚠ Current orbit is a demonstration model — not suitable for real operations',

  'planning.title': 'Maneuver plan ({kind})',
  'planning.burnEpoch': 'Burn epoch: {epoch}',
  'planning.deltaV': 'Δv total: {value} km/s',
  'planning.flightTime': 'Flight time: {value} s',
  'planning.propellant': 'Propellant estimate: {value} kg',
  'planning.status': 'Status: {status}',

  'maneuver.kind.HOHMANN_RAISE': 'Hohmann Raise',
  'maneuver.kind.HOHMANN_LOWER': 'Hohmann Lower',
  'maneuver.kind.CIRCULARIZE': 'Circularize',
  'maneuver.kind.CUSTOM_DELTA_V': 'Custom Δv',
  'maneuver.status.PLANNED': 'Planned',
  'maneuver.status.BURNING': 'Burning',
  'maneuver.status.COMPLETED': 'Completed',
  'maneuver.status.ABORTED': 'Aborted',

  'error.planningFailed': 'Maneuver planning failed: {message}',
  'error.nearCircular': 'Hohmann raise requires a near-circular orbit (e < 0.05), got e={e}',
  'error.invalidAltitude': 'invalid target altitude {value} km',
  'error.targetRadius': 'target radius {r2} km must exceed current semi-major axis {r1} km',
  'error.insufficientPropellant': 'insufficient propellant: need {need} kg, have {have} kg',
  'error.burning': 'cannot plan a new maneuver while one is burning',
  'error.noScenario': 'no scenario loaded',
} as const;

export type MessageKey = keyof typeof en;
export type Locale = 'en' | 'zh-CN';

/** 中文词表必须覆盖英文的键集合；多出或缺失的键都会在 typecheck 阶段报错。 */
export const zhCN: Record<MessageKey, string> = {
  'app.demo': '演示',
  'app.title': 'OrbitalWatch 演示',

  'action.play': '▶ 播放',
  'action.pause': '⏸ 暂停',
  'action.step': '单步',
  'action.reset': '重置',
  'action.execute': '执行霍曼抬升',
  'action.resetTLE': '恢复到原始 TLE',

  'label.speed': '速度',
  'label.scenario': '场景',
  'label.camera': '相机',
  'label.targetAltitude': '目标高度 (km)',
  'label.language': '语言',

  'rate.1': '1 倍',
  'rate.10': '10 倍',
  'rate.60': '60 倍',
  'rate.300': '300 倍',

  'camera.overview': '总览',
  'camera.topDown': '俯视',
  'camera.followSatellite': '跟随',

  'locale.zh-CN': '简体中文',
  'locale.en': '英文',

  'scenario.iss-leo': '国际空间站 — 近地轨道',
  'scenario.geo-comsat': '地球同步通信卫星',
  'scenario.polar-sso': '极轨 / 太阳同步对地观测',

  'telemetry.epoch': 'UTC 历元',
  'telemetry.altitude': '高度 (km)',
  'telemetry.speed': '速度 (km/s)',
  'telemetry.apogee': '远地点 (km)',
  'telemetry.perigee': '近地点 (km)',
  'telemetry.mass': '质量 (kg)',
  'telemetry.propellant': '推进剂 (kg)',

  'disclaimer.frame': '参考系：TEME（ECI）—— 地球按 GMST 旋转',
  'disclaimer.time': '时间：仅 UTC —— 未建模闰秒 / TAI / GPS 偏移',
  'disclaimer.demoModel': '演示模型：机动后轨道为二体 + J2 摄动，不由 TLE 重算',
  'warning.postManeuver': '⚠ 当前轨道为演示模型 —— 不适用于真实任务操作',

  'planning.title': '机动计划（{kind}）',
  'planning.burnEpoch': '点火历元：{epoch}',
  'planning.deltaV': '总 Δv：{value} km/s',
  'planning.flightTime': '飞行时间：{value} s',
  'planning.propellant': '推进剂估算：{value} kg',
  'planning.status': '状态：{status}',

  'maneuver.kind.HOHMANN_RAISE': '霍曼抬升',
  'maneuver.kind.HOHMANN_LOWER': '霍曼降轨',
  'maneuver.kind.CIRCULARIZE': '圆化',
  'maneuver.kind.CUSTOM_DELTA_V': '自定义 Δv',
  'maneuver.status.PLANNED': '已规划',
  'maneuver.status.BURNING': '点火中',
  'maneuver.status.COMPLETED': '已完成',
  'maneuver.status.ABORTED': '已中止',

  'error.planningFailed': '机动规划失败：{message}',
  'error.nearCircular': '霍曼抬升要求近圆轨道（e < 0.05），当前 e={e}',
  'error.invalidAltitude': '目标高度 {value} km 无效',
  'error.targetRadius': '目标轨道半径 {r2} km 必须大于当前半长轴 {r1} km',
  'error.insufficientPropellant': '推进剂不足：需要 {need} kg，现有 {have} kg',
  'error.burning': '机动点火中，无法规划新机动',
  'error.noScenario': '未加载场景',
};

export const dictionaries: Record<Locale, Record<MessageKey, string>> = {
  en: { ...en },
  'zh-CN': zhCN,
};

export const messageKeys = Object.keys(en) as MessageKey[];
