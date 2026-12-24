import React, {useMemo} from 'react';
import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  EASE,
  at30fps,
  backOut,
  clamp01,
  impactShake,
  mix,
  mulberry32,
  subProgress,
} from '../../assets/lib/motion';
import {SingleSheenSweep} from '../../assets/lib/look';
import {AudioCueTrack, FONT, Grain, Vignette, alpha} from '../../assets/lib/polish';
import {useStage} from '../../assets/lib/stage';
import type {CardDefinition} from '../../assets/lib/types';
import {
  hairlineSlitRevealMeta,
  type HairlineSlitRevealProps,
} from './meta';

interface Spark {
  id: number;
  xRatio: number;
  dirY: number;
  spdX: number;
  spdY: number;
  size: number;
  delay: number;
  color: string;
}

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
  const f30 = at30fps(frame, fps);

  // Camera rig: gentle continuous push + restrained micro-shake as slit splits
  const camScale = mix(1.0, isPortrait ? 1.04 : 1.055, EASE.out(t));
  const camDriftX = Math.sin(t * Math.PI * 1.5) * 8 * unit;
  const camShake = impactShake(subProgress(t, 0.24, 0.36), 5 * unit, 23);

  // Beat 1 (0.00 -> 0.28): 1px hairline shoots outward with ghost trails; previous dark stage compresses
  const lineDraw = EASE.out(subProgress(t, 0.0, 0.22));
  const prevDim = EASE.smooth(subProgress(t, 0.0, 0.28));
  const prevBurst = EASE.out(subProgress(t, 0.14, 0.32));

  // Beat 2 (0.24 -> 0.64): symmetrical clip-path opens warm-paper chapter window
  const openRaw = subProgress(t, 0.24, 0.62);
  const openSpring = spring({
    frame: Math.max(0, Math.round(openRaw * 36 * (f30 / Math.max(1, frame || 1)))),
    fps: 30,
    config: {damping: 20, stiffness: 200, mass: 0.78},
    durationInFrames: 36,
  });
  const openProgress = openRaw <= 0 ? 0 : Math.min(1.02, openRaw * 0.18 + openSpring * 0.84);

  // Beat 3 (0.68 -> 1.00): window expands seamlessly to full frame
  const expandFull = EASE.smooth(subProgress(t, 0.68, 0.96));

  const targetHalfOpen = isPortrait ? 0.255 : 0.305;
  const halfOpenFrac = mix(targetHalfOpen * openProgress, 0.54, expandFull);
  const insetY = Math.max(0, (0.5 - halfOpenFrac) * 100);

  const slitWidth = width * 0.86 * lineDraw;
  const slitHalfHeightPx = halfOpenFrac * height;
  const borderFade = 1 - EASE.smooth(subProgress(t, 0.72, 0.94));
  const tickRot = mix(45, 0, EASE.out(subProgress(t, 0.06, 0.28)));
  const railGhost = Math.sin(subProgress(t, 0.22, 0.58) * Math.PI);

  // Paper background subtle parallax drift (0.4x)
  const paperGridX = (t - 0.5) * -32 * unit;
  const paperGridY = (t - 0.5) * 18 * unit;
  const sheenProg = subProgress(t, 0.58, 0.90);

  // Typography staggered overshoot pop
  const eyebrowPop = backOut(subProgress(t, 0.30, 0.52), 1.9);
  const eyebrowOp = clamp01(subProgress(t, 0.30, 0.40));
  const ruleDraw = backOut(subProgress(t, 0.46, 0.68), 2.1);
  const subPop = backOut(subProgress(t, 0.50, 0.74), 1.5);
  const subOp = clamp01(subProgress(t, 0.50, 0.62));
  const footOp = clamp01(subProgress(t, 0.58, 0.74));

  const titleChars = useMemo(() => Array.from(title), [title]);
  const prevChars = useMemo(() => Array.from(prevLabel), [prevLabel]);

  const sparks = useMemo<Spark[]>(() => {
    const rnd = mulberry32(901);
    const count = isPortrait ? 14 : 20;
    return Array.from({length: count}, (_, i) => ({
      id: i,
      xRatio: -0.4 + rnd() * 0.8,
      dirY: i % 2 === 0 ? -1 : 1,
      spdX: (rnd() * 2 - 1) * 0.09,
      spdY: 0.09 + rnd() * 0.22,
      size: 2.5 + rnd() * 3.5,
      delay: rnd() * 0.08,
      color: rnd() < 0.38 ? accentColor : '#F6F2EA',
    }));
  }, [isPortrait, accentColor]);

  const paperDust = useMemo(() => {
    const rnd = mulberry32(417);
    const count = isPortrait ? 12 : 18;
    return Array.from({length: count}, (_, i) => ({
      id: i,
      bx: rnd(),
      by: rnd(),
      r: 1.5 + rnd() * 2.5,
      ph: rnd() * Math.PI * 2,
      driftY: 0.06 + rnd() * 0.1,
    }));
  }, [isPortrait]);

  const titleFontSize = Math.round(
    (isPortrait ? (title.length > 8 ? 62 : 84) : title.length > 10 ? 78 : 108) * unit,
  );
  const subFontSize = Math.round((isPortrait ? 28 : 30) * unit);
  const monoSize = Math.round((isPortrait ? 20 : 18) * unit);

  return (
    <AbsoluteFill
      style={{
        background: '#090D18',
        overflow: 'hidden',
        transform: `translate(${(camShake.x + camDriftX * 0.3).toFixed(1)}px, ${camShake.y.toFixed(1)}px) scale(${camScale.toFixed(4)})`,
        transformOrigin: '50% 50%',
      }}
    >
      {/* Layer 1: Underlying dark previous scene compressing softly + scattering title */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 64% 58% at 50% 42%, #182747 0%, #090D1A 55%, #05070E 100%)',
          transform: `scaleY(${mix(1, 0.94, prevDim).toFixed(4)})`,
          transformOrigin: '50% 50%',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: -40,
            opacity: mix(0.28, 0.1, prevDim),
            transform: `translate(${(-paperGridX * 0.6).toFixed(1)}px, ${(paperGridY * 0.6).toFixed(1)}px)`,
            backgroundImage:
              'linear-gradient(rgba(160,190,255,0.24) 1px, transparent 1px), linear-gradient(90deg, rgba(160,190,255,0.24) 1px, transparent 1px)',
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
            color: alpha('#C5D1EA', mix(0.9, 0.56, prevDim)),
          }}
        >
          <span>{prevLabel}</span>
          <span>TRANSITION</span>
        </div>

        {/* Center outgoing label bursts apart smoothly as slit draws */}
        {t < 0.36 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT.mono,
              fontSize: Math.round((isPortrait ? 38 : 48) * unit),
              fontWeight: 700,
              letterSpacing: '0.16em',
              color: alpha('#E8EEFA', 0.85),
              pointerEvents: 'none',
            }}
          >
            {prevChars.map((ch, idx) => {
              const mid = (prevChars.length - 1) / 2;
              const side = idx < mid ? -1 : 1;
              const rnd = mulberry32(311 + idx * 17);
              const dy = (idx % 2 === 0 ? -1 : 1) * prevBurst * (70 + rnd() * 90) * unit;
              const dx = side * prevBurst * (40 + rnd() * 140) * unit;
              const rot = side * prevBurst * (8 + rnd() * 16);
              return (
                <span
                  key={idx}
                  style={{
                    display: 'inline-block',
                    whiteSpace: 'pre',
                    opacity: 1 - EASE.exit(subProgress(t, 0.16, 0.32)),
                    transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`,
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </div>
        )}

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
          clipPath: `inset(${insetY.toFixed(3)}% 0% ${insetY.toFixed(3)}% 0%)`,
          background: 'linear-gradient(180deg, #F6F2EA 0%, #F0EBE1 52%, #E5DDD0 100%)',
          overflow: 'hidden',
        }}
      >
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 50% 16%, rgba(255,250,240,0.92) 0%, rgba(255,250,240,0) 72%)',
          }}
        />
        {/* Parallax editorial grid rules (0.4x) */}
        <div
          style={{
            position: 'absolute',
            inset: -48,
            opacity: 0.32,
            transform: `translate(${paperGridX.toFixed(1)}px, ${paperGridY.toFixed(1)}px)`,
            backgroundImage:
              'linear-gradient(rgba(40,30,20,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(40,30,20,0.09) 1px, transparent 1px)',
            backgroundSize: `${Math.round(96 * unit)}px ${Math.round(96 * unit)}px`,
            WebkitMaskImage:
              'radial-gradient(ellipse 80% 70% at 50% 50%, #000 0%, transparent 92%)',
            maskImage:
              'radial-gradient(ellipse 80% 70% at 50% 50%, #000 0%, transparent 92%)',
          }}
        />

        {/* Ambient floating warm dust motes */}
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
        >
          {paperDust.map((m) => {
            const x = m.bx * width + Math.sin(t * Math.PI * 2 + m.ph) * 14 * unit;
            const y = (((m.by - t * m.driftY) % 1) + 1) % 1 * height;
            return (
              <circle
                key={m.id}
                cx={x.toFixed(1)}
                cy={y.toFixed(1)}
                r={(m.r * unit).toFixed(1)}
                fill={m.id % 3 === 0 ? accentColor : '#9B9184'}
                opacity={(0.14 + 0.14 * Math.sin(t * Math.PI * 3 + m.ph)).toFixed(2)}
              />
            );
          })}
        </svg>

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
              opacity: eyebrowOp,
              transform: `translateY(${mix(24 * unit, 0, eyebrowPop).toFixed(1)}px) scale(${mix(0.86, 1, eyebrowPop).toFixed(3)})`,
              marginBottom: Math.round(24 * unit),
            }}
          >
            <span
              style={{
                width: Math.round(9 * unit),
                height: Math.round(9 * unit),
                background: accentColor,
                display: 'inline-block',
                transform: `rotate(${mix(90, 0, eyebrowPop).toFixed(1)}deg)`,
              }}
            />
            <span>{chapterLabel}</span>
          </div>

          {/* Character-by-character overshoot editorial serif title */}
          <div
            style={{
              fontFamily: FONT.serif,
              fontSize: titleFontSize,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: '-0.025em',
              color: '#17130F',
              maxWidth: '100%',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            {titleChars.map((ch, idx) => {
              const dt = idx * 0.024;
              const pRaw = subProgress(t, 0.32 + dt, 0.54 + dt);
              const pop = backOut(pRaw, 1.9);
              const op = clamp01(pRaw * 3.0);
              const tilt = (idx % 2 === 0 ? -1 : 1) * mix(7, 0, pop);
              const floatY =
                Math.sin(t * Math.PI * 2.5 + idx * 0.7) * 3 * unit * subProgress(t, 0.62, 0.96);
              return (
                <span
                  key={idx}
                  style={{
                    display: 'inline-block',
                    whiteSpace: 'pre',
                    opacity: op,
                    transform: `translateY(${(mix(48 * unit, 0, pop) + floatY).toFixed(1)}px) rotate(${tilt.toFixed(1)}deg) scale(${mix(0.68, 1, pop).toFixed(3)})`,
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </div>

          {/* Whip-out vermilion accent bar with subtle overshoot */}
          <div
            style={{
              marginTop: Math.round(26 * unit),
              marginBottom: Math.round(22 * unit),
              width: Math.round((isPortrait ? 104 : 132) * unit),
              height: Math.max(3, Math.round(5 * unit)),
              background: accentColor,
              transform: `scaleX(${Math.max(0, ruleDraw).toFixed(4)})`,
              transformOrigin: '50% 50%',
            }}
          />

          <div
            style={{
              fontFamily: FONT.sans,
              fontSize: subFontSize,
              fontWeight: 500,
              lineHeight: 1.48,
              color: '#5E554B',
              maxWidth: isPortrait ? '96%' : '76%',
              opacity: subOp,
              transform: `translateY(${mix(22 * unit, 0, subPop).toFixed(1)}px)`,
            }}
          >
            {subtitle}
          </div>

          <div
            style={{
              marginTop: Math.round((isPortrait ? 38 : 42) * unit),
              fontFamily: FONT.mono,
              fontSize: Math.round(13 * unit),
              letterSpacing: '0.2em',
              color: '#9B9184',
              opacity: footOp * 0.9,
              transform: `translateY(${mix(12 * unit, 0, footOp).toFixed(1)}px)`,
            }}
          >
            {footnote}
          </div>
        </div>

        <SingleSheenSweep progress={sheenProg} color="#FFFFFF" opacity={0.34} />
        <Vignette strength={0.14} color="#2A1D10" inner={0.46} />
        <Grain opacity={paperGrainOpacity} step={2} blend="overlay" />
      </AbsoluteFill>

      {/* Layer 3: Precision hairline rails + velocity ghost trails + sparks */}
      {lineDraw > 0.01 && borderFade > 0.01 && (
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
              <React.Fragment key={dir}>
                {/* Subtle trailing ghost rail during fast separation */}
                {railGhost > 0.08 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: (width - slitWidth) / 2,
                      top: y - dir * 14 * unit * railGhost,
                      width: slitWidth,
                      height: Math.max(1, Math.round(1.5 * unit)),
                      background: accentColor,
                      opacity: 0.24 * railGhost,
                    }}
                  />
                )}
                <div
                  style={{
                    position: 'absolute',
                    left: (width - slitWidth) / 2,
                    top: y,
                    width: slitWidth,
                    height: Math.max(1.5, Math.round(2 * unit)),
                    background: openRaw > 0.02 ? slitColor : '#F6F2EA',
                    boxShadow:
                      openRaw <= 0.05
                        ? `0 0 ${Math.round(22 * unit)}px ${alpha('#F6F2EA', 0.8)}`
                        : `0 0 0 1px ${alpha(accentColor, 0.24)}`,
                  }}
                >
                  {[0, 1].map((end) => (
                    <span
                      key={end}
                      style={{
                        position: 'absolute',
                        [end === 0 ? 'left' : 'right']: 0,
                        top: -Math.round(8 * unit),
                        width: Math.max(1.5, Math.round(2 * unit)),
                        height: Math.round(18 * unit),
                        background: openRaw > 0.02 ? accentColor : '#F6F2EA',
                        transform: `rotate(${(end === 0 ? -tickRot : tickRot).toFixed(1)}deg)`,
                      }}
                    />
                  ))}
                </div>
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* Layer 4: Sparks bursting outward along slit crack */}
      {t > 0.20 && t < 0.72 && (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
        >
          {sparks.map((s) => {
            const sp = subProgress(t, 0.20 + s.delay, 0.62 + s.delay);
            if (sp <= 0 || sp >= 1) return null;
            const e = EASE.out(sp);
            const x = width * (0.5 + s.xRatio * 0.92 + s.spdX * e);
            const y = height * 0.5 + s.dirY * (slitHalfHeightPx * 0.85 + s.spdY * height * e);
            return (
              <circle
                key={s.id}
                cx={x.toFixed(1)}
                cy={y.toFixed(1)}
                r={(s.size * unit * (1 - sp * 0.5)).toFixed(1)}
                fill={s.color}
                opacity={Math.sin(sp * Math.PI).toFixed(2)}
              />
            );
          })}
        </svg>
      )}

      <AudioCueTrack cues={hairlineSlitRevealMeta.sfxCues} muted={muted} />
    </AbsoluteFill>
  );
};

export const hairlineSlitRevealCard: CardDefinition<typeof hairlineSlitRevealMeta.schema> = {
  meta: hairlineSlitRevealMeta,
  Component: HairlineSlitRevealCard,
};
