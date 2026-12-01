/**
 * Cross-window sync — localStorage + storage events (same-origin windows).
 *
 * One window writes state to localStorage; the browser fires a `storage`
 * event in every OTHER window on the same origin, which re-renders.
 * The writing window re-renders itself directly after its own action.
 */
(function (global) {
  'use strict';

  var handlers = [];

  window.addEventListener('storage', function (e) {
    if (e.key === Store.KEY && e.newValue) {
      handlers.forEach(function (fn) { fn(); });
    }
  });

  /** Register a re-render callback. Called when ANOTHER window changes state. */
  function onChange(fn) {
    handlers.push(fn);
  }

  global.Sync = { onChange: onChange };
})(typeof window !== 'undefined' ? window : globalThis);
