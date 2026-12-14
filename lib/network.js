'use strict';

// Network state through @react-native-community/netinfo — an optional peer dependency. Without it
// the SDK cannot tell that the device is offline and simply sends its requests.
let NetInfo = null;
try {
  const module = require('@react-native-community/netinfo');
  NetInfo = module?.default ?? module;
} catch (error) {
  NetInfo = null;
}

const isOffline = (state) => state?.isConnected === false;

/**
 * Whether the device is known to be offline. `false` when it is online or when that is unknown
 * (no NetInfo, or NetInfo failed): only a certain "offline" holds a request back.
 * @returns {Promise<boolean>}
 */
export async function knownOffline() {
  if (!NetInfo) return false;
  try {
    return isOffline(await NetInfo.fetch());
  } catch (error) {
    return false;
  }
}

/**
 * Resolves when the device gets back online after being offline: at once if it is offline now,
 * otherwise after the next drop of the connection. Resolves `false` straight away without NetInfo,
 * where there is nothing to wait for.
 * @returns {Promise<boolean>} `true` once the network is back
 */
export function waitForReconnect() {
  if (!NetInfo) return Promise.resolve(false);
  return new Promise((resolve) => {
    let wasOffline = false;
    let unsubscribe = null;
    let done = false;
    const finish = () => {
      done = true;
      if (unsubscribe) unsubscribe();
    };
    unsubscribe = NetInfo.addEventListener((state) => {
      if (done) return;
      if (isOffline(state)) {
        wasOffline = true;
      } else if (wasOffline) {
        finish();
        resolve(true);
      }
    });
    if (done && unsubscribe) unsubscribe();
  });
}

// Slow network for stories video (DEV-4951): a 2G cellular network. 3G is not slow — video usually
// plays there. NetInfo does not report Data Saver / Low Data Mode, so those are not known in advance.
const SLOW_GENERATIONS = ['2g'];

/** Whether a NetInfo state is a network known to be slow: cellular 2G. */
export function isSlowNetworkState(state) {
  if (!state || state.type !== 'cellular') return false;
  const generation = state.details && state.details.cellularGeneration;
  return SLOW_GENERATIONS.includes(String(generation));
}

// Video previews of the stories feed (DEV-4943) are decorations: 3G is slow for them as well, as for the
// JS SDK (`effectiveType` slow-2g / 2g / 3g).
const SLOW_PREVIEW_GENERATIONS = ['2g', '3g'];

/** Whether a NetInfo state is too slow for the video previews of the feed: cellular 2G or 3G. */
export function isSlowPreviewNetworkState(state) {
  if (!state || state.type !== 'cellular') return false;
  const generation = state.details && state.details.cellularGeneration;
  return SLOW_PREVIEW_GENERATIONS.includes(String(generation));
}

let slowNetwork = false;
let slowPreviewNetwork = false;
let slowSubscription = null;
const slowListeners = new Set();
const slowPreviewListeners = new Set();

const notify = (listeners, slow) => {
  listeners.forEach((callback) => {
    try {
      callback(slow);
    } catch (error) {
      // A listener must not break the others.
    }
  });
};

/** One NetInfo subscription for the process, for the player and the previews. */
const subscribeSlowNetwork = () => {
  if (slowSubscription) return;
  try {
    slowSubscription = NetInfo.addEventListener((state) => {
      const slow = isSlowNetworkState(state);
      const slowPreview = isSlowPreviewNetworkState(state);
      if (slow !== slowNetwork) {
        slowNetwork = slow;
        notify(slowListeners, slow);
      }
      if (slowPreview !== slowPreviewNetwork) {
        slowPreviewNetwork = slowPreview;
        notify(slowPreviewListeners, slowPreview);
      }
    }) || (() => {});
  } catch (error) {
    slowSubscription = () => {};
  }
};

/** The network is known to be slow now (the last NetInfo state seen by `watchSlowNetwork`). */
export function slowNetworkKnown() {
  return slowNetwork;
}

/**
 * Follows NetInfo (one subscription for the process, started by the first watcher) and calls
 * `listener(slow)` when the network becomes slow or not. Without NetInfo nothing is ever slow.
 * @returns {() => void} stops this listener
 */
export function watchSlowNetwork(listener) {
  if (!NetInfo) return () => {};
  if (typeof listener === 'function') slowListeners.add(listener);
  subscribeSlowNetwork();
  return () => slowListeners.delete(listener);
}

/** The network is known to be too slow for the video previews now (2G or 3G). */
export function slowPreviewNetworkKnown() {
  return slowPreviewNetwork;
}

/**
 * As `watchSlowNetwork`, for the video previews of the feed: `listener(slow)` when the network
 * becomes 2G / 3G or stops being one. The same NetInfo subscription.
 * @returns {() => void} stops this listener
 */
export function watchSlowPreviewNetwork(listener) {
  if (!NetInfo) return () => {};
  if (typeof listener === 'function') slowPreviewListeners.add(listener);
  subscribeSlowNetwork();
  return () => slowPreviewListeners.delete(listener);
}

/** For tests: forget the subscription and the last state. */
export function resetSlowNetworkWatch() {
  if (typeof slowSubscription === 'function') slowSubscription();
  slowSubscription = null;
  slowNetwork = false;
  slowPreviewNetwork = false;
  slowListeners.clear();
  slowPreviewListeners.clear();
}
