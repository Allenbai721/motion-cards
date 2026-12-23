import {useVideoConfig} from 'remotion';

export interface SafeInset {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface StageInfo {
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  isPortrait: boolean;
  /** Short-side scale factor normalized to 1080px */
  unit: number;
  /** Platform-safe padding in pixels */
  safeInset: SafeInset;
  /** Usable inner rect after subtracting safeInset */
  contentRect: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

/**
 * Unified dual-aspect layout hook.
 * Portrait (9:16) locks visual weight into the 18%-70% golden window
 * to stay clear of Douyin / Xiaohongshu / Channels / Reels chrome:
 *   top: 180px, bottom: 340px, right: 160px, left: 64px (at 1080x1920).
 * Landscape (16:9) applies balanced 8% studio margins.
 */
export function useStage(): StageInfo {
  const {width, height, fps, durationInFrames} = useVideoConfig();
  const isPortrait = height > width;
  const shortSide = Math.min(width, height);
  const unit = shortSide / 1080;

  const safeInset: SafeInset = isPortrait
    ? {
        top: Math.round(180 * (height / 1920)),
        bottom: Math.round(340 * (height / 1920)),
        right: Math.round(160 * (width / 1080)),
        left: Math.round(64 * (width / 1080)),
      }
    : {
        top: Math.round(height * 0.08),
        bottom: Math.round(height * 0.08),
        right: Math.round(width * 0.08),
        left: Math.round(width * 0.08),
      };

  return {
    width,
    height,
    fps,
    durationInFrames,
    isPortrait,
    unit,
    safeInset,
    contentRect: {
      x: safeInset.left,
      y: safeInset.top,
      width: Math.max(1, width - safeInset.left - safeInset.right),
      height: Math.max(1, height - safeInset.top - safeInset.bottom),
    },
  };
}

/** Clean cross-platform CJK sans-serif font stack */
export const FONT_SANS =
  '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Inter", system-ui, -apple-system, sans-serif';

/** Editorial serif font stack for magazine quote cards */
export const FONT_SERIF =
  '"Songti SC", "STSong", "Noto Serif CJK SC", "Georgia", "Times New Roman", serif';

/** Crisp tabular monospace stack for metrics and badges */
export const FONT_MONO =
  '"JetBrains Mono", "SFMono-Regular", "Cascadia Mono", "Consolas", "Liberation Mono", monospace';
