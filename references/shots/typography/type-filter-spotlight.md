---
id: type-filter-spotlight
title: 打字检索聚光滑位
titleEn: Type Filter Spotlight
category: typography
moodFamily: porcelain
energy: high
durationSec: 6.5
durationFrames30: 195
aspects: [16x9]
supportsTransparent: false
source: cards/type-filter-spotlight/Card.tsx
meta: cards/type-filter-spotlight/meta.ts
---

# 打字检索聚光滑位（`type-filter-spotlight`）

> 本文件由 `npm run build:gallery` 从 `cards/type-filter-spotlight/meta.ts` 单源自动生成，请勿手工修改。

- **叙事分类**：检索聚焦（`typography`）
- **视觉家族**：瓷白交互（`porcelain`）
- **能量等级**：`high`
- **推荐时长**：6.5s（30fps 下 195 帧；按 `fps` 与时长比例自适应）
- **支持画幅**：16:9
- **透明叠加**：全屏实底
- **真实源码**：`cards/type-filter-spotlight/Card.tsx`
- **表面色彩 Token**：`bg: #EEF2F8` · `ink: #0D1324` · `accent: #2F5BFF` · `muted: #4C566E`

## 一句话说明

三段变焦相机贴近搜索框打字 → 拉开全景过滤（非目标虚焦下沉）→ 目标卡带纵向 SpeedBlur 滑至首位 + 点击双圈涟漪展开详情。

## 适用场景

- 从众多工具/技能/案例中秒速定位目标主角
- 搜索、筛选、AI 调度路由机制的可视化讲解
- 产品目录或插件市场亮点演示

## 避坑命门

- 强依赖 4×3 宽屏卡片矩阵与三段变焦运镜，已限定 aspects: ["16x9"]
- items 长度固定 12 项保证 4×3 构图饱满，query 与目标卡 name 尽量保持一致

## 可调 Props

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `title / badge` | `string` | `顶标题与数量角标` | 左上/右上标题信息 |
| `query` | `string` | `"motion-cards"` | 模拟键盘敲入的检索词 |
| `targetIndex` | `number` | `4` | 最终滑到首位的目标卡索引 (0-11) |
| `items` | `Array<{cat,name,desc}>` | `12 张卡` | 4×3 矩阵卡片数据 |
| `detailTag / Title / Desc` | `string` | `展开详情` | 点击目标卡后右侧展开内容 |

## 音效钉帧锚点（归一化比例）

| 音效文件 | 位置 | 音量 | 说明 |
|---|---|---|---|
| `tick.wav` | 14% | 0.4 | 打字启动 |
| `tick.wav` | 24% | 0.4 | 打字中段 |
| `whoosh.wav` | 44% | 0.56 | 过滤拉开 + 目标卡滑位 |
| `pop.wav` | 68% | 0.65 | 光标点击双圈涟漪 |
| `chime.wav` | 72% | 0.48 | 详情卡片展开 |

## 调用提示词示例

```text
请使用 motion-cards 的 type-filter-spotlight 镜头卡（9:16 竖屏 / 16:9 横屏），完整读取 cards/type-filter-spotlight/Card.tsx 源码并移植其物理缓动与安全区布局，将文案替换为：...
```
