/**
 * Scaffold a new single-source motion card under cards/<slug>/.
 * Usage: npm run new:card -- --id my-hook --category hook --title "高能标题"
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        args[key] = true;
      } else {
        args[key] = val;
        i++;
      }
    }
  }
  return args;
}

function toPascal(slug) {
  return slug
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join('');
}

function toCamel(slug) {
  const p = toPascal(slug);
  return p.charAt(0).toLowerCase() + p.slice(1);
}

const VALID_CATEGORIES = ['hook', 'data', 'compare', 'typography', 'transition', 'outro'];
const VALID_MOODS = ['midnight', 'porcelain', 'paper', 'ember'];

const args = parseArgs(process.argv.slice(2));
const id = args.id;
const category = args.category || 'typography';
const mood = args.mood || 'midnight';
const title = args.title || toPascal(id || 'new-card');

if (!id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
  console.error('Error: provide a valid kebab-case --id, e.g. --id mega-stat-flip');
  process.exit(1);
}
if (!VALID_CATEGORIES.includes(category)) {
  console.error(`Error: --category must be one of ${VALID_CATEGORIES.join(', ')}`);
  process.exit(1);
}
if (!VALID_MOODS.includes(mood)) {
  console.error(`Error: --mood must be one of ${VALID_MOODS.join(', ')}`);
  process.exit(1);
}

const cardDir = path.join(rootDir, 'cards', id);
if (fs.existsSync(cardDir)) {
  console.error(`Error: card directory already exists: ${cardDir}`);
  process.exit(1);
}

const pascal = toPascal(id);
const camel = toCamel(id);

const metaCode = `import {z} from 'zod';
import type {CardMeta} from '../../assets/lib/types';

export const ${camel}Schema = z.object({
  headline: z.string(),
  subtitle: z.string(),
  accent: z.string().default('#FF4D00'),
  transparent: z.boolean().default(false),
  muted: z.boolean().default(false),
});

export type ${pascal}Props = z.infer<typeof ${camel}Schema>;

export const ${camel}Meta: CardMeta<typeof ${camel}Schema> = {
  id: '${id}',
  title: '${title}',
  titleEn: '${id.replace(/-/g, ' ')}',
  category: '${category}',
  moodFamily: '${mood}',
  energy: 'medium',
  summary: '一句话描述这个镜头的核心动效与叙事作用。',
  durationSec: 3.5,
  posterAt: 0.6,
  supportsTransparent: true,
  surfaces: {
    bg: '#121316',
    ink: '#F8FAFC',
    accent: '#FF4D00',
    muted: '#94A3B8',
  },
  useCases: [
    '说明最适合的 1-2 个新媒体使用场景',
  ],
  avoidPitfalls: [
    '标注最容易爆版或破坏节奏的避坑要点',
  ],
  sfxCues: [
    {file: 'whoosh.wav', at: 0.05, volume: 0.4, note: '元素入场'},
    {file: 'pop.wav', at: 0.25, volume: 0.5, note: '主视觉落定'},
  ],
  schema: ${camel}Schema,
  defaultProps: {
    headline: '替换成你的核心标题',
    subtitle: '补充一句简洁明了的解释文案',
    accent: '#FF4D00',
    transparent: false,
    muted: false,
  },
  stressProps: {
    headline: '这是一段用来测试极端换行与安全区的超长中文标题文案',
    subtitle: '确保在 9:16 竖屏和 16:9 横屏下都不会溢出平台 UI 遮挡区域',
    accent: '#FF4D00',
    transparent: false,
    muted: true,
  },
  propDocs: [
    {name: 'headline', type: 'string', defaultValue: '"替换成你的核心标题"', description: '主标题'},
    {name: 'subtitle', type: 'string', defaultValue: '"补充一句简洁明了的解释文案"', description: '副标题'},
    {name: 'accent', type: 'string', defaultValue: '"#FF4D00"', description: '主强调色'},
    {name: 'transparent', type: 'boolean', defaultValue: 'false', description: '透明背景叠加模式'},
  ],
};
`;

const cardCode = `import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {expoOut, stagePhases, subProgress} from '../../assets/lib/motion';
import {AudioCueTrack, FilmGrain, Vignette} from '../../assets/lib/polish';
import {FONT_SANS, useStage} from '../../assets/lib/stage';
import type {CardDefinition} from '../../assets/lib/types';
import {${camel}Meta, ${camel}Schema, type ${pascal}Props} from './meta';

export const ${pascal}Card: React.FC<${pascal}Props> = ({
  headline,
  subtitle,
  accent,
  transparent,
  muted,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames, isPortrait, unit, safeInset} = useStage();
  const {t, exit} = stagePhases(frame, durationInFrames, 0.32, 0.54);

  const enterP = expoOut(subProgress(t, 0, 0.28));
  const exitP = expoOut(exit);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparent ? 'transparent' : '#121316',
        color: '#F8FAFC',
        fontFamily: FONT_SANS,
        overflow: 'hidden',
      }}
    >
      {!transparent && (
        <>
          <Vignette strength={0.45} />
          <FilmGrain opacity={0.04} />
        </>
      )}
      <AudioCueTrack cues={${camel}Meta.sfxCues} muted={muted} />

      <div
        style={{
          position: 'absolute',
          top: safeInset.top,
          right: safeInset.right,
          bottom: safeInset.bottom,
          left: safeInset.left,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          opacity: enterP * (1 - exitP),
          transform: \`translateY(\${(1 - enterP) * 32 * unit}px)\`,
        }}
      >
        <div
          style={{
            width: 80 * unit,
            height: 8 * unit,
            backgroundColor: accent,
            marginBottom: 28 * unit,
          }}
        />
        <div
          style={{
            fontSize: (isPortrait ? 72 : 84) * unit,
            fontWeight: 900,
            lineHeight: 1.18,
            wordBreak: 'break-word',
          }}
        >
          {headline}
        </div>
        <div
          style={{
            fontSize: (isPortrait ? 32 : 34) * unit,
            color: '#CBD5E1',
            marginTop: 22 * unit,
            lineHeight: 1.4,
            wordBreak: 'break-word',
          }}
        >
          {subtitle}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const ${camel}Card: CardDefinition<typeof ${camel}Schema> = {
  meta: ${camel}Meta,
  Component: ${pascal}Card,
};
`;

fs.mkdirSync(cardDir, {recursive: true});
fs.writeFileSync(path.join(cardDir, 'meta.ts'), metaCode);
fs.writeFileSync(path.join(cardDir, 'Card.tsx'), cardCode);

console.log(`Created card scaffold at cards/${id}/`);
console.log('Next steps:');
console.log(`  1. Register ${camel}Card in cards/index.ts`);
console.log('  2. Edit Card.tsx and meta.ts');
console.log('  3. Run: npm run build:gallery && npm run test:smoke && npm run render:previews');
