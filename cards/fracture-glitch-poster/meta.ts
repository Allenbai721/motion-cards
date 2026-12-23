import {z} from 'zod';
import type {CardMeta} from '../../assets/lib/types';

export const fractureGlitchPosterSchema = z.object({
  eyebrow: z.string(),
  headline: z.string(),
  subline: z.string(),
  accent: z.string().default('#FACC15'),
  danger: z.string().default('#FF3B5C'),
  shatter: z.boolean().default(true),
  muted: z.boolean().default(false),
});

export type FractureGlitchPosterProps = z.infer<typeof fractureGlitchPosterSchema>;

export const fractureGlitchPosterMeta: CardMeta<typeof fractureGlitchPosterSchema> = {
  id: 'fracture-glitch-poster',
  title: '瓦片故障爆裂海报',
  titleEn: 'Fracture Glitch Poster',
  category: 'hook',
  moodFamily: 'ember',
  energy: 'peak',
  summary: '5×5 3D 瓦片按曼哈顿距离延迟聚合、阻尼微摆，叠加 2 帧 bucket RGB 故障撕裂与向外炸散。',
  durationSec: 2.8,
  aspects: ['9x16', '16x9'],
  posterAt: 0.44,
  supportsTransparent: false,
  surfaces: {
    bg: '#050810',
    ink: '#FFFFFF',
    accent: '#FF3B5C',
    muted: '#FDA4AF',
  },
  useCases: [
    '报错/痛点/灾难现场开场（429、宕机、踩坑、归零）',
    '悬念钩子与危机感转折点',
    '情绪高能冲击片头',
  ],
  avoidPitfalls: [
    'headline 保持 2-5 个字符（如 429 / 崩了 / 0%）最具海报张力',
    'subline 建议用英文短词或 6-10 字中文，确保 RGB 分离撕裂时清晰可读',
  ],
  sfxCues: [
    {file: 'whoosh.wav', at: 0.04, volume: 0.52, note: '25 片瓦片高速聚合'},
    {file: 'tick.wav', at: 0.34, volume: 0.48, note: '故障乱码撕裂'},
    {file: 'stamp.wav', at: 0.54, volume: 0.9, note: '海报向外炸散脉冲'},
  ],
  schema: fractureGlitchPosterSchema,
  defaultProps: {
    eyebrow: 'HTTP 429 · RATE LIMITED',
    headline: '429',
    subline: 'TOO MANY REQUESTS',
    accent: '#FACC15',
    danger: '#FF3B5C',
    shatter: true,
    muted: false,
  },
  stressProps: {
    eyebrow: 'CRITICAL ALERT · SYSTEM OVERLOAD',
    headline: '卡死',
    subline: 'ALL WORKFLOWS BLOCKED NOW',
    accent: '#FACC15',
    danger: '#FF3B5C',
    shatter: true,
    muted: true,
  },
  propDocs: [
    {name: 'eyebrow', type: 'string', defaultValue: '"HTTP 429 · RATE LIMITED"', description: '顶部警示索引'},
    {name: 'headline', type: 'string', defaultValue: '"429"', description: '中央巨型符号或短词'},
    {name: 'subline', type: 'string', defaultValue: '"TOO MANY REQUESTS"', description: '故障乱码副行'},
    {name: 'shatter', type: 'boolean', defaultValue: 'true', description: '结尾是否向外炸散'},
  ],
};
