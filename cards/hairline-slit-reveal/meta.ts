import {z} from 'zod';
import type {CardMeta} from '../../assets/lib/types';

export const hairlineSlitRevealSchema = z.object({
  prevLabel: z.string(),
  chapterLabel: z.string(),
  title: z.string(),
  subtitle: z.string(),
  footnote: z.string(),
  slitColor: z.string().default('#17130F'),
  accentColor: z.string().default('#E5432D'),
  slitAngleDeg: z.number().default(0),
  paperGrainOpacity: z.number().default(0.06),
  muted: z.boolean().default(false),
});

export type HairlineSlitRevealProps = z.infer<typeof hairlineSlitRevealSchema>;

export const hairlineSlitRevealMeta: CardMeta<typeof hairlineSlitRevealSchema> = {
  id: 'hairline-slit-reveal',
  title: '光缝启幕章节转场',
  titleEn: 'Hairline Slit Reveal',
  category: 'transition',
  moodFamily: 'paper',
  energy: 'high',
  summary:
    '旧暗场文字蓄力崩散→光缝拖影高速拉出迸发微光→对称裂开暖纸视窗，标题逐字过冲蹦出+朱红标尺鞭甩扫出+呼吸漂浮交接。',
  durationSec: 2.8,
  aspects: ['9x16', '16x9'],
  posterAt: 0.60,
  supportsTransparent: false,
  surfaces: {
    bg: '#F0EBE1',
    ink: '#17130F',
    accent: '#E5432D',
    muted: '#5E554B',
  },
  useCases: [
    '从暗色科技片段高张力切入暖纸观点章节',
    '多章节深度科普/测评视频的“01 / 02 / 03”高级幕封',
    '替代廉价硬切与花哨闪白，兼具书页精密感与文字弹性',
  ],
  avoidPitfalls: [
    '标题控制在 2–8 个汉字最显高级，过长会削弱衬线留白张力',
    '光缝倾角建议保持 0° 或 ±4° 以内，倾角过大会破坏社论秩序感',
  ],
  sfxCues: [
    {file: 'whoosh.wav', at: 0.04, volume: 0.55, note: '1px 精密光缝带残影拉出'},
    {file: 'shutter.wav', at: 0.25, volume: 0.68, note: '光缝劈开微震与火花迸发'},
    {file: 'pop.wav', at: 0.40, volume: 0.52, note: '衬线标题逐字过冲蹦出'},
    {file: 'tick.wav', at: 0.66, volume: 0.44, note: '朱红标尺鞭甩落位'},
  ],
  schema: hairlineSlitRevealSchema,
  defaultProps: {
    prevLabel: '01 / PROBLEM',
    chapterLabel: '02 / ARCHITECTURE',
    title: '单源驱动架构',
    subtitle: '一套确定性源码同时派生配方卡与双画幅画廊',
    footnote: 'MOTION-CARDS · EDITORIAL TRANSITION',
    slitColor: '#17130F',
    accentColor: '#E5432D',
    slitAngleDeg: 0,
    paperGrainOpacity: 0.06,
    muted: false,
  },
  stressProps: {
    prevLabel: '01 / LEGACY WORKFLOW',
    chapterLabel: '02 / EXTREME LONG CHAPTER INDEX',
    title: '跨平台双画幅自动化渲染架构',
    subtitle: '从灵感调研到去重选品再到零漂移配方卡与在线画廊全链路打通',
    footnote: 'STRESS TEST · 9:16 SAFE WINDOW CHECK',
    slitColor: '#17130F',
    accentColor: '#E5432D',
    slitAngleDeg: 2,
    paperGrainOpacity: 0.06,
    muted: true,
  },
  propDocs: [
    {name: 'prevLabel', type: 'string', defaultValue: '"01 / PROBLEM"', description: '旧暗场顶角章节索引（亦会拆字崩散）'},
    {name: 'chapterLabel', type: 'string', defaultValue: '"02 / ARCHITECTURE"', description: '新暖纸章节等宽眉标'},
    {name: 'title', type: 'string', defaultValue: '"单源驱动架构"', description: '中央逐字过冲蹦出的衬线大标题'},
    {name: 'subtitle', type: 'string', defaultValue: '"一套确定性源码..."', description: '章节副标说明'},
    {name: 'slitColor / accentColor', type: 'string', defaultValue: '#17130F / #E5432D', description: '光缝墨色与强调朱红'},
    {name: 'slitAngleDeg', type: 'number', defaultValue: '0', description: '光缝倾角（建议 0 或 ±4）'},
    {name: 'paperGrainOpacity', type: 'number', defaultValue: '0.06', description: '动态暖纸颗粒强度'},
  ],
};
