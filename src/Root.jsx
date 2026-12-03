import React from 'react';
import { Composition } from 'remotion';
import theme from '../theme.json';
import { Lower } from './Lower.jsx';
import { Split } from './Split.jsx';
import { planLower, planSplit } from './timing.js';

const lowerPlan = planLower(theme);
const splitPlan = planSplit(theme);

export function RemotionRoot() {
  return (
    <>
      <Composition
        id="Lower"
        component={Lower}
        durationInFrames={lowerPlan.durationFrames}
        fps={theme.video.fps}
        width={theme.video.width}
        height={theme.video.height}
      />
      <Composition
        id="Split"
        component={Split}
        durationInFrames={splitPlan.durationFrames}
        fps={theme.video.fps}
        width={theme.video.width}
        height={theme.video.height}
      />
    </>
  );
}
