# Proposal

## Why

客户与领导需要一个可在浏览器中直接打开、点几下按钮就能讲解"卫星如何变轨"的演示系统，用于售前讲解和内部科普。它不是上星软件，但工程分层必须真实反映轨道确定与控制（OD/OC）系统的结构，以便后续接入真实 GNC 算法或数字孪生时不必推倒重来。当前仓库没有该演示系统，需要从零搭建一个一人 2-3 周可完成 MVP 的绿色field项目。

## What Changes

- 新建 TypeScript + Vite + Three.js 前端工程，浏览器打开单页即可运行。
- 建立五层单向依赖架构：轨道力学内核（纯 TS）/ 仿真时钟与 GNC / 3D 渲染 / UI 控制面板 / 预设场景，内核零渲染依赖。
- 引入 `satellite.js` 封装 TLE 解析与 SGP4 传播，输出 TEME 坐标系下的 ECI 位置/速度；不自行实现 SGP4。
- 实现可播放/暂停/多倍速/单步/重置的仿真时钟，并按当前时钟实时采样轨道。
- 实现霍曼转移机动：选择目标高度 → 显示 Δv 与推进剂估算 → 执行 → 转移椭圆与点火弧段可视化 → 新轨道重绘 → 卫星沿新轨道运行。
- 机动完成后将传播源从 SGP4 显式切换为二体 + J2 长期项的演示模型，避免"弹回原 TLE"失真。
- 全链路统一使用 UTC 时间并在 UI 标注演示级近似（未建模闰秒/TAI/GPS 偏移、坐标系、机动后非 TLE）。
- 内置至少 LEO 与 GEO 两个预设场景与常驻免责标注。
- 明确不做：真实测控站接入、真实遥控指令解析、积分器级高精度传播、有限推力渐变更轨实现（仅预留接口缝）。

## Capabilities

### New Capabilities

- `orbital-propagation`: 轨道力学内核的 TLE 解析、SGP4/Kepler+J2 传播、坐标与时间基准处理，以及霍曼转移 Δv 与推进剂计算。
- `simulation-clock`: 仿真时钟与 GNC 状态机，驱动时间推进、机动计划/执行/完成状态转换，并对外提供遥测快照。
- `orbit-3d-visualization`: 3D 场景渲染地球、卫星、轨道线、转移段与点火弧段，响应相机与场景切换。
- `demo-control-panel`: UI 控制面板与常驻演示级免责标注，提供时间倍速、机动按钮、遥测 HUD 与场景切换。
- `demo-scenarios`: 预设场景数据（TLE、历元、相机机位、讲解要点、推荐机动），可一键加载并作为回归测试输入。

### Modified Capabilities

无（仓库当前没有已有 OpenSpec 能力规格）。

## Impact

- 新增工程目录：`apps/web`、`packages/{contracts,core,sim,render,ui,scenarios}`、`tests/core`、`docs`、`public/textures/earth`。
- 新增依赖：TypeScript、Vite、Three.js、satellite.js、Vitest（测试）。
- 数据契约集中在 `packages/contracts`：`OrbitalState`、`Maneuver`、`SimClock`、`TelemetrySnapshot`、`ScenarioDescriptor`，为后续 GNC/数字孪生提供稳定边界。
- 无现有代码、API 或系统被修改；本变更仅新增文件。
