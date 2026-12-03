import { test } from 'node:test';
import assert from 'node:assert/strict';
import theme from '../theme.json' with { type: 'json' };
import { resolveStyle } from '../src/style.js';

test('colours and fonts from theme.json reach the resolved style', () => {
  const s = resolveStyle(theme);
  assert.equal(s.background, theme.colors.background);
  assert.equal(s.bar.background, theme.colors.barBackground);
  assert.equal(s.name.color, theme.colors.name);
  assert.equal(s.name.fontFamily, theme.font.family);
  assert.equal(s.name.fontSize, theme.font.sizes.name);
  assert.equal(s.diagram.boxFill, theme.colors.diagramBox);
});

test('a changed colour changes the resolved style', () => {
  const changed = structuredClone(theme);
  changed.colors.barBackground = '#ff0000';
  changed.font.sizes.title = 120;
  const before = resolveStyle(theme);
  const after = resolveStyle(changed);
  assert.notEqual(after.bar.background, before.bar.background);
  assert.equal(after.bar.background, '#ff0000');
  assert.equal(after.title.fontSize, 120);
});
