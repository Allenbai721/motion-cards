import React from 'react';
import {Series, useVideoConfig} from 'remotion';
import {GrainDissolveOutroCard} from '../cards/grain-dissolve-outro/Card';
import {grainDissolveOutroMeta} from '../cards/grain-dissolve-outro/meta';
import {ReticleOutlineRevealCard} from '../cards/reticle-outline-reveal/Card';
import {reticleOutlineRevealMeta} from '../cards/reticle-outline-reveal/meta';
import {SliderBeforeAfterScrubCard} from '../cards/slider-before-after-scrub/Card';
import {sliderBeforeAfterScrubMeta} from '../cards/slider-before-after-scrub/meta';

export const SAMPLE_REEL_DURATION_SEC =
  reticleOutlineRevealMeta.durationSec +
  sliderBeforeAfterScrubMeta.durationSec +
  grainDissolveOutroMeta.durationSec;

/**
 * 13-second flagship example chaining 3 dual-aspect midnight cards.
 * Works natively in both 16:9 (sample-reel-16x9) and 9:16 (sample-reel-9x16).
 */
export const SampleReel: React.FC = () => {
  const {fps} = useVideoConfig();

  return (
    <Series>
      <Series.Sequence
        durationInFrames={Math.round(reticleOutlineRevealMeta.durationSec * fps)}
      >
        <ReticleOutlineRevealCard {...reticleOutlineRevealMeta.defaultProps} />
      </Series.Sequence>

      <Series.Sequence
        durationInFrames={Math.round(sliderBeforeAfterScrubMeta.durationSec * fps)}
      >
        <SliderBeforeAfterScrubCard {...sliderBeforeAfterScrubMeta.defaultProps} />
      </Series.Sequence>

      <Series.Sequence
        durationInFrames={Math.round(grainDissolveOutroMeta.durationSec * fps)}
      >
        <GrainDissolveOutroCard {...grainDissolveOutroMeta.defaultProps} />
      </Series.Sequence>
    </Series>
  );
};
