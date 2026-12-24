import React, {useId, useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  EASE,
  at30fps,
  bezier,
  clamp01,
  mix,
  mulberry32,
  subProgress,
} from '../../assets/lib/motion';
import {AudioCueTrack, FONT, Grain, Vignette, alpha} from '../../assets/lib/polish';
import {useStage} from '../../assets/lib/stage';
import type {CardDefinition} from '../../assets/lib/types';
import {
  fibrousPaperTearMeta,
  type FibrousPaperTearProps,
} from './meta';

const FLY_OUT_EASE = bezier(0.32, 0, 0.67, 0);

interface TearPoint {
  x: number;
  y: number;
  lFiber: number;
  rFiber: number;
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
    const y = -height * 0.08 + ratio * (height * 1.16);
    const wave =
      Math.sin(ratio * Math.PI * 3.4 + rand() * 0.7) * amp * 0.62 +
      (rand() * 2 - 1) * amp * 0.95;
    pts.push({
      x: cx + wave,
      y,
      lFiber: fiberWidth * (0.65 + rand() * 1.15),
      rFiber: fiberWidth * (0.65 + rand() * 1.15),
    });
  }
  return pts;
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
  // Deterministic 2-frame posterize jitter during tearing beat
  const stepIdx = Math.floor(f30 / 2);
  const jitterRand = mulberry32(stepIdx * 31 + Math.round(tearSeed));
  const jitterX = (jitterRand() * 2 - 1) * 3.5 * unit;
  const jitterY = (jitterRand() * 2 - 1) * 2.5 * unit;

  // Beat 1 (0.00 -> 0.24): jagged crack slashes top-to-bottom + tiny anticipation gap
  const crackProgress = EASE.exit(subProgress(t, 0.0, 0.20));
  const anticGap = EASE.out(subProgress(t, 0.14, 0.25)) * 10 * unit;

  // Beat 2 (0.24 -> 0.68): flaps pull open exposing dark new scene (dramatic mid-tear at posterAt=0.52)
  const tearRaw = subProgress(t, 0.24, 0.68);
  const tearEase = EASE.out(tearRaw);
  const jitterMask = tearRaw > 0 && tearRaw < 0.9 ? 1 : 0;

  // Beat 3 (0.68 -> 1.00): flaps fling violently off-screen
  const flingEase = FLY_OUT_EASE(subProgress(t, 0.68, 1.0));

  const openDist =
    anticGap +
    tearEase * width * (isPortrait ? 0.25 : 0.24) +
    flingEase * width * 0.68;
  const rotDeg =
    tearEase * flyOutRotationDeg * 0.65 + flingEase * flyOutRotationDeg * 1.1;

  // Underlying midnight scene settles from scale 1.045 -> 1.0
  const revealScale = mix(1.045, 1.0, EASE.out(subProgress(t, 0.26, 0.88)));
  const revealOpacity = mix(0.85, 1.0, EASE.out(subProgress(t, 0.28, 0.62)));

  const scaledFiber = edgeFiberWidth * unit;
  const tearPts = useMemo(
    () => buildTearPoints(width, height, tearSeed, tearOffsetX, scaledFiber),
    [width, height, tearSeed, tearOffsetX, scaledFiber],
  );

  // Left & right complementary flap polygons (with oversized outer margins so rotated corners never expose edges)
  const pad = Math.max(width, height) * 0.25;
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

  // Inner fibrous paper edge strips (cream white raw pulp along tear line)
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

  // Soft directional drop shadow gradient strips along the torn edge (zero blur filter!)
  const shadowWidth = 42 * unit;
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
    (isPortrait ? (frontTitle.length > 8 ? 64 : 84) : frontTitle.length > 9 ? 82 : 112) * unit,
  );
  const revealTitleSize = Math.round(
    (isPortrait ? (revealTitle.length > 8 ? 62 : 82) : revealTitle.length > 9 ? 80 : 108) * unit,
  );
  const monoSize = Math.round((isPortrait ? 20 : 18) * unit);
  const subSize = Math.round((isPortrait ? 27 : 28) * unit);

  const renderPaperFront = () => (
    <div
      style={{
        position: 'absolute',
        left: -pad,
        right: -pad,
        top: -pad,
        bottom: -pad,
        background: `linear-gradient(160deg, #F8F4EC 0%, ${paperBaseColor} 55%, #E5DDD0 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* Subtle archival ruled lines */}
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
      {/* Top & bottom editorial margin marks */}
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

      {/* Center cover typography split across both flaps */}
      <div
        style={{
          position: 'absolute',
          left: pad + contentRect.x,
          top: pad + contentRect.y,
          width: contentRect.width,
          height: contentRect.height,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: FONT.serif,
            fontSize: frontTitleSize,
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: '-0.03em',
            color: '#17130F',
            maxWidth: '94%',
            overflowWrap: 'anywhere',
          }}
        >
          {frontTitle}
        </div>
        <div
          style={{
            marginTop: Math.round(24 * unit),
            fontFamily: FONT.sans,
            fontSize: subSize,
            fontWeight: 500,
            color: '#5E554B',
            maxWidth: isPortrait ? '90%' : '72%',
          }}
        >
          {frontSub}
        </div>
      </div>

      <Grain opacity={0.075} step={2} blend="overlay" />
    </div>
  );

  const lClipId = `tear-l-${uid}`;
  const rClipId = `tear-r-${uid}`;
  const lShadId = `shad-l-${uid}`;
  const rShadId = `shad-r-${uid}`;
  const crackMaskId = `crack-m-${uid}`;

  return (
    <AbsoluteFill style={{background: '#050814', overflow: 'hidden'}}>
      {/* Shared SVG defs for clipPaths and soft tear shadows */}
      <svg width={0} height={0} style={{position: 'absolute'}} aria-hidden>
        <defs>
          <clipPath id={lClipId} clipPathUnits="userSpaceOnUse">
            <path d={leftClipPath} />
          </clipPath>
          <clipPath id={rClipId} clipPathUnits="userSpaceOnUse">
            <path d={rightClipPath} />
          </clipPath>
          <linearGradient id={lShadId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#1B130B" stopOpacity="0.46" />
            <stop offset="0.45" stopColor="#1B130B" stopOpacity="0.16" />
            <stop offset="1" stopColor="#1B130B" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={rShadId} x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor="#1B130B" stopOpacity="0.46" />
            <stop offset="0.45" stopColor="#1B130B" stopOpacity="0.16" />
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

      {/* Layer 1: Revealed dark midnight next chapter */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 68% 60% at 50% 38%, #1C2E59 0%, #090E1D 56%, #05070E 100%)',
          transform: `scale(${revealScale.toFixed(4)})`,
          opacity: revealOpacity,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.18,
            backgroundImage:
              'linear-gradient(rgba(91,140,255,0.28) 1px, transparent 1px), linear-gradient(90deg, rgba(91,140,255,0.28) 1px, transparent 1px)',
            backgroundSize: `${Math.round(76 * unit)}px ${Math.round(76 * unit)}px`,
            WebkitMaskImage:
              'radial-gradient(ellipse 75% 75% at 50% 50%, #000 10%, transparent 92%)',
            maskImage:
              'radial-gradient(ellipse 75% 75% at 50% 50%, #000 10%, transparent 92%)',
          }}
        />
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
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: Math.round(10 * unit),
              padding: `${Math.round(8 * unit)}px ${Math.round(18 * unit)}px`,
              borderRadius: 999,
              border: `1px solid ${alpha('#3EE6D0', 0.45)}`,
              background: alpha('#3EE6D0', 0.12),
              fontFamily: FONT.mono,
              fontSize: Math.round((isPortrait ? 18 : 16) * unit),
              fontWeight: 700,
              letterSpacing: '0.16em',
              color: '#3EE6D0',
              marginBottom: Math.round(28 * unit),
            }}
          >
            {revealTag}
          </div>
          <div
            style={{
              fontFamily: FONT.sans,
              fontSize: revealTitleSize,
              fontWeight: 900,
              lineHeight: 1.06,
              letterSpacing: '-0.03em',
              color: '#F2F5FF',
              maxWidth: '94%',
              overflowWrap: 'anywhere',
            }}
          >
            {revealTitle}
          </div>
          <div
            style={{
              marginTop: Math.round(22 * unit),
              fontFamily: FONT.sans,
              fontSize: subSize,
              fontWeight: 500,
              color: '#A9B4D0',
              maxWidth: isPortrait ? '90%' : '72%',
            }}
          >
            {revealSub}
          </div>
        </div>
        <Vignette strength={0.48} color="#02040A" inner={0.42} />
        <Grain opacity={0.055} step={2} blend="soft-light" />
      </AbsoluteFill>

      {/* Layer 2A: Left torn paper flap + cast shadow + raw fibrous white pulp edge */}
      <AbsoluteFill
        style={{
          transform: `translate(${(-openDist + jitterX * jitterMask).toFixed(1)}px, ${(jitterY * jitterMask).toFixed(1)}px) rotate(${(-rotDeg).toFixed(2)}deg)`,
          transformOrigin: '25% 100%',
        }}
      >
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none'}}
        >
          <path d={leftShadowPath} fill={`url(#${lShadId})`} opacity={tearRaw > 0.01 ? 1 : 0} />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'visible',
            clipPath: `url(#${lClipId})`,
            WebkitClipPath: `url(#${lClipId})`,
          }}
        >
          {renderPaperFront()}
          {/* Inner raw paper fiber edge */}
          <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            style={{position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none'}}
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

      {/* Layer 2B: Right torn paper flap + cast shadow + raw fibrous white pulp edge */}
      <AbsoluteFill
        style={{
          transform: `translate(${(openDist - jitterX * jitterMask).toFixed(1)}px, ${(-jitterY * jitterMask).toFixed(1)}px) rotate(${rotDeg.toFixed(2)}deg)`,
          transformOrigin: '75% 100%',
        }}
      >
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none'}}
        >
          <path d={rightShadowPath} fill={`url(#${rShadId})`} opacity={tearRaw > 0.01 ? 1 : 0} />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'visible',
            clipPath: `url(#${rClipId})`,
            WebkitClipPath: `url(#${rClipId})`,
          }}
        >
          {renderPaperFront()}
          {/* Inner raw paper fiber edge */}
          <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            style={{position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none'}}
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

      {/* Layer 3: Beat-1 slashing crack indicator before flaps separate */}
      {t < 0.26 && (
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
              stroke="#17130F"
              strokeWidth={Math.max(2, 3.5 * unit)}
              strokeLinejoin="round"
            />
            <path
              d={crackLineD}
              fill="none"
              stroke="#FCF9F2"
              strokeWidth={Math.max(1, 1.5 * unit)}
              strokeDasharray={`${Math.round(14 * unit)} ${Math.round(8 * unit)}`}
              opacity={0.7}
            />
          </g>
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
