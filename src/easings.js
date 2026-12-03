// Maps the easing names used in theme.json to Remotion easing functions.
// Kept separate from timing.js because it needs Remotion.
import { Easing } from 'remotion';

export const easings = {
  linear: Easing.linear,
  easeIn: Easing.in(Easing.cubic),
  easeOut: Easing.out(Easing.cubic),
  easeInOut: Easing.inOut(Easing.cubic),
  expoOut: Easing.out(Easing.exp),
};

export function easingFor(name) {
  const fn = easings[name];
  if (!fn) {
    throw new RangeError(`unknown easing "${name}"`);
  }
  return fn;
}
