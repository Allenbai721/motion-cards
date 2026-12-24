---
id: hairline-slit-reveal
title: 光缝启幕章节转场
titleEn: Hairline Slit Reveal
category: transition
moodFamily: paper
energy: medium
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
- **能量等级**：`medium`
- **推荐时长**：2.8s（30fps 下 84 帧；按 `fps` 与时长比例自适应）
- **支持画幅**：9:16 / 16:9
- **透明叠加**：全屏实底
- **真实源码**：`cards/hairline-slit-reveal/Card.tsx`
- **表面色彩 Token**：`bg: #F0EBE1` · `ink: #17130F` · `accent: #E5432D` · `muted: #5E554B`

## 一句话说明

1px 精密墨线自中心高速拉出，旧暗底微压暗退让，对称 clip-path 光缝裂开暖纸章节视窗并平滑撑满交接。

## 适用场景

- 从暗色科技片段平滑切入暖纸观点章节
- 多章节深度科普/测评视频的“01 / 02 / 03”高级幕封
- 替代廉价硬切与花哨闪白，制造杂志翻页式呼吸感

## 避坑命门

- 标题控制在 2–8 个汉字最显高级，过长会削弱衬线留白张力
- 光缝倾角建议保持 0° 或 ±4° 以内，倾角过大会破坏社论秩序感

## 可调 Props

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `prevLabel` | `string` | `"01 / PROBLEM"` | 旧暗场顶角章节索引 |
| `chapterLabel` | `string` | `"02 / ARCHITECTURE"` | 新暖纸章节等宽眉标 |
| `title` | `string` | `"单源驱动架构"` | 中央高对比衬线大标题 |
| `subtitle` | `string` | `"一套确定性源码..."` | 章节副标说明 |
| `slitColor / accentColor` | `string` | `#17130F / #E5432D` | 光缝墨色与强调朱红 |
| `slitAngleDeg` | `number` | `0` | 光缝倾角（建议 0 或 ±4） |
| `paperGrainOpacity` | `number` | `0.06` | 动态暖纸颗粒强度 |

## 音效钉帧锚点（归一化比例）

| 音效文件 | 位置 | 音量 | 说明 |
|---|---|---|---|
| `whoosh.wav` | 5% | 0.45 | 1px 细线自中心拉出 |
| `shutter.wav` | 28% | 0.58 | 光缝对称裂开揭示章节 |
| `tick.wav` | 62% | 0.42 | 章节标题锁位余韵 |

## 调用提示词示例

```text
请使用 motion-cards 的 hairline-slit-reveal 镜头卡（9:16 竖屏 / 16:9 横屏），完整读取 cards/hairline-slit-reveal/Card.tsx 源码并移植其物理缓动与安全区布局，将文案替换为：...
```
