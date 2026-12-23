/**
 * Single-source generator:
 *   Reads cards/index.ts metadata and automatically derives:
 *     1. references/shots/<category>/<id>.md  (agent-friendly shot recipe cards)
 *     2. gallery/api/library.json             (static gallery data feed)
 *
 * Pass --check to verify zero drift in CI without modifying files.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {CARDS} from '../cards/index.ts';
import {CATEGORY_LABELS, MOOD_LABELS} from '../assets/lib/types.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const checkMode = process.argv.includes('--check');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, {recursive: true});
  }
}

function renderRecipeMarkdown(card) {
  const m = card.meta;
  const cat = CATEGORY_LABELS[m.category];
  const mood = MOOD_LABELS[m.moodFamily];
  const durationFrames30 = Math.round(m.durationSec * 30);

  const propsRows = m.propDocs
    .map((p) => `| \`${p.name}\` | \`${p.type}\` | \`${p.defaultValue}\` | ${p.description} |`)
    .join('\n');

  const sfxRows = m.sfxCues
    .map((c) => `| \`${c.file}\` | ${Math.round(c.at * 100)}% | ${c.volume ?? 0.65} | ${c.note ?? '-'} |`)
    .join('\n');

  const aspects = m.aspects ?? ['9x16', '16x9'];
  return `---
id: ${m.id}
title: ${m.title}
titleEn: ${m.titleEn}
category: ${m.category}
moodFamily: ${m.moodFamily}
energy: ${m.energy}
durationSec: ${m.durationSec}
durationFrames30: ${durationFrames30}
aspects: [${aspects.join(', ')}]
supportsTransparent: ${m.supportsTransparent}
source: cards/${m.id}/Card.tsx
meta: cards/${m.id}/meta.ts
---

# ${m.title}（\`${m.id}\`）

> 本文件由 \`npm run build:gallery\` 从 \`cards/${m.id}/meta.ts\` 单源自动生成，请勿手工修改。

- **叙事分类**：${cat.zh}（\`${m.category}\`）
- **视觉家族**：${mood.zh}（\`${m.moodFamily}\`）
- **能量等级**：\`${m.energy}\`
- **推荐时长**：${m.durationSec}s（30fps 下 ${durationFrames30} 帧；按 \`fps\` 与时长比例自适应）
- **支持画幅**：${aspects.map((a) => (a === '9x16' ? '9:16' : '16:9')).join(' / ')}
- **透明叠加**：${m.supportsTransparent ? '支持（传 `transparent: true`）' : '全屏实底'}
- **真实源码**：\`cards/${m.id}/Card.tsx\`
- **表面色彩 Token**：\`bg: ${m.surfaces.bg}\` · \`ink: ${m.surfaces.ink}\` · \`accent: ${m.surfaces.accent}\` · \`muted: ${m.surfaces.muted}\`

## 一句话说明

${m.summary}

## 适用场景

${m.useCases.map((u) => `- ${u}`).join('\n')}

## 避坑命门

${m.avoidPitfalls.map((p) => `- ${p}`).join('\n')}

## 可调 Props

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
${propsRows}

## 音效钉帧锚点（归一化比例）

| 音效文件 | 位置 | 音量 | 说明 |
|---|---|---|---|
${sfxRows}

## 调用提示词示例

\`\`\`text
请使用 motion-cards 的 ${m.id} 镜头卡（9:16 竖屏 / 16:9 横屏），完整读取 cards/${m.id}/Card.tsx 源码并移植其物理缓动与安全区布局，将文案替换为：...
\`\`\`
`;
}

function buildLibraryPayload() {
  const cards = CARDS.map((card) => {
    const m = card.meta;
    const aspects = m.aspects ?? ['9x16', '16x9'];
    return {
      id: m.id,
      title: m.title,
      titleEn: m.titleEn,
      category: m.category,
      categoryLabel: CATEGORY_LABELS[m.category].zh,
      moodFamily: m.moodFamily,
      moodLabel: MOOD_LABELS[m.moodFamily].zh,
      energy: m.energy,
      summary: m.summary,
      durationSec: m.durationSec,
      durationFrames30: Math.round(m.durationSec * 30),
      aspects,
      posterAt: m.posterAt,
      supportsTransparent: m.supportsTransparent,
      surfaces: m.surfaces,
      useCases: m.useCases,
      avoidPitfalls: m.avoidPitfalls,
      sfxCount: m.sfxCues.length,
      sourcePath: `cards/${m.id}/Card.tsx`,
      recipePath: `references/shots/${m.category}/${m.id}.md`,
      propDocs: m.propDocs,
      media: {
        portraitVideo: aspects.includes('9x16') ? `./media/${m.id}-9x16.mp4` : null,
        landscapeVideo: aspects.includes('16x9') ? `./media/${m.id}-16x9.mp4` : null,
        portraitPoster: aspects.includes('9x16') ? `./media/${m.id}-poster-9x16.png` : null,
        landscapePoster: aspects.includes('16x9') ? `./media/${m.id}-poster-16x9.png` : null,
      },
    };
  });

  const categories = Object.entries(CATEGORY_LABELS).map(([key, val]) => ({
    id: key,
    label: val.zh,
    labelEn: val.en,
    count: cards.filter((c) => c.category === key).length,
  }));

  return {
    name: 'motion-cards',
    version: '0.1.0',
    stats: {
      cardCount: cards.length,
      categoryCount: categories.filter((c) => c.count > 0).length,
      transparentCount: cards.filter((c) => c.supportsTransparent).length,
    },
    categories,
    cards,
  };
}

let drift = 0;

for (const card of CARDS) {
  const m = card.meta;
  // Validate source file exists
  const sourceFile = path.join(rootDir, 'cards', m.id, 'Card.tsx');
  if (!fs.existsSync(sourceFile)) {
    console.error(`Missing Card.tsx for ${m.id}: ${sourceFile}`);
    process.exit(1);
  }

  // Write or check derived markdown recipe
  const recipeFile = path.join(rootDir, 'references', 'shots', m.category, `${m.id}.md`);
  const content = renderRecipeMarkdown(card);
  if (checkMode) {
    const existing = fs.existsSync(recipeFile) ? fs.readFileSync(recipeFile, 'utf8') : null;
    if (existing !== content) {
      console.error(`Drift detected: ${path.relative(rootDir, recipeFile)}`);
      drift++;
    }
  } else {
    ensureDir(path.dirname(recipeFile));
    fs.writeFileSync(recipeFile, content, 'utf8');
  }
}

const libraryFile = path.join(rootDir, 'gallery', 'api', 'library.json');
const libraryJson = `${JSON.stringify(buildLibraryPayload(), null, 2)}\n`;
if (checkMode) {
  const existing = fs.existsSync(libraryFile) ? fs.readFileSync(libraryFile, 'utf8') : null;
  if (existing !== libraryJson) {
    console.error('Drift detected: gallery/api/library.json');
    drift++;
  }
  if (drift > 0) {
    console.error(`Check failed with ${drift} drifted file(s). Run: npm run build:gallery`);
    process.exit(1);
  }
  console.log(`Gallery check passed (${CARDS.length} cards, 0 drift).`);
} else {
  ensureDir(path.dirname(libraryFile));
  fs.writeFileSync(libraryFile, libraryJson, 'utf8');
  console.log(`Generated ${CARDS.length} recipe cards and gallery/api/library.json`);
}
