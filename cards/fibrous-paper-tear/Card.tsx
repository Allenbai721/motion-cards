import React, {useId, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BreathStage, SingleSheenSweep} from '../../assets/lib/look';
import {
  EASE,
  at30fps,
  bezier,
  clamp01,
  impactShake,
  mix,
  mulberry32,
  ramp,
  subProgress,
  velocity,
} from '../../assets/lib/motion';
import {AudioCueTrack, FONT, Grain, SpeedBlur, Vignette, alpha} from '../../assets/lib/polish';
import {useStage} from '../../assets/lib/stage';
import type {CardDefinition} from '../../assets/lib/types';
import {
  fibrousPaperTearMeta,
  type FibrousPaperTearProps,
} from './meta';

// Verified curves:
// - SMOOTH_OUT: SmoothUI EASE_OUT / interior text-reveal (critically damped, zero rubber bounce)
// - SLIDE_EASE: video-shotcraft BarnDoorSplit accelerating exit
// - SCATTER_ACCEL: smooth aerodynamic wind-sweep acceleration
const SMOOTH_OUT = bezier(0.23, 1, 0.32, 1);
const SLIDE_EASE = bezier(0.42, 0, 0.8, 0.25);
const SCATTER_ACCEL = bezier(0.38, 0, 0.72, 0.2);
const CANONICAL_FRAMES = 84;

interface TearPoint {
  x: number;
  y: number;
  lFiber: number;
  rFiber: number;
}

interface DebrisSpec {
  id: number;
  layer: 'mid' | 'fg';
  startY: number;
  dir: number;
  vx0: number;
  vy0: number;
  dragK: number;
  gravity: number;
  w: number;
  h: number;
  rot0: number;
  rotVel: number;
  delayF: number;
  kind: 'shard' | 'fiber';
  color: string;
}

function buildTearPoints(
  width: number,
  height: number,
  seed: number,
  offsetX: number,
  fiberWidth: number,
): TearPoint[] {
  const rand = mulberry32(Math.round(seed) * 997 + 13);
  const segments = 30;
  const cx = width * (0.5 + Math.max(-0.15, Math.min(0.15, offsetX)));
  const amp = Math.min(width, height) * 0.032;
  const pts: TearPoint[] = [];

  for (let i = 0; i <= segments; i++) {
    const ratio = i / segments;
    const y = -height * 0.14 + ratio * (height * 1.28);
    const wave =
      Math.sin(ratio * Math.PI * 3.2 + rand() * 0.6) * amp * 0.58 +
      (rand() * 2 - 1) * amp * 0.9;
    pts.push({
      x: cx + wave,
      y,
      lFiber: fiberWidth * (0.65 + rand() * 1.15),
      rFiber: fiberWidth * (0.65 + rand() * 1.15),
    });
  }
  return pts;
}

function buildDebris(
  seed: number,
  count: number,
  paperColor: string,
  accent: string,
  width: number,
  height: number,
): DebrisSpec[] {
  const rand = mulberry32(Math.round(seed) * 3571 + 77);
  const list: DebrisSpec[] = [];
  for (let i = 0; i < count; i++) {
    const layer: DebrisSpec['layer'] = rand() < 0.58 ? 'mid' : 'fg';
    const kind: DebrisSpec['kind'] = rand() < 0.55 ? 'shard' : 'fiber';
    const dir = i % 2 === 0 ? -1 : 1;
    const depth = layer === 'mid' ? 1.0 : 1.45;
    list.push({
      id: i,
      layer,
      startY: 0.12 + rand() * 0.76,
      dir,
      // Initial burst velocity (normalized over the debris flight window)
      vx0: (0.48 + rand() * 0.95) * width * depth,
      vy0: (-0.52 + rand() * 0.88) * height * depth * 0.75,
      dragK: 3.4 + rand() * 2.2,
      gravity: height * (0.18 + rand() * 0.24),
      w: kind === 'fiber' ? 18 + rand() * 28 : 9 + rand() * 16,
      h: kind === 'fiber' ? 2.2 + rand() * 2.0 : 6 + rand() * 12,
      rot0: rand() * 360,
      rotVel: (rand() < 0.5 ? -1 : 1) * (200 + rand() * 320),
      delayF: rand() * 4.5,
      kind,
      color:
        rand() < 0.14
          ? accent
          : rand() < 0.52
            ? '#FCF9F2'
            : paperColor,
    });
  }
  return list;
}

const toPolyPath = (pts: Array<{x: number; y: number}>) =>
  pts
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ') + ' Z';

export const FibrousPaperTearCard: React.FC<FibrousPaperTearProps> = ({
  frontTag,
  frontTitle,
  frontSub,
  revealTag,
  revealTitle,
  revealSub,
  tearSeed,
  tearOffsetX,
  edgeFiberWidth,
  flyOutRotationDeg,
  paperBaseColor,
  accentColor,
  muted,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const rawFrame = useCurrentFrame();
  const {fps, durationInFrames, width, height, isPortrait, unit, contentRect} = useStage();

  // Continuous canonical float frame (zero Math.round, fps/duration independent)
  const total30 = Math.max(1, at30fps(durationInFrames, fps));
  const f = (at30fps(rawFrame, fps) / total30) * CANONICAL_FRAMES;
  const fNorm = clamp01(f / CANONICAL_FRAMES);

  // Beat 0 (f: 0->28): subtle cover breathing push
  const coverPush = mix(1.0, 1.018, ramp(f, 0, 28, EASE.smooth));

  // Beat 1 (f: 10->22): seam crack draws symmetrically from vertical center outward
  const crackHalf = ramp(f, 10, 11, EASE.snappy);
  const seamGlow = ramp(f, 10, 10, EASE.out) * (1 - ramp(f, 36, 18, EASE.out));

  // Beat 2 (f: 22->50): BarnDoorSplit continuous pre-tension gap + accelerating 3D tear-away
  const gapAt = (ff: number) => 14 * unit * ramp(ff, 22, 7, EASE.exit);
  const slideAt = (ff: number) =>
    width * (isPortrait ? 0.78 : 0.70) * ramp(ff, 28, 22, SLIDE_EASE);
  const doorAt = (ff: number) => gapAt(ff) / 2 + slideAt(ff);
  const doorDist = doorAt(f);
  const doorVx = velocity(doorAt, f);
  const flapP = ramp(f, 28, 22, SLIDE_EASE);
  const edgeVisible = ramp(f, 21, 5, EASE.out);
  const doorsGone = f > 51.5;

  // Restrained single impact shake right at tear burst (f: 27->37)
  const shake = impactShake(
    subProgress(fNorm, 0.32, 0.44),
    5.5 * unit,
    Math.round(tearSeed),
  );

  // Beat 3 (f: 24->84): Midnight reveal scales in smoothly + overexposure seam light bloom
  const revealScale = mix(1.07, 1.0, ramp(f, 28, 26, EASE.snappy));
  const beamBloom = ramp(f, 24, 8, EASE.exit) * (1 - ramp(f, 32, 22, EASE.out));
  const sheenProg = clamp01((f - 58) / 20);

  const scaledFiber = edgeFiberWidth * unit;
  const tearPts = useMemo(
    () => buildTearPoints(width, height, tearSeed, tearOffsetX, scaledFiber),
    [width, height, tearSeed, tearOffsetX, scaledFiber],
  );
  const debris = useMemo(
    () =>
      buildDebris(
        tearSeed,
        isPortrait ? 18 : 26,
        paperBaseColor,
        accentColor,
        width,
        height,
      ),
    [tearSeed, isPortrait, paperBaseColor, accentColor, width, height],
  );

  const pad = Math.max(width, height) * 0.38;
  const leftClipPath = useMemo(
    () =>
      toPolyPath([
        {x: -pad, y: -pad},
        ...tearPts.map((p) => ({x: p.x, y: p.y})),
        {x: -pad, y: height + pad},
      ]),
    [pad, tearPts, height],
  );
  const rightClipPath = useMemo(
    () =>
      toPolyPath([
        {x: width + pad, y: -pad},
        ...tearPts.map((p) => ({x: p.x, y: p.y})),
        {x: width + pad, y: height + pad},
      ]),
    [pad, width, tearPts, height],
  );

  const leftFiberPath = useMemo(
    () =>
      toPolyPath([
        ...tearPts.map((p) => ({x: p.x, y: p.y})),
        ...[...tearPts].reverse().map((p) => ({x: p.x - p.lFiber, y: p.y})),
      ]),
    [tearPts],
  );
  const rightFiberPath = useMemo(
    () =>
      toPolyPath([
        ...tearPts.map((p) => ({x: p.x, y: p.y})),
        ...[...tearPts].reverse().map((p) => ({x: p.x + p.rFiber, y: p.y})),
      ]),
    [tearPts],
  );

  const crackLineD = useMemo(
    () =>
      tearPts
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' '),
    [tearPts],
  );

  const frontTitleSize = Math.round(
    (isPortrait ? (frontTitle.length > 8 ? 60 : 84) : frontTitle.length > 9 ? 80 : 112) * unit,
  );
  const revealTitleSize = Math.round(
    (isPortrait ? (revealTitle.length > 8 ? 58 : 82) : revealTitle.length > 9 ? 78 : 108) * unit,
  );
  const monoSize = Math.round((isPortrait ? 20 : 18) * unit);
  const subSize = Math.round((isPortrait ? 27 : 28) * unit);

  const frontChars = useMemo(() => Array.from(frontTitle), [frontTitle]);
  const revealChars = useMemo(() => Array.from(revealTitle), [revealTitle]);

  const lClipId = `tear-l-${uid}`;
  const rClipId = `tear-r-${uid}`;
  const crackMaskId = `crack-m-${uid}`;
  const seamMidX = width * (0.5 + Math.max(-0.15, Math.min(0.15, tearOffsetX)));
  const seamColor = '#3EE6D0';

  const renderPaperSurface = (side: 'left' | 'right') => {
    const shadeAlpha =
      (1 - Math.abs(Math.cos(((26 * flapP) * Math.PI) / 180))) * 0.42;
    const seamSide = side === 'left' ? 'to left' : 'to right';
    return (
      <div
        style={{
          position: 'absolute',
          left: -pad,
          right: -pad,
          top: -pad,
          bottom: -pad,
          background: `linear-gradient(160deg, #F8F4EC 0%, ${paperBaseColor} 56%, #E2D9C9 100%)`,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.34,
            backgroundImage:
              'linear-gradient(rgba(60,44,28,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(60,44,28,0.05) 1px, transparent 1px)',
            backgroundSize: `${Math.round(84 * unit)}px ${Math.round(84 * unit)}px`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: pad + contentRect.x,
            right: pad + (width - contentRect.x - contentRect.width),
            top: pad + contentRect.y,
            display: 'flex',
            justifyContent: 'space-between',
            borderBottom: `1.5px solid ${alpha('#17130F', 0.22)}`,
            paddingBottom: Math.round(14 * unit),
            fontFamily: FONT.mono,
            fontSize: monoSize,
            fontWeight: 700,
            letterSpacing: '0.16em',
            color: '#5E554B',
          }}
        >
          <span>{frontTag}</span>
          <span style={{color: accentColor}}>TEAR HERE</span>
        </div>

        {/* Soft luminous light cast from the glowing seam onto the paper face (BarnDoorSplit) */}
        {seamGlow > 0.01 && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: side === 'left' ? pad + seamMidX - 420 * unit : pad + seamMidX,
              width: 420 * unit,
              opacity: seamGlow * 0.65,
              mixBlendMode: 'screen',
              background: `linear-gradient(${seamSide}, ${alpha(seamColor, 0.55)} 0%, ${alpha(seamColor, 0.14)} 38%, ${alpha(seamColor, 0)} 100%)`,
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Dynamic angle-based lighting shade during 3D flap swing (FractureGlitchPosterCard) */}
        {shadeAlpha > 0.005 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: '#160F08',
              opacity: shadeAlpha,
              pointerEvents: 'none',
            }}
          />
        )}

        <Grain opacity={0.07} step={2} blend="overlay" />
      </div>
    );
  };

  // Beat-1 silky aerodynamic scatter for front title (velocity-driven textShadow trails)
  const renderFrontScatter = () => {
    if (f > 33) return null;
    const mid = (frontChars.length - 1) / 2;
    const subP = ramp(f, 15, 12, SCATTER_ACCEL);
    const subOp = 1 - ramp(f, 19, 8, EASE.exit);

    return (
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
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            fontFamily: FONT.serif,
            fontSize: frontTitleSize,
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: '-0.02em',
            color: '#17130F',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            maxWidth: '94%',
          }}
        >
          {frontChars.map((ch, idx) => {
            const rnd = mulberry32(Math.round(tearSeed) * 193 + idx * 37);
            const side = idx < mid ? -1 : idx > mid ? 1 : rnd() < 0.5 ? -1 : 1;
            const staggerF = Math.abs(idx - mid) * 1.15;
            const startF = 12 + staggerF;
            const durF = 15;

            const ampX = width * (0.20 + rnd() * 0.16);
            const ampY = -height * (0.14 + rnd() * 0.18);
            const ampRot = 12 + rnd() * 14;
            const posAt = (ff: number) => {
              const p = ramp(ff, startF, durF, SCATTER_ACCEL);
              return {
                x: side * p * ampX,
                y: p * ampY + p * p * height * 0.08,
                rot: side * p * ampRot,
                p,
              };
            };

            const cur = posAt(f);
            const prev = posAt(f - 0.8);
            const vx = cur.x - prev.x;
            const vy = cur.y - prev.y;
            const spd = Math.hypot(vx, vy);
            const trail =
              spd > 3.5 && cur.p > 0.05 && cur.p < 0.96
                ? [1, 2, 3, 4]
                    .map((j) => {
                      const k = (j / 4) * 0.85;
                      return `${(-vx * k).toFixed(1)}px ${(-vy * k).toFixed(1)}px ${(j * 1.2).toFixed(1)}px ${alpha('#17130F', 0.22 - j * 0.042)}`;
                    })
                    .join(', ')
                : undefined;

            const op = 1 - ramp(f, startF + durF * 0.42, durF * 0.58, EASE.exit);
            const sc = mix(1, 1.06, cur.p);

            return (
              <span
                key={idx}
                style={{
                  display: 'inline-block',
                  whiteSpace: 'pre',
                  opacity: op,
                  textShadow: trail,
                  transform: `translate3d(${cur.x.toFixed(1)}px, ${cur.y.toFixed(1)}px, 0) rotate(${cur.rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`,
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>

        {/* Subtitle sweeps down softly after title lifts */}
        <div
          style={{
            marginTop: Math.round(24 * unit),
            fontFamily: FONT.sans,
            fontSize: subSize,
            fontWeight: 500,
            color: '#5E554B',
            maxWidth: isPortrait ? '90%' : '72%',
            opacity: subOp,
            transform: `translate3d(0, ${(subP * height * 0.09).toFixed(1)}px, 0) scale(${mix(1, 0.96, subP).toFixed(3)})`,
          }}
        >
          {frontSub}
        </div>
      </div>
    );
  };

  return (
    <AbsoluteFill
      style={{
        background: '#050814',
        overflow: 'hidden',
        transform: `translate3d(${shake.x.toFixed(1)}px, ${shake.y.toFixed(1)}px, 0)`,
      }}
    >
      <svg width={0} height={0} style={{position: 'absolute'}} aria-hidden>
        <defs>
          <clipPath id={lClipId} clipPathUnits="userSpaceOnUse">
            <path d={leftClipPath} />
          </clipPath>
          <clipPath id={rClipId} clipPathUnits="userSpaceOnUse">
            <path d={rightClipPath} />
          </clipPath>
          <clipPath id={crackMaskId}>
            <rect
              x={0}
              y={height * 0.5 - height * 0.65 * crackHalf}
              width={width}
              height={Math.max(0, height * 1.3 * crackHalf)}
            />
          </clipPath>
        </defs>
      </svg>

      {/* Layer 1: Midnight BreathStage reveal + overexposure seam bloom + silky locked typography */}
      <BreathStage
        seed={3}
        zoom={0.032}
        accent={seamColor}
        accent2="#5B8CFF"
        dust={22}
        vignette={0.48}
        grain={0.055}
        dark
      >
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(ellipse 68% 60% at 50% 38%, #1A2F5C 0%, #090E1D 56%, #05070E 100%)',
            transform: `scale(${revealScale.toFixed(4)})`,
            transformOrigin: '50% 50%',
          }}
        >
          {/* Overexposure seam light beam blooming as flaps part (BarnDoorSplit) */}
          {beamBloom > 0.01 && (
            <div
              style={{
                position: 'absolute',
                left: seamMidX - width * 0.42,
                width: width * 0.84,
                top: 0,
                bottom: 0,
                opacity: beamBloom * 0.72,
                mixBlendMode: 'screen',
                background: `radial-gradient(ellipse 50% 85% at 50% 50%, ${alpha('#DDFBF6', 0.85)} 0%, ${alpha(seamColor, 0.36)} 32%, ${alpha('#5B8CFF', 0)} 74%)`,
                pointerEvents: 'none',
              }}
            />
          )}

          {/* Revealed chapter typography: SmoothUI EASE_OUT + restrained single-lobe pop, rock-solid lock */}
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
            }}
          >
            {(() => {
              const tagP = ramp(f, 31, 13, SMOOTH_OUT);
              const tagOp = clamp01(tagP * 1.45);
              return (
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: Math.round(10 * unit),
                    padding: `${Math.round(8 * unit)}px ${Math.round(20 * unit)}px`,
                    borderRadius: 999,
                    border: `1.5px solid ${alpha(seamColor, 0.5)}`,
                    background: alpha(seamColor, 0.13),
                    fontFamily: FONT.mono,
                    fontSize: Math.round((isPortrait ? 18 : 16) * unit),
                    fontWeight: 700,
                    letterSpacing: '0.16em',
                    color: seamColor,
                    marginBottom: Math.round(28 * unit),
                    opacity: tagOp,
                    transform: `translate3d(0, ${mix(16 * unit, 0, tagP).toFixed(1)}px, 0) scale(${mix(0.88, 1, tagP).toFixed(3)})`,
                  }}
                >
                  {revealTag}
                </div>
              );
            })()}

            <div
              style={{
                fontFamily: FONT.sans,
                fontSize: revealTitleSize,
                fontWeight: 900,
                lineHeight: 1.08,
                letterSpacing: '-0.02em',
                color: '#F2F5FF',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                maxWidth: '94%',
              }}
            >
              {revealChars.map((ch, idx) => {
                const startF = 33 + idx * 2.1;
                const p = ramp(f, startF, 16, SMOOTH_OUT);
                const u = clamp01((f - startF) / 22);
                // Ultra-subtle single-lobe settle pop (max +4.8%, strictly 0 once settled)
                const microPop =
                  u > 0 && u < 1
                    ? Math.exp(-u * 6.5) * Math.sin(u * Math.PI * 1.4) * 0.048
                    : 0;
                const sc = mix(0.84, 1.0, p) + microPop;
                const y = mix(38 * unit, 0, p);
                const op = clamp01(p * 1.8);
                const blurPx = (1 - p) * 5;
                return (
                  <span
                    key={idx}
                    style={{
                      display: 'inline-block',
                      whiteSpace: 'pre',
                      opacity: op,
                      filter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
                      transform: `translate3d(0, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`,
                    }}
                  >
                    {ch}
                  </span>
                );
              })}
            </div>

            {/* MaskRevealUp subtitle: clean masked rise, locked rock-solid */}
            {(() => {
              const subP = ramp(f, 43, 12, SMOOTH_OUT);
              return (
                <div
                  style={{
                    marginTop: Math.round(26 * unit),
                    overflow: 'hidden',
                    maxWidth: isPortrait ? '90%' : '72%',
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT.sans,
                      fontSize: subSize,
                      fontWeight: 500,
                      color: '#B8C4E0',
                      opacity: clamp01(subP * 1.6),
                      transform: `translateY(${((1 - subP) * 105).toFixed(2)}%)`,
                    }}
                  >
                    {revealSub}
                  </div>
                </div>
              );
            })()}
          </div>

          <SingleSheenSweep progress={sheenProg} color={seamColor} opacity={0.2} />
        </AbsoluteFill>
      </BreathStage>

      {/* Layer 2: 3D perspective torn paper flaps with real velocity-driven SpeedBlur */}
      {!doorsGone && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            perspective: 1400,
            transform: `scale(${coverPush.toFixed(4)})`,
            transformOrigin: '50% 50%',
            pointerEvents: 'none',
          }}
        >
          {(['left', 'right'] as const).map((side) => {
            const sgn = side === 'left' ? -1 : 1;
            const tx = sgn * doorDist;
            const ry = sgn * -26 * flapP;
            const rz = sgn * flyOutRotationDeg * flapP;
            const tz = 60 * flapP;
            const clipUrl = side === 'left' ? lClipId : rClipId;
            const fiberPath = side === 'left' ? leftFiberPath : rightFiberPath;
            return (
              <SpeedBlur key={side} vx={sgn * doorVx} vy={0} amount={0.36} max={28}>
                <AbsoluteFill
                  style={{
                    transform: `translate3d(${tx.toFixed(2)}px, 0, ${tz.toFixed(2)}px) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`,
                    transformOrigin: side === 'left' ? '18% 55%' : '82% 55%',
                    pointerEvents: 'none',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      overflow: 'visible',
                      clipPath: `url(#${clipUrl})`,
                      WebkitClipPath: `url(#${clipUrl})`,
                    }}
                  >
                    {renderPaperSurface(side)}
                    <svg
                      width={width}
                      height={height}
                      viewBox={`0 0 ${width} ${height}`}
                      style={{position: 'absolute', inset: 0, overflow: 'visible'}}
                    >
                      <path d={fiberPath} fill="#FCF9F2" opacity={0.96} />
                      {/* Luminous cyan inner seam edge lit by emerging scene */}
                      <path
                        d={crackLineD}
                        fill="none"
                        stroke={alpha(seamColor, 0.85)}
                        strokeWidth={Math.max(2, 3.2 * unit)}
                        opacity={edgeVisible * seamGlow}
                      />
                      <path
                        d={crackLineD}
                        fill="none"
                        stroke={alpha('#3B2A1A', 0.25)}
                        strokeWidth={Math.max(1.2, 1.8 * unit)}
                      />
                    </svg>
                  </div>
                </AbsoluteFill>
              </SpeedBlur>
            );
          })}
        </div>
      )}

      {/* Layer 3: Beat-1 symmetrical glowing crack seam drawing from center outward */}
      {f > 9 && f < 30 && (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
        >
          <g clipPath={`url(#${crackMaskId})`}>
            <path
              d={crackLineD}
              fill="none"
              stroke={alpha(seamColor, 0.45)}
              strokeWidth={Math.max(5, 9 * unit)}
              strokeLinejoin="round"
              opacity={1 - ramp(f, 22, 8, EASE.out)}
            />
            <path
              d={crackLineD}
              fill="none"
              stroke="#E6FFFB"
              strokeWidth={Math.max(1.8, 2.8 * unit)}
              strokeLinejoin="round"
            />
          </g>
        </svg>
      )}

      {/* Layer 4: Beat-1 front title scatter (above flaps until rip opens) */}
      {renderFrontScatter()}

      {/* Layer 5: Closed-form exponential air-drag debris shards & fibers */}
      {f > 25 && f < 78 && (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
        >
          {debris.map((d) => {
            const dt = (f - (26 + d.delayF)) / 36;
            if (dt <= 0 || dt >= 1.25) return null;
            const drag = (1 - Math.exp(-d.dragK * dt)) / d.dragK;
            const x = seamMidX + d.dir * d.vx0 * drag;
            const y = height * d.startY + d.vy0 * drag + 0.5 * d.gravity * dt * dt;
            const rot = d.rot0 + d.rotVel * drag;
            const op =
              clamp01(dt * 8) * (1 - ramp(dt, 0.55, 0.65, EASE.out)) *
              (d.layer === 'fg' ? 0.94 : 0.72);
            if (op <= 0.01) return null;
            const rw = d.w * unit;
            const rh = d.h * unit;
            return (
              <g
                key={d.id}
                transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}
                opacity={op.toFixed(3)}
              >
                {d.kind === 'fiber' ? (
                  <rect
                    x={-rw / 2}
                    y={-rh / 2}
                    width={rw}
                    height={rh}
                    rx={rh / 2}
                    fill={d.color}
                  />
                ) : (
                  <polygon
                    points={`${-rw * 0.5},${-rh * 0.35} ${rw * 0.45},${-rh * 0.5} ${rw * 0.52},${rh * 0.42} ${-rw * 0.38},${rh * 0.5}`}
                    fill={d.color}
                  />
                )}
              </g>
            );
          })}
        </svg>
      )}

      <Vignette strength={0.1} color="#17100A" inner={0.62} />
      <AudioCueTrack cues={fibrousPaperTearMeta.sfxCues} muted={muted} />
    </AbsoluteFill>
  );
};

export const fibrousPaperTearCard: CardDefinition<typeof fibrousPaperTearMeta.schema> = {
  meta: fibrousPaperTearMeta,
  Component: FibrousPaperTearCard,
};
