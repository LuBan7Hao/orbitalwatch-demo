# Tasks

## 1. 建立 i18n 域包与词表

- [x] 1.1 新增 `packages/i18n/` 目录及 `index.ts` 导出，实现双语词表（`en`/`zh-CN`，`as const`）、`t(key, params)` 占位符插值、缺 key 回退英文；通过单测验证键集合一致与 `{name}`/`{count}` 插值、回退行为（`npm test` 新增用例通过）。
- [x] 1.2 实现语言状态模块：当前语言、中英切换、`localStorage` 持久化、同步 `<html lang>`；通过单测验证切换与持久化（`npm test` 通过）。

## 2. 格式化与码值映射

- [x] 2.1 实现 `formatDate/formatNumber`，`Intl.DateTimeFormat` 显式指定 `timeZone: 'UTC'`，`Intl.NumberFormat` 按区域设置格式化；通过单测验证中文格式与 UTC 时间点不变（`npm test` 通过）。
- [x] 2.2 为 `ManeuverStatus`、`ManeuverKind` 建立按码值到词条的映射；通过单测验证各枚举值在两种语言下均有显示文案（`npm test` 通过）。

## 3. 改造 UI 层静态文案

- [x] 3.1 将 `packages/ui/panel.ts` 的标题、按钮、下拉标签与选项、目标高度标签、执行与重置按钮改为词表键；`setPlaying` 的 Play/Pause 切换也走词表；通过界面观察与 typecheck 验证（`npm run typecheck` 通过）。
- [x] 3.2 将规划面板 `showPlanning` 的复合文案改为插值模板，枚举值经码值映射；通过单测或界面验证中文语序与占位符完整（`npm test` 通过）。
- [x] 3.3 将 `packages/ui/telemetry.ts` 的字段名改为词表键，历元与数值改用格式化函数；通过单测验证字段名中文且数值与 UTC 语义不变（`npm test` 通过）。
- [x] 3.4 将 `packages/ui/labels.ts` 的免责声明与机动后警告改为词表键，并将与 `panel.ts` 重复定义的警告抽为单一词条；通过界面断言验证两处渲染一致（`npm test` 或 e2e 通过）。

## 4. 场景名、错误提示与装配入口

- [x] 4.1 将 `packages/scenarios/` 三个场景的显示名改为按标识查词表（或 `nameKey` 词条），保持 `id` 机器可读；通过界面验证下拉框无英文残留（`npm run typecheck` 通过）。
- [x] 4.2 将 `apps/web/main.ts` 的错误前缀 `Maneuver planning failed:` 改为词表插值，核心错误信息按保守策略处理（可映射者中文，其余保留原文并记录为已知限制）；通过界面观察与 typecheck 验证（`npm run typecheck` 通过）。
- [x] 4.3 在 `apps/web/index.html` 增加语言切换控件挂载点、修正 `<html lang>` 默认值与 `<title>`；在 `apps/web/main.ts` 接入切换与整页文案重绘入口，切换不影响仿真状态；通过界面验证即时切换且仿真继续运行（`npm run typecheck` 通过）。

## 5. 集成验证与回归

- [x] 5.1 运行 `npm test` 与 `npm run typecheck`，全部通过；扫描 `packages/ui/`、`apps/web/` 源码确认无硬编码英文用户文案（`npm test`、`npm run typecheck` 通过）。
- [x] 5.2 扩展 `tests/e2e_demo.py`：新增中英切换、切中文无硬编码英文、切回英文还原、日期按 zh-CN 且保持 UTC 的界面断言；运行验证全部通过，原有 `data-role` 定位与断言不回归（`python tests/e2e_demo.py` 通过）。

## Workflow follow-up

- 满足项目评审要求后归档该变更。
- 归档后校验生成的主规格与能力清单。
