import React from 'react';
import { interpolate, spring, useVideoConfig } from 'remotion';
import theme from '../theme.json';
import { planSplit } from './timing.js';
import { resolveStyle } from './style.js';
import { easingFor } from './easings.js';

// Inline SVG for the top band. Each element is drawn in with the frame number:
// boxes pop in with a spring, arrows draw in along their length, and the
// arrowhead appears once the line has finished drawing.
export function Diagram({ frame, plan }) {
  const { fps } = useVideoConfig();
  const style = resolveStyle(theme);
  const d = style.diagram;
  const s = theme.split;
  const bandHeight = plan.bandHeight;
  const drawFrames = s.diagramDrawFrames;

  return (
    <svg
      width={theme.video.width}
      height={bandHeight}
      viewBox={`0 0 ${theme.video.width} ${bandHeight}`}
      style={{ display: 'block' }}
    >
      {plan.elements.map((el) => {
        const local = Math.max(0, frame - el.start);
        if (el.kind === 'box') {
          const g = el.geometry;
          const pop = spring({ frame: local, fps, config: { damping: 14, stiffness: 160, mass: 0.7 } });
          const scale = interpolate(pop, [0, 1], [0.8, 1]);
          const opacity = interpolate(frame, [el.start, el.start + drawFrames], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const cx = g.x + g.width / 2;
          const cy = g.y + g.height / 2;
          const words = s.boxes[el.index].split(' ');
          const lineGap = d.fontSize * 1.2;
          const firstY = cy - ((words.length - 1) * lineGap) / 2 + d.fontSize * 0.35;
          return (
            <g key={`box-${el.index}`} opacity={opacity} transform={`translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})`}>
              <rect
                x={g.x}
                y={g.y}
                width={g.width}
                height={g.height}
                rx={14}
                fill={d.boxFill}
                stroke={d.boxStroke}
                strokeWidth={3}
              />
              {words.map((w, i) => (
                <text
                  key={i}
                  x={cx}
                  y={firstY + i * lineGap}
                  textAnchor="middle"
                  fill={d.text}
                  fontFamily={d.fontFamily}
                  fontSize={d.fontSize}
                  fontWeight={600}
                >
                  {w}
                </text>
              ))}
            </g>
          );
        }

        // Arrow
        const a = el.geometry;
        const ease = easingFor('easeOut');
        const p = interpolate(frame, [el.start, el.end], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: ease,
        });
        const headOpacity = interpolate(frame, [el.end - 2, el.end], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
        const head = 14;
        return (
          <g key={`arrow-${el.index}`}>
            <line
              x1={a.x1}
              y1={a.y1}
              x2={a.x2}
              y2={a.y2}
              stroke={d.arrow}
              strokeWidth={4}
              strokeDasharray={a.length}
              strokeDashoffset={a.length * (1 - p)}
            />
            <polygon
              points={`${a.x2},${a.y2} ${a.x2 - head},${a.y2 - head * 0.6} ${a.x2 - head},${a.y2 + head * 0.6}`}
              fill={d.arrow}
              opacity={headOpacity}
            />
          </g>
        );
      })}
    </svg>
  );
}
