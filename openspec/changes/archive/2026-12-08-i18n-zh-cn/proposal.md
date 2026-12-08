# Proposal

## Why

当前 Web 演示界面的所有用户可见文案（面板按钮、表单标签、遥测字段名、免责声明、警告、错误提示、场景名称）均以英文硬编码在组件中。目标用户为国内客户与领导，全英文界面影响演示时的理解与沟通，因此需要一套界面中文化方案，同时保留中英切换以便对外演示与回归对照。

## What Changes

- 新增 `packages/i18n/` 轻量国际化域包：中英双语词表、`t(key, params)` 占位符插值、`Intl.*` 日期与数字格式化、当前语言状态与 `localStorage` 持久化，并同步更新 `<html lang>`。
- 将 `packages/ui/`（`panel.ts`、`telemetry.ts`、`labels.ts`）中的静态英文文案改为按词条键解析；播放/暂停等命令式切换文案、规划面板的复合文案、重复定义的机动后警告统一走词表。
- 场景显示名改为按场景标识查词表，避免下拉框残留英文。
- 机动状态、机动类型等枚举值由直接渲染改为按码值映射到词表；核心层错误信息在界面侧以稳定错误码映射为中文，无法映射时保留原文并记录为已知限制。
- 新增界面语言切换控件（默认简体中文），切换后即时重绘所有已渲染文案，并持久化用户选择。
- 明确不纳入范围：不改轨道力学内核与 3D 渲染逻辑、不翻译代码注释、不改动数值计算与轨道语义。

## Capabilities

### New Capabilities

- `ui-i18n`: 界面文案的多语言能力与行为，涵盖默认语言、语言切换与持久化、占位符插值、日期与数字本地化，以及动态内容与枚举码值的处理规则。

### Modified Capabilities

- `demo-control-panel`: 面板标题、控件标签、遥测字段名、免责声明与警告的文案需按当前语言解析，不再固定为英文；新增对应的本地化行为要求。

## Impact

- 代码：`packages/i18n/`（新增）、`packages/ui/panel.ts`、`packages/ui/telemetry.ts`、`packages/ui/labels.ts`、`packages/ui/index.ts`、`packages/scenarios/` 三个场景定义、`apps/web/main.ts`、`apps/web/index.html`。
- 依赖：不新增 npm 依赖；采用原生自研方案（项目为原生 DOM，无 React/Vue），仅使用 `Intl.*` 与浏览器 `localStorage`。
- 规格：新增 `ui-i18n` 能力规格；为 `demo-control-panel` 增加本地化相关 delta。
- 测试：补充键完整性、占位符插值、语言切换与持久化、日期本地化用例；既有 `tests/e2e_demo.py` 基于 `data-role` 定位，需保持通过。
