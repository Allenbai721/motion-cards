import type React from 'react';
import type {z} from 'zod';

export type CardCategory =
  | 'hook'
  | 'data'
  | 'compare'
  | 'typography'
  | 'transition'
  | 'outro';

export type MoodFamily = 'midnight' | 'porcelain' | 'paper' | 'ember';

export type CardAspect = '9x16' | '16x9';

export type EnergyLevel = 'low' | 'medium' | 'high' | 'peak';

export interface SurfaceTokens {
  bg: string;
  ink: string;
  accent: string;
  muted: string;
}

export interface SfxCue {
  /** Relative path under public/audio/, e.g. "stamp.wav" */
  file: string;
  /** Relative position in timeline [0, 1] so cues survive fps/duration changes */
  at: number;
  volume?: number;
  note?: string;
}

export interface CardPropDoc {
  name: string;
  type: string;
  defaultValue: string;
  description: string;
}

export interface CardMeta<TSchema extends z.ZodTypeAny = z.ZodTypeAny> {
  id: string;
  title: string;
  titleEn: string;
  category: CardCategory;
  moodFamily: MoodFamily;
  energy: EnergyLevel;
  summary: string;
  durationSec: number;
  /** Supported aspect ratios; defaults to both ['9x16', '16x9'] */
  aspects?: CardAspect[];
  /** Normalized highlight frame ratio [0, 1] used for gallery posters & smoke test */
  posterAt: number;
  supportsTransparent: boolean;
  surfaces: SurfaceTokens;
  useCases: string[];
  avoidPitfalls: string[];
  sfxCues: SfxCue[];
  schema: TSchema;
  defaultProps: z.infer<TSchema>;
  /** Extreme Chinese copy used by smoke-test to catch overflow early */
  stressProps: z.infer<TSchema>;
  propDocs: CardPropDoc[];
}

export interface CardDefinition<TSchema extends z.ZodTypeAny = z.ZodTypeAny> {
  meta: CardMeta<TSchema>;
  Component: React.FC<z.infer<TSchema>>;
}

export const CATEGORY_LABELS: Record<CardCategory, {zh: string; en: string}> = {
  hook: {zh: '钩子开场', en: 'Hook'},
  data: {zh: '数据交互', en: 'Data & UI'},
  compare: {zh: '对比展示', en: 'Compare'},
  typography: {zh: '检索聚焦', en: 'Focus & Type'},
  transition: {zh: '转场节奏', en: 'Transition'},
  outro: {zh: '品牌收尾', en: 'Outro'},
};

export const MOOD_LABELS: Record<MoodFamily, {zh: string; en: string}> = {
  midnight: {zh: '暗蓝电影', en: 'Midnight'},
  porcelain: {zh: '瓷白交互', en: 'Porcelain'},
  paper: {zh: '暖纸杂志', en: 'Paper'},
  ember: {zh: '余烬冲击', en: 'Ember'},
};
