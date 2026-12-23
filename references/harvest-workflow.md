# 日常出片 → 抽卡入库（Harvest）工作流

每次做完一支满意的新媒体视频，只需让 Agent 按以下 6 步把其中的精彩镜头沉淀成新的标准镜头卡：

1. **创建单源骨架**
   ```bash
   npm run new:card -- --id <kebab-slug> --category <hook|data|compare|typography|transition|outro> --mood <kinetic-dark|editorial-paper|glass-overlay> --title "<中文名>"
   ```
2. **脱敏并抽取 Props**
   - 清除原项目里的账号名、私密数据、硬编码文案和外部业务依赖。
   - 在 `cards/<slug>/meta.ts` 中用 `zod` 声明可调字段，填好 `defaultProps`（正常短文案）与 `stressProps`（超长中文/大数字压力文案）。
3. **移植动画并补齐双画幅契约**
   - 在 `cards/<slug>/Card.tsx` 中完整保留原有缓动曲线与节奏细节。
   - 将所有绝对帧号改为 `stagePhases(frame, durationInFrames, ...)` + `subProgress(...)`。
   - 用 `useStage()` 的 `safeInset` 与 `isPortrait` 重构 9:16 竖屏与 16:9 横屏布局（若为强定制单画幅镜头，可在 `meta.ts` 中声明 `aspects: ['9x16']` 或 `['16x9']`）。
   - 适合做贴片的卡片必须支持 `transparent?: boolean`。
4. **注册卡片**
   - 在 `cards/index.ts` 的 `CARDS` 数组中导出并注册新卡。
5. **自动派生配方卡与画廊索引**
   ```bash
   npm run build:gallery
   ```
6. **跑完验收与预览渲染**
   ```bash
   npm run typecheck
   npm test
   npm run test:smoke
   npm run render:previews -- --id <kebab-slug>
   ```
   全部通过后即可提交代码（记得保持 `gallery/media/*.mp4` 被 `.gitignore` 忽略）。
