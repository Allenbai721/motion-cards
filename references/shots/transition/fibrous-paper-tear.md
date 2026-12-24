---
id: fibrous-paper-tear
title: 纤维撕纸双瓣转场
titleEn: Fibrous Paper Tear
category: transition
moodFamily: paper
energy: high
durationSec: 2.6
durationFrames30: 78
aspects: [9x16, 16x9]
supportsTransparent: false
source: cards/fibrous-paper-tear/Card.tsx
meta: cards/fibrous-paper-tear/meta.ts
---

# 纤维撕纸双瓣转场（`fibrous-paper-tear`）

> 本文件由 `npm run build:gallery` 从 `cards/fibrous-paper-tear/meta.ts` 单源自动生成，请勿手工修改。

- **叙事分类**：转场节奏（`transition`）
- **视觉家族**：暖纸杂志（`paper`）
- **能量等级**：`high`
- **推荐时长**：2.6s（30fps 下 78 帧；按 `fps` 与时长比例自适应）
- **支持画幅**：9:16 / 16:9
- **透明叠加**：全屏实底
- **真实源码**：`cards/fibrous-paper-tear/Card.tsx`
- **表面色彩 Token**：`bg: #F2EDE2` · `ink: #17130F` · `accent: #E5432D` · `muted: #5E554B`

## 一句话说明

确定性锯齿裂纹纵贯暖纸档案页，双瓣带米白纤维毛边与 2 帧抽帧定格感反向掀开甩出，揭示底层暗夜新章节。

## 适用场景

- “撕掉旧认知/痛点，揭开真相/新方案”强情绪反转节点
- 从暖纸社论/档案画面猛烈切入暗蓝电影主镜头
- 知识科普与纪录片风格章节转场，自带物理触感

## 避坑命门

- 撕口种子 `tearSeed` 必须固定，避免多帧重算导致边缘乱跳
- 不要在撕口阴影上套 blur 滤镜，已用纯 SVG 渐变带实现零开销长软影

## 可调 Props

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `frontTag / frontTitle / frontSub` | `string` | `旧工作流痛点` | 撕开前的暖纸档案封面文案 |
| `revealTag / revealTitle / revealSub` | `string` | `纯代码动效库` | 撕开后露出的底层新章节文案 |
| `tearSeed` | `number` | `42` | 固定随机种子生成确定性锯齿撕口 |
| `tearOffsetX` | `number` | `0` | 撕口水平偏移比例（-0.15~0.15） |
| `edgeFiberWidth` | `number` | `12` | 撕口内缘米白纤维毛边宽度 |
| `flyOutRotationDeg` | `number` | `7` | 左右纸瓣甩出反向旋转角度 |
| `paperBaseColor` | `string` | `"#F2EDE2"` | 档案暖纸底色 |

## 音效钉帧锚点（归一化比例）

| 音效文件 | 位置 | 音量 | 说明 |
|---|---|---|---|
| `shutter.wav` | 5% | 0.52 | 锯齿裂纹自上而下划开 |
| `whoosh.wav` | 28% | 0.72 | 双瓣反向撕开掀飞 |
| `stamp.wav` | 66% | 0.48 | 新章节落位定格 |

## 调用提示词示例

```text
请使用 motion-cards 的 fibrous-paper-tear 镜头卡（9:16 竖屏 / 16:9 横屏），完整读取 cards/fibrous-paper-tear/Card.tsx 源码并移植其物理缓动与安全区布局，将文案替换为：...
```
