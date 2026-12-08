# 任务

## 1. 项目脚手架

- [x] 1.1 创建 monorepo 风格目录 `apps/web`、`packages/contracts`、`packages/core`、`packages/sim`、`packages/render`、`packages/ui`、`packages/scenarios`、`tests/core`、`public/textures/earth`、`docs`，并验证预期目录结构存在。
- [x] 1.2 添加 `package.json`，将 TypeScript、Vite、Three.js、satellite.js 与 Vitest 依赖锁定到明确版本，并加入 dev/build/test/typecheck 脚本，验证 `npm install` 成功完成。
- [x] 1.3 添加 TypeScript 与 Vite 配置文件，验证空源码树下 `npm run typecheck` 通过。

## 2. 共享契约

- [x] 2.1 在 `packages/contracts/frame.ts` 中定义 `Vec3` 与 `Frame`，并验证 typecheck 通过。
- [x] 2.2 按 design.md D6 在 `packages/contracts/` 中定义 `ClassicalElements`、`OrbitalState`、`Maneuver`、`SimClock`、`TelemetrySnapshot` 与 `ScenarioDescriptor`，并验证该包 typecheck 通过且其中没有 render 或 sim 的导入。

## 3. 轨道力学内核

- [x] 3.1 在 `packages/core/tle.ts` 中实现 `parseTLE`，加入校验和验证与描述性错误，并验证单元测试接受合法 TLE、拒绝畸形输入（覆盖 TLE 解析规格）。
- [x] 3.2 在 `packages/core/sgp4.ts` 中封装 `satellite.js`，将 TLE 传播到指定 UTC 历元，输出 TEME 位置（km）与速度（km/s），并验证公开的 SGP4 参考向量在容差内匹配（覆盖 SGP4 传播规格）。
- [x] 3.3 实现 `core/frames.ts` 的 GMST 计算与 `core/elements.ts` 中经典根数与 TEME 笛卡尔状态之间的转换，外加 Kepler+J2 长期传播，并验证往返测试通过（覆盖坐标基准规格）。
- [x] 3.4 在 `packages/core/maneuver.ts` 中实现霍曼转移计算，返回两个 Δv 幅值、转移椭圆、飞行时间与齐奥尔科夫斯基推进剂估算（Isp 300 s，g0 9.80665），并验证圆轨道升轨与非法目标两项测试（覆盖霍曼转移规格）。
- [x] 3.5 为每个传播状态添加 `source` 标记（`TLE_SGP4` / `POST_MANEUVER_KEPLER`），并验证任何来自机动后传播的状态都不会被标记为 TLE 派生（覆盖坐标/时间标注与机动后规格）。

## 4. 仿真时钟与 GNC

- [x] 4.1 在 `packages/sim/clock.ts` 中实现 `SimClock`，支持播放、暂停、可选倍速、单步与恢复到场景历元，并验证单元测试按规定推进与重置历元。
- [x] 4.2 在 `packages/sim/propagator.ts` 中实现传播分发器，将 `TLE_SGP4` 状态路由到 SGP4、`POST_MANEUVER_KEPLER` 状态路由到 Kepler+J2，并验证按 `source` 选择了正确路径。
- [x] 4.3 在 `packages/sim/maneuver-executor.ts` 中实现机动状态机，具备 planned/burning/completed/aborted 转换，并在计划历元施加 Δv，验证从计划到完成的测试产生新轨道且推进剂减少（覆盖机动生命周期与遥测规格）。
- [x] 4.4 在 `packages/sim/gncs/controller.ts` 中以可下发 Δv 指令的接口形式定义控制器缝，提供一个空操作桩实现，并验证演示在该桩就位时完整运行（覆盖 GNC 缝规格）。
- [x] 4.5 从仿真暴露 `TelemetrySnapshot`，验证快照的历元、状态、质量与推进剂同时钟及已完成点火一致（覆盖遥测显示规格）。

## 5. 3D 可视化

- [x] 5.1 在 `packages/render/scene.ts` 中构建 Three.js 场景，包含渲染器、相机、灯光、星空背景与尺寸自适应循环，并验证页面渲染空场景且无控制台错误。
- [x] 5.2 在 `packages/render/earth.ts` 中渲染带纹理、按 GMST 自转的地球球体，并验证纹理加载且旋转随历元变化。
- [x] 5.3 在 `packages/render/satellite.ts` 与 `packages/render/orbit-line.ts` 中根据仿真数据渲染卫星模型与采样轨道线，并验证输入轨迹变化时线随之更新（覆盖场景渲染与纯度规格）。
- [x] 5.4 在 `packages/render/burn-arc.ts` 中于机动期间渲染转移椭圆与点火弧段，并验证其在点火或滑行阶段出现、在完成后消失（覆盖轨道重绘规格）。
- [x] 5.5 在 `packages/render/camera.ts` 中加入相机预设与场景驱动的机位应用，并验证选择预设或加载场景时相机按配置移动（覆盖相机规格）。

## 6. UI 控制面板

- [x] 6.1 在 `packages/ui/panel.ts` 中构建控制面板布局，包含时间控制、倍速选择器、单步、重置、目标高度输入、执行按钮、恢复 TLE 按钮与场景选择器，并验证所有控件都存在于 DOM 中。
- [x] 6.2 在 `packages/ui/telemetry.ts` 中实现遥测 HUD，显示 UTC 历元、高度、速度、远地点、近地点、质量与推进剂，并验证数值随时钟推进及点火后更新（覆盖遥测显示规格）。
- [x] 6.3 在 `packages/ui/labels.ts` 中集中常驻演示免责标注，覆盖坐标系、仅 UTC 时间基准与机动后非 TLE 模型，并验证其在任意仿真状态下保持可见（覆盖免责标注规格）。
- [x] 6.4 在执行前显示机动计划详情（Δv、飞行时间、推进剂估算），并在完成后显示机动后警告，验证两者都在正确的生命周期阶段出现。
- [x] 6.5 将 UI 中的场景加载接线到重置时钟与相机并重载所选场景的 TLE，验证切换场景产生预期的起始状态（覆盖场景切换规格）。

## 7. 预设场景

- [x] 7.1 在 `packages/scenarios/iss-leo.ts` 中添加 LEO 场景，包含合法 TLE、初始 UTC 历元、相机机位、讲解要点、推荐机动、干质量与推进剂，并验证其 TLE 能被 `parseTLE` 解析。
- [x] 7.2 在 `packages/scenarios/geo-comsat.ts` 中添加 GEO 场景，字段要求相同，并验证其可解析且产生地球同步类轨道。
- [x] 7.3 添加一个可选的极轨/SSO 场景及 `packages/scenarios/index.ts` 中的场景索引，验证目录至少提供两个可加载场景（覆盖内置场景规格）。
- [x] 7.4 验证每个场景的 TLE 与历元可由核心回归测试直接导入，并验证数据文件不含可执行逻辑（覆盖场景纯度规格）。

## 8. 集成与验证

- [x] 8.1 在 `apps/web/main.ts` 中接线装配入口，使 UI 命令驱动仿真、仿真遥测驱动渲染器与 HUD，并验证应用能通过 `npm run build` 构建。
- [x] 8.2 在浏览器中端到端运行完整演示：打开页面、选择场景、以 60x 播放、执行霍曼升轨、观察转移弧段与新轨道，并验证无控制台错误、无弹回原轨道。
- [x] 8.3 一并运行 `npm run typecheck`、`npm test` 与 `npm run build`，验证全部通过后方可结束。
- [x] 8.4 编写简短的 `docs/README.md`，说明如何运行演示、其演示级限制以及哪些模块可复用于真实 GNC/数字孪生工作，并验证文档中的命令按字面可运行。
