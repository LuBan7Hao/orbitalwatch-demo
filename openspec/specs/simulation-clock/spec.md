# simulation-clock 规格

## Purpose

驱动演示的仿真时间并管理机动生命周期，使时间控制、机动规划与执行状态集中化，并对 UI 与渲染器可见。

## Requirements

### Requirement: 时间控制
仿真时钟 SHALL 支持播放、暂停、可选倍速、单步以及重置到场景历元。

#### Scenario: 播放与暂停
- **WHEN** 用户播放或暂停时钟
- **THEN** 时钟的播放状态相应改变，且所报告的历元仅在播放时推进

#### Scenario: 倍速
- **WHEN** 选定某个速度倍率
- **THEN** 仿真秒数以该倍率的实时秒数推进

#### Scenario: 单步
- **WHEN** 用户在暂停状态下请求单步
- **THEN** 历元按配置的步长前进一步，且不进入播放状态

#### Scenario: 重置
- **WHEN** 用户重置时钟
- **THEN** 历元回到场景的初始历元且播放停止

### Requirement: 机动生命周期
仿真 SHALL 跟踪机动经历 planned、burning、completed 与 aborted 状态，并 SHALL 在计划的点火历元施加 Δv。

#### Scenario: 规划机动
- **WHEN** 以目标高度与点火历元规划霍曼机动
- **THEN** 机动进入 planned 状态并暴露其 Δv、飞行时间与推进剂估算

#### Scenario: 执行点火
- **WHEN** 播放中仿真时间到达计划的点火历元
- **THEN** 机动转为 burning，持续时长过后转为 completed，且卫星状态使用机动后轨道

#### Scenario: 中止机动
- **WHEN** planned 或 burning 的机动被中止
- **THEN** 不再施加 Δv，且机动记录 aborted 状态

### Requirement: 遥测快照
仿真 SHALL 暴露只读快照，包含当前时钟、卫星状态、活动机动、高度、速度、质量与剩余推进剂，供下游消费者使用。

#### Scenario: 快照反映当前状态
- **WHEN** 消费者在某时刻请求遥测快照
- **THEN** 快照的历元与时钟一致，且其状态反映该历元的传播结果

#### Scenario: 点火后推进剂减少
- **WHEN** 机动完成
- **THEN** 快照的剩余推进剂按该机动的估算用量减少，质量相应更新

### Requirement: GNC 接缝
仿真 SHALL 定义一个控制接口，使未来的制导与控制实现可提供 Δv 指令，而无需修改时钟或遥测契约。

#### Scenario: 控制器边界存在
- **WHEN** 提供实现所定义接口的控制器
- **THEN** 仿真可用其 Δv 指令替代预设计算的机动，且不改变消费者

#### Scenario: 演示无控制器也能运行
- **WHEN** 未提供外部控制器
- **THEN** 仿真使用预设计算的机动并保持完整功能
