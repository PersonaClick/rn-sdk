'use strict';

import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

// The system "reduce motion" setting: iOS Reduce Motion, Android "Remove animations" (animator
// duration scale 0). Stories use it for the video previews of the feed (DEV-4943) and the appearance
// animations of slide elements (DEV-4948). One subscription for the process.

let reduced = false;
let subscription = null;
const listeners = new Set();

const set = (value) => {
  const next = value === true;
  if (next === reduced) return;
  reduced = next;
  listeners.forEach((callback) => {
    try {
      callback(next);
    } catch (error) {
      // A listener must not break the others.
    }
  });
};

const subscribe = () => {
  if (subscription) return;
  subscription = { remove: () => {} };
  try {
    Promise.resolve(AccessibilityInfo.isReduceMotionEnabled())
      .then(set)
      .catch(() => {});
  } catch (error) {
    // Unknown — motion is on, as before.
  }
  try {
    subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', set) || subscription;
  } catch (error) {
    // No change events — the first answer stays.
  }
};

/** The system asks for less motion (the last known value; `false` until known). */
export function reduceMotionKnown() {
  return reduced;
}

/**
 * Follows the setting and calls `listener(reduced)` when it changes. The first watcher asks the
 * system for the current value.
 * @returns {() => void} stops this listener
 */
export function watchReduceMotion(listener) {
  if (typeof listener === 'function') listeners.add(listener);
  subscribe();
  return () => listeners.delete(listener);
}

/** Hook: whether the system asks for less motion now. */
export function useReduceMotion() {
  const [value, setValue] = useState(reduceMotionKnown);
  useEffect(() => {
    const stop = watchReduceMotion(setValue);
    setValue(reduceMotionKnown());
    return stop;
  }, []);
  return value;
}

/** For tests: forget the subscription and the value. */
export function resetReduceMotionWatch() {
  try {
    subscription?.remove?.();
  } catch (error) {
    // Nothing to stop.
  }
  subscription = null;
  reduced = false;
  listeners.clear();
}
