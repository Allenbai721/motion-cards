# SampleReel 成片模板

演示如何用 `<Series>` 将 3 张视觉家族一致（`kinetic-dark` + `glass-overlay`）的镜头卡串联成一支 **11 秒** 的完整短视频：

1. `hook-stamp-headline`（3.5s）— 前 3 秒强钩子砸屏开场
2. `stat-odometer-burst`（4.0s）— 核心数据滚动爆发
3. `cta-follow-card`（3.5s）— 账号名片三连引导收尾

## 渲染命令

```bash
# 竖屏 9:16 (抖音 / 视频号 / 小红书 / Reels)
npx remotion render src/index.ts sample-reel-9x16 out/sample-9x16.mp4

# 横屏 16:9 (B站 / YouTube)
npx remotion render src/index.ts sample-reel-16x9 out/sample-16x9.mp4
```

也可以将任一张支持透明叠加的卡传入 `transparent: true` 单独渲染带透明通道的贴片：

```bash
npx remotion render src/index.ts stat-odometer-burst-9x16 out/stat.webm --codec=vp9 --pixel-format=yuva420p --props='{"transparent":true}'
```
