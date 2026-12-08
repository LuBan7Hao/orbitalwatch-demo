# 设计

## 背景

动机见 `proposal.md`。仓库当前不包含任何应用代码（仅有 `LoopGoal/` 与 `MultiAgent/`），因此这是一个全新（greenfield）项目。作者为一人，MVP 预算 2–3 周。系统必须在懂行观众看来具备真实 OD/OC 分层架构的形态，同时保持为非业务演示：无真实遥测、无真实指令解析、无积分器级精度。

## 目标 / 非目标

**目标：**

- 可通过 `npm install && npm run dev` 运行的单页浏览器演示。
- 严格的单向依赖流：核心力学为纯 TypeScript，绝不导入渲染或 UI 代码。
- 可见、可讲解的霍曼转移，包含 计划 → 点火 → 滑行 → 新轨道 各阶段。
- 稳定的数据契约，未来替换为真实 GNC 控制器或数字孪生数据源时无需改动。
- 在界面上如实标注每一处演示级近似。

**非目标：**

- 真实测控站接口、真实遥控指令解析或真实飞行力学保真度。
- 有限推力螺旋变轨（仅提供接口缝）。
- 重新实现 SGP4（使用 `satellite.js`）。
- TAI/GPS/闰秒建模；仅使用 UTC。

## 决策

### D1：五层架构与单一装配入口

```
                     +-----------------------------+
                     |       scenarios/            |
                     |   预设场景（纯数据/配置）       |
                     +--------------+--------------+
                                    | ScenarioDescriptor
                                    v
 +------------------+        +-----------------------------+
 |   ui/panel       |  cmd   |        app/main.ts          |
 |   控制面板        | -----> |   装配层 / composition root  |
 |                  | <----- |   (唯一知道所有层的地方)       |
 +------------------+  state +------+----------+-----------+
                                 |          |          |
               cmd/state         |          |          | 注入场景
        +------------------------+          |          +----------+
        v                                   v                     v
 +------------------+  TrajectorySample[]  +------------------+  +---------+
 |  render/three    | <------------------- | sim/clock + gnc  |  |  core/  |
 |   3D 渲染         |                      | 仿真时钟与 GNC     |->| orbit   |
 | Earth/Sat/Line   |                      | Maneuver 状态机    |  | 力学内核|
 +------------------+                      +------------------+  +---------+
         ^                                          |                ^
         +------------------------------------------+----------------+
                     共享类型 contracts/*.ts (type-only, zero deps)
```

不变量：`core/` 不导入任何上层模块；`render/` 只消费仿真数据。`app/main.ts` 是唯一知晓所有层的地方。理由：符合观众预期的 OD/OC 分层，并使内核可单元测试、可在服务端复用。被否定的备选方案：把所有内容放进单个模块——上手最快，但无法满足"真实分层"要求，也阻塞复用。

### D2：机动可视化——预计算点火点 + 推力弧段（方案 b）

相比瞬时根数替换（a）与有限推力积分（c），选择方案 b。

| 维度 | (a) 瞬时替换 | (b) 点火点 + 弧段 | (c) 有限推力 |
|---|---|---|---|
| 演示效果 | 突兀，容易引发"瞬移"质疑 | 最佳：在哪里/何时/点多久，配合倒计时与高亮弧段 | 最真实但缓慢，不是"一键变轨" |
| 成本 | 0.5 天 | 2–3 天 | 1–2 周，另需积分器 |
| 保真度 | 低 | 中（脉冲近似 + 预计算转移 + J2） | 高 |
| GNC 复用 | 低（没有点火时刻/方向/时长概念） | 高（机动是一个计划：历元 + 方向 + 时长 + Δv） | 最高，但违反"精度不在范围内"这一约束 |

方案 (b) 适配 2–3 周预算，讲解效果最好，并产出一个真实控制器后续可以填充的 `Maneuver` 契约。方案 (a) 保留为内部 `instant` 调试路径，用于对照讲解。方案 (c) 明确推迟到 `sim/gncs/` 接口缝。

### D3：通过 satellite.js 实现 SGP4，机动后使用 Kepler+J2

在任何机动之前，传播使用 TEME 坐标系下的 `satellite.js` SGP4。点火之后，状态的 `source` 变为 `POST_MANEUVER_KEPLER`，传播改用二体模型加 J2 对升交点赤经与近地点幅角的长期项。理由：TLE 与特定历元绑定，施加 Δv 之后即失效；继续使用它会让卫星"弹回"旧轨道。"恢复原始 TLE"按钮可还原初始状态。被否定的备选方案：伪造新的"机动后 TLE"——不诚实，且会误导懂行观众。

### D4：仅使用 UTC 时间基准

所有历元均为 ISO 8601 UTC 字符串。不做 TAI/GPS 切换，不建模闰秒。有意不应用 TAI-UTC 与 GPS-UTC 偏移。界面显式声明这一点。理由：混用时间尺度会产生数十秒级误差，损害可信度；演示不需要这种保真度。

### D5：TEME 坐标系与 GMST 驱动的地球自转

SGP4 输出 TEME；场景按 GMST 渲染地球自转，使 TEME 位置与地表保持一致。星下点轨迹明确标注为示意。理由：避免把 TEME 向量当作 ECEF 处理时经典的"卫星相对地面漂移"伪影。

### D6：核心数据契约

```ts
// contracts/frame.ts
export type Frame = 'TEME' | 'ECI-J2000' | 'ECEF';
export type Vec3 = readonly [number, number, number];

// contracts/orbital-state.ts
export interface ClassicalElements {
  semiMajorAxisKm: number;
  eccentricity: number;
  inclinationDeg: number;
  raanDeg: number;
  argPerigeeDeg: number;
  trueAnomalyDeg: number;
}
export interface OrbitalState {
  satelliteId: string;
  epoch: string;            // ISO 8601 UTC
  frame: 'TEME';
  positionKm: Vec3;
  velocityKmS: Vec3;
  elements: ClassicalElements;
  massKg: number;
  propellantKg: number;
  source: 'TLE_SGP4' | 'POST_MANEUVER_KEPLER';
}

// contracts/maneuver.ts
export type ManeuverKind = 'HOHMANN_RAISE' | 'HOHMANN_LOWER'
                         | 'CIRCULARIZE' | 'CUSTOM_DELTA_V';
export type ManeuverStatus = 'PLANNED' | 'BURNING' | 'COMPLETED' | 'ABORTED';
export interface Maneuver {
  id: string;
  kind: ManeuverKind;
  burnEpoch: string;
  durationS: number;        // 0 = 脉冲近似
  deltaV: Vec3;
  deltaVMagnitudeKmS: number;
  propellantUsedKg: number; // 齐奥尔科夫斯基公式，Isp ~ 300 s，g0 = 9.80665
  transferOrbit?: ClassicalElements;
  targetOrbit?: ClassicalElements;
  status: ManeuverStatus;
}

// contracts/sim-clock.ts
export interface SimClock {
  epoch: string;
  rate: number;             // 每墙钟秒对应的仿真秒数
  playing: boolean;
  direction: 1 | -1;
  stepSeconds: number;
}

export interface TelemetrySnapshot {
  clock: SimClock;
  state: OrbitalState;
  activeManeuver?: Maneuver;
  altitudeKm: number;
  speedKmS: number;
}

export interface ScenarioDescriptor {
  id: string;
  name: string;
  tle: readonly [string, string];
  initialEpoch: string;
  cameraViewpoint: string;
  talkingPoints: readonly string[];
  recommendedManeuver: ManeuverKind;
  dryMassKg: number;
  initialPropellantKg: number;
}
```

### D7：目录布局与复用边界

```
orbitalwatch-demo/
├── apps/web/
├── packages/
│   ├── contracts/   # orbital-state, maneuver, sim-clock, scenario (type-only)
│   ├── core/        # tle, sgp4, frames, elements, maneuver
│   ├── sim/         # clock, propagator, maneuver-executor, gncs/ (stub)
│   ├── render/      # scene, earth, satellite, orbit-line, burn-arc
│   ├── ui/          # panel, telemetry, labels (免责标注集中于此)
│   └── scenarios/   # iss-leo, geo-comsat, polar-sso, index
├── public/textures/earth/
├── tests/core/
└── docs/
```

在真实 GNC/数字孪生集成中的复用：`contracts/*`、`core/*`、`sim/clock`、`sim/propagator` 与 `scenarios/*` 可直接复用；`sim/gncs/*` 是可替换的桩；`render/*` 与 `ui/telemetry` 可转变为监控看板；点火弧段动画、演示免责标注与"恢复 TLE"属于演示专属，应移除。

## 风险 / 权衡

- **坐标系混用（TEME / ECI-J2000 / ECEF）** → 场景固定为 TEME，地球按 GMST 旋转，星下点轨迹标注为示意；每个状态都显式保留坐标系字段。
- **时间尺度混用（UTC / TAI / GPS）** → 仅使用 UTC；在界面常驻标签声明未建模闰秒与各类偏移。
- **机动后 TLE 失效** → 点火后将传播源切换为 Kepler+J2；增加"恢复原始 TLE"按钮；在 UI 警告机动后轨道并非由 TLE 导出。
- **霍曼公式假设起始轨道近圆** → 标注该假设；对于椭圆起始轨道，禁用按钮并解释原因，或在 P1 中使用通用转移公式。
- **satellite.js API 漂移** → 锁定依赖版本，并将其封装在 `core/sgp4.ts` 之后，使上层永不直接调用它。
- **长轨道采样导致浏览器性能问题** → 每条轨道采样有界数量的点并复用 buffer geometry；在声称流畅之前用 metrics 检查验证。

## 迁移计划

对全新演示项目不适用。未来 GNC 集成：实现 `sim/gncs/controller.ts` 接口，让 `maneuver-executor` 消费控制器下发的 Δv 指令以替代预计算值；契约保持不变。

## 待决问题

没有会影响规格、方案或任务的问题。P1/P2 的次要美学选择（地球纹理来源、GLTF 卫星模型）推迟到实现阶段决定。
