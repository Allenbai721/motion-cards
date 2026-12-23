# motion-cards · 电影感旗舰动效镜头样本册

[English](README.md) | **中文**

开源、单源驱动的 **Remotion 电影感新媒体动效卡库** 与 **AI Agent Skill**。首批 8 张旗舰卡直接从真实爆款视频工程源码精雕抽取，完整保留 2.5D/3D 运镜、方向性 `SpeedBlur`、自适应快门残影、动态胶片颗粒与 `BreathStage` 呼吸舞台。

- **在线画廊**：https://Allenbai721.github.io/motion-cards/
- **一键安装 Skill**：`npx skills add Allenbai721/motion-cards`

## 首批 8 张旗舰卡（v0.1）

| 卡名 ID | 叙事分类 | 视觉家族 | 支持画幅 | 时长 |
|---|---|---|---|---|
| `reticle-outline-reveal` | 钩子开场 | `midnight` | 9:16 / 16:9（透明叠层） | 3.6s |
| `fracture-glitch-poster` | 钩子开场 | `ember` | 9:16 / 16:9 | 2.8s |
| `crash-zoom-ui-focus` | 钩子开场 | `porcelain` | 仅 16:9 | 4.5s |
| `cursor-bento-flyover` | 数据交互 | `porcelain` | 仅 16:9 | 8.0s |
| `type-filter-spotlight` | 检索聚焦 | `porcelain` | 仅 16:9 | 6.5s |
| `slider-before-after-scrub` | 对比展示 | `midnight` | 9:16 / 16:9 | 4.6s |
| `terminal-3d-flythrough` | 数据交互 | `midnight` | 仅 16:9 | 6.4s |
| `grain-dissolve-outro` | 品牌收尾 | `midnight` | 9:16 / 16:9 | 4.8s |

## 快速开始

```bash
npm install
npm run gen:sfx
npm run build:gallery
npm run test:smoke
npm run render:previews
npm run serve:gallery   # http://127.0.0.1:4179
```

## 开源协议

MIT 协议（见 [LICENSE](LICENSE)）。
