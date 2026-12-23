import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {BreathStage} from '../../assets/lib/look';
import {EASE, at30fps, mix, ramp} from '../../assets/lib/motion';
import {AudioCueTrack, FONT, SpeedBlur, alpha} from '../../assets/lib/polish';
import {useStage} from '../../assets/lib/stage';
import type {CardDefinition} from '../../assets/lib/types';
import {
  reticleOutlineRevealMeta,
  reticleOutlineRevealSchema,
  type ReticleOutlineRevealProps,
} from './meta';

const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const COOL_GREY: [number, number, number] = [120, 145, 185];
const WARM_GOLD: [number, number, number] = [250, 204, 21];

const lerpRgb = (a: [number, number, number], b: [number, number, number], t: number) =>
  `rgb(${Math.round(mix(a[0], b[0], t))},${Math.round(mix(a[1], b[1], t))},${Math.round(mix(a[2], b[2], t))})`;

export const ReticleOutlineRevealCard: React.FC<ReticleOutlineRevealProps> = ({
  word,
  subEn,
  leftLabel,
  leftValue,
  rightLabel,
  rightValue,
  accent,
  blue,
  transparent,
  muted,
}) => {
  const rawFrame = useCurrentFrame();
  const {fps, durationInFrames, isPortrait, width, height} = useStage();
  // Map timeline proportionally to canonical 108-frame 30fps beat sheet
  const total30 = Math.max(1, at30fps(durationInFrames, fps));
  const frame = (at30fps(rawFrame, fps) / total30) * 108;

  const CX = width / 2;
  const CY = isPortrait ? height * 0.44 : height * 0.48;
  const scaleU = Math.min(width / 1920, height / 1080);
  const R = (isPortrait ? 310 : 336) * (isPortrait ? 1.05 : scaleU);
  const CARD_W = isPortrait ? Math.min(width * 0.86, 860) : 920 * scaleU;
  const CARD_H = isPortrait ? 360 : 420 * scaleU;
  const ARM = isPortrait ? 58 : 64 * scaleU;
  const THICK = isPortrait ? 6 : 6 * scaleU;

  const POP = 66;
  const LOCK_END = 36;
  const FLY_IN = 4;
  const FLY_END = 18;
  const SHRINK0 = 14;
  const UNDER = 30;

  const flyAt = (f: number) => {
    const t = interpolate(f, [FLY_IN, FLY_END], [0, 1], {easing: Easing.out(Easing.cubic), ...clamp});
    return {x: (1 - t) * (isPortrait ? 520 : 980), y: (1 - t) * (isPortrait ? 460 : 560)};
  };
  const shrinkAt = (f: number) =>
    f < UNDER
      ? mix(2.15, 0.94, ramp(f, SHRINK0, UNDER - SHRINK0, EASE.swift))
      : mix(0.94, 1, ramp(f, UNDER, LOCK_END - UNDER, EASE.out));
  const wordScaleAt = (f: number) => mix(2.9, 1, ramp(f, 5, 20, EASE.snappy));

  const fly = flyAt(frame);
  const fly0 = flyAt(frame - 0.5);
  const fly1 = flyAt(frame + 0.5);
  const shrink = shrinkAt(frame);
  const bite = interpolate(frame, [LOCK_END, LOCK_END + 1, LOCK_END + 5], [0, 1, 0], clamp);
  const hw = (CARD_W / 2 + 26) * shrink - 8 * bite;
  const hh = (CARD_H / 2 + 26) * shrink - 8 * bite;
  const focus = interpolate(frame, [LOCK_END - 2, LOCK_END + 10], [0, 1], {
    easing: Easing.out(Easing.cubic),
    ...clamp,
  });

  const born = ramp(frame, 5, 8, EASE.out);
  const ws = wordScaleAt(frame);
  const zoomBlur = Math.min(6, Math.abs(wordScaleAt(frame + 0.5) - wordScaleAt(frame - 0.5)) * 9);
  const cin = ramp(frame, 4, 12, EASE.out);
  const ringShrink = ramp(frame, 4, 42, EASE.out);
  const ext = ramp(frame, 26, 16, EASE.out);
  const warm = ramp(frame, POP - 14, 13, EASE.swift);
  const lit = frame >= POP ? 1 : 0;
  const flash = lit * (1 - ramp(frame, POP, 10, EASE.out));
  const lock = lit * (0.65 + 0.35 * flash);
  const shock = ramp(frame, POP, 16, EASE.out);
  const rot = 0.28 * Math.min(frame, POP) + (frame > POP ? 8 * ramp(frame, POP, 16, EASE.out) : 0);
  const rotIn = -0.22 * frame;
  const sub = ramp(frame, POP + 3, 12, EASE.snappy);

  const strokeC = lerpRgb(COOL_GREY, WARM_GOLD, warm);
  const lineC = lit
    ? lerpRgb([140, 160, 195], WARM_GOLD, lock)
    : lerpRgb(COOL_GREY, [145, 175, 220], warm);
  const lineEnd = CX - R - 26;

  const corners = [
    {x: CX - hw, y: CY - hh, sx: 1, sy: 1},
    {x: CX + hw, y: CY - hh, sx: -1, sy: 1},
    {x: CX - hw, y: CY + hh, sx: 1, sy: -1},
    {x: CX + hw, y: CY + hh, sx: -1, sy: -1},
  ];

  const lStroke = (w: number, h: number, under: boolean): React.CSSProperties => ({
    position: 'absolute',
    left: under ? -2 : 0,
    top: under ? -2 : 0,
    width: w + (under ? 4 : 0),
    height: h + (under ? 4 : 0),
    borderRadius: 4,
    background: under ? alpha(blue, 0.28) : lit ? accent : blue,
    boxShadow: under ? 'none' : `0 0 18px ${lit ? alpha(accent, 0.72) : alpha(blue, 0.72)}`,
  });

  const charCount = Array.from(word).length;
  const baseWordSize = isPortrait ? 168 : 206;
  const wordFontSize =
    baseWordSize * (charCount > 5 ? 0.66 : charCount > 4 ? 0.78 : charCount > 3 ? 0.9 : 1);

  return (
    <AbsoluteFill
      style={{background: transparent ? 'transparent' : '#060A14', overflow: 'hidden'}}
    >
      <AudioCueTrack cues={reticleOutlineRevealMeta.sfxCues} muted={muted} />

      <BreathStage
        seed={2}
        zoom={0.032}
        accent={lit ? accent : blue}
        accent2={blue}
        dust={28}
        vignette={0.56}
        transparent={transparent}
      >
        {/* 72-tick counter-rotating reticle rings & shockwave */}
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{position: 'absolute', inset: 0}}
        >
          {lit > 0 && shock < 1 && (
            <circle
              cx={CX}
              cy={CY}
              r={R + shock * 240}
              fill="none"
              stroke={alpha(accent, 0.76 * (1 - shock))}
              strokeWidth={3 + 12 * (1 - shock)}
            />
          )}
          <g
            transform={`translate(${CX} ${CY}) scale(${mix(2.5, 1, ringShrink).toFixed(5)})`}
            opacity={cin}
          >
            <g transform={`rotate(${rot.toFixed(3)})`}>
              <circle
                r={R}
                fill="none"
                stroke={lineC}
                strokeWidth={2.4}
                strokeDasharray="24 18"
              />
              {[0, 90, 180, 270].map((a) => (
                <line
                  key={a}
                  x1={0}
                  y1={-R - 24}
                  x2={0}
                  y2={-R + 12}
                  stroke={lineC}
                  strokeWidth={3.2}
                  strokeLinecap="round"
                  transform={`rotate(${a})`}
                />
              ))}
            </g>
            <g transform={`rotate(${rotIn.toFixed(3)})`}>
              <circle r={R - 36} fill="none" stroke={lineC} strokeWidth={1.3} opacity={0.42} />
              {Array.from({length: 72}, (_, i) => {
                const major = i % 6 === 0;
                return (
                  <line
                    key={i}
                    x1={0}
                    y1={-(R - 36)}
                    x2={0}
                    y2={-(R - (major ? 62 : 46))}
                    stroke={lineC}
                    strokeWidth={major ? 2.6 : 1.3}
                    opacity={major ? 0.82 : 0.36}
                    transform={`rotate(${i * 5})`}
                  />
                );
              })}
            </g>
          </g>

          {!isPortrait && lineEnd > 340 && (
            <>
              <line
                x1={328}
                y1={CY}
                x2={328 + (lineEnd - 328) * ext}
                y2={CY}
                stroke={lineC}
                strokeWidth={2.2}
                strokeDasharray="14 12"
                opacity={ext}
              />
              <line
                x1={width - 328}
                y1={CY}
                x2={width - 328 - (lineEnd - 328) * ext}
                y2={CY}
                stroke={lineC}
                strokeWidth={2.2}
                strokeDasharray="14 12"
                opacity={ext}
              />
              <circle cx={328 + (lineEnd - 328) * ext} cy={CY} r={7} fill={lineC} opacity={ext} />
              <circle
                cx={width - 328 - (lineEnd - 328) * ext}
                cy={CY}
                r={7}
                fill={lineC}
                opacity={ext}
              />
            </>
          )}
        </svg>

        {/* Side readouts (landscape side-by-side / portrait stacked cleanly inside safe zone) */}
        {isPortrait ? (
          <div
            style={{
              position: 'absolute',
              left: 64,
              right: 160,
              top: CY + CARD_H / 2 + 78,
              display: 'flex',
              justifyContent: 'space-between',
              gap: 24,
              opacity: ext,
              transform: `translateY(${((1 - ext) * 24).toFixed(1)}px)`,
              fontFamily: FONT.sans,
            }}
          >
            <div>
              <div style={{fontSize: 28, fontWeight: 600, color: '#94A3B8'}}>{leftLabel}</div>
              <div style={{fontSize: 36, fontWeight: 800, color: blue, marginTop: 6}}>
                {leftValue}
              </div>
            </div>
            <div style={{textAlign: 'right'}}>
              <div style={{fontSize: 28, fontWeight: 600, color: '#94A3B8'}}>{rightLabel}</div>
              <div
                style={{
                  fontSize: 36,
                  fontWeight: 800,
                  color: lit ? accent : '#CBD5E1',
                  marginTop: 6,
                  textShadow:
                    lit && flash > 0.02 ? `0 0 ${(22 * flash).toFixed(0)}px ${accent}` : undefined,
                }}
              >
                {rightValue}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div
              style={{
                position: 'absolute',
                left: 96,
                top: CY - 58,
                opacity: ext,
                transform: `translateX(${((1 - ext) * -32).toFixed(1)}px)`,
                fontFamily: FONT.sans,
              }}
            >
              <div style={{fontSize: 32, fontWeight: 600, color: '#94A3B8'}}>{leftLabel}</div>
              <div style={{fontSize: 42, fontWeight: 800, color: blue, marginTop: 6}}>
                {leftValue}
              </div>
            </div>
            <div
              style={{
                position: 'absolute',
                right: 96,
                top: CY - 58,
                opacity: ext,
                transform: `translateX(${((1 - ext) * 32).toFixed(1)}px)`,
                textAlign: 'right',
                fontFamily: FONT.sans,
              }}
            >
              <div style={{fontSize: 32, fontWeight: 600, color: '#94A3B8'}}>{rightLabel}</div>
              <div
                style={{
                  fontSize: 42,
                  fontWeight: 800,
                  color: lit ? accent : '#CBD5E1',
                  marginTop: 6,
                  textShadow:
                    lit && flash > 0.02 ? `0 0 ${(22 * flash).toFixed(0)}px ${accent}` : undefined,
                }}
              >
                {rightValue}
              </div>
            </div>
          </>
        )}

        {/* Center dark glass backing */}
        <div
          style={{
            position: 'absolute',
            left: CX - CARD_W / 2,
            top: CY - CARD_H / 2,
            width: CARD_W,
            height: CARD_H,
            borderRadius: 28,
            background: lit
              ? 'linear-gradient(160deg, rgba(250,204,21,0.11) 0%, rgba(11,17,32,0.84) 45%, rgba(7,11,22,0.92) 100%)'
              : 'rgba(9,14,26,0.6)',
            border: `1.5px solid ${lit ? alpha(accent, 0.58) : alpha(blue, 0.28)}`,
            boxShadow: '0 30px 90px rgba(0,0,0,0.62), inset 0 1px 0 rgba(255,255,255,0.16)',
            opacity: 0.35 + 0.65 * focus,
          }}
        />

        {/* Hollow outline -> 1-frame hard cut white-hot solid fill */}
        <div
          style={{
            position: 'absolute',
            left: CX,
            top: CY - 14,
            fontFamily: FONT.sans,
            fontSize: wordFontSize,
            fontWeight: 900,
            letterSpacing: '0.05em',
            lineHeight: 1,
            opacity: born,
            transform: `translate(-50%, -50%) scale(${ws.toFixed(5)})`,
            whiteSpace: 'nowrap',
          }}
        >
          <div
            style={{
              color: 'transparent',
              WebkitTextStroke: `3.6px ${strokeC}`,
              opacity: 1 - lit,
              filter:
                zoomBlur > 0.05
                  ? `blur(${(zoomBlur / ws).toFixed(2)}px)`
                  : warm > 0.01
                    ? `drop-shadow(0 0 ${(14 * warm).toFixed(1)}px ${alpha(accent, 0.6 * warm)})`
                    : undefined,
            }}
          >
            {word}
          </div>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              color: '#FFFBEA',
              opacity: lit,
              textShadow:
                flash > 0.01
                  ? `0 0 ${(18 * flash).toFixed(1)}px #FFFFFF, 0 0 ${(72 * flash).toFixed(1)}px ${alpha(accent, 0.85 * flash)}`
                  : `0 0 42px ${alpha(accent, 0.42)}`,
            }}
          >
            {word}
          </div>
        </div>

        {/* Sublabel */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: CY + (isPortrait ? 106 : 118),
            textAlign: 'center',
            fontFamily: FONT.mono,
            fontSize: isPortrait ? 30 : 34,
            fontWeight: 800,
            letterSpacing: '0.22em',
            color: lit ? accent : blue,
            opacity: sub,
            transform: `translateY(${((1 - sub) * 18).toFixed(1)}px)`,
          }}
        >
          {subEn}
        </div>

        {/* 4 corner L brackets with SpeedBlur flight + bite pulse */}
        {frame >= FLY_IN &&
          corners.map((c, i) => {
            const vx = (fly1.x - fly0.x) * -c.sx;
            const vy = (fly1.y - fly0.y) * -c.sy;
            return (
              <SpeedBlur key={i} vx={vx} vy={vy} amount={0.28} max={20}>
                <div
                  style={{
                    position: 'absolute',
                    left: c.x - fly.x * c.sx,
                    top: c.y - fly.y * c.sy,
                    transform: `scale(${c.sx}, ${c.sy})`,
                  }}
                >
                  <div style={lStroke(ARM, THICK, true)} />
                  <div style={lStroke(THICK, ARM, true)} />
                  <div style={lStroke(ARM, THICK, false)} />
                  <div style={lStroke(THICK, ARM, false)} />
                </div>
              </SpeedBlur>
            );
          })}
      </BreathStage>
    </AbsoluteFill>
  );
};

export const reticleOutlineRevealCard: CardDefinition<typeof reticleOutlineRevealSchema> = {
  meta: reticleOutlineRevealMeta,
  Component: ReticleOutlineRevealCard,
};
