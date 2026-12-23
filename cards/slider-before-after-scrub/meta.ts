import {z} from 'zod';
import type {CardMeta} from '../../assets/lib/types';

export const sliderBeforeAfterScrubSchema = z.object({
  beforeTag: z.string(),
  beforeTitle: z.string(),
  beforeRate: z.string(),
  beforeUnit: z.string(),
  afterTag: z.string(),
  afterTitle: z.string(),
  afterSub: z.string(),
  afterRate: z.number(),
  afterUnit: z.string(),
  danger: z.string().default('#FF3B5C'),
  accent: z.string().default('#22C55E'),
  muted: z.boolean().default(false),
});

export type SliderBeforeAfterScrubProps = z.infer<typeof sliderBeforeAfterScrubSchema>;

export const sliderBeforeAfterScrubMeta: CardMeta<typeof sliderBeforeAfterScrubSchema> = {
  id: 'slider-before-after-scrub',
  title: '双速对比拉杆',
  titleEn: 'Slider Before After Scrub',
  category: 'compare',
  moodFamily: 'midnight',
  energy: 'high',
  summary: '实心双景 clipPath 分割拉杆：先蓄力回拉、再快甩 93%、停顿后慢扫回 58% 定格对照，把手自带方向性 SpeedBlur。',
  durationSec: 4.6,
  aspects: ['9x16', '16x9'],
  posterAt: 0.72,
  supportsTransparent: false,
  surfaces: {
    bg: '#06211B',
    ink: '#F0FDF4',
    accent: '#22C55E',
    muted: '#86EFAC',
  },
  useCases: [
    '“旧方案 vs 新方案”前后硬核对比',
    '优化前后成功率、速度、成本数据一镜揭晓',
    'AI 工具提效前后直观反差展示',
  ],
  avoidPitfalls: [
    '两侧必须保持实心不透明背景，避免 clipPath 扫过时穿底透出文字',
    '“快甩慢扫”双速反差是灵魂：快甩宣告变化，慢扫让观众看清差距',
  ],
  sfxCues: [
    {file: 'whoosh.wav', at: 0.05, volume: 0.48, note: '急甩急刹入场'},
    {file: 'whoosh.wav', at: 0.25, volume: 0.72, note: '拉杆高速甩到 93%'},
    {file: 'chime.wav', at: 0.56, volume: 0.52, note: '回扫定格对照完成'},
  ],
  schema: sliderBeforeAfterScrubSchema,
  defaultProps: {
    beforeTag: '旧方案 · 狂重试',
    beforeTitle: 'while True: retry()',
    beforeRate: '24%',
    beforeUnit: '成功率',
    afterTag: '新方案 · 指数退避',
    afterTitle: 'Exponential Backoff',
    afterSub: '1s → 2s → 4s + random jitter',
    afterRate: 100,
    afterUnit: '通过率',
    danger: '#FF3B5C',
    accent: '#22C55E',
    muted: false,
  },
  stressProps: {
    beforeTag: '旧流程 · 纯人工硬搓',
    beforeTitle: 'Manual Timeline Cut',
    beforeRate: '18%',
    beforeUnit: '交付效率',
    afterTag: '新架构 · 动效卡片流',
    afterTitle: 'Deterministic Cards',
    afterSub: '单源组件驱动 · 双画幅一键直出',
    afterRate: 99,
    afterUnit: '完播提升',
    danger: '#FF3B5C',
    accent: '#22C55E',
    muted: true,
  },
  propDocs: [
    {name: 'beforeTag / beforeTitle / beforeRate', type: 'string', defaultValue: '旧方案指标', description: '右侧旧版警示面板'},
    {name: 'afterTag / afterTitle / afterSub / afterRate', type: 'string / number', defaultValue: '新方案指标', description: '左侧新版高亮面板'},
    {name: 'danger / accent', type: 'string', defaultValue: '#FF3B5C / #22C55E', description: '红绿反差强调色'},
  ],
};
