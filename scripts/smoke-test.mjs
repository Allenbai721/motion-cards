/**
 * Smoke-test every card across:
 *   1. Portrait 9:16 highlight frame (defaultProps)
 *   2. Landscape 16:9 highlight frame (defaultProps)
 *   3. Portrait 9:16 extreme Chinese copy stress frame (stressProps)
 */
import fs from 'node:fs';
import path from 'node:path';
import {CARDS} from '../cards/index.ts';
import {ROOT_DIR, runRemotionCli} from './remotion-helper.mjs';

const outDir = path.join(ROOT_DIR, '.smoke-out');
const FPS = 30;

fs.rmSync(outDir, {recursive: true, force: true});
fs.mkdirSync(outDir, {recursive: true});

function runStill({compositionId, frame, outFile, props}) {
  const args = [
    'still',
    'src/index.ts',
    compositionId,
    outFile,
    `--frame=${frame}`,
    '--scale=0.5',
    '--log=error',
  ];
  if (props) {
    const propsFile = `${outFile}.props.json`;
    fs.writeFileSync(propsFile, JSON.stringify(props), 'utf8');
    args.push(`--props=${propsFile}`);
  }
  runRemotionCli(args);
  if (!fs.existsSync(outFile) || fs.statSync(outFile).size < 1024) {
    throw new Error(`Smoke output missing or too small: ${outFile}`);
  }
}

let passed = 0;
for (const card of CARDS) {
  const m = card.meta;
  const durationFrames = Math.round(m.durationSec * FPS);
  const frame = Math.max(
    0,
    Math.min(durationFrames - 1, Math.round(m.posterAt * (durationFrames - 1))),
  );

  const aspects = m.aspects ?? ['9x16', '16x9'];
  console.log(`[smoke] ${m.id} [${aspects.join(',')}] (frame ${frame}/${durationFrames})...`);
  if (aspects.includes('9x16')) {
    runStill({
      compositionId: `${m.id}-9x16`,
      frame,
      outFile: path.join(outDir, `${m.id}-9x16.png`),
    });
    passed++;
  }

  if (aspects.includes('16x9')) {
    runStill({
      compositionId: `${m.id}-16x9`,
      frame,
      outFile: path.join(outDir, `${m.id}-16x9.png`),
    });
    passed++;
  }

  const stressAspect = aspects.includes('9x16') ? '9x16' : '16x9';
  runStill({
    compositionId: `${m.id}-${stressAspect}`,
    frame,
    outFile: path.join(outDir, `${m.id}-stress-${stressAspect}.png`),
    props: m.stressProps,
  });
  passed++;
}

console.log(`All ${passed} smoke renders passed successfully.`);
