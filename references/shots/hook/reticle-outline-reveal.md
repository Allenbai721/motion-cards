---
id: reticle-outline-reveal
title: 准星咬合白热字
titleEn: Reticle Outline Reveal
category: hook
moodFamily: midnight
energy: peak
durationSec: 3.6
durationFrames30: 108
aspects: [9x16, 16x9]
supportsTransparent: true
source: cards/reticle-outline-reveal/Card.tsx
meta: cards/reticle-outline-reveal/meta.ts
---

# 准星咬合白热字（`reticle-outline-reveal`）

> 本文件由 `npm run build:gallery` 从 `cards/reticle-outline-reveal/meta.ts` 单源自动生成，请勿手工修改。

- **叙事分类**：钩子开场（`hook`）
- **视觉家族**：暗蓝电影（`midnight`）
- **能量等级**：`peak`
- **推荐时长**：3.6s（30fps 下 108 帧；按 `fps` 与时长比例自适应）
- **支持画幅**：9:16 / 16:9
- **透明叠加**：支持（传 `transparent: true`）
- **真实源码**：`cards/reticle-outline-reveal/Card.tsx`
- **表面色彩 Token**：`bg: #060A14` · `ink: #FFFBEA` · `accent: #FACC15` · `muted: #94A3B8`

## 一句话说明

四角 L 准星带方向性 SpeedBlur 飞入咬合，72 格双环反向刻度收拢，空心描边字 1 帧硬切白热实心。

## 适用场景

- 硬核概念揭晓、技术名词亮相、核心主角词定格
- 科普视频“今天的主角就是——XX”的高能开场拍
- 支持透明叠层直接压在背景视频之上

## 避坑命门

- 主词控制在 2-5 个汉字或 1 个短英文词，字号巨大极具冲击力
- 1 帧硬切白热的 POP 拍点切忌改成渐变，那一下“点亮感”是本卡命门

## 可调 Props

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `word` | `string` | `"核心杠杆"` | 中央巨幅主词（2-5 字最佳） |
| `subEn` | `string` | `"HIGH LEVERAGE"` | 下方英文/副标索引 |
| `leftLabel / leftValue` | `string` | `旧思路 / 低效堆时长` | 左侧对照读数 |
| `rightLabel / rightValue` | `string` | `新机制 / 精准破局` | 右侧锁定读数 |
| `transparent` | `boolean` | `false` | 透明背景叠加模式 |

## 音效钉帧锚点（归一化比例）

| 音效文件 | 位置 | 音量 | 说明 |
|---|---|---|---|
| `whoosh.wav` | 6% | 0.5 | 准星飞入 |
| `tick.wav` | 33% | 0.55 | 四角 L 咬合锁定 |
| `stamp.wav` | 62% | 0.85 | 空心字 1f 硬切白热实心 |
| `chime.wav` | 66% | 0.45 | 副标题亮起余韵 |

## 调用提示词示例

```text
请使用 motion-cards 的 reticle-outline-reveal 镜头卡（9:16 竖屏 / 16:9 横屏），完整读取 cards/reticle-outline-reveal/Card.tsx 源码并移植其物理缓动与安全区布局，将文案替换为：...
```
