# 用 `motion-cards` 制作新媒体视频的 5 步流程

1. **拆解叙事节奏**：把脚本拆分为 3–6 秒一段的语义节拍（钩子开场 → 论据/数据/对比 → 金句停顿 → 转场 → 三连收尾）。
2. **查索引挑卡并对齐视觉家族**：
   - 查看 `gallery/api/library.json` 或本地画廊页面，确认每段的 `id`、`moodFamily` 与 `supportsTransparent`。
   - 尽量让整支视频主干卡处于同一 `moodFamily`，避免“浅纸 + 暗黑 + 玻璃”无过渡混拼。
3. **读取真实源码**：
   - 完整读取选中卡片的 `cards/<slug>/Card.tsx` 与 `cards/<slug>/meta.ts`。
   - 只替换 Props 文案、数值、强调色与是否透明，不要删减物理缓动和落定呼吸期（Hold）。
4. **串联与声效钉帧**：
   - 参考 `template/SampleReel.tsx` 用 `<Series>` 编排。
   - 每张卡自带 `AudioCueTrack`，会按归一化比例自动在对应帧触发 `public/audio/*.wav`；若用户自配 BGM，可在叠加卡上设 `muted: true` 或调低音量。
5. **双画幅静帧自检与导出**：
   - 优先用 `npx remotion still` 抽检每段高光帧，确认中文无异常换行、竖屏无遮挡后，再渲染最终 MP4（或透明通道 WebM 贴片）。
