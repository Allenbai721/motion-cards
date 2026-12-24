---
id: fibrous-paper-tear
title: 纤维撕纸双瓣转场
titleEn: Fibrous Paper Tear
category: transition
moodFamily: paper
energy: high
durationSec: 2.8
durationFrames30: 84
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
- **推荐时长**：2.8s（30fps 下 84 帧；按 `fps` 与时长比例自适应）
- **支持画幅**：9:16 / 16:9
- **透明叠加**：全屏实底
- **真实源码**：`cards/fibrous-paper-tear/Card.tsx`
- **表面色彩 Token**：`bg: #F2EDE2` · `ink: #17130F` · `accent: #E5432D` · `muted: #5E554B`

## 一句话说明

蓄力微收→旧页标题逐字带残影丝滑崩飞→锯齿震屏双瓣甩飞+3档视差纸屑飞掠→底层暗夜新章节关键词逐字过冲蹦出+呼吸扫光。

## 适用场景

- “撕掉旧认知/痛点，揭开真相/新方案”高能情绪反转节点
- 从暖纸社论/档案画面爆裂切入暗蓝电影主镜头
- 知识科普与纪录片风格章节转场，自带物理触感与文字动力学

## 避坑命门

- 撕口种子 `tearSeed` 必须固定，避免多帧重算导致边缘乱跳
- 不要在撕口阴影上套 blur 滤镜，已用纯 SVG 渐变带与残影副本实现零开销纸层纵深
- 双瓣旋转外框必须保持 `inset: -pad` 出血边距，避免旋转时露黑角

## 可调 Props

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `frontTag / frontTitle / frontSub` | `string` | `旧工作流痛点` | 撕开前逐字崩飞的暖纸封面文案 |
| `revealTag / revealTitle / revealSub` | `string` | `纯代码动效库` | 撕开时逐字过冲蹦出的底层新章节文案 |
| `tearSeed` | `number` | `42` | 固定随机种子生成确定性锯齿撕口与碎屑轨迹 |
| `tearOffsetX` | `number` | `0` | 撕口水平偏移比例（-0.15~0.15） |
| `edgeFiberWidth` | `number` | `12` | 撕口内缘米白纤维毛边宽度 |
| `flyOutRotationDeg` | `number` | `15` | 左右纸瓣甩出反向旋转角度 |
| `paperBaseColor` | `string` | `"#F2EDE2"` | 档案暖纸底色 |

## 音效钉帧锚点（归一化比例）

| 音效文件 | 位置 | 音量 | 说明 |
|---|---|---|---|
| `tick.wav` | 12% | 0.45 | 纸面微收蓄力与亮裂纹起手 |
| `whoosh.wav` | 20% | 0.62 | 旧页标题逐字丝滑崩飞出画 |
| `shutter.wav` | 34% | 0.78 | 锯齿撕裂起爆与短促震屏 |
| `stamp.wav` | 56% | 0.58 | 新章节主词过冲蹦出落位 |

## 调用提示词示例

```text
请使用 motion-cards 的 fibrous-paper-tear 镜头卡（9:16 竖屏 / 16:9 横屏），完整读取 cards/fibrous-paper-tear/Card.tsx 源码并移植其物理缓动与安全区布局，将文案替换为：...
```
