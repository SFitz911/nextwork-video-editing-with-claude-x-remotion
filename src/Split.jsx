import React from 'react';
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from 'remotion';
import theme from '../theme.json';
import { planSplit } from './timing.js';
import { resolveStyle } from './style.js';
import { easingFor } from './easings.js';
import { Diagram } from './Diagram.jsx';

const plan = planSplit(theme);
const style = resolveStyle(theme);

export function Split() {
  const frame = useCurrentFrame();
  // The video stays full-frame until the slide starts at the 5 s mark, then
  // moves down by the band height so the diagram in the top third shows.
  const slideY = interpolate(frame, [plan.slideStart, plan.slideEnd], [0, plan.revealDistance], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easingFor(plan.slideEasing),
  });

  return (
    <AbsoluteFill style={{ background: style.background }}>
      <div style={{ position: 'absolute', top: 0, left: 0, width: theme.video.width, height: plan.bandHeight }}>
        <Diagram frame={frame} plan={plan} />
      </div>
      <AbsoluteFill style={{ transform: `translateY(${slideY}px)` }}>
        <OffthreadVideo
          src={staticFile('footage.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
