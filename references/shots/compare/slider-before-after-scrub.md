---
id: slider-before-after-scrub
title: 双速对比拉杆
titleEn: Slider Before After Scrub
category: compare
moodFamily: midnight
energy: high
durationSec: 4.6
durationFrames30: 138
aspects: [9x16, 16x9]
supportsTransparent: false
source: cards/slider-before-after-scrub/Card.tsx
meta: cards/slider-before-after-scrub/meta.ts
---

# 双速对比拉杆（`slider-before-after-scrub`）

> 本文件由 `npm run build:gallery` 从 `cards/slider-before-after-scrub/meta.ts` 单源自动生成，请勿手工修改。

- **叙事分类**：对比展示（`compare`）
- **视觉家族**：暗蓝电影（`midnight`）
- **能量等级**：`high`
- **推荐时长**：4.6s（30fps 下 138 帧；按 `fps` 与时长比例自适应）
- **支持画幅**：9:16 / 16:9
- **透明叠加**：全屏实底
- **真实源码**：`cards/slider-before-after-scrub/Card.tsx`
- **表面色彩 Token**：`bg: #06211B` · `ink: #F0FDF4` · `accent: #22C55E` · `muted: #86EFAC`

## 一句话说明

实心双景 clipPath 分割拉杆：先蓄力回拉、再快甩 93%、停顿后慢扫回 58% 定格对照，把手自带方向性 SpeedBlur。

## 适用场景

- “旧方案 vs 新方案”前后硬核对比
- 优化前后成功率、速度、成本数据一镜揭晓
- AI 工具提效前后直观反差展示

## 避坑命门

- 两侧必须保持实心不透明背景，避免 clipPath 扫过时穿底透出文字
- “快甩慢扫”双速反差是灵魂：快甩宣告变化，慢扫让观众看清差距

## 可调 Props

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `beforeTag / beforeTitle / beforeRate` | `string` | `旧方案指标` | 右侧旧版警示面板 |
| `afterTag / afterTitle / afterSub / afterRate` | `string / number` | `新方案指标` | 左侧新版高亮面板 |
| `danger / accent` | `string` | `#FF3B5C / #22C55E` | 红绿反差强调色 |

## 音效钉帧锚点（归一化比例）

| 音效文件 | 位置 | 音量 | 说明 |
|---|---|---|---|
| `whoosh.wav` | 5% | 0.48 | 急甩急刹入场 |
| `whoosh.wav` | 25% | 0.72 | 拉杆高速甩到 93% |
| `chime.wav` | 56% | 0.52 | 回扫定格对照完成 |

## 调用提示词示例

```text
请使用 motion-cards 的 slider-before-after-scrub 镜头卡（9:16 竖屏 / 16:9 横屏），完整读取 cards/slider-before-after-scrub/Card.tsx 源码并移植其物理缓动与安全区布局，将文案替换为：...
```
