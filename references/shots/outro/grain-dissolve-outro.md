---
id: grain-dissolve-outro
title: 砂粒凝聚品牌落版
titleEn: Grain Dissolve Outro
category: outro
moodFamily: midnight
energy: high
durationSec: 4.8
durationFrames30: 144
aspects: [9x16, 16x9]
supportsTransparent: false
source: cards/grain-dissolve-outro/Card.tsx
meta: cards/grain-dissolve-outro/meta.ts
---

# 砂粒凝聚品牌落版（`grain-dissolve-outro`）

> 本文件由 `npm run build:gallery` 从 `cards/grain-dissolve-outro/meta.ts` 单源自动生成，请勿手工修改。

- **叙事分类**：品牌收尾（`outro`）
- **视觉家族**：暗蓝电影（`midnight`）
- **能量等级**：`high`
- **推荐时长**：4.8s（30fps 下 144 帧；按 `fps` 与时长比例自适应）
- **支持画幅**：9:16 / 16:9
- **透明叠加**：全屏实底
- **真实源码**：`cards/grain-dissolve-outro/Card.tsx`
- **表面色彩 Token**：`bg: #050810` · `ink: #FFFFFF` · `accent: #FACC15` · `muted: #CBD5E1`

## 一句话说明

四方代表卡飞入合影 + 150 颗确定性砂粒 feDisplacementMap 沸腾凝聚成品牌名 + 几何印章翻扁过冲绽放。

## 适用场景

- 科普/干货/技术视频结尾“发布会全家福”收束
- 开源项目或个人频道统一品牌落版
- 用 4 张角标卡快速回顾本集 4 个关键词

## 避坑命门

- SVG filter/linearGradient ID 必须用 useId() 隔离（已内置）
- cornerTags 建议用 2-5 个短词或数字，避免角卡文字拥挤

## 可调 Props

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `leadText` | `string` | `"{ MotionCards · Pure Code }"` | 砂化前前置文字 |
| `brandName` | `string` | `"motion-cards"` | 凝聚成形的品牌主名 |
| `sealMark` | `string` | `"MC"` | 翻扁绽放印章缩写 |
| `cornerTags` | `Array<{label,color}>` | `4 张角卡` | 四方飞入回顾卡 |
| `ctaTitle / ctaSub` | `string` | `片尾口号与副标` | 下方引导区 |

## 音效钉帧锚点（归一化比例）

| 音效文件 | 位置 | 音量 | 说明 |
|---|---|---|---|
| `whoosh.wav` | 8% | 0.45 | 四方代表卡飞入 |
| `tick.wav` | 38% | 0.42 | 砂粒凝聚启动 |
| `stamp.wav` | 62% | 0.86 | 印章翻扁过冲绽放 |
| `chime.wav` | 68% | 0.56 | 落版余韵 |

## 调用提示词示例

```text
请使用 motion-cards 的 grain-dissolve-outro 镜头卡（9:16 竖屏 / 16:9 横屏），完整读取 cards/grain-dissolve-outro/Card.tsx 源码并移植其物理缓动与安全区布局，将文案替换为：...
```
