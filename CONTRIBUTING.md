# 贡献新镜头卡指南

感谢你为 `motion-cards` 贡献高质量镜头卡！

## 新增流程

1. 使用脚手架创建单源目录：
   ```bash
   npm run new:card -- --id your-card-id --category data --mood kinetic-dark --title "你的卡名"
   ```
2. 按 [references/card-spec.md](references/card-spec.md) 实现双画幅 `Card.tsx` 与完整的 `meta.ts`（含 `stressProps`）。
3. 在 `cards/index.ts` 注册导出。
4. 本地验证：
   ```bash
   npm run typecheck
   npm test
   npm run build:gallery
   npm run test:smoke
   npm run render:previews -- --id your-card-id
   ```
5. 提交 PR（**不要**提交 `gallery/media/*.mp4`，CI 会自动渲染预览并部署到 Pages）。
