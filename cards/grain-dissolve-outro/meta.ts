import {z} from 'zod';
import type {CardMeta} from '../../assets/lib/types';

export const grainDissolveOutroSchema = z.object({
  leadText: z.string(),
  brandName: z.string(),
  sealMark: z.string().default('MC'),
  cornerTags: z.array(z.object({label: z.string(), color: z.string()})).length(4),
  ctaTitle: z.string(),
  ctaSub: z.string(),
  accent: z.string().default('#FACC15'),
  blue: z.string().default('#38BDF8'),
  muted: z.boolean().default(false),
});

export type GrainDissolveOutroProps = z.infer<typeof grainDissolveOutroSchema>;

export const grainDissolveOutroMeta: CardMeta<typeof grainDissolveOutroSchema> = {
  id: 'grain-dissolve-outro',
  title: '砂粒凝聚品牌落版',
  titleEn: 'Grain Dissolve Outro',
  category: 'outro',
  moodFamily: 'midnight',
  energy: 'high',
  summary: '四方代表卡飞入合影 + 150 颗确定性砂粒 feDisplacementMap 沸腾凝聚成品牌名 + 几何印章翻扁过冲绽放。',
  durationSec: 4.8,
  aspects: ['9x16', '16x9'],
  posterAt: 0.8,
  supportsTransparent: false,
  surfaces: {
    bg: '#050810',
    ink: '#FFFFFF',
    accent: '#FACC15',
    muted: '#CBD5E1',
  },
  useCases: [
    '科普/干货/技术视频结尾“发布会全家福”收束',
    '开源项目或个人频道统一品牌落版',
    '用 4 张角标卡快速回顾本集 4 个关键词',
  ],
  avoidPitfalls: [
    'SVG filter/linearGradient ID 必须用 useId() 隔离（已内置）',
    'cornerTags 建议用 2-5 个短词或数字，避免角卡文字拥挤',
  ],
  sfxCues: [
    {file: 'whoosh.wav', at: 0.08, volume: 0.45, note: '四方代表卡飞入'},
    {file: 'tick.wav', at: 0.38, volume: 0.42, note: '砂粒凝聚启动'},
    {file: 'stamp.wav', at: 0.62, volume: 0.86, note: '印章翻扁过冲绽放'},
    {file: 'chime.wav', at: 0.68, volume: 0.56, note: '落版余韵'},
  ],
  schema: grainDissolveOutroSchema,
  defaultProps: {
    leadText: '{ MotionCards · Pure Code }',
    brandName: 'motion-cards',
    sealMark: 'MC',
    cornerTags: [
      {label: '429', color: '#FF3B5C'},
      {label: '双画幅', color: '#FACC15'},
      {label: '60fps', color: '#38BDF8'},
      {label: '100%', color: '#4ADE80'},
    ],
    ctaTitle: '纯代码逐帧渲染 · 0 剪映 · 0 AE',
    ctaSub: '开源动效镜头样本册',
    accent: '#FACC15',
    blue: '#38BDF8',
    muted: false,
  },
  stressProps: {
    leadText: '{ Open Source · Remotion }',
    brandName: '动效镜头样本册',
    sealMark: '影',
    cornerTags: [
      {label: '9:16', color: '#FF3B5C'},
      {label: '16:9', color: '#FACC15'},
      {label: 'ALPHA', color: '#38BDF8'},
      {label: 'MIT', color: '#4ADE80'},
    ],
    ctaTitle: '持续沉淀每条视频里最惊艳的镜头卡',
    ctaSub: '欢迎 Star & 贡献新卡',
    accent: '#FACC15',
    blue: '#38BDF8',
    muted: true,
  },
  propDocs: [
    {name: 'leadText', type: 'string', defaultValue: '"{ MotionCards · Pure Code }"', description: '砂化前前置文字'},
    {name: 'brandName', type: 'string', defaultValue: '"motion-cards"', description: '凝聚成形的品牌主名'},
    {name: 'sealMark', type: 'string', defaultValue: '"MC"', description: '翻扁绽放印章缩写'},
    {name: 'cornerTags', type: 'Array<{label,color}>', defaultValue: '4 张角卡', description: '四方飞入回顾卡'},
    {name: 'ctaTitle / ctaSub', type: 'string', defaultValue: '片尾口号与副标', description: '下方引导区'},
  ],
};
