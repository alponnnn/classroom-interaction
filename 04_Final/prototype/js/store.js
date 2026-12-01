/**
 * Data layer — single source of truth in localStorage.
 * Both windows read/write the SAME key, which is how cross-window sync works.
 */
(function (global) {
  'use strict';

  var KEY = 'cis_state_v1';

  function emptyState() {
    return {
      students: (global.SEED_DATA && global.SEED_DATA.students) || [],
      questions: (global.SEED_DATA && global.SEED_DATA.questions) || [],
      current: null,      // active session: { id, topic, status, startTime, seed, questionId, launchedCount }
      sessions: [],       // past sessions (history, for attendance rate)
      attendance: [],     // { sessionId, studentId, ts, attempts }
      answers: [],        // { sessionId, questionId, studentId, response, correct, submittedAt }
      snapshots: []       // risk snapshots (FR-20)
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* fall through */ }
    var s = emptyState();
    save(s);
    return s;
  }

  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
  }

  function reset() {
    try { localStorage.removeItem(KEY); } catch (e) { /* storage unavailable */ }
    return load();
  }

  /**
   * Deterministic, repeatable demo history (6 past sessions) so the dashboard
   * opens with a deliberate spread across all 32 students:
   * 18 Green / 9 Amber / 5 Red (matches the S3 dashboard wireframe).
   */
  function seedDemoHistory(state) {
    var students = state.students;
    var qs = state.questions;
    var past = [];
    var launchedPerSession = [3, 3, 4, 3, 4, 3];   // 20 questions across 6 sessions

    // Band assignment is positional: S1-S18 Green, S19-S27 Amber, S28-S32 Red.
    // Each tuple is [attended, answered, correct]; the risk stays inside its band.
    function profileFor(idx) {
      var green = [[6, 18, 17], [6, 18, 15], [5, 16, 13], [5, 14, 11], [6, 16, 13], [5, 15, 11]];
      var amber = [[4, 12, 6], [4, 11, 5], [3, 10, 4], [3, 9, 3], [4, 10, 4]];
      var red   = [[2, 6, 1], [2, 5, 0], [1, 3, 0], [2, 6, 2], [1, 4, 0]];
      var p;
      if (idx < 18)      p = green[idx % 6];
      else if (idx < 27) p = amber[(idx - 18) % 5];
      else               p = red[idx - 27];
      return { attended: p[0], answered: p[1], correct: p[2] };
    }

    for (var s = 0; s < 6; s++) {
      past.push({
        id: 'past-' + (s + 1),
        topic: 'Lecture ' + (s + 1),
        status: 'ended',
        launchedCount: launchedPerSession[s]
      });
    }

    state.sessions = past;   // write directly so callers can't forget

    students.forEach(function (st, idx) {
      var p = profileFor(idx);

      // attendance in the LAST `attended` sessions
      for (var a = 0; a < p.attended; a++) {
        var si = 6 - p.attended + a;
        state.attendance.push({
          sessionId: past[si].id,
          studentId: st.id,
          ts: Date.now() - (6 - si) * 86400000,
          attempts: 1
        });
      }

      // answers: first `correct` are correct, the rest wrong; capped by launched
      var answered = 0;
      for (var b = 0; b < p.attended && answered < p.answered; b++) {
        var sj = 6 - p.attended + b;
        var qCount = Math.min(launchedPerSession[sj], p.answered - answered);
        for (var q = 0; q < qCount; q++) {
          var qq = qs[(q + idx) % qs.length];
          var isCorrect = answered < p.correct;
          state.answers.push({
            sessionId: past[sj].id,
            questionId: qq.id,
            studentId: st.id,
            response: isCorrect ? qq.answer : '__wrong__',
            correct: isCorrect,
            submittedAt: Date.now() - (6 - sj) * 86400000
          });
          answered++;
        }
      }
    });

    return past;
  }

  var api = {
    KEY: KEY,
    emptyState: emptyState,
    load: load,
    save: save,
    reset: reset,
    seedDemoHistory: seedDemoHistory
  };

  global.Store = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
