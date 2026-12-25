import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BreathStage, SingleSheenSweep} from '../../assets/lib/look';
import {
  EASE,
  at30fps,
  bezier,
  clamp01,
  mix,
  mulberry32,
  ramp,
  velocity,
} from '../../assets/lib/motion';
import {AudioCueTrack, FONT, Grain, SpeedBlur, Vignette, alpha} from '../../assets/lib/polish';
import {useStage} from '../../assets/lib/stage';
import type {CardDefinition} from '../../assets/lib/types';
import {
  hairlineSlitRevealMeta,
  type HairlineSlitRevealProps,
} from './meta';

// Verified curves from SmoothUI (animation.ts) & interior (text-reveal.tsx):
// Critically damped entrance + crisper faster exit, zero rubber overshoot.
const SMOOTH_OUT = bezier(0.23, 1, 0.32, 1);
const EXIT_CRISP = bezier(0.4, 0, 1, 1);
const CANONICAL_FRAMES = 84;

interface Spark {
  id: number;
  xRatio: number;
  dirY: number;
  vx0: number;
  vy0: number;
  dragK: number;
  size: number;
  delayF: number;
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
  const rawFrame = useCurrentFrame();
  const {fps, durationInFrames, width, height, isPortrait, unit, contentRect} = useStage();

  // Continuous canonical float frame (zero Math.round stepping)
  const total30 = Math.max(1, at30fps(durationInFrames, fps));
  const f = (at30fps(rawFrame, fps) / total30) * CANONICAL_FRAMES;

  // Beat 1 (f: 4->20): Outgoing dark label tucks cleanly under mask; hairline shoots outward
  const prevExitP = ramp(f, 4, 12, EXIT_CRISP);
  const lineWAt = (ff: number) => width * 0.86 * ramp(ff, 4, 16, EASE.snappy);
  const slitWidth = lineWAt(f);
  const lineVx = velocity(lineWAt, f);
  const tickRot = mix(28, 0, ramp(f, 8, 16, SMOOTH_OUT));

  // Beat 2 (f: 20->78): Single smooth continuous aperture function (zero bounce!)
  const targetHalfOpen = isPortrait ? 0.255 : 0.305;
  const halfOpenAt = (ff: number) => {
    const open1 = ramp(ff, 20, 26, SMOOTH_OUT);
    const open2 = ramp(ff, 56, 22, EASE.smooth);
    return mix(targetHalfOpen * open1, 0.54, open2);
  };
  const halfOpenFrac = halfOpenAt(f);
  const railYAt = (ff: number) => halfOpenAt(ff) * height;
  const railVy = velocity(railYAt, f);
  const slitHalfHeightPx = railYAt(f);
  const insetY = Math.max(0, (0.5 - halfOpenFrac) * 100);
  const borderFade = 1 - ramp(f, 58, 18, EASE.smooth);
  const isDrawing = f < 21;

  // Editorial warm paper scale settle + ultra-gentle camera breath (no text jitter!)
  const paperScale =
    mix(1.05, 1.0, ramp(f, 20, 32, EASE.snappy)) *
    mix(1.0, 1.018, ramp(f, 52, 32, EASE.smooth));
  const paperGridX = ((f / CANONICAL_FRAMES) - 0.5) * -26 * unit;
  const paperGridY = ((f / CANONICAL_FRAMES) - 0.5) * 14 * unit;
  const sheenProg = clamp01((f - 56) / 22);

  // Beat 3 typography: faithful letterpress + MaskRevealUp, rock-solid once landed
  const eyebrowP = ramp(f, 26, 12, SMOOTH_OUT);
  const ruleP = ramp(f, 38, 12, EASE.snappy);
  const subP = ramp(f, 41, 12, SMOOTH_OUT);
  const footP = ramp(f, 45, 11, SMOOTH_OUT);

  const titleChars = useMemo(() => Array.from(title), [title]);

  const sparks = useMemo<Spark[]>(() => {
    const rnd = mulberry32(901);
    const count = isPortrait ? 12 : 16;
    return Array.from({length: count}, (_, i) => ({
      id: i,
      xRatio: -0.38 + rnd() * 0.76,
      dirY: i % 2 === 0 ? -1 : 1,
      vx0: (rnd() * 2 - 1) * width * 0.16,
      vy0: (0.14 + rnd() * 0.28) * height,
      dragK: 5.5,
      size: 2.2 + rnd() * 2.8,
      delayF: rnd() * 3.5,
      color: rnd() < 0.35 ? accentColor : '#F6F2EA',
    }));
  }, [isPortrait, accentColor, width, height]);

  const titleFontSize = Math.round(
    (isPortrait ? (title.length > 8 ? 60 : 84) : title.length > 10 ? 76 : 108) * unit,
  );
  const subFontSize = Math.round((isPortrait ? 28 : 30) * unit);
  const monoSize = Math.round((isPortrait ? 20 : 18) * unit);

  return (
    <AbsoluteFill style={{background: '#070B16', overflow: 'hidden'}}>
      {/* Layer 1: Dark BreathStage previous scene with crisp masked label exit */}
      <BreathStage
        seed={4}
        zoom={0.024}
        accent="#5B8CFF"
        accent2={accentColor}
        dust={16}
        vignette={0.48}
        grain={0.05}
        dark
      >
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(ellipse 64% 58% at 50% 42%, #182747 0%, #090D1A 55%, #05070E 100%)',
          }}
        >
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
              color: alpha('#C5D1EA', 0.82),
            }}
          >
            <span>{prevLabel}</span>
            <span>TRANSITION</span>
          </div>

          {/* Centered outgoing label tucks cleanly under mask (SmoothUI faster exit) */}
          {f < 22 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
              }}
            >
              <div style={{overflow: 'hidden', padding: `${Math.round(6 * unit)}px 0`}}>
                <div
                  style={{
                    fontFamily: FONT.mono,
                    fontSize: Math.round((isPortrait ? 38 : 48) * unit),
                    fontWeight: 700,
                    letterSpacing: '0.16em',
                    color: alpha('#E8EEFA', 0.9),
                    opacity: 1 - prevExitP,
                    transform: `translateY(${(prevExitP * 115).toFixed(2)}%)`,
                  }}
                >
                  {prevLabel}
                </div>
              </div>
            </div>
          )}
        </AbsoluteFill>
      </BreathStage>

      {/* Layer 2: Symmetrical clip-path warm cotton paper chapter curtain */}
      <AbsoluteFill
        style={{
          transform: slitAngleDeg !== 0 ? `rotate(${slitAngleDeg}deg) scale(1.06)` : undefined,
          transformOrigin: '50% 50%',
          clipPath: `inset(${insetY.toFixed(3)}% 0% ${insetY.toFixed(3)}% 0%)`,
          background: 'linear-gradient(180deg, #F6F2EA 0%, #F0EBE1 52%, #E7E0D3 100%)',
          overflow: 'hidden',
        }}
      >
        <AbsoluteFill
          style={{
            transform: `scale(${paperScale.toFixed(4)})`,
            transformOrigin: '50% 50%',
          }}
        >
          <AbsoluteFill
            style={{
              background:
                'radial-gradient(ellipse 68% 58% at 50% 16%, rgba(255,250,240,0.92) 0%, rgba(255,250,240,0) 72%)',
            }}
          />

          {/* Calm parallax editorial ruling grid */}
          <div
            style={{
              position: 'absolute',
              inset: -48,
              opacity: 0.3,
              transform: `translate3d(${paperGridX.toFixed(1)}px, ${paperGridY.toFixed(1)}px, 0)`,
              backgroundImage:
                'linear-gradient(rgba(40,30,20,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(40,30,20,0.09) 1px, transparent 1px)',
              backgroundSize: `${Math.round(96 * unit)}px ${Math.round(96 * unit)}px`,
              WebkitMaskImage:
                'radial-gradient(ellipse 80% 70% at 50% 50%, #000 0%, transparent 92%)',
              maskImage:
                'radial-gradient(ellipse 80% 70% at 50% 50%, #000 0%, transparent 92%)',
            }}
          />

          {/* Editorial chapter typography anchored in safe window */}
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
            {/* Chapter eyebrow: masked rise */}
            <div style={{overflow: 'hidden', marginBottom: Math.round(24 * unit)}}>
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
                  opacity: clamp01(eyebrowP * 1.6),
                  transform: `translateY(${((1 - eyebrowP) * 110).toFixed(2)}%)`,
                }}
              >
                <span
                  style={{
                    width: Math.round(9 * unit),
                    height: Math.round(9 * unit),
                    background: accentColor,
                    display: 'inline-block',
                    transform: `rotate(${mix(45, 0, eyebrowP).toFixed(1)}deg)`,
                  }}
                />
                <span>{chapterLabel}</span>
              </div>
            </div>

            {/* Main serif headline: PaperTitleCard + interior/text-reveal letterpress press-in */}
            <div
              style={{
                fontFamily: FONT.serif,
                fontSize: titleFontSize,
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: '-0.025em',
                color: '#17130F',
                maxWidth: '100%',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
              }}
            >
              {titleChars.map((ch, idx) => {
                const startF = 30 + idx * 2.0;
                const p = ramp(f, startF, 16, SMOOTH_OUT);
                const sc = mix(1.16, 1.0, p);
                const y = mix(20 * unit, 0, p);
                const blurPx = (1 - p) * 5;
                return (
                  <span
                    key={idx}
                    style={{
                      display: 'inline-block',
                      whiteSpace: 'pre',
                      opacity: clamp01(p * 1.6),
                      filter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
                      transform: `translate3d(0, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`,
                    }}
                  >
                    {ch}
                  </span>
                );
              })}
            </div>

            {/* Vermilion editorial accent rule (zero overshoot) */}
            <div
              style={{
                marginTop: Math.round(26 * unit),
                marginBottom: Math.round(22 * unit),
                width: Math.round((isPortrait ? 104 : 132) * unit),
                height: Math.max(3, Math.round(5 * unit)),
                background: accentColor,
                transform: `scaleX(${ruleP.toFixed(4)})`,
                transformOrigin: '50% 50%',
              }}
            />

            {/* Subtitle: MaskRevealUp clean rise */}
            <div style={{overflow: 'hidden', maxWidth: isPortrait ? '96%' : '76%'}}>
              <div
                style={{
                  fontFamily: FONT.sans,
                  fontSize: subFontSize,
                  fontWeight: 500,
                  lineHeight: 1.48,
                  color: '#5E554B',
                  opacity: clamp01(subP * 1.6),
                  transform: `translateY(${((1 - subP) * 105).toFixed(2)}%)`,
                }}
              >
                {subtitle}
              </div>
            </div>

            {/* Footnote: MaskRevealUp clean rise */}
            <div style={{overflow: 'hidden', marginTop: Math.round((isPortrait ? 38 : 42) * unit)}}>
              <div
                style={{
                  fontFamily: FONT.mono,
                  fontSize: Math.round(13 * unit),
                  letterSpacing: '0.2em',
                  color: '#9B9184',
                  opacity: clamp01(footP * 1.6) * 0.9,
                  transform: `translateY(${((1 - footP) * 105).toFixed(2)}%)`,
                }}
              >
                {footnote}
              </div>
            </div>
          </div>

          <SingleSheenSweep progress={sheenProg} color="#FFFFFF" opacity={0.26} />
          <Vignette strength={0.14} color="#2A1D10" inner={0.46} />
          <Grain opacity={paperGrainOpacity} step={2} blend="overlay" />
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Layer 3: Precision hairline beam + rails with true velocity-driven SpeedBlur */}
      {slitWidth > 2 && borderFade > 0.01 && (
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
          {isDrawing ? (
            <SpeedBlur vx={lineVx * 0.5} vy={0} amount={0.35} max={20}>
              <div
                style={{
                  position: 'absolute',
                  left: (width - slitWidth) / 2,
                  top: height / 2,
                  width: slitWidth,
                  height: Math.max(1.5, Math.round(2 * unit)),
                  background: '#F6F2EA',
                  boxShadow: `0 0 ${Math.round(18 * unit)}px ${alpha('#F6F2EA', 0.85)}`,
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
                      background: '#F6F2EA',
                      transform: `rotate(${(end === 0 ? -tickRot : tickRot).toFixed(1)}deg)`,
                    }}
                  />
                ))}
              </div>
            </SpeedBlur>
          ) : (
            [-1, 1].map((dir) => {
              const y = height / 2 + dir * slitHalfHeightPx;
              return (
                <SpeedBlur key={dir} vx={0} vy={dir * railVy} amount={0.40} max={22}>
                  <div
                    style={{
                      position: 'absolute',
                      left: (width - slitWidth) / 2,
                      top: y,
                      width: slitWidth,
                      height: Math.max(1.5, Math.round(2 * unit)),
                      background: slitColor,
                      boxShadow: `0 0 0 1px ${alpha(accentColor, 0.22)}`,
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
                          background: accentColor,
                        }}
                      />
                    ))}
                  </div>
                </SpeedBlur>
              );
            })
          )}
        </div>
      )}

      {/* Layer 4: Restrained seam sparks with closed-form exponential air drag */}
      {f > 19 && f < 49 && (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
        >
          {sparks.map((s) => {
            const dt = (f - (20 + s.delayF)) / 24;
            if (dt <= 0 || dt >= 1.1) return null;
            const drag = (1 - Math.exp(-s.dragK * dt)) / s.dragK;
            const x = width * (0.5 + s.xRatio * 0.9) + s.vx0 * drag;
            const y = height * 0.5 + s.dirY * (slitHalfHeightPx * 0.8 + s.vy0 * drag);
            const op = clamp01(dt * 8) * (1 - ramp(dt, 0.35, 0.72, EASE.out));
            if (op <= 0.01) return null;
            return (
              <circle
                key={s.id}
                cx={x.toFixed(1)}
                cy={y.toFixed(1)}
                r={(s.size * unit * (1 - dt * 0.4)).toFixed(1)}
                fill={s.color}
                opacity={op.toFixed(3)}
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
