import React from 'react';
import {Composition, Folder} from 'remotion';
import {CARDS} from '../cards';
import {SAMPLE_REEL_DURATION_SEC, SampleReel} from '../template/SampleReel';

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Portrait-9x16">
        {CARDS.filter((card) => (card.meta.aspects ?? ['9x16', '16x9']).includes('9x16')).map(
          (card) => (
            <Composition
              key={`${card.meta.id}-9x16`}
              id={`${card.meta.id}-9x16`}
              component={card.Component as React.ComponentType<Record<string, unknown>>}
              durationInFrames={Math.round(card.meta.durationSec * FPS)}
              fps={FPS}
              width={1080}
              height={1920}
              defaultProps={card.meta.defaultProps as Record<string, unknown>}
            />
          ),
        )}
      </Folder>

      <Folder name="Landscape-16x9">
        {CARDS.filter((card) => (card.meta.aspects ?? ['9x16', '16x9']).includes('16x9')).map(
          (card) => (
            <Composition
              key={`${card.meta.id}-16x9`}
              id={`${card.meta.id}-16x9`}
              component={card.Component as React.ComponentType<Record<string, unknown>>}
              durationInFrames={Math.round(card.meta.durationSec * FPS)}
              fps={FPS}
              width={1920}
              height={1080}
              defaultProps={card.meta.defaultProps as Record<string, unknown>}
            />
          ),
        )}
      </Folder>

      <Folder name="Templates">
        <Composition
          id="sample-reel-9x16"
          component={SampleReel}
          durationInFrames={Math.round(SAMPLE_REEL_DURATION_SEC * FPS)}
          fps={FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="sample-reel-16x9"
          component={SampleReel}
          durationInFrames={Math.round(SAMPLE_REEL_DURATION_SEC * FPS)}
          fps={FPS}
          width={1920}
          height={1080}
        />
      </Folder>
    </>
  );
};
