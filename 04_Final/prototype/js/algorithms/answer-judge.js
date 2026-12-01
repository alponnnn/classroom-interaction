/**
 * Algorithm 2 — Answer judging (UC-07, FR-11, BR-16)
 *
 * Pure function. Judges a submitted answer against a question's correct answer.
 * Supports three question types:
 *   - single   : exact match of one option key
 *   - multiple : set equality (all correct, nothing extra)
 *   - numeric  : absolute difference within tolerance (default 0.01)
 */
(function (global) {
  'use strict';

  var DEFAULT_TOLERANCE = 0.01;

  function arraysEqual(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b)) return false;
    if (a.length !== b.length) return false;
    var sa = a.slice().sort();
    var sb = b.slice().sort();
    for (var i = 0; i < sa.length; i++) {
      if (sa[i] !== sb[i]) return false;
    }
    return true;
  }

  /**
   * @param {Object} question  { type, answer, tolerance? }
   * @param {*}      response  submitted answer
   * @returns {{correct: boolean, correctAnswer: *}}
   */
  function judge(question, response) {
    var type = question.type;
    var answer = question.answer;
    var tolerance = question.tolerance != null ? question.tolerance : DEFAULT_TOLERANCE;
    var correct = false;

    if (type === 'single') {
      correct = response === answer;
    } else if (type === 'multiple') {
      correct = arraysEqual(response, answer);
    } else if (type === 'numeric') {
      correct = Math.abs(Number(response) - Number(answer)) <= tolerance;
    }

    return { correct: correct, correctAnswer: answer };
  }

  var api = { judge: judge, DEFAULT_TOLERANCE: DEFAULT_TOLERANCE };
  global.AnswerJudge = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
