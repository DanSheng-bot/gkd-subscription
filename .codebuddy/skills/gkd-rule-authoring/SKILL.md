---
name: gkd-rule-authoring
description: GKD 订阅规则编写与调试专家。当用户在 gkd-subscription 项目中新增/修改 GKD 跳过广告规则、提供 GKD 快照 zip 要求分析界面结构写规则、或反馈规则不生效/误伤正常内容时使用。涵盖从社区订阅找现成规则、解压分析快照 JSON、对比广告态与正常态找差异、到 check/build 验证的完整流程。
allowed-tools: Read, Write, Edit, Bash, PowerShell, Glob, Grep, WebFetch, WebSearch, ViewImage
---

# GKD 规则编写与调试

本项目是 GKD 规则订阅（`D:/Git/gkd-subscription`）。规则源文件在 `src/apps/<包名>.ts`，用 `defineGkdApp` 定义，构建产物在 `dist/gkd.json5`。

## 核心原则

1. **优先复用社区现成规则，不要从零猜选择器**。选择器必须来自真实快照，否则极易误伤。
2. **规则不生效时先看快照里有没有目标节点**。文字可能在播放器自绘层（Lynx/Flutter/自绘 View）里，不在无障碍节点树中，此时 `text=` 选择器永远匹配不到。
3. **误伤的根因通常是 ViewPager 预加载**：相邻页面节点也在树里但 `visibleToUser=false`。单靠 `visibleToUser=false` 判断"当前页没有某控件"会误命中。

## 工作流

### 1. 找现成规则（按优先级）

1. 维护活跃的订阅源 `src/apps/<包名>.ts`：
   - `ganlinte/GKD-subscription`
   - `AIsouler/GKD_subscription`
   - `Lin-arm/GKD_subscription`
   - `dlzbm/gkd-merged-subscription`（整合订阅，规则最全）
   用 `curl -sL https://raw.githubusercontent.com/<owner>/<repo>/main/src/apps/<包名>.ts` 拉取。
2. GitHub 搜索 issue/PR：中文关键词如「短剧 上滑」「跳过广告」效果更好。`WebSearch` + `WebFetch` 抓取 PR diff 可拿到确切规则代码。
3. 大订阅的 `dist/gkd.json5` 是单行 JSON5，用 node 脚本按 `"id":"<包名>"` 提取完整 app 对象（注意有的包名出现多次，第一次可能是 `{"id":...,"enable":false}` 占位，要取带 `groups` 的那个）。

### 2. 分析 GKD 快照 zip

Windows Git Bash 无 `unzip`，用 PowerShell：

```powershell
$src = "<zip 路径>"; $dst = "<解压目录>"
if (Test-Path $dst) { Remove-Item -Recurse -Force $dst }
Expand-Archive -LiteralPath $src -DestinationPath $dst -Force
Get-ChildItem -Recurse $dst | Select-Object FullName, Length
```

zip 内含 `<时间戳>.json`（界面树）和 `<时间戳>.webp`（截图）。用 `ViewImage` 看截图确认界面状态。

JSON 结构：
- 顶层 `activityId`、`appId`、`screenWidth/Height`、`nodes[]`
- 每个节点 `attr`：`name / vid / text / desc / visibleToUser / left/top/width/height / clickable / childCount / index / depth`

写 node 脚本解析（脚本放 `D:/temp/`，临时用即可），关键检查：

1. 目标文案是否在任意节点的 `text` / `desc` / `textQf` 里 → 没有就是自绘层，必须换结构匹配。
2. 列出所有 `visibleToUser=true` 的节点，看广告态独有的可见节点。
3. 视频渲染节点：`TextureView` / `SurfaceView` 的可见性和尺寸。经验：广告常是全屏 `TextureView`，正常播放常是 `SurfaceView`。
4. **两份快照对比**（如广告态 vs 正常态）：按 `name|vid|text|desc` 做签名，找出"广告有/正常无"和"可见性不同"的节点。

### 3. 写规则

- 文件 `src/apps/<包名>.ts`，`defineGkdApp({ id, name, groups })`，组 key 在 app 内唯一。
- 选择器语法要点：
  - OR 必须写成 `(A) || (B)`，裸写 `A || B` 会报 `Expect selector, got [ at index N`。
  - 尺寸可直接比较：`[width>1000][height>1500]`。
  - 用 `actionCd` 控制频率（毫秒），太小（如 300）会连锁误伤，建议 6000 起。
  - 用 `excludeMatches` 做反向排除更稳，例如广告态用全屏 TextureView 命中，再用 `[text="选集"][visibleToUser=true]` 排除正常播放页。
  - `activityIds` 收窄到具体页；以 `.` 开头等价于 `包名 + 后缀`。
- 在注释里写明规则来源（订阅 PR / 快照时间戳）和判断依据，便于以后回溯。

### 4. 验证（必做）

```bash
cd "d:/Git/gkd-subscription"
pnpm run check   # tsc --noEmit + 选择器/规则校验，能抓出选择器语法错误
pnpm run build   # 生成 dist/gkd.json5、gkd.version.json5、CHANGELOG、README
grep -o '<关键选择器片段>' dist/gkd.json5 | head   # 确认新规则已进产物
```

构建会自动更新 `dist/` 下的 CHANGELOG/README/version，属正常产物，一并提交。

## 误伤排查 checklist

- 抓一份**正常态**快照和误伤态对比，不要凭猜测改选择器。
- 怀疑 `visibleToUser=false` 条件时，检查是否存在预加载的相邻页同名节点（正常页也有一个 visible=true 的版本）。
- 收窄 `activityIds`、加 `excludeMatches`、增大 `actionCd`。
- 实在无法用节点区分时，请用户提供更多状态的快照，不要在证据不足时放宽匹配。

## 常见坑速查

| 现象 | 原因 | 处理 |
|------|------|------|
| 规则不触发，但文案在截图上看得见 | 文案是自绘层，不在节点树 | 改用结构特征（如 TextureView 全屏） |
| 正常内容也会被跳过 | ViewPager 预加载使 `visibleToUser=false` 在正常态也成立 | 加反向 `excludeMatches` 或换特征 |
| check 报 `Expect selector` | OR 没用括号 | `(A) || (B)` |
| 连续跳过多个正常视频 | `actionCd` 太小 | 调到 6000 或更高 |
