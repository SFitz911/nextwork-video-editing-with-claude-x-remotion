// Pure timing and layout helpers. No React and no Remotion imports, so that
// node:test can exercise them directly. Components call Remotion's
// interpolate/spring with the numbers produced here.

export const EASING_NAMES = ['linear', 'easeIn', 'easeOut', 'easeInOut', 'expoOut'];

export function clamp(value, min, max) {
  if (min > max) {
    throw new RangeError(`clamp: min (${min}) is greater than max (${max})`);
  }
  return Math.min(max, Math.max(min, value));
}

export function assertNonNegativeInt(name, value) {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative integer, got ${value}`);
  }
  return value;
}

export function assertPositive(name, value) {
  if (typeof value !== 'number' || !(value > 0)) {
    throw new RangeError(`${name} must be a positive number, got ${value}`);
  }
  return value;
}

export function assertEasing(name, value) {
  if (!EASING_NAMES.includes(value)) {
    throw new RangeError(`${name} must be one of ${EASING_NAMES.join(', ')}, got ${value}`);
  }
  return value;
}

export function secondsToFrames(seconds, fps) {
  return Math.round(seconds * fps);
}

// Frame windows for one element: appear, hold, disappear.
// Returns absolute frames, so enterStart is the element's start frame.
export function segmentsFor({ startFrame, enterFrames, holdFrames, exitFrames }) {
  const enterStart = assertNonNegativeInt('startFrame', startFrame);
  const enterEnd = enterStart + assertNonNegativeInt('enterFrames', enterFrames);
  const exitStart = enterEnd + assertNonNegativeInt('holdFrames', holdFrames);
  const exitEnd = exitStart + assertNonNegativeInt('exitFrames', exitFrames);
  return { enterStart, enterEnd, exitStart, exitEnd, endFrame: exitEnd };
}

export function assertFits(name, segments, durationInFrames) {
  if (segments.endFrame > durationInFrames) {
    throw new RangeError(
      `${name} ends at frame ${segments.endFrame}, after the composition's ${durationInFrames} frames`,
    );
  }
  return segments;
}

// Fraction (0..1, clamped) of the frame height to slide the video down.
export function revealDistance(height, fraction) {
  return Math.round(clamp(height * fraction, 0, height));
}

// Start frame of the k-th diagram element (boxes and arrows alternate).
export function stepStart(baseFrame, index, stepFrames) {
  return baseFrame + index * stepFrames;
}

// Boxes laid out left to right, centred in a band of the given height.
// Arrows join each box's right edge to the next box's left edge.
export function diagramLayout({ width, height, count, boxWidth, boxHeight, gap }) {
  const totalWidth = count * boxWidth + (count - 1) * gap;
  if (totalWidth > width) {
    throw new RangeError(`diagram needs ${totalWidth}px but the frame is ${width}px wide`);
  }
  const startX = (width - totalWidth) / 2;
  const y = (height - boxHeight) / 2;
  const midY = y + boxHeight / 2;
  const boxes = Array.from({ length: count }, (_, i) => ({
    x: startX + i * (boxWidth + gap),
    y,
    width: boxWidth,
    height: boxHeight,
  }));
  const arrows = boxes.slice(0, -1).map((box, i) => {
    const x1 = box.x + box.width;
    const x2 = boxes[i + 1].x;
    return { x1, y1: midY, x2, y2: midY, length: x2 - x1 };
  });
  return { boxes, arrows };
}

// Full frame plan for the Lower composition.
export function planLower(theme) {
  const { fps } = theme.video;
  const duration = assertNonNegativeInt('Lower.durationFrames', theme.compositions.Lower.durationFrames);
  const t = theme.title;
  const lt = theme.lowerThird;
  const title = assertFits('title', segmentsFor({
    startFrame: t.startFrame,
    enterFrames: t.enterFrames,
    holdFrames: t.holdFrames,
    exitFrames: t.exitFrames,
  }), duration);
  const lower = assertFits('lowerThird', segmentsFor({
    startFrame: lt.startFrame,
    enterFrames: lt.slideInFrames,
    holdFrames: lt.holdFrames,
    exitFrames: lt.slideOutFrames,
  }), duration);
  assertEasing('lowerThird.slideInEasing', lt.slideInEasing);
  assertEasing('lowerThird.slideOutEasing', lt.slideOutEasing);
  assertPositive('barWidth', lt.barWidth);
  return {
    fps,
    durationFrames: duration,
    title,
    lowerThird: {
      ...lower,
      // Bar is fully off-screen to the left at both ends of the motion.
      shownX: 0,
      hiddenX: -(lt.barWidth + lt.marginLeft),
    },
  };
}

// Full frame plan for the Split composition.
export function planSplit(theme) {
  const { fps, width, height } = theme.video;
  const s = theme.split;
  const duration = assertNonNegativeInt('Split.durationFrames', theme.compositions.Split.durationFrames);
  const slideStart = secondsToFrames(assertPositive('slideStartSeconds', s.slideStartSeconds), fps);
  const slideFrames = secondsToFrames(assertPositive('slideSeconds', s.slideSeconds), fps);
  assertEasing('slideEasing', s.slideEasing);
  const slideEnd = slideStart + assertNonNegativeInt('slideFrames', slideFrames);
  if (slideEnd > duration) {
    throw new RangeError(`slide ends at frame ${slideEnd}, after the composition's ${duration} frames`);
  }
  const bandHeight = revealDistance(height, s.diagramHeightFraction);
  const base = slideEnd + assertNonNegativeInt('diagramStartDelayFrames', s.diagramStartDelayFrames);
  const stepFrames = assertNonNegativeInt('diagramStepFrames', s.diagramStepFrames);
  const drawFrames = assertNonNegativeInt('diagramDrawFrames', s.diagramDrawFrames);
  const layout = diagramLayout({
    width,
    height: bandHeight,
    count: s.boxes.length,
    boxWidth: s.boxWidth,
    boxHeight: s.boxHeight,
    gap: s.boxGap,
  });
  // Elements in order: box 0, arrow 0, box 1, arrow 1, ..., last box.
  const elements = [];
  layout.boxes.forEach((box, i) => {
    const start = stepStart(base, 2 * i, stepFrames);
    elements.push({ kind: 'box', index: i, start, end: start + drawFrames, geometry: box });
    if (i < layout.arrows.length) {
      const arrowStart = stepStart(base, 2 * i + 1, stepFrames);
      elements.push({
        kind: 'arrow',
        index: i,
        start: arrowStart,
        end: arrowStart + drawFrames,
        geometry: layout.arrows[i],
      });
    }
  });
  const lastEnd = Math.max(...elements.map((e) => e.end));
  if (lastEnd > duration) {
    throw new RangeError(`diagram finishes at frame ${lastEnd}, after the composition's ${duration} frames`);
  }
  return {
    fps,
    durationFrames: duration,
    slideStart,
    slideEnd,
    slideEasing: s.slideEasing,
    revealDistance: bandHeight,
    bandHeight,
    elements,
  };
}
