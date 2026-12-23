/**
 * Batch-render lightweight H.264 MP4 previews and high-light PNG posters
 * for both 9:16 and 16:9 aspect ratios into gallery/media/.
 *
 * Usage:
 *   npm run render:previews                # all cards
 *   npm run render:previews -- --id foo    # single card
 */
import fs from 'node:fs';
import path from 'node:path';
import {CARDS} from '../cards/index.ts';
import {ROOT_DIR, runRemotionCli} from './remotion-helper.mjs';

const mediaDir = path.join(ROOT_DIR, 'gallery', 'media');
const FPS = 30;

const idArgIdx = process.argv.indexOf('--id');
const targetId = idArgIdx >= 0 ? process.argv[idArgIdx + 1] : null;
const selectedCards = targetId ? CARDS.filter((c) => c.meta.id === targetId) : CARDS;

if (selectedCards.length === 0) {
  console.error(`No card found with id: ${targetId}`);
  process.exit(1);
}

fs.mkdirSync(mediaDir, {recursive: true});

for (const card of selectedCards) {
  const m = card.meta;
  const durationFrames = Math.round(m.durationSec * FPS);
  const posterFrame = Math.max(
    0,
    Math.min(durationFrames - 1, Math.round(m.posterAt * (durationFrames - 1))),
  );

  const aspects = m.aspects ?? ['9x16', '16x9'];
  for (const aspect of aspects) {
    const compId = `${m.id}-${aspect}`;
    const posterOut = path.join(mediaDir, `${m.id}-poster-${aspect}.png`);
    const videoOut = path.join(mediaDir, `${m.id}-${aspect}.mp4`);

    console.log(`[poster] ${compId} -> ${path.basename(posterOut)}`);
    runRemotionCli([
      'still',
      'src/index.ts',
      compId,
      posterOut,
      `--frame=${posterFrame}`,
      '--scale=0.5',
      '--log=error',
    ]);

    console.log(`[video]  ${compId} -> ${path.basename(videoOut)}`);
    runRemotionCli([
      'render',
      'src/index.ts',
      compId,
      videoOut,
      '--codec=h264',
      '--crf=24',
      '--scale=0.5',
      '--log=error',
    ]);
  }
}

console.log(`Finished rendering previews for ${selectedCards.length} card(s).`);
