/**
 * Algorithm 1 — Dynamic check-in code (UC-03, FR-05, BR-05, BR-06)
 *
 * Pure function. No DOM, no global state, deterministic output.
 * The 6-digit code is DERIVED from (session seed + 30-second epoch index),
 * so two windows compute the SAME code independently without sharing it.
 */
(function (global) {
  'use strict';

  var EPOCH_MS = 30000;   // code rotates every 30 seconds
  var GRACE_MS = 10000;   // previous code stays valid for 10s after rotation (BR-06)

  /** djb2 hash -> unsigned 32-bit int (deterministic across windows). */
  function hash(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) {
      h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    }
    return h;
  }

  /** 6-digit code for a specific (seed, epoch) pair. */
  function codeForEpoch(seed, epoch) {
    var h = hash(String(seed) + ':' + epoch);
    var n = h % 1000000;
    return String(n).padStart(6, '0');
  }

  /** Which 30s window a timestamp falls in. */
  function epochIndex(now) {
    return Math.floor(now / EPOCH_MS);
  }

  /** The code shown right now. */
  function generate(seed, now) {
    now = now || Date.now();
    return codeForEpoch(seed, epochIndex(now));
  }

  /**
   * Is `code` currently valid? (BR-06: 10s grace after rotation.)
   * @returns {boolean}
   */
  function isValid(code, seed, now) {
    now = now || Date.now();
    var epoch = epochIndex(now);
    var msIntoEpoch = now - epoch * EPOCH_MS;
    if (code === codeForEpoch(seed, epoch)) return true;
    if (msIntoEpoch <= GRACE_MS && code === codeForEpoch(seed, epoch - 1)) return true;
    return false;
  }

  var api = {
    EPOCH_MS: EPOCH_MS,
    GRACE_MS: GRACE_MS,
    hash: hash,
    codeForEpoch: codeForEpoch,
    epochIndex: epochIndex,
    generate: generate,
    isValid: isValid
  };

  global.CheckinCode = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
