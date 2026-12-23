import {z} from 'zod';
import type {CardMeta} from '../../assets/lib/types';

export const reticleOutlineRevealSchema = z.object({
  word: z.string(),
  subEn: z.string(),
  leftLabel: z.string(),
  leftValue: z.string(),
  rightLabel: z.string(),
  rightValue: z.string(),
  accent: z.string().default('#FACC15'),
  blue: z.string().default('#38BDF8'),
  transparent: z.boolean().default(false),
  muted: z.boolean().default(false),
});

export type ReticleOutlineRevealProps = z.infer<typeof reticleOutlineRevealSchema>;

export const reticleOutlineRevealMeta: CardMeta<typeof reticleOutlineRevealSchema> = {
  id: 'reticle-outline-reveal',
  title: '准星咬合白热字',
  titleEn: 'Reticle Outline Reveal',
  category: 'hook',
  moodFamily: 'midnight',
  energy: 'peak',
  summary: '四角 L 准星带方向性 SpeedBlur 飞入咬合，72 格双环反向刻度收拢，空心描边字 1 帧硬切白热实心。',
  durationSec: 3.6,
  aspects: ['9x16', '16x9'],
  posterAt: 0.78,
  supportsTransparent: true,
  surfaces: {
    bg: '#060A14',
    ink: '#FFFBEA',
    accent: '#FACC15',
    muted: '#94A3B8',
  },
  useCases: [
    '硬核概念揭晓、技术名词亮相、核心主角词定格',
    '科普视频“今天的主角就是——XX”的高能开场拍',
    '支持透明叠层直接压在背景视频之上',
  ],
  avoidPitfalls: [
    '主词控制在 2-5 个汉字或 1 个短英文词，字号巨大极具冲击力',
    '1 帧硬切白热的 POP 拍点切忌改成渐变，那一下“点亮感”是本卡命门',
  ],
  sfxCues: [
    {file: 'whoosh.wav', at: 0.06, volume: 0.5, note: '准星飞入'},
    {file: 'tick.wav', at: 0.33, volume: 0.55, note: '四角 L 咬合锁定'},
    {file: 'stamp.wav', at: 0.62, volume: 0.85, note: '空心字 1f 硬切白热实心'},
    {file: 'chime.wav', at: 0.66, volume: 0.45, note: '副标题亮起余韵'},
  ],
  schema: reticleOutlineRevealSchema,
  defaultProps: {
    word: '核心杠杆',
    subEn: 'HIGH LEVERAGE',
    leftLabel: '旧思路',
    leftValue: '低效堆时长',
    rightLabel: '新机制',
    rightValue: '精准破局',
    accent: '#FACC15',
    blue: '#38BDF8',
    transparent: false,
    muted: false,
  },
  stressProps: {
    word: '超级复利系统',
    subEn: 'COMPOUNDING ENGINE',
    leftLabel: '传统生产模式',
    leftValue: '每次从零手搓',
    rightLabel: '标准化资产流',
    rightValue: '一次沉淀复用',
    accent: '#FACC15',
    blue: '#38BDF8',
    transparent: false,
    muted: true,
  },
  propDocs: [
    {name: 'word', type: 'string', defaultValue: '"核心杠杆"', description: '中央巨幅主词（2-5 字最佳）'},
    {name: 'subEn', type: 'string', defaultValue: '"HIGH LEVERAGE"', description: '下方英文/副标索引'},
    {name: 'leftLabel / leftValue', type: 'string', defaultValue: '旧思路 / 低效堆时长', description: '左侧对照读数'},
    {name: 'rightLabel / rightValue', type: 'string', defaultValue: '新机制 / 精准破局', description: '右侧锁定读数'},
    {name: 'transparent', type: 'boolean', defaultValue: 'false', description: '透明背景叠加模式'},
  ],
};
