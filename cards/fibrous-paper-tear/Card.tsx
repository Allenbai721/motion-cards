import React, {useId, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  EASE,
  at30fps,
  backOut,
  bezier,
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
  fibrousPaperTearMeta,
  type FibrousPaperTearProps,
} from './meta';

const FLY_OUT_EASE = bezier(0.32, 0, 0.67, 0);
const SCATTER_EASE = bezier(0.22, 1, 0.36, 1);

interface TearPoint {
  x: number;
  y: number;
  lFiber: number;
  rFiber: number;
}

interface DebrisSpec {
  id: number;
  layer: 'bg' | 'mid' | 'fg';
  startY: number;
  dir: number;
  speedX: number;
  speedY: number;
  w: number;
  h: number;
  rot0: number;
  rotSpd: number;
  delay: number;
  kind: 'shard' | 'fiber' | 'dust';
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
  const amp = Math.min(width, height) * 0.036;
  const pts: TearPoint[] = [];

  for (let i = 0; i <= segments; i++) {
    const ratio = i / segments;
    const y = -height * 0.14 + ratio * (height * 1.28);
    const wave =
      Math.sin(ratio * Math.PI * 3.4 + rand() * 0.7) * amp * 0.62 +
      (rand() * 2 - 1) * amp * 0.95;
    pts.push({
      x: cx + wave,
      y,
      lFiber: fiberWidth * (0.7 + rand() * 1.2),
      rFiber: fiberWidth * (0.7 + rand() * 1.2),
    });
  }
  return pts;
}

function buildDebris(seed: number, count: number, paperColor: string, accent: string): DebrisSpec[] {
  const rand = mulberry32(Math.round(seed) * 3571 + 77);
  const list: DebrisSpec[] = [];
  for (let i = 0; i < count; i++) {
    const r = rand();
    const layer: DebrisSpec['layer'] = r < 0.25 ? 'bg' : r < 0.65 ? 'mid' : 'fg';
    const kind: DebrisSpec['kind'] =
      layer === 'bg' ? 'dust' : rand() < 0.5 ? 'shard' : 'fiber';
    const dir = rand() < 0.5 ? -1 : 1;
    const parallax = layer === 'bg' ? 0.42 : layer === 'mid' ? 1.15 : 1.62;
    list.push({
      id: i,
      layer,
      startY: 0.08 + rand() * 0.84,
      dir,
      speedX: (0.14 + rand() * 0.46) * parallax,
      speedY: (rand() * 2 - 1.1) * 0.28 * parallax,
      w: kind === 'dust' ? 3 + rand() * 4 : kind === 'fiber' ? 18 + rand() * 28 : 10 + rand() * 18,
      h: kind === 'dust' ? 3 + rand() * 4 : kind === 'fiber' ? 2.5 + rand() * 2 : 7 + rand() * 14,
      rot0: rand() * 360,
      rotSpd: (rand() < 0.5 ? -1 : 1) * (160 + rand() * 360),
      delay: rand() * 0.14,
      kind,
      color:
        kind === 'dust'
          ? rand() < 0.45
            ? '#3EE6D0'
            : '#F2F5FF'
          : rand() < 0.14
            ? accent
            : rand() < 0.5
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
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const {width, height, isPortrait, unit, contentRect} = useStage();

  const t = clamp01(frame / Math.max(1, durationInFrames - 1));
  const f30 = at30fps(frame, fps);

  // Motion-Boost Camera Rig: anticipation push -> impact shake at rip -> slow breath push (0 dead frames)
  const camAntic = EASE.smooth(subProgress(t, 0.0, 0.14));
  const camBreath = EASE.out(subProgress(t, 0.34, 1.0));
  const camScale = mix(
    mix(1.0, 1.022, camAntic),
    isPortrait ? 1.045 : 1.06,
    camBreath,
  );
  const camRot =
    Math.sin(t * Math.PI * 2) * 0.45 * (1 - subProgress(t, 0.78, 1.0)) +
    Math.sin(t * Math.PI) * -0.5 * camAntic;
  const shake = impactShake(subProgress(t, 0.34, 0.48), 11 * unit, Math.round(tearSeed));

  // Deterministic 2-frame posterize jitter during tearing beat
  const stepIdx = Math.floor(f30 / 2);
  const jitterRand = mulberry32(stepIdx * 31 + Math.round(tearSeed));
  const jitterX = (jitterRand() * 2 - 1) * 4 * unit;
  const jitterY = (jitterRand() * 2 - 1) * 3 * unit;

  // Beat 1 (0.00 -> 0.34): Paper anticipation tension + hairline bright crack slashes down
  const paperAntic = EASE.smooth(subProgress(t, 0.0, 0.14));
  const paperTensionScale = mix(1.0, 0.986, paperAntic * (1 - subProgress(t, 0.28, 0.36)));
  const paperTensionRot = mix(0, -1.1, paperAntic * (1 - subProgress(t, 0.28, 0.36)));
  const crackProgress = EASE.exit(subProgress(t, 0.04, 0.26));

  // Beat 2 (0.34 -> 0.68): Flaps tear apart with velocity ghosts (>58% screen width swing)
  const tearRaw = subProgress(t, 0.34, 0.68);
  const jitterMask = tearRaw > 0 && tearRaw < 0.92 ? 1 : 0;

  const openDistAt = (tt: number) => {
    const a = EASE.out(subProgress(tt, 0.20, 0.34)) * 14 * unit;
    const te = EASE.out(subProgress(tt, 0.34, 0.68));
    const fl = FLY_OUT_EASE(subProgress(tt, 0.68, 0.98));
    return a + te * width * (isPortrait ? 0.34 : 0.30) + fl * width * 0.52;
  };
  const rotAt = (tt: number) => {
    const te = EASE.out(subProgress(tt, 0.34, 0.68));
    const fl = FLY_OUT_EASE(subProgress(tt, 0.68, 0.98));
    return te * flyOutRotationDeg * 0.85 + fl * flyOutRotationDeg * 0.55;
  };

  const openDist = openDistAt(t);
  const rotDeg = rotAt(t);
  const ghostStrength = Math.sin(subProgress(t, 0.34, 0.72) * Math.PI);

  // Underlying midnight scene parallax + settle
  const revealScale = mix(1.06, 1.0, EASE.out(subProgress(t, 0.34, 0.92)));
  const bgDriftX = (t - 0.5) * -28 * unit;
  const bgDriftY = (t - 0.5) * -18 * unit;
  const sheenProg = subProgress(t, 0.62, 0.92);

  const scaledFiber = edgeFiberWidth * unit;
  const tearPts = useMemo(
    () => buildTearPoints(width, height, tearSeed, tearOffsetX, scaledFiber),
    [width, height, tearSeed, tearOffsetX, scaledFiber],
  );
  const debris = useMemo(
    () => buildDebris(tearSeed, isPortrait ? 20 : 28, paperBaseColor, accentColor),
    [tearSeed, isPortrait, paperBaseColor, accentColor],
  );

  // Bleed padding prevents any black corner gap when rotated
  const pad = Math.max(width, height) * 0.35;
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

  const shadowWidth = 48 * unit;
  const leftShadowPath = useMemo(
    () =>
      toPolyPath([
        ...tearPts.map((p) => ({x: p.x - 1, y: p.y})),
        ...[...tearPts].reverse().map((p) => ({x: p.x + shadowWidth, y: p.y})),
      ]),
    [tearPts, shadowWidth],
  );
  const rightShadowPath = useMemo(
    () =>
      toPolyPath([
        ...tearPts.map((p) => ({x: p.x + 1, y: p.y})),
        ...[...tearPts].reverse().map((p) => ({x: p.x - shadowWidth, y: p.y})),
      ]),
    [tearPts, shadowWidth],
  );

  const crackLineD = useMemo(
    () =>
      tearPts
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' '),
    [tearPts],
  );

  const frontTitleSize = Math.round(
    (isPortrait ? (frontTitle.length > 8 ? 62 : 84) : frontTitle.length > 9 ? 82 : 112) * unit,
  );
  const revealTitleSize = Math.round(
    (isPortrait ? (revealTitle.length > 8 ? 60 : 82) : revealTitle.length > 9 ? 80 : 108) * unit,
  );
  const monoSize = Math.round((isPortrait ? 20 : 18) * unit);
  const subSize = Math.round((isPortrait ? 27 : 28) * unit);

  const frontChars = useMemo(() => Array.from(frontTitle), [frontTitle]);
  const revealChars = useMemo(() => Array.from(revealTitle), [revealTitle]);

  const lClipId = `tear-l-${uid}`;
  const rClipId = `tear-r-${uid}`;
  const lShadId = `shad-l-${uid}`;
  const rShadId = `shad-r-${uid}`;
  const crackMaskId = `crack-m-${uid}`;

  const renderPaperSurface = () => (
    <div
      style={{
        position: 'absolute',
        left: -pad,
        right: -pad,
        top: -pad,
        bottom: -pad,
        background: `linear-gradient(160deg, #F8F4EC 0%, ${paperBaseColor} 55%, #E3DACB 100%)`,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.36,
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
          borderBottom: `1.5px solid ${alpha('#17130F', 0.24)}`,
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
      <Grain opacity={0.075} step={2} blend="overlay" />
    </div>
  );

  // Beat-1 kinetic scatter characters for front title
  const renderFrontScatter = () => {
    if (t > 0.44) return null;
    const mid = (frontChars.length - 1) / 2;
    const subFly = subProgress(t, 0.16, 0.36);
    const subEase = SCATTER_EASE(subFly);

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
            const staggerDt = Math.abs(idx - mid) * 0.018;
            // Anticipation squeeze before flying out
            const antic = EASE.smooth(subProgress(t, 0.02, 0.13));
            const flyRaw = subProgress(t, 0.14 + staggerDt, 0.34 + staggerDt);
            const fly = SCATTER_EASE(flyRaw);

            const dx =
              side * fly * width * (0.24 + rnd() * 0.2) +
              -side * antic * (1 - flyRaw) * 10 * unit;
            const dy =
              (-0.18 - rnd() * 0.26) * fly * height +
              antic * (1 - flyRaw) * 8 * unit;
            const rot =
              side * fly * (14 + rnd() * 20) +
              side * antic * (1 - flyRaw) * -3;
            const sc = mix(mix(1, 0.94, antic), 1.08 + rnd() * 0.14, fly);
            const op = 1 - EASE.exit(subProgress(flyRaw, 0.45, 1.0));
            const ghostDx = -side * fly * 26 * unit;
            const ghostDy = fly * 18 * unit;

            return (
              <span
                key={idx}
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  whiteSpace: 'pre',
                  opacity: op,
                  transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`,
                }}
              >
                {flyRaw > 0.08 && flyRaw < 0.92 && (
                  <span
                    aria-hidden
                    style={{
                      position: 'absolute',
                      inset: 0,
                      opacity: 0.22 * (1 - flyRaw),
                      color: accentColor,
                      transform: `translate(${ghostDx.toFixed(1)}px, ${ghostDy.toFixed(1)}px)`,
                    }}
                  >
                    {ch}
                  </span>
                )}
                {ch}
              </span>
            );
          })}
        </div>

        {/* Subtitle follows with slight lag and drops downward */}
        <div
          style={{
            marginTop: Math.round(24 * unit),
            fontFamily: FONT.sans,
            fontSize: subSize,
            fontWeight: 500,
            color: '#5E554B',
            maxWidth: isPortrait ? '90%' : '72%',
            opacity: 1 - EASE.exit(subProgress(subFly, 0.35, 1.0)),
            transform: `translateY(${(subEase * height * 0.12).toFixed(1)}px) rotate(${(subEase * -3.5).toFixed(1)}deg) scale(${mix(1, 0.94, subEase).toFixed(3)})`,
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
        transform: `translate(${shake.x.toFixed(1)}px, ${shake.y.toFixed(1)}px) scale(${camScale.toFixed(4)}) rotate(${camRot.toFixed(2)}deg)`,
        transformOrigin: '50% 50%',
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
          <linearGradient id={lShadId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#1B130B" stopOpacity="0.5" />
            <stop offset="0.45" stopColor="#1B130B" stopOpacity="0.18" />
            <stop offset="1" stopColor="#1B130B" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={rShadId} x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor="#1B130B" stopOpacity="0.5" />
            <stop offset="0.45" stopColor="#1B130B" stopOpacity="0.18" />
            <stop offset="1" stopColor="#1B130B" stopOpacity="0" />
          </linearGradient>
          <clipPath id={crackMaskId}>
            <rect
              x={0}
              y={0}
              width={width}
              height={Math.max(0, height * crackProgress)}
            />
          </clipPath>
        </defs>
      </svg>

      {/* Layer 1: Dark midnight new chapter with parallax grid & popping typography */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 68% 60% at 50% 38%, #1F3466 0%, #090E1D 56%, #05070E 100%)',
          transform: `scale(${revealScale.toFixed(4)})`,
        }}
      >
        {/* Background parallax layer (0.35x) */}
        <div
          style={{
            position: 'absolute',
            inset: -48,
            opacity: 0.22,
            transform: `translate(${bgDriftX.toFixed(1)}px, ${bgDriftY.toFixed(1)}px)`,
            backgroundImage:
              'linear-gradient(rgba(91,140,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(91,140,255,0.3) 1px, transparent 1px)',
            backgroundSize: `${Math.round(76 * unit)}px ${Math.round(76 * unit)}px`,
            WebkitMaskImage:
              'radial-gradient(ellipse 75% 75% at 50% 50%, #000 10%, transparent 92%)',
            maskImage:
              'radial-gradient(ellipse 75% 75% at 50% 50%, #000 10%, transparent 92%)',
          }}
        />

        {/* Ambient floating dust particles (background layer) */}
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
        >
          {debris
            .filter((d) => d.layer === 'bg')
            .map((d) => {
              const p = subProgress(t, 0.25, 1.0);
              const x = width * (0.5 + d.dir * (0.06 + d.speedX * p));
              const y = height * (d.startY + d.speedY * p * 0.45) - p * 36 * unit;
              return (
                <circle
                  key={d.id}
                  cx={x.toFixed(1)}
                  cy={y.toFixed(1)}
                  r={(d.w * unit * 0.7).toFixed(1)}
                  fill={d.color}
                  opacity={(0.22 + 0.28 * Math.sin(p * Math.PI * 1.4 + d.id)).toFixed(2)}
                />
              );
            })}
        </svg>

        {/* Revealed chapter typography: staggered overshoot "POP" out during tear! */}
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
          {/* Tag pops slightly ahead */}
          {(() => {
            const tagPop = backOut(subProgress(t, 0.36, 0.56), 2.1);
            const tagOp = clamp01(subProgress(t, 0.36, 0.44));
            return (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: Math.round(10 * unit),
                  padding: `${Math.round(8 * unit)}px ${Math.round(20 * unit)}px`,
                  borderRadius: 999,
                  border: `1.5px solid ${alpha('#3EE6D0', 0.55)}`,
                  background: alpha('#3EE6D0', 0.14),
                  fontFamily: FONT.mono,
                  fontSize: Math.round((isPortrait ? 18 : 16) * unit),
                  fontWeight: 700,
                  letterSpacing: '0.16em',
                  color: '#3EE6D0',
                  marginBottom: Math.round(28 * unit),
                  opacity: tagOp,
                  transform: `translateY(${mix(28 * unit, 0, tagPop).toFixed(1)}px) scale(${mix(0.65, 1, tagPop).toFixed(3)})`,
                }}
              >
                {revealTag}
              </div>
            );
          })()}

          {/* Main title pops character-by-character with overshoot & settle */}
          <div
            style={{
              fontFamily: FONT.sans,
              fontSize: revealTitleSize,
              fontWeight: 900,
              lineHeight: 1.06,
              letterSpacing: '-0.02em',
              color: '#F2F5FF',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              maxWidth: '94%',
            }}
          >
            {revealChars.map((ch, idx) => {
              const dt = idx * 0.026;
              const pRaw = subProgress(t, 0.38 + dt, 0.62 + dt);
              const pop = backOut(pRaw, 2.35);
              const op = clamp01(pRaw * 3.2);
              const tilt = (idx % 2 === 0 ? -1 : 1) * mix(10, 0, pop);
              const breatheY =
                Math.sin(t * Math.PI * 3 + idx * 0.85) * 4 * unit * subProgress(t, 0.66, 0.96);
              return (
                <span
                  key={idx}
                  style={{
                    display: 'inline-block',
                    whiteSpace: 'pre',
                    opacity: op,
                    transform: `translateY(${(mix(72 * unit, 0, pop) + breatheY).toFixed(1)}px) rotate(${tilt.toFixed(1)}deg) scale(${mix(0.45, 1, pop).toFixed(3)})`,
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </div>

          {/* Subtitle follows behind */}
          {(() => {
            const subPop = backOut(subProgress(t, 0.56, 0.78), 1.6);
            const subOp = clamp01(subProgress(t, 0.56, 0.68));
            return (
              <div
                style={{
                  marginTop: Math.round(24 * unit),
                  fontFamily: FONT.sans,
                  fontSize: subSize,
                  fontWeight: 500,
                  color: '#B8C4E0',
                  maxWidth: isPortrait ? '90%' : '72%',
                  opacity: subOp,
                  transform: `translateY(${mix(32 * unit, 0, subPop).toFixed(1)}px)`,
                }}
              >
                {revealSub}
              </div>
            );
          })()}
        </div>

        <SingleSheenSweep progress={sheenProg} color="#3EE6D0" opacity={0.18} />
        <Vignette strength={0.46} color="#02040A" inner={0.42} />
        <Grain opacity={0.055} step={2} blend="soft-light" />
      </AbsoluteFill>

      {/* Layer 2A: Left torn paper flap with 2 velocity ghost copies */}
      {t < 0.99 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `scale(${paperTensionScale.toFixed(4)}) rotate(${paperTensionRot.toFixed(2)}deg)`,
            transformOrigin: '50% 50%',
          }}
        >
          {[2, 1, 0].map((ghostIdx) => {
            const lag = ghostIdx * 0.032;
            const gDist = ghostIdx === 0 ? openDist : openDistAt(Math.max(0, t - lag));
            const gRot = ghostIdx === 0 ? rotDeg : rotAt(Math.max(0, t - lag));
            const gOp = ghostIdx === 0 ? 1 : (ghostIdx === 1 ? 0.22 : 0.1) * ghostStrength;
            if (ghostIdx > 0 && gOp < 0.02) return null;
            return (
              <AbsoluteFill
                key={`l-${ghostIdx}`}
                style={{
                  opacity: gOp,
                  transform: `translate(${(-gDist + (ghostIdx === 0 ? jitterX * jitterMask : 0)).toFixed(1)}px, ${(ghostIdx === 0 ? jitterY * jitterMask : 0).toFixed(1)}px) rotate(${(-gRot).toFixed(2)}deg)`,
                  transformOrigin: '25% 100%',
                  pointerEvents: 'none',
                }}
              >
                {ghostIdx === 0 && (
                  <svg
                    width={width}
                    height={height}
                    viewBox={`0 0 ${width} ${height}`}
                    style={{position: 'absolute', inset: 0, overflow: 'visible'}}
                  >
                    <path d={leftShadowPath} fill={`url(#${lShadId})`} opacity={tearRaw > 0.01 ? 1 : 0} />
                  </svg>
                )}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    overflow: 'visible',
                    clipPath: `url(#${lClipId})`,
                    WebkitClipPath: `url(#${lClipId})`,
                  }}
                >
                  {renderPaperSurface()}
                  <svg
                    width={width}
                    height={height}
                    viewBox={`0 0 ${width} ${height}`}
                    style={{position: 'absolute', inset: 0, overflow: 'visible'}}
                  >
                    <path d={leftFiberPath} fill="#FCF9F2" opacity={0.96} />
                    <path
                      d={crackLineD}
                      fill="none"
                      stroke={alpha('#3B2A1A', 0.28)}
                      strokeWidth={Math.max(1.5, 2 * unit)}
                    />
                  </svg>
                </div>
              </AbsoluteFill>
            );
          })}

          {/* Layer 2B: Right torn paper flap with 2 velocity ghost copies */}
          {[2, 1, 0].map((ghostIdx) => {
            const lag = ghostIdx * 0.032;
            const gDist = ghostIdx === 0 ? openDist : openDistAt(Math.max(0, t - lag));
            const gRot = ghostIdx === 0 ? rotDeg : rotAt(Math.max(0, t - lag));
            const gOp = ghostIdx === 0 ? 1 : (ghostIdx === 1 ? 0.22 : 0.1) * ghostStrength;
            if (ghostIdx > 0 && gOp < 0.02) return null;
            return (
              <AbsoluteFill
                key={`r-${ghostIdx}`}
                style={{
                  opacity: gOp,
                  transform: `translate(${(gDist - (ghostIdx === 0 ? jitterX * jitterMask : 0)).toFixed(1)}px, ${(ghostIdx === 0 ? -jitterY * jitterMask : 0).toFixed(1)}px) rotate(${gRot.toFixed(2)}deg)`,
                  transformOrigin: '75% 100%',
                  pointerEvents: 'none',
                }}
              >
                {ghostIdx === 0 && (
                  <svg
                    width={width}
                    height={height}
                    viewBox={`0 0 ${width} ${height}`}
                    style={{position: 'absolute', inset: 0, overflow: 'visible'}}
                  >
                    <path d={rightShadowPath} fill={`url(#${rShadId})`} opacity={tearRaw > 0.01 ? 1 : 0} />
                  </svg>
                )}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    overflow: 'visible',
                    clipPath: `url(#${rClipId})`,
                    WebkitClipPath: `url(#${rClipId})`,
                  }}
                >
                  {renderPaperSurface()}
                  <svg
                    width={width}
                    height={height}
                    viewBox={`0 0 ${width} ${height}`}
                    style={{position: 'absolute', inset: 0, overflow: 'visible'}}
                  >
                    <path d={rightFiberPath} fill="#FCF9F2" opacity={0.96} />
                    <path
                      d={crackLineD}
                      fill="none"
                      stroke={alpha('#3B2A1A', 0.28)}
                      strokeWidth={Math.max(1.5, 2 * unit)}
                    />
                  </svg>
                </div>
              </AbsoluteFill>
            );
          })}
        </div>
      )}

      {/* Layer 3: Beat-1 slashing crack line + glowing seam tension */}
      {t < 0.36 && (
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
              stroke={alpha(accentColor, 0.55)}
              strokeWidth={Math.max(4, 7 * unit)}
              strokeLinejoin="round"
              opacity={1 - subProgress(t, 0.28, 0.36)}
            />
            <path
              d={crackLineD}
              fill="none"
              stroke="#17130F"
              strokeWidth={Math.max(2, 3.5 * unit)}
              strokeLinejoin="round"
            />
            <path
              d={crackLineD}
              fill="none"
              stroke="#FCF9F2"
              strokeWidth={Math.max(1, 1.8 * unit)}
              strokeDasharray={`${Math.round(14 * unit)} ${Math.round(8 * unit)}`}
              opacity={0.85}
            />
          </g>
        </svg>
      )}

      {/* Layer 4: Front title kinetic scatter characters (fly smoothly off page before rip!) */}
      {renderFrontScatter()}

      {/* Layer 5: Mid & foreground torn paper shards and flying fiber wisps (1.15x - 1.62x parallax) */}
      {t > 0.22 && t < 0.94 && (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible'}}
        >
          {debris
            .filter((d) => d.layer !== 'bg')
            .map((d) => {
              const dp = subProgress(t, 0.22 + d.delay, 0.86 + d.delay * 0.5);
              if (dp <= 0 || dp >= 1) return null;
              const eased = EASE.out(dp);
              const x = width * (0.5 + d.dir * d.speedX * eased);
              const y = height * (d.startY + d.speedY * eased) + dp * dp * 120 * unit;
              const rot = d.rot0 + d.rotSpd * dp;
              const op = Math.sin(dp * Math.PI) * (d.layer === 'fg' ? 0.92 : 0.72);
              const rw = d.w * unit;
              const rh = d.h * unit;
              return (
                <g
                  key={d.id}
                  transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}
                  opacity={op.toFixed(2)}
                >
                  {d.kind === 'shard' ? (
                    <polygon
                      points={`${-rw * 0.5},${-rh * 0.4} ${rw * 0.45},${-rh * 0.5} ${rw * 0.55},${rh * 0.35} ${-rw * 0.3},${rh * 0.55}`}
                      fill={d.color}
                    />
                  ) : (
                    <rect
                      x={-rw * 0.5}
                      y={-rh * 0.5}
                      width={rw}
                      height={rh}
                      rx={rh * 0.5}
                      fill={d.color}
                    />
                  )}
                </g>
              );
            })}
        </svg>
      )}

      <AudioCueTrack cues={fibrousPaperTearMeta.sfxCues} muted={muted} />
    </AbsoluteFill>
  );
};

export const fibrousPaperTearCard: CardDefinition<typeof fibrousPaperTearMeta.schema> = {
  meta: fibrousPaperTearMeta,
  Component: FibrousPaperTearCard,
};
