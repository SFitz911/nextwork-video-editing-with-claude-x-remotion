import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import theme from '../theme.json' with { type: 'json' };
import {
  clamp,
  secondsToFrames,
  segmentsFor,
  revealDistance,
  stepStart,
  diagramLayout,
  planLower,
  planSplit,
  assertFits,
  EASING_NAMES,
} from '../src/timing.js';

const clone = (obj) => structuredClone(obj);

describe('clamp and conversions', () => {
  test('clamp limits values to the range', () => {
    assert.equal(clamp(-5, 0, 10), 0);
    assert.equal(clamp(15, 0, 10), 10);
    assert.equal(clamp(4, 0, 10), 4);
  });

  test('clamp refuses an inverted range', () => {
    assert.throws(() => clamp(1, 10, 0), RangeError);
  });

  test('5 s at 30 fps is exactly frame 150', () => {
    assert.equal(secondsToFrames(5, 30), 150);
    assert.equal(secondsToFrames(0.7, 30), 21);
  });

  test('revealDistance is clamped to the frame height', () => {
    assert.equal(revealDistance(720, 1 / 3), 240);
    assert.equal(revealDistance(720, 5), 720, 'fraction above 1 is clamped to the full height');
    assert.equal(revealDistance(720, -1), 0, 'negative fraction is clamped to zero');
  });
});

describe('Lower composition timing comes from theme.json', () => {
  test('title starts, enters, holds and exits on the theme frames', () => {
    const t = theme.title;
    const plan = planLower(theme);
    assert.equal(plan.title.enterStart, t.startFrame);
    assert.equal(plan.title.enterEnd, t.startFrame + t.enterFrames);
    assert.equal(plan.title.exitStart, t.startFrame + t.enterFrames + t.holdFrames);
    assert.equal(plan.title.exitEnd, plan.title.exitStart + t.exitFrames);
  });

  test('lower third slides in, holds and slides out on the theme frames', () => {
    const lt = theme.lowerThird;
    const plan = planLower(theme);
    assert.equal(plan.lowerThird.enterStart, lt.startFrame);
    assert.equal(plan.lowerThird.enterEnd, lt.startFrame + lt.slideInFrames);
    assert.equal(plan.lowerThird.exitStart, lt.startFrame + lt.slideInFrames + lt.holdFrames);
    assert.equal(plan.lowerThird.exitEnd, plan.lowerThird.exitStart + lt.slideOutFrames);
  });

  test('with the shipped theme the Lower segments are 9-114 (title) and 120-228 (lower third)', () => {
    const plan = planLower(theme);
    assert.deepEqual(
      [plan.title.enterStart, plan.title.enterEnd, plan.title.exitStart, plan.title.exitEnd],
      [9, 24, 99, 114],
    );
    assert.deepEqual(
      [plan.lowerThird.enterStart, plan.lowerThird.enterEnd, plan.lowerThird.exitStart, plan.lowerThird.exitEnd],
      [120, 138, 210, 228],
    );
    assert.equal(plan.durationFrames, 240);
  });

  test('the bar is off-screen to the left at both ends of its motion', () => {
    const plan = planLower(theme);
    assert.equal(plan.lowerThird.shownX, 0);
    assert.equal(plan.lowerThird.hiddenX, -(theme.lowerThird.barWidth + theme.lowerThird.marginLeft));
  });

  test('a timing that runs past the composition is rejected', () => {
    const bad = clone(theme);
    bad.lowerThird.startFrame = 230;
    assert.throws(() => planLower(bad), /after the composition/);
  });
});

describe('Split composition timing', () => {
  test('the slide starts at exactly frame 150 (the 5 s mark) and lasts 21 frames', () => {
    const plan = planSplit(theme);
    assert.equal(plan.slideStart, 150);
    assert.equal(plan.slideEnd, 171);
    assert.equal(plan.durationFrames, 300);
  });

  test('the diagram elements appear one after another, after the slide', () => {
    const plan = planSplit(theme);
    const starts = plan.elements.map((e) => `${e.kind}${e.index}@${e.start}`);
    assert.deepEqual(starts, ['box0@171', 'arrow0@185', 'box1@199', 'arrow1@213', 'box2@227']);
    const last = plan.elements[plan.elements.length - 1];
    assert.ok(last.end <= plan.durationFrames, 'the last element finishes inside the composition');
  });

  test('the diagram band is the top third of the frame', () => {
    const plan = planSplit(theme);
    assert.equal(plan.bandHeight, 240);
    assert.equal(plan.revealDistance, 240);
  });

  test('stepStart spaces elements by the step size', () => {
    assert.equal(stepStart(171, 0, 14), 171);
    assert.equal(stepStart(171, 3, 14), 213);
  });
});

describe('diagram layout', () => {
  test('boxes are centred and arrows join neighbouring edges', () => {
    const { boxes, arrows } = diagramLayout({
      width: 1280, height: 240, count: 3, boxWidth: 300, boxHeight: 110, gap: 140,
    });
    assert.equal(boxes[0].x, 50);
    assert.equal(boxes[2].x + boxes[2].width, 1230);
    assert.equal(boxes[0].y, 65);
    assert.equal(arrows.length, 2);
    assert.equal(arrows[0].x1, boxes[0].x + boxes[0].width);
    assert.equal(arrows[0].x2, boxes[1].x);
    assert.equal(arrows[0].length, 140);
  });

  test('a diagram wider than the frame is rejected', () => {
    assert.throws(
      () => diagramLayout({ width: 500, height: 240, count: 3, boxWidth: 300, boxHeight: 110, gap: 140 }),
      RangeError,
    );
  });
});

describe('a changed theme value changes the output', () => {
  test('changing a Lower timing moves the lower third', () => {
    const changed = clone(theme);
    changed.lowerThird.startFrame = 130;
    const before = planLower(theme).lowerThird;
    const after = planLower(changed).lowerThird;
    assert.notEqual(after.enterStart, before.enterStart);
    assert.equal(after.enterStart, 130);
    assert.equal(after.exitEnd, before.exitEnd + 10);
  });

  test('changing the Split slide start moves the slide', () => {
    const changed = clone(theme);
    changed.split.slideStartSeconds = 4;
    assert.equal(planSplit(changed).slideStart, 120);
  });

  test('changing the slide duration changes the slide end', () => {
    const changed = clone(theme);
    changed.split.slideSeconds = 1;
    assert.equal(planSplit(changed).slideEnd, 180);
  });

  test('changing the number of boxes changes the diagram elements', () => {
    const changed = clone(theme);
    changed.split.boxes = ['One', 'Two'];
    const plan = planSplit(changed);
    assert.equal(plan.elements.filter((e) => e.kind === 'box').length, 2);
    assert.equal(plan.elements.filter((e) => e.kind === 'arrow').length, 1);
  });
});

describe('validation', () => {
  test('every easing name in the shipped theme is known', () => {
    const names = [
      theme.lowerThird.slideInEasing,
      theme.lowerThird.slideOutEasing,
      theme.split.slideEasing,
    ];
    for (const n of names) assert.ok(EASING_NAMES.includes(n), `${n} is a known easing`);
  });

  test('an unknown easing name is rejected', () => {
    const bad = clone(theme);
    bad.split.slideEasing = 'bounceWobble';
    assert.throws(() => planSplit(bad), RangeError);
  });

  test('negative frame counts are rejected', () => {
    assert.throws(() => segmentsFor({ startFrame: -1, enterFrames: 1, holdFrames: 1, exitFrames: 1 }), RangeError);
  });

  test('assertFits reports the composition length', () => {
    assert.throws(
      () => assertFits('x', { endFrame: 301 }, 300),
      /after the composition's 300 frames/,
    );
  });
});
