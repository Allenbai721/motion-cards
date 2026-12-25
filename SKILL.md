---
name: motion-cards
description: Open-source Remotion motion card library and creator workflow with native 9:16/16:9 dual-aspect layouts, optional transparent alpha overlays, CC0 SFX cues, and a one-command card harvesting flywheel. Use when making short-form or long-form social media videos (Douyin, Xiaohongshu, Channels, Bilibili, YouTube, Reels), calling a specific motion-cards shot card, or harvesting a great shot from an existing video into the library. 开源通用新媒体 Remotion 动效镜头卡库与工作流：原生支持 9:16 竖屏与 16:9 横屏双画幅、透明叠层贴片、归一化音效锚点，以及“从日常视频抽卡入库”的飞轮。当用户要做新媒体视频动效、调用某张 motion-cards 镜头卡、或说“把刚才这个镜头抽成动效卡/入库”时使用。
---

# motion-cards：通用新媒体动效镜头卡库

一个单源驱动的 Remotion 动效组件库与 AI Agent Skill。每张卡只维护 `cards/<slug>/Card.tsx` 与 `meta.ts`，所有配方卡 Markdown 与在线画廊索引均由 `npm run build:gallery` 自动派生。

## 三种调用模式

1. **用镜头卡做新媒体视频**：读 `references/creation-pipeline.md`。
   - 先根据脚本拆解出“钩子 → 数据/对比/金句 → 转场 → 收尾”镜头序列。
   - **视觉家族对齐**：混剪多张卡时优先选择同一 `moodFamily`（`kinetic-dark` / `editorial-paper` / `glass-overlay`）；跨家族切换时夹一张 `shutter-flash-cut` 缓冲。
   - **严禁凭记忆手搓简化版**：调用任何卡片前，必须完整读取 `cards/<slug>/Card.tsx` 与 `cards/<slug>/meta.ts`，按原源码的物理缓动、比例进度与安全区布局完整移植或直接复用。

2. **单卡/透明贴片调用**：
   - 确认用户需要的画幅（`9:16` 竖屏 / `16:9` 横屏）以及是否需要叠加在口播/录屏上。
   - 支持透明叠层的卡（`supportsTransparent: true`）传入 `transparent: true`，渲染为 WebM (`--codec=vp9 --pixel-format=yuva420p`) 或直接放进视频轨上层。

3. **从日常视频抽卡入库（Harvest 模式）**：读 `references/harvest-workflow.md`。
   - 用户说“把这个镜头抽成 motion-cards 卡片 / `/harvest`”时执行。
   - 遵循 `references/card-spec.md` 的全部红线，自动脚手架生成 → 解耦文案与业务数据 → 补齐双画幅与极端中文 `stressProps` → 生成配方卡与索引 → 跑完 `typecheck` + `test` + `test:smoke` + `render:previews`。

## 硬性质量红线

- **动效饱满度（先读强化协议）**：新建或升级任何镜头卡时，必须先完整读取 `references/motion-boost.md` 并逐条自检（每拍 ≥ 3 层并发运动、静止帧占比 ≤ 8%、逐字/逐词错峰崩飞与过冲弹出、预备动作与跟随重叠、视差景深与相机微运动、碎片粒子与音效锚点对齐），严禁做出“淡入→平移→死定格”的 PPT 式镜头。
- **确定性渲染**：禁止 `Math.random()` 与 `Date.now()`，随机统一使用 `assets/lib/motion.ts` 的 `mulberry32`。
- **帧率与时长无关**：禁止写死 `fps: 30` 或绝对帧阈值；统一使用 `stagePhases()` 与 `subProgress()` 按 `[0, 1]` 归一化进度驱动。
- **双画幅安全区**：所有视觉主体必须置于 `useStage()` 返回的 `safeInset` 内（9:16 竖屏自动避开顶 180px / 底 340px / 右 160px 平台遮挡）。
- **无慢速滤镜**：禁止在批量渲染卡片中使用 `backdrop-filter: blur()`。
- **预览视频不进主分支**：`gallery/media/*.mp4` 已在 `.gitignore` 中忽略，仅提交源码、配方卡与静态封面 PNG。

## 常用命令

```bash
npm run gen:sfx          # 生成 6 个零版权 WAV 拟音到 public/audio/
npm run studio           # 打开 Remotion Studio 预览全部横竖屏卡片
npm run new:card -- --id <slug> --category <cat> --title "<中文名>"
npm run build:gallery    # 单源派生 references/shots/ 与 gallery/api/library.json
npm run build:gallery -- --check
npm run typecheck        # TypeScript 严格检查
npm test                 # Vitest 确定性动效单测
npm run test:smoke       # 全部卡片 9:16 + 16:9 + 极端中文压力帧冒烟
npm run render:previews  # 批量渲染轻量预览 MP4 与高光封面 PNG
npm run serve:gallery    # 本地启动零依赖画廊（默认 http://127.0.0.1:4179）
```
