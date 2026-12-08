# orbital-propagation 规格

## Purpose

提供纯 TypeScript 的轨道力学内核，解析 TLE、使用 SGP4 或 Kepler+J2 演示模型传播卫星状态，并计算霍曼转移参数，且不依赖任何渲染层。

## Requirements

### Requirement: TLE 解析
内核 SHALL 将两行 TLE 解析为经典轨道根数与 UTC 历元，并 SHALL 以描述性错误拒绝畸形输入，而不是静默地产出垃圾数据。

#### Scenario: 合法 TLE 被解析
- **WHEN** 向解析器提交合法的两行 TLE 字符串
- **THEN** 内核返回六个经典根数以及 ISO 8601 UTC 字符串形式的历元

#### Scenario: 畸形 TLE 被拒绝
- **WHEN** 提交校验和无效或行数错误的 TLE
- **THEN** 内核返回标识出错行的错误，且不输出任何状态

### Requirement: SGP4 传播
内核 SHALL 将解析后的 TLE 传播至任意请求历元，并 SHALL 返回以 TEME（ECI）坐标系表示的位置（km）与速度（km/s）。

#### Scenario: 传播至目标历元
- **WHEN** 给定解析后的 TLE 与目标 UTC 历元
- **THEN** 内核返回其位置与速度均为该历元 TEME 向量的状态

#### Scenario: 标准向量一致性
- **WHEN** 将已知参考 TLE 传播至参考历元
- **THEN** 所得位置与速度在文档规定的容差内与公开的 SGP4 测试向量一致

### Requirement: 机动后的演示传播
机动完成后，内核 SHALL 使用二体模型加 J2 长期项传播新轨道，且 SHALL NOT 使用原始 TLE 重新传播。

#### Scenario: 机动后状态来源
- **WHEN** 机动已完成且请求更晚的历元
- **THEN** 返回的状态被标记为机动后来源，并由 Kepler+J2 传播导出

#### Scenario: 不弹回原轨道
- **WHEN** 时间推进到已完成机动之后很久
- **THEN** 卫星位置不回到原始 TLE 定义的轨迹

### Requirement: 霍曼转移计算
内核 SHALL 计算从当前轨道到目标高度进行霍曼转移所需的两个脉冲 Δv 幅值、转移椭圆、飞行时间与推进剂用量，使用带文档说明的比冲的火箭方程估算。

#### Scenario: 从圆轨道升轨
- **WHEN** 给定近圆起始轨道与更高的目标高度
- **THEN** 内核返回两个 Δv 值、转移椭圆、飞行时间与推进剂质量估算

#### Scenario: 非法目标被拒绝
- **WHEN** 目标高度低于起始轨道近地点或物理上不成立
- **THEN** 内核返回校验错误而不是 Δv

### Requirement: 坐标与时间基准标注
每个传播状态 SHALL 显式声明其参考坐标系及其 UTC 时间基准，且 SHALL NOT 静默混用 TEME、J2000 或 ECEF 坐标。

#### Scenario: 输出上标注坐标系
- **WHEN** 内核产出任意状态
- **THEN** 该状态包含显式 frame 字段（设为 TEME）以及以 UTC 表示的历元

#### Scenario: 无隐藏时间尺度转换
- **WHEN** 为传播提供 UTC 历元
- **THEN** 传播直接使用该 UTC 值，不施加未披露的 TAI 或 GPS 偏移
