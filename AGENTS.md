## 1. 项目背景（3 行以内）

- 技术栈：TypeScript 5.6.3 + Vite 5.4.10 + Three.js 0.170.0 + satellite.js 6.0.2（Node.js 22+）
- 包管理器：npm（`package-lock.json`；未使用 pnpm/yarn workspace）
- 核心模块：卫星轨道 SGP4 传播 + 霍曼转移的浏览器 3D 演示（售前/科普用途，非上星软件）；`packages/` 为分层内核，`apps/web/` 为唯一装配入口。

## 2. 仓库结构（只列一级目录 + 用途）

- `apps/` — Web 应用与装配入口（`apps/web/main.ts` 为 composition root）
- `packages/` — 分层内核：`contracts`（数据契约）、`core`（轨道力学，零渲染依赖）、`sim`（时钟/状态机/控制器缝）、`render`（Three.js 渲染）、`ui`（控制面板/遥测）、`scenarios`（声明式预设场景）
- `tests/` — Vitest 单测/回归用例，以及 Python e2e、纹理生成脚本与测试夹具
- `docs/` — 项目文档（`docs/README.md` 说明架构、用法与演示级限制）
- `openspec/` — 规格驱动变更管理（`config.yaml`、`specs/`、`changes/`）
- `public/` — 静态资源（`textures/earth/earth.jpg`）
- `dist/` — 构建产物（自动生成，不提交）
- **新文件放置规则**：新功能放进对应的 `packages/<域>/` 并经该包 `index.ts` 导出，装配/UI 改动集中在 `apps/web/`；不要新建顶层目录，新增能力先在 `packages/` 下建域包。

## 3. 构建与测试命令（精确，Agent 会原样执行）

```bash
npm install             # 安装依赖
npm run dev             # 启动开发服务器（Vite）
npm test                # 运行全部测试（vitest run）
npm run typecheck       # 静态检查（tsc --noEmit；项目未配置 ESLint，以此为准）
npm run build           # 构建产物（tsc --noEmit && vite build，输出到 dist/）
npm run preview         # 本地预览生产构建
```

**提交前必须跑通**：`npm test` 和 `npm run typecheck` 均通过，否则不得提交。

## 4. 代码风格（具体，不写“遵循最佳实践”）

- 命名：接口/类/类型用 `PascalCase`（`OrbitalState`、`ClassicalElements`），函数/变量用 `camelCase`，常量用 `UPPER_SNAKE`（`RE_KM`、`SCENARIOS`、`UI_CSS`）。
- 导入：跨包使用路径别名 `@contracts/*`、`@core/*`、`@sim/*`、`@render/*`、`@ui/*`、`@scenarios/*`（见 `tsconfig.json` 与 `vitest.config.ts`）；包内模块用相对路径 `./xxx`（见 `packages/core/index.ts`）。
- 类型：优先使用 `interface` 与具体类型，避免 `any`；`tsconfig.json` 已开启 `strict`、`noUnusedLocals`、`noUnusedParameters`。
- 示例（正确写法）：

```ts
// ✅ 正确示例 —— packages/contracts/orbital-state.ts
export interface OrbitalState {
  satelliteId: string;
  epoch: string;
  frame: Frame;
  positionKm: Vec3;
  velocityKmS: Vec3;
  massKg: number;
  propellantKg: number;
  source: PropagationSource;
}
```

## 5. Never 规则（最高优先级约束）

- **禁止直接向 `main` / `master` / `release/*` 提交或推送**，所有变更走独立分支。
- **禁止改写公共历史**：不使用 `git push --force`、`git push --force-with-lease`、随意 `rebase`。
- **禁止 `git add -A`**，只暂存本次任务涉及的具体文件。
- **禁止修改自动生成目录**：`dist/`、`build/`、`out/`、`node_modules/`、`coverage/`、`.vite/`、`*.tsbuildinfo`。
- **禁止提交密钥/凭证**：`.env`、`*.pem`、`credentials.*` 不得进入 Git。
- **禁止在未跑通 `npm test` 和 `npm run typecheck` 的情况下提交**。
- **禁止生成模糊 commit message**，如“fix button”“update code”。
- **禁止在 `packages/core` 中引入渲染依赖（Three.js 等）**，轨道内核必须保持零渲染依赖。
- [其他项目特定的禁止项，每犯一次错就补一条]

## 6. Git 提交规则（Agent 生成 commit message 时直接套用）

### 6.1 提交信息格式

**格式**：`<type>(<scope>): <subject>`

**type 枚举**：`feat` / `fix` / `perf` / `refactor` / `test` / `docs` / `chore`

**规则**：
- `subject` 用中文或英文均可，但必须**说明改了什么**，不得写“fix button”“update”等模糊描述。
- `scope` 用模块/目录名，例如 `components`、`api`、`auth`。
- commit 标题**不要**带 `Phase 1:`、`Step 2:`、任务编号等过程性前缀，只描述变更本身。
- 推荐添加签署（sign-off）：`git commit -s -m "<type>: <subject>"`。
- 提交前检查 `git status --short`，确认只包含预期文件。

**示例**：

```bash
# ✅ 正确
git commit -m "fix(components): 修复 CopyButton 在 Safari 下复制失败的问题"
git commit -m "feat(api): 增加订单列表分页参数校验"

# ❌ 错误
git commit -m "fix button"
git commit -m "update code"
git commit -m "Phase 2: implement login"
```

### 6.2 提交前检查

提交前必须确认：

1. `npm test` 通过。
2. `npm run typecheck` 通过。
3. `git status --short` 中只包含本次任务预期文件。
4. 没有密钥、凭证、本地配置进入暂存区。
5. commit message 符合 `<type>(<scope>): <subject>` 格式。

### 6.3 分支工作流

- 每项任务从最新 `main` 切出独立分支，命名如 `[feat/xxx]`、`[fix/xxx]`。
- 推送开发分支到远端同名分支，便于协作与备份。
- 仅在对应 Issue/PR 明确要求时，才向受保护分支发起合并。
- 禁止直接向 `main` / `master` / `release/*` 提交或推送。

## 7. 任务入口（降低 Agent 乱猜路径）

- 新增功能/包：从 `packages/<域>/` 开始（如 `core`、`sim`、`render`），经该包 `index.ts` 导出；参考 `packages/core/index.ts`。只有装配/UI 接线改动才动 `apps/web/main.ts`。
- 修 Bug：先在 `tests/`（或 `packages/<域>/*.test.ts`）补复现用例，再改源码。
- 改配置：先读 `tsconfig.json`、`vitest.config.ts`、`apps/web/vite.config.ts` 与 `docs/README.md`，不要直接改 `dist/` 产物。
- 新增演示场景：在 `packages/scenarios/` 添加声明式场景并在 `index.ts` 注册；回归用例加到 `tests/scenarios.test.ts`。

## 8. 深层文档索引

- 架构 / 用法 / 演示级限制：`docs/README.md`
- 能力规格（OpenSpec）：`openspec/specs/`
- 历史变更提案与设计：`openspec/changes/archive/`
- 仓库目前没有 `docs/ARCHITECTURE.md`、`docs/API.md`、`docs/DEPLOY.md`；架构信息以上述 `docs/README.md` 为准。

## 9. 维护约定

- 从最小版本开始：优先维护第 3 节命令和第 5 节 Never 规则，收益最高。
- 每遇到一次 Agent 不当行为，就往 Never 规则中补一条。
- 控制篇幅：10 行能说清的不要写 100 行；规则过多会降低整体执行质量。
- 不要与 `CLAUDE.md` 双重维护：DSH 兼容读取 `CLAUDE.md`，内容相同时会自动去重；维护一份即可，或使用符号链接指向同一事实来源。
- 个人本机偏好写入 `AGENTS.local.md`，并加入 `.gitignore`，不要混入团队共享的根目录 `AGENTS.md`。
