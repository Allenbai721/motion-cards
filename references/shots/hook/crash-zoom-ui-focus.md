---
id: crash-zoom-ui-focus
title: 急推界面聚光
titleEn: Crash Zoom UI Focus
category: hook
moodFamily: porcelain
energy: peak
durationSec: 4.5
durationFrames30: 135
aspects: [16x9]
supportsTransparent: false
source: cards/crash-zoom-ui-focus/Card.tsx
meta: cards/crash-zoom-ui-focus/meta.ts
---

# 急推界面聚光（`crash-zoom-ui-focus`）

> 本文件由 `npm run build:gallery` 从 `cards/crash-zoom-ui-focus/meta.ts` 单源自动生成，请勿手工修改。

- **叙事分类**：钩子开场（`hook`）
- **视觉家族**：瓷白交互（`porcelain`）
- **能量等级**：`peak`
- **推荐时长**：4.5s（30fps 下 135 帧；按 `fps` 与时长比例自适应）
- **支持画幅**：16:9
- **透明叠加**：全屏实底
- **真实源码**：`cards/crash-zoom-ui-focus/Card.tsx`
- **表面色彩 Token**：`bg: #F7F9FC` · `ink: #0D1324` · `accent: #2F5BFF` · `muted: #4C566E`

## 一句话说明

3D 倾角白底桌面 → log 空间 6 帧急推 + 自适应快门多采样残影 + 聚光左移让出右侧巨幅大数字。

## 适用场景

- SaaS/AI 产品/知识库开场前 3 秒强钩子
- 从全景界面瞬间按到某一个对比结果卡上
- 左侧演因果、右侧砸核心数字的经典双栏节奏

## 避坑命门

- 强依赖 16:9 宽屏桌面与右侧留白大数字，已限定 aspects: ["16x9"]
- 6f 急推段的 log 空间插值与阻尼回弹公式切忌改成普通线性放大

## 可调 Props

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `appName / windowTitle` | `string` | `工作台标题` | 模拟桌面顶栏信息 |
| `metric / unit` | `string` | `"31" / "Cards"` | 右侧巨幅核心数字与单位 |
| `title / subtitle` | `string` | `标题与副标` | 右侧收束文案 |
| `cardTitleBefore / After` | `string` | `对比标题` | 主角卡前后状态切换文案 |

## 音效钉帧锚点（归一化比例）

| 音效文件 | 位置 | 音量 | 说明 |
|---|---|---|---|
| `whoosh.wav` | 25% | 0.72 | 6f log 空间急推 |
| `stamp.wav` | 30% | 0.76 | 聚光锁定落定 |
| `chime.wav` | 48% | 0.52 | 右侧大数字升起 |

## 调用提示词示例

```text
请使用 motion-cards 的 crash-zoom-ui-focus 镜头卡（9:16 竖屏 / 16:9 横屏），完整读取 cards/crash-zoom-ui-focus/Card.tsx 源码并移植其物理缓动与安全区布局，将文案替换为：...
```
