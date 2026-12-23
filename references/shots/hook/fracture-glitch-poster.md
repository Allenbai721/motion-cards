---
id: fracture-glitch-poster
title: 瓦片故障爆裂海报
titleEn: Fracture Glitch Poster
category: hook
moodFamily: ember
energy: peak
durationSec: 2.8
durationFrames30: 84
aspects: [9x16, 16x9]
supportsTransparent: false
source: cards/fracture-glitch-poster/Card.tsx
meta: cards/fracture-glitch-poster/meta.ts
---

# 瓦片故障爆裂海报（`fracture-glitch-poster`）

> 本文件由 `npm run build:gallery` 从 `cards/fracture-glitch-poster/meta.ts` 单源自动生成，请勿手工修改。

- **叙事分类**：钩子开场（`hook`）
- **视觉家族**：余烬冲击（`ember`）
- **能量等级**：`peak`
- **推荐时长**：2.8s（30fps 下 84 帧；按 `fps` 与时长比例自适应）
- **支持画幅**：9:16 / 16:9
- **透明叠加**：全屏实底
- **真实源码**：`cards/fracture-glitch-poster/Card.tsx`
- **表面色彩 Token**：`bg: #050810` · `ink: #FFFFFF` · `accent: #FF3B5C` · `muted: #FDA4AF`

## 一句话说明

5×5 3D 瓦片按曼哈顿距离延迟聚合、阻尼微摆，叠加 2 帧 bucket RGB 故障撕裂与向外炸散。

## 适用场景

- 报错/痛点/灾难现场开场（429、宕机、踩坑、归零）
- 悬念钩子与危机感转折点
- 情绪高能冲击片头

## 避坑命门

- headline 保持 2-5 个字符（如 429 / 崩了 / 0%）最具海报张力
- subline 建议用英文短词或 6-10 字中文，确保 RGB 分离撕裂时清晰可读

## 可调 Props

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `eyebrow` | `string` | `"HTTP 429 · RATE LIMITED"` | 顶部警示索引 |
| `headline` | `string` | `"429"` | 中央巨型符号或短词 |
| `subline` | `string` | `"TOO MANY REQUESTS"` | 故障乱码副行 |
| `shatter` | `boolean` | `true` | 结尾是否向外炸散 |

## 音效钉帧锚点（归一化比例）

| 音效文件 | 位置 | 音量 | 说明 |
|---|---|---|---|
| `whoosh.wav` | 4% | 0.52 | 25 片瓦片高速聚合 |
| `tick.wav` | 34% | 0.48 | 故障乱码撕裂 |
| `stamp.wav` | 54% | 0.9 | 海报向外炸散脉冲 |

## 调用提示词示例

```text
请使用 motion-cards 的 fracture-glitch-poster 镜头卡（9:16 竖屏 / 16:9 横屏），完整读取 cards/fracture-glitch-poster/Card.tsx 源码并移植其物理缓动与安全区布局，将文案替换为：...
```
