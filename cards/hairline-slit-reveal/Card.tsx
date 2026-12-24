import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {EASE, clamp01, mix, subProgress} from '../../assets/lib/motion';
import {AudioCueTrack, FONT, Grain, Vignette, alpha} from '../../assets/lib/polish';
import {useStage} from '../../assets/lib/stage';
import type {CardDefinition} from '../../assets/lib/types';
import {
  hairlineSlitRevealMeta,
  type HairlineSlitRevealProps,
} from './meta';

export const HairlineSlitRevealCard: React.FC<HairlineSlitRevealProps> = ({
  prevLabel,
  chapterLabel,
  title,
  subtitle,
  footnote,
  slitColor,
  accentColor,
  slitAngleDeg,
  paperGrainOpacity,
  muted,
}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const stage = useStage();
  const {width, height, isPortrait, unit, contentRect} = stage;

  const t = clamp01(frame / Math.max(1, durationInFrames - 1));

  // Beat 1 (0.00 -> 0.28): 1px hairline shoots outward from center; previous dark stage compresses subtly.
  const lineDraw = EASE.out(subProgress(t, 0.0, 0.24));
  const prevDim = EASE.smooth(subProgress(t, 0.0, 0.28));

  // Beat 2 (0.24 -> 0.62): symmetrical clip-path inset opens the warm-paper chapter window.
  const openRaw = subProgress(t, 0.24, 0.62);
  const openSpring = spring({
    frame: Math.max(0, Math.round(openRaw * 36)),
    fps: Math.max(1, fps),
    config: {damping: 24, stiffness: 180, mass: 0.8},
    durationInFrames: 36,
  });
  const openProgress = openRaw <= 0 ? 0 : Math.min(1, openRaw * 0.2 + openSpring * 0.8);

  // Beat 3 (0.68 -> 1.00): slit window expands to full frame seamlessly handing off to next chapter.
  const expandFull = EASE.smooth(subProgress(t, 0.68, 0.96));

  // Target window opening height (proportion of canvas height)
  const targetHalfOpen = isPortrait ? 0.25 : 0.30; // total 50% / 60% height during hold
  const halfOpenFrac = mix(targetHalfOpen * openProgress, 0.52, expandFull);
  const insetY = Math.max(0, (0.5 - halfOpenFrac) * 100);
  const insetX = mix(isPortrait ? 0 : 0, 0, expandFull);

  // Typography settle inside paper window (low 16px rise)
  const typeEnter = EASE.out(subProgress(t, 0.30, 0.56));
  const ruleDraw = EASE.snappy(subProgress(t, 0.38, 0.62));
  const subEnter = EASE.out(subProgress(t, 0.40, 0.64));

  const slitWidth = width * 0.86 * lineDraw;
  const slitHalfHeightPx = halfOpenFrac * height;
  const borderFade = 1 - EASE.smooth(subProgress(t, 0.72, 0.94));
  const hairVisible = lineDraw > 0.01 ? 1 : 0;

  const titleFontSize = Math.round(
    (isPortrait ? (title.length > 8 ? 64 : 84) : title.length > 10 ? 78 : 108) * unit,
  );
  const subFontSize = Math.round((isPortrait ? 28 : 30) * unit);
  const monoSize = Math.round((isPortrait ? 20 : 18) * unit);

  return (
    <AbsoluteFill style={{background: '#090D18', overflow: 'hidden'}}>
      {/* Layer 1: Underlying dark previous scene compressing softly */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 64% 58% at 50% 42%, #15213D 0%, #090D1A 55%, #05070E 100%)',
          transform: `scaleY(${mix(1, 0.95, prevDim).toFixed(4)})`,
          transformOrigin: '50% 50%',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: mix(0.24, 0.08, prevDim),
            backgroundImage:
              'linear-gradient(rgba(160,190,255,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(160,190,255,0.22) 1px, transparent 1px)',
            backgroundSize: `${Math.round(72 * unit)}px ${Math.round(72 * unit)}px`,
            WebkitMaskImage:
              'radial-gradient(ellipse 72% 72% at 50% 50%, #000 10%, transparent 90%)',
            maskImage:
              'radial-gradient(ellipse 72% 72% at 50% 50%, #000 10%, transparent 90%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: contentRect.x,
            right: width - contentRect.x - contentRect.width,
            top: contentRect.y,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: FONT.mono,
            fontSize: monoSize,
            letterSpacing: '0.14em',
            color: alpha('#C5D1EA', mix(0.88, 0.56, prevDim)),
          }}
        >
          <span>{prevLabel}</span>
          <span>TRANSITION</span>
        </div>
        {/* Dark scrim deepening during Beat 1 */}
        <AbsoluteFill
          style={{
            background: '#02040A',
            opacity: mix(0, 0.38, prevDim),
          }}
        />
      </AbsoluteFill>

      {/* Layer 2: Symmetrical clip-path warm-paper chapter curtain */}
      <AbsoluteFill
        style={{
          transform: slitAngleDeg !== 0 ? `rotate(${slitAngleDeg}deg) scale(1.06)` : undefined,
          transformOrigin: '50% 50%',
          clipPath: `inset(${insetY.toFixed(3)}% ${insetX.toFixed(3)}% ${insetY.toFixed(3)}% ${insetX.toFixed(3)}%)`,
          background:
            'linear-gradient(180deg, #F6F2EA 0%, #F0EBE1 52%, #E7E0D3 100%)',
          overflow: 'hidden',
        }}
      >
        {/* Warm studio paper top light */}
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 50% 16%, rgba(255,250,240,0.92) 0%, rgba(255,250,240,0) 72%)',
          }}
        />
        {/* Subtle editorial grid rules */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.28,
            backgroundImage:
              'linear-gradient(rgba(40,30,20,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(40,30,20,0.08) 1px, transparent 1px)',
            backgroundSize: `${Math.round(96 * unit)}px ${Math.round(96 * unit)}px`,
            WebkitMaskImage:
              'radial-gradient(ellipse 80% 70% at 50% 50%, #000 0%, transparent 92%)',
            maskImage:
              'radial-gradient(ellipse 80% 70% at 50% 50%, #000 0%, transparent 92%)',
          }}
        />

        {/* Editorial chapter content anchored in safe window */}
        <div
          style={{
            position: 'absolute',
            left: contentRect.x,
            top: contentRect.y,
            width: contentRect.width,
            height: contentRect.height,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            paddingLeft: Math.round((isPortrait ? 20 : 60) * unit),
            paddingRight: Math.round((isPortrait ? 20 : 60) * unit),
          }}
        >
          {/* Chapter eyebrow */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: Math.round(14 * unit),
              fontFamily: FONT.mono,
              fontSize: monoSize,
              fontWeight: 700,
              letterSpacing: '0.18em',
              color: '#5E554B',
              opacity: typeEnter,
              transform: `translateY(${mix(14, 0, typeEnter).toFixed(2)}px)`,
              marginBottom: Math.round(24 * unit),
            }}
          >
            <span
              style={{
                width: Math.round(8 * unit),
                height: Math.round(8 * unit),
                background: accentColor,
                display: 'inline-block',
              }}
            />
            <span>{chapterLabel}</span>
          </div>

          {/* High-contrast editorial serif headline */}
          <div
            style={{
              fontFamily: FONT.serif,
              fontSize: titleFontSize,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: '-0.025em',
              color: '#17130F',
              maxWidth: '100%',
              wordBreak: 'keep-all',
              overflowWrap: 'anywhere',
              opacity: typeEnter,
              transform: `translateY(${mix(18, 0, typeEnter).toFixed(2)}px)`,
            }}
          >
            {title}
          </div>

          {/* Vermilion accent bar */}
          <div
            style={{
              marginTop: Math.round(26 * unit),
              marginBottom: Math.round(22 * unit),
              width: Math.round((isPortrait ? 96 : 120) * unit),
              height: Math.max(3, Math.round(5 * unit)),
              background: accentColor,
              transform: `scaleX(${ruleDraw.toFixed(4)})`,
              transformOrigin: '50% 50%',
            }}
          />

          {/* Subtitle */}
          <div
            style={{
              fontFamily: FONT.sans,
              fontSize: subFontSize,
              fontWeight: 500,
              lineHeight: 1.48,
              color: '#5E554B',
              maxWidth: isPortrait ? '96%' : '76%',
              opacity: subEnter,
              transform: `translateY(${mix(12, 0, subEnter).toFixed(2)}px)`,
            }}
          >
            {subtitle}
          </div>

          {/* Bottom colophon */}
          <div
            style={{
              marginTop: Math.round((isPortrait ? 38 : 42) * unit),
              fontFamily: FONT.mono,
              fontSize: Math.round(13 * unit),
              letterSpacing: '0.2em',
              color: '#9B9184',
              opacity: subEnter * 0.9,
            }}
          >
            {footnote}
          </div>
        </div>

        <Vignette strength={0.14} color="#2A1D10" inner={0.46} />
        <Grain opacity={paperGrainOpacity} step={2} blend="overlay" />
      </AbsoluteFill>

      {/* Layer 3: Precision hairline rails tracking the top & bottom slit edges */}
      {hairVisible > 0 && borderFade > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            transform: slitAngleDeg !== 0 ? `rotate(${slitAngleDeg}deg) scale(1.06)` : undefined,
            transformOrigin: '50% 50%',
            opacity: borderFade,
          }}
        >
          {[-1, 1].map((dir) => {
            const y = height / 2 + dir * slitHalfHeightPx;
            return (
              <div
                key={dir}
                style={{
                  position: 'absolute',
                  left: (width - slitWidth) / 2,
                  top: y,
                  width: slitWidth,
                  height: Math.max(1.5, Math.round(2 * unit)),
                  background: openRaw > 0.02 ? slitColor : '#F6F2EA',
                  boxShadow:
                    openRaw <= 0.04
                      ? `0 0 ${Math.round(18 * unit)}px ${alpha('#F6F2EA', 0.65)}`
                      : `0 0 0 1px ${alpha(accentColor, 0.2)}`,
                }}
              >
                {/* Precision cross-ticks at both line tips */}
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: -Math.round(7 * unit),
                    width: Math.max(1.5, Math.round(2 * unit)),
                    height: Math.round(16 * unit),
                    background: openRaw > 0.02 ? accentColor : '#F6F2EA',
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: -Math.round(7 * unit),
                    width: Math.max(1.5, Math.round(2 * unit)),
                    height: Math.round(16 * unit),
                    background: openRaw > 0.02 ? accentColor : '#F6F2EA',
                  }}
                />
              </div>
            );
          })}
        </div>
      )}

      <AudioCueTrack cues={hairlineSlitRevealMeta.sfxCues} muted={muted} />
    </AbsoluteFill>
  );
};

export const hairlineSlitRevealCard: CardDefinition<typeof hairlineSlitRevealMeta.schema> = {
  meta: hairlineSlitRevealMeta,
  Component: HairlineSlitRevealCard,
};
