import {z} from 'zod';
import type {CardMeta} from '../../assets/lib/types';

export const typeFilterSpotlightSchema = z.object({
  title: z.string(),
  badge: z.string(),
  query: z.string(),
  targetIndex: z.number().min(0).max(11).default(4),
  items: z
    .array(
      z.object({
        cat: z.string(),
        name: z.string(),
        desc: z.string(),
      }),
    )
    .length(12),
  detailTag: z.string(),
  detailTitle: z.string(),
  detailDesc: z.string(),
  accent: z.string().default('#2F5BFF'),
  muted: z.boolean().default(false),
});

export type TypeFilterSpotlightProps = z.infer<typeof typeFilterSpotlightSchema>;

export const typeFilterSpotlightMeta: CardMeta<typeof typeFilterSpotlightSchema> = {
  id: 'type-filter-spotlight',
  title: '打字检索聚光滑位',
  titleEn: 'Type Filter Spotlight',
  category: 'typography',
  moodFamily: 'porcelain',
  energy: 'high',
  summary: '三段变焦相机贴近搜索框打字 → 拉开全景过滤（非目标虚焦下沉）→ 目标卡带纵向 SpeedBlur 滑至首位 + 点击双圈涟漪展开详情。',
  durationSec: 6.5,
  aspects: ['16x9'],
  posterAt: 0.78,
  supportsTransparent: false,
  surfaces: {
    bg: '#EEF2F8',
    ink: '#0D1324',
    accent: '#2F5BFF',
    muted: '#4C566E',
  },
  useCases: [
    '从众多工具/技能/案例中秒速定位目标主角',
    '搜索、筛选、AI 调度路由机制的可视化讲解',
    '产品目录或插件市场亮点演示',
  ],
  avoidPitfalls: [
    '强依赖 4×3 宽屏卡片矩阵与三段变焦运镜，已限定 aspects: ["16x9"]',
    'items 长度固定 12 项保证 4×3 构图饱满，query 与目标卡 name 尽量保持一致',
  ],
  sfxCues: [
    {file: 'tick.wav', at: 0.14, volume: 0.4, note: '打字启动'},
    {file: 'tick.wav', at: 0.24, volume: 0.4, note: '打字中段'},
    {file: 'whoosh.wav', at: 0.44, volume: 0.56, note: '过滤拉开 + 目标卡滑位'},
    {file: 'pop.wav', at: 0.68, volume: 0.65, note: '光标点击双圈涟漪'},
    {file: 'chime.wav', at: 0.72, volume: 0.48, note: '详情卡片展开'},
  ],
  schema: typeFilterSpotlightSchema,
  defaultProps: {
    title: '动效镜头库 · 实时检索',
    badge: '共 12 张示例卡 · 可扩展',
    query: 'motion-cards',
    targetIndex: 4,
    items: [
      {cat: '内容排版', name: 'md2wechat', desc: '长文一键排版草稿'},
      {cat: '视觉设计', name: 'social-card', desc: 'Swiss 风格 3:4 贴图'},
      {cat: '内容发布', name: 'weixin-pub', desc: '草稿箱自动推送'},
      {cat: '深度调研', name: 'deep-research', desc: '多源并发调研'},
      {cat: '视频动效', name: 'motion-cards', desc: '电影感通用镜头卡'},
      {cat: '表格建模', name: 'minimax-xlsx', desc: '公式核验与建模'},
      {cat: '前端体验', name: 'ui-ux-pro', desc: '配色字体规范'},
      {cat: '工程编排', name: 'superpowers', desc: 'TDD 与调试工作流'},
      {cat: '时间线', name: 'hyperframes', desc: '确定性动画合成'},
      {cat: '去模板味', name: 'hallmark', desc: '高辨识度网页设计'},
      {cat: '研发协同', name: 'github-cli', desc: 'PR / Issue 自动化'},
      {cat: '逆向拆解', name: 'rea-video', desc: '爆款镜头逐帧拆解'},
    ],
    detailTag: 'CARD READY · 换任何 AI 直接秒读',
    detailTitle: '单源源码 + 配方卡 = 可复用资产',
    detailDesc: '直接复制提示词：“读取 Card.tsx 并保留物理缓动与安全区布局。”',
    accent: '#2F5BFF',
    muted: false,
  },
  stressProps: {
    title: '多模态创作者技能资产库 · 实时检索演示',
    badge: '共 31 张标准卡片 · 跨平台可复用',
    query: 'motion-cards',
    targetIndex: 4,
    items: [
      {cat: '内容排版', name: 'md2wechat', desc: '长文一键排版草稿'},
      {cat: '视觉设计', name: 'social-card', desc: 'Swiss 风格 3:4 贴图'},
      {cat: '内容发布', name: 'weixin-pub', desc: '草稿箱自动推送'},
      {cat: '深度调研', name: 'deep-research', desc: '多源并发调研'},
      {cat: '视频动效', name: 'motion-cards', desc: '电影感通用镜头卡库'},
      {cat: '表格建模', name: 'minimax-xlsx', desc: '公式核验与建模'},
      {cat: '前端体验', name: 'ui-ux-pro', desc: '配色字体规范'},
      {cat: '工程编排', name: 'superpowers', desc: 'TDD 与调试工作流'},
      {cat: '时间线', name: 'hyperframes', desc: '确定性动画合成'},
      {cat: '去模板味', name: 'hallmark', desc: '高辨识度网页设计'},
      {cat: '研发协同', name: 'github-cli', desc: 'PR / Issue 自动化'},
      {cat: '逆向拆解', name: 'rea-video', desc: '爆款镜头逐帧拆解'},
    ],
    detailTag: 'READY · 支持 9:16 与 16:9 双画幅',
    detailTitle: '每次出片顺手沉淀成开源镜头卡',
    detailDesc: '单源元数据自动生成配方文档与在线预览样本册，零手工维护成本。',
    accent: '#2F5BFF',
    muted: true,
  },
  propDocs: [
    {name: 'title / badge', type: 'string', defaultValue: '顶标题与数量角标', description: '左上/右上标题信息'},
    {name: 'query', type: 'string', defaultValue: '"motion-cards"', description: '模拟键盘敲入的检索词'},
    {name: 'targetIndex', type: 'number', defaultValue: '4', description: '最终滑到首位的目标卡索引 (0-11)'},
    {name: 'items', type: 'Array<{cat,name,desc}>', defaultValue: '12 张卡', description: '4×3 矩阵卡片数据'},
    {name: 'detailTag / Title / Desc', type: 'string', defaultValue: '展开详情', description: '点击目标卡后右侧展开内容'},
  ],
};
