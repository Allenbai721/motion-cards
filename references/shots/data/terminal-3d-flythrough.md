---
id: terminal-3d-flythrough
title: 3D 三窗终端飞行
titleEn: Terminal 3D Flythrough
category: data
moodFamily: midnight
energy: high
durationSec: 6.4
durationFrames30: 192
aspects: [16x9]
supportsTransparent: false
source: cards/terminal-3d-flythrough/Card.tsx
meta: cards/terminal-3d-flythrough/meta.ts
---

# 3D 三窗终端飞行（`terminal-3d-flythrough`）

> 本文件由 `npm run build:gallery` 从 `cards/terminal-3d-flythrough/meta.ts` 单源自动生成，请勿手工修改。

- **叙事分类**：数据交互（`data`）
- **视觉家族**：暗蓝电影（`midnight`）
- **能量等级**：`high`
- **推荐时长**：6.4s（30fps 下 192 帧；按 `fps` 与时长比例自适应）
- **支持画幅**：16:9
- **透明叠加**：全屏实底
- **真实源码**：`cards/terminal-3d-flythrough/Card.tsx`
- **表面色彩 Token**：`bg: #050810` · `ink: #F8FAFC` · `accent: #FACC15` · `muted: #94A3B8`

## 一句话说明

3D 空间三步工作流窗口弧线飞行 + 逐线投影透视网格地面 + 听写胶囊 + 分段进度条与 READY 交付。

## 适用场景

- 演示“输入 → 处理 → 交付”三步自动化工作流
- AI Agent、CLI 工具、自动化脚本能力展示
- 技术教学视频的成果落地段落

## 避坑命门

- 强依赖 16:9 宽屏透视深度，已限定 aspects: ["16x9"]
- promptText 控制在 12-16 字内，保证飞离前听写打字完整收尾

## 可调 Props

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `step1Label / step2Label / step3Label` | `string` | `三步标签` | 三个 3D 窗口顶栏名称 |
| `promptText` | `string` | `"用纯代码画透核心原理"` | 窗口 1 听写打字内容 |
| `command / logLine1 / logLine2` | `string` | `渲染命令与日志` | 窗口 2 处理进度内容 |
| `outputCmd / outputBadge / outputFile` | `string` | `交付状态` | 窗口 3 最终交付标识 |

## 音效钉帧锚点（归一化比例）

| 音效文件 | 位置 | 音量 | 说明 |
|---|---|---|---|
| `whoosh.wav` | 4% | 0.42 | 窗口 1 落座 |
| `whoosh.wav` | 34% | 0.55 | 弧线飞往窗口 2 |
| `whoosh.wav` | 65% | 0.55 | 弧线飞往窗口 3 |
| `chime.wav` | 82% | 0.68 | READY 交付点亮 |

## 调用提示词示例

```text
请使用 motion-cards 的 terminal-3d-flythrough 镜头卡（9:16 竖屏 / 16:9 横屏），完整读取 cards/terminal-3d-flythrough/Card.tsx 源码并移植其物理缓动与安全区布局，将文案替换为：...
```
