---
id: hairline-slit-reveal
title: 光缝启幕章节转场
titleEn: Hairline Slit Reveal
category: transition
moodFamily: paper
energy: high
durationSec: 2.8
durationFrames30: 84
aspects: [9x16, 16x9]
supportsTransparent: false
source: cards/hairline-slit-reveal/Card.tsx
meta: cards/hairline-slit-reveal/meta.ts
---

# 光缝启幕章节转场（`hairline-slit-reveal`）

> 本文件由 `npm run build:gallery` 从 `cards/hairline-slit-reveal/meta.ts` 单源自动生成，请勿手工修改。

- **叙事分类**：转场节奏（`transition`）
- **视觉家族**：暖纸杂志（`paper`）
- **能量等级**：`high`
- **推荐时长**：2.8s（30fps 下 84 帧；按 `fps` 与时长比例自适应）
- **支持画幅**：9:16 / 16:9
- **透明叠加**：全屏实底
- **真实源码**：`cards/hairline-slit-reveal/Card.tsx`
- **表面色彩 Token**：`bg: #F0EBE1` · `ink: #17130F` · `accent: #E5432D` · `muted: #5E554B`

## 一句话说明

旧暗场文字蓄力崩散→光缝拖影高速拉出迸发微光→对称裂开暖纸视窗，标题逐字过冲蹦出+朱红标尺鞭甩扫出+呼吸漂浮交接。

## 适用场景

- 从暗色科技片段高张力切入暖纸观点章节
- 多章节深度科普/测评视频的“01 / 02 / 03”高级幕封
- 替代廉价硬切与花哨闪白，兼具书页精密感与文字弹性

## 避坑命门

- 标题控制在 2–8 个汉字最显高级，过长会削弱衬线留白张力
- 光缝倾角建议保持 0° 或 ±4° 以内，倾角过大会破坏社论秩序感

## 可调 Props

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `prevLabel` | `string` | `"01 / PROBLEM"` | 旧暗场顶角章节索引（亦会拆字崩散） |
| `chapterLabel` | `string` | `"02 / ARCHITECTURE"` | 新暖纸章节等宽眉标 |
| `title` | `string` | `"单源驱动架构"` | 中央逐字过冲蹦出的衬线大标题 |
| `subtitle` | `string` | `"一套确定性源码..."` | 章节副标说明 |
| `slitColor / accentColor` | `string` | `#17130F / #E5432D` | 光缝墨色与强调朱红 |
| `slitAngleDeg` | `number` | `0` | 光缝倾角（建议 0 或 ±4） |
| `paperGrainOpacity` | `number` | `0.06` | 动态暖纸颗粒强度 |

## 音效钉帧锚点（归一化比例）

| 音效文件 | 位置 | 音量 | 说明 |
|---|---|---|---|
| `whoosh.wav` | 4% | 0.55 | 1px 精密光缝带残影拉出 |
| `shutter.wav` | 25% | 0.68 | 光缝劈开微震与火花迸发 |
| `pop.wav` | 40% | 0.52 | 衬线标题逐字过冲蹦出 |
| `tick.wav` | 66% | 0.44 | 朱红标尺鞭甩落位 |

## 调用提示词示例

```text
请使用 motion-cards 的 hairline-slit-reveal 镜头卡（9:16 竖屏 / 16:9 横屏），完整读取 cards/hairline-slit-reveal/Card.tsx 源码并移植其物理缓动与安全区布局，将文案替换为：...
```
