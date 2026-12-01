/**
 * Algorithm 3 — Risk scoring (UC-09, FR-17/18/19, BR-21)
 *
 * Pure function. Weighted-risk formula agreed in the requirements:
 *   score = 40×(1−attendance) + 35×(1−accuracy) + 25×(1−participation)   (0–100)
 *   bands: Green < 30, Amber 30–59, Red ≥ 60
 *
 * Edge cases (UC-09 A1 / E1):
 *   - no data at all        -> score null, band null
 *   - divide by zero        -> that component is neutral, weight redistributed
 */
(function (global) {
  'use strict';

  var WEIGHTS = { attendance: 40, accuracy: 35, participation: 25 };

  /**
   * @param {Object} m  { attended, held, correct, answered, launched }
   * @returns {{score: number|null, band: string|null,
   *            attendance: number|null, accuracy: number|null,
   *            participation: number|null}}
   */
  function compute(m) {
    var attended = m.attended;
    var held = m.held;
    var correct = m.correct;
    var answered = m.answered;
    var launched = m.launched;

    var noData = (!held && !answered && !launched);

    var attendance = held > 0 ? attended / held : null;
    var accuracy = answered > 0 ? correct / answered : null;
    var participation = launched > 0 ? answered / launched : null;

    if (noData) {
      return {
        score: null, band: null,
        attendance: null, accuracy: null, participation: null
      };
    }

    var totalWeight = 0;
    var weighted = 0;

    function add(component, weight) {
      if (component == null) return;   // neutral component -> weight redistributed
      totalWeight += weight;
      weighted += weight * (1 - component);
    }

    add(attendance, WEIGHTS.attendance);
    add(accuracy, WEIGHTS.accuracy);
    add(participation, WEIGHTS.participation);

    var score = totalWeight > 0 ? (weighted / totalWeight) * 100 : null;
    if (score != null) score = Math.round(score * 100) / 100;

    var band = score == null ? null : (score < 30 ? 'Green' : (score < 60 ? 'Amber' : 'Red'));

    return {
      score: score,
      band: band,
      attendance: attendance,
      accuracy: accuracy,
      participation: participation
    };
  }

  var api = { compute: compute, WEIGHTS: WEIGHTS };
  global.RiskScore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
