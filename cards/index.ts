import type {CardDefinition} from '../assets/lib/types';
import {crashZoomUiFocusCard} from './crash-zoom-ui-focus/Card';
import {cursorBentoFlyoverCard} from './cursor-bento-flyover/Card';
import {fibrousPaperTearCard} from './fibrous-paper-tear/Card';
import {fractureGlitchPosterCard} from './fracture-glitch-poster/Card';
import {grainDissolveOutroCard} from './grain-dissolve-outro/Card';
import {hairlineSlitRevealCard} from './hairline-slit-reveal/Card';
import {reticleOutlineRevealCard} from './reticle-outline-reveal/Card';
import {sliderBeforeAfterScrubCard} from './slider-before-after-scrub/Card';
import {terminal3dFlythroughCard} from './terminal-3d-flythrough/Card';
import {typeFilterSpotlightCard} from './type-filter-spotlight/Card';

export const CARDS: CardDefinition[] = [
  reticleOutlineRevealCard as unknown as CardDefinition,
  fractureGlitchPosterCard as unknown as CardDefinition,
  crashZoomUiFocusCard as unknown as CardDefinition,
  cursorBentoFlyoverCard as unknown as CardDefinition,
  typeFilterSpotlightCard as unknown as CardDefinition,
  sliderBeforeAfterScrubCard as unknown as CardDefinition,
  terminal3dFlythroughCard as unknown as CardDefinition,
  hairlineSlitRevealCard as unknown as CardDefinition,
  fibrousPaperTearCard as unknown as CardDefinition,
  grainDissolveOutroCard as unknown as CardDefinition,
];

export function getCardById(id: string): CardDefinition | undefined {
  return CARDS.find((c) => c.meta.id === id);
}
