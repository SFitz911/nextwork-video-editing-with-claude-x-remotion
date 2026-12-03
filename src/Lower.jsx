import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import theme from '../theme.json';
import { planLower } from './timing.js';
import { resolveStyle } from './style.js';
import { easingFor } from './easings.js';

const plan = planLower(theme);
const style = resolveStyle(theme);
const clampBoth = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

function TitleCard() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seg = plan.title;
  const t = theme.title;

  // Spring from 0 to 1 once the title starts; overshoot is allowed.
  const pop = spring({
    frame: Math.max(0, frame - seg.enterStart),
    fps,
    config: t.spring,
  });
  const scale = interpolate(pop, [0, 1], [t.startScale, 1]);
  const fadeIn = interpolate(frame, [seg.enterStart, seg.enterEnd], [0, 1], clampBoth);
  const fadeOut = interpolate(frame, [seg.exitStart, seg.exitEnd], [1, 0], clampBoth);
  const opacity = fadeIn * fadeOut;

  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div
        style={{
          opacity,
          transform: `scale(${scale})`,
          background: style.titlePanel,
          padding: '28px 56px',
          borderRadius: 12,
          textAlign: 'center',
        }}
      >
        <div style={{ ...style.title, lineHeight: 1.1 }}>{t.text}</div>
        <div style={{ ...style.subtitle, marginTop: 12 }}>{t.subtitle}</div>
      </div>
    </AbsoluteFill>
  );
}

function LowerThird() {
  const frame = useCurrentFrame();
  const seg = plan.lowerThird;
  const lt = theme.lowerThird;
  const easeIn = easingFor(lt.slideInEasing);
  const easeOut = easingFor(lt.slideOutEasing);

  // Slide in from the left (eased), hold, then slide out to the left.
  const slideIn = interpolate(frame, [seg.enterStart, seg.enterEnd], [seg.hiddenX, seg.shownX], {
    ...clampBoth,
    easing: easeIn,
  });
  const slideOut = interpolate(frame, [seg.exitStart, seg.exitEnd], [0, seg.hiddenX - seg.shownX], {
    ...clampBoth,
    easing: easeOut,
  });
  const x = slideIn + slideOut;
  const fadeIn = interpolate(frame, [seg.enterStart, seg.enterEnd], [0, 1], clampBoth);
  const fadeOut = interpolate(frame, [seg.exitStart, seg.exitEnd], [1, 0], clampBoth);
  const opacity = fadeIn * fadeOut;

  return (
    <div
      style={{
        position: 'absolute',
        left: lt.marginLeft,
        bottom: lt.marginBottom,
        width: lt.barWidth,
        height: lt.barHeight,
        transform: `translateX(${x}px)`,
        opacity,
        background: style.bar.background,
        display: 'flex',
        alignItems: 'stretch',
        overflow: 'hidden',
      }}
    >
      <div style={{ width: lt.accentWidth, background: style.bar.accent }} />
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          paddingLeft: lt.paddingX,
        }}
      >
        <div style={{ ...style.name, lineHeight: 1.05 }}>{lt.name}</div>
        <div style={{ ...style.role, marginTop: 6 }}>{lt.role}</div>
      </div>
    </div>
  );
}

export function Lower() {
  return (
    <AbsoluteFill style={{ background: style.background }}>
      <OffthreadVideo
        src={staticFile('footage.mp4')}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <TitleCard />
      <LowerThird />
    </AbsoluteFill>
  );
}
