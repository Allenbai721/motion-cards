---
id: cursor-bento-flyover
title: 四站光标巡览看板
titleEn: Cursor Bento Flyover
category: data
moodFamily: porcelain
energy: high
durationSec: 8
durationFrames30: 240
aspects: [16x9]
supportsTransparent: false
source: cards/cursor-bento-flyover/Card.tsx
meta: cards/cursor-bento-flyover/meta.ts
---

# 四站光标巡览看板（`cursor-bento-flyover`）

> 本文件由 `npm run build:gallery` 从 `cards/cursor-bento-flyover/meta.ts` 单源自动生成，请勿手工修改。

- **叙事分类**：数据交互（`data`）
- **视觉家族**：瓷白交互（`porcelain`）
- **能量等级**：`high`
- **推荐时长**：8s（30fps 下 240 帧；按 `fps` 与时长比例自适应）
- **支持画幅**：16:9
- **透明叠加**：全屏实底
- **真实源码**：`cards/cursor-bento-flyover/Card.tsx`
- **表面色彩 Token**：`bg: #EEF2F8` · `ink: #0D1324` · `accent: #2F5BFF` · `muted: #4C566E`

## 一句话说明

2400×1500 大画布四站抛物线运镜 + 速度模糊，弧线光标依次点击触发切换/折线浮窗/开关进度/清单打勾 4 种真微交互。

## 适用场景

- 产品/系统四大核心模块一镜巡览导游
- 知识库 4 层目录、SaaS 仪表盘全景拆解
- 替代枯燥的“四段录屏硬切”

## 避坑命门

- 强依赖 2400×1500 宽屏世界坐标，已限定 aspects: ["16x9"]
- SVG 面积渐变 ID 已用 useId() 隔离，避免多卡拼接冲突

## 可调 Props

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `boardMark / boardTitle` | `string` | `MC / 标题` | 大画布顶栏品牌标识 |
| `tabLabels` | `string[4]` | `4 个标签` | 右上角联动高亮导航 |
| `m1..m4 Title / Meta` | `string` | `4 模块文案` | 四站交互模块标题与副标 |

## 音效钉帧锚点（归一化比例）

| 音效文件 | 位置 | 音量 | 说明 |
|---|---|---|---|
| `whoosh.wav` | 14% | 0.42 | 飞向第 1 站 |
| `tick.wav` | 20% | 0.55 | 点击切换开关 |
| `tick.wav` | 38% | 0.55 | 点击折线数据点 |
| `pop.wav` | 56% | 0.55 | 打开模块开关 |
| `chime.wav` | 74% | 0.56 | 勾选清单完成 |

## 调用提示词示例

```text
请使用 motion-cards 的 cursor-bento-flyover 镜头卡（9:16 竖屏 / 16:9 横屏），完整读取 cards/cursor-bento-flyover/Card.tsx 源码并移植其物理缓动与安全区布局，将文案替换为：...
```
