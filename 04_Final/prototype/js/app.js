/**
 * UI layer — role selection, sign-in, six views, event wiring, and the timer.
 * All state lives in localStorage (see store.js); cross-window updates arrive
 * via Sync.onChange (storage events) and simply re-render.
 */
(function () {
  'use strict';

  var state = null;
  var role = null;   // 'lecturer' | 'student' | null
  var me = null;     // signed-in student object (student window only)

  // ---------- helpers ----------
  function $(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function pct(x) { return x == null ? '\u2014' : Math.round(x * 100) + '%'; }

  function formatAnswer(ans) {
    return Array.isArray(ans) ? ans.join(', ') : String(ans);
  }

  function studentById(id) {
    for (var i = 0; i < state.students.length; i++) {
      if (state.students[i].id === id) return state.students[i];
    }
    return null;
  }

  function qById(id) {
    for (var i = 0; i < state.questions.length; i++) {
      if (state.questions[i].id === id) return state.questions[i];
    }
    return null;
  }

  // Algorithm 3 applied to one student's accumulated records.
  function computeMetrics(studentId) {
    var allSessions = state.sessions.concat(state.current ? [state.current] : []);
    var held = allSessions.length;

    var attendedSet = {};
    state.attendance.forEach(function (r) {
      if (r.studentId === studentId) attendedSet[r.sessionId] = true;
    });
    var attended = Object.keys(attendedSet).length;

    var launched = 0;
    allSessions.forEach(function (s) { launched += (s.launchedCount || 0); });

    var answered = 0, correct = 0;
    state.answers.forEach(function (a) {
      if (a.studentId === studentId) { answered++; if (a.correct) correct++; }
    });

    return RiskScore.compute({
      attended: attended, held: held,
      correct: correct, answered: answered, launched: launched
    });
  }

  // ---------- view switching ----------
  function showView(id) {
    ['view-role', 'view-lecturer', 'view-student'].forEach(function (v) {
      $(v).classList.toggle('active', v === id);
    });
  }

  function render() {
    if (!role) { showView('view-role'); return; }
    if (role === 'lecturer') { showView('view-lecturer'); renderLecturer(); }
    else { showView('view-student'); renderStudent(); }
  }

  function chooseRole(r) { role = r; render(); }

  function switchPanel(panel) {
    $('lecturer-console').classList.toggle('active', panel === 'console');
    $('lecturer-dashboard').classList.toggle('active', panel === 'dashboard');
    $('nav-console').classList.toggle('active', panel === 'console');
    $('nav-dashboard').classList.toggle('active', panel === 'dashboard');
  }

  // ---------- lecturer ----------
  function renderLecturer() {
    var cur = state.current;
    var live = cur && cur.status === 'live';

    $('session-status').textContent = cur
      ? (live ? 'Live \u2014 ' + cur.topic : 'Ended \u2014 ' + cur.topic)
      : 'No active session';
    $('session-topic').disabled = !!cur;
    $('btn-start').classList.toggle('hidden', !!cur);
    $('btn-end').classList.toggle('hidden', !live);

    if (!live) {
      $('code-display').textContent = '\u2014\u2014\u2014\u2014\u2014\u2014';
      $('code-timer').textContent = '\u2014';
    } else {
      tick();
    }

    renderAttendance();
    renderQuizLauncher();
    renderDashboard();
  }

  function renderAttendance() {
    var cur = state.current;
    var list = state.attendance.filter(function (r) { return cur && r.sessionId === cur.id; });
    $('att-count').textContent = list.length;
    var ul = $('att-list');
    ul.innerHTML = '';
    if (!list.length) {
      var empty = document.createElement('li');
      empty.style.cssText = 'background:#f1f5f9;color:var(--muted);border-color:var(--border)';
      empty.textContent = 'No check-ins yet';
      ul.appendChild(empty);
      return;
    }
    list.forEach(function (r) {
      var st = studentById(r.studentId);
      var li = document.createElement('li');
      li.textContent = st ? (st.name + ' (' + st.studentId.slice(-4) + ')') : r.studentId;
      ul.appendChild(li);
    });
  }

  function renderQuizLauncher() {
    var sel = $('q-select');
    if (!sel.options.length) {
      state.questions.forEach(function (q) {
        var o = document.createElement('option');
        o.value = q.id;
        o.textContent = q.id + ' [' + q.type + '] ' + q.question;
        sel.appendChild(o);
      });
    }
    var cur = state.current;
    var q = (cur && cur.questionId) ? qById(cur.questionId) : null;

    if (q) {
      $('q-current').textContent = 'Live: ' + q.id + ' \u2014 ' + q.question;
      $('btn-launch').classList.add('hidden');
      $('btn-close-q').classList.remove('hidden');
      renderAnswerDist(q.id);
    } else {
      $('q-current').textContent = 'No question live';
      $('btn-launch').classList.remove('hidden');
      $('btn-close-q').classList.add('hidden');
      $('answer-dist').innerHTML = '';
    }
  }

  function renderAnswerDist(qid) {
    var q = qById(qid);
    var answers = state.answers.filter(function (a) {
      return a.questionId === qid && state.current && a.sessionId === state.current.id;
    });
    var correct = answers.filter(function (a) { return a.correct; }).length;
    var dist = $('answer-dist');
    dist.innerHTML = '';

    function pill(cls, txt) {
      var s = document.createElement('span');
      s.className = 'pill ' + cls;
      s.textContent = txt;
      dist.appendChild(s);
    }

    pill('', 'Answered: ' + answers.length);
    pill('correct', 'Correct: ' + correct);
    pill('incorrect', 'Incorrect: ' + (answers.length - correct));

    if (q && q.type !== 'numeric') {
      var counts = {};
      Object.keys(q.options).forEach(function (k) { counts[k] = 0; });
      answers.forEach(function (a) {
        if (Array.isArray(a.response)) {
          a.response.forEach(function (k) { if (counts[k] != null) counts[k]++; });
        } else if (counts[a.response] != null) {
          counts[a.response]++;
        }
      });
      var row = document.createElement('div');
      row.className = 'dist-row';
      Object.keys(counts).forEach(function (k) {
        var s = document.createElement('span');
        s.className = 'pill';
        s.textContent = k + ': ' + counts[k];
        row.appendChild(s);
      });
      dist.appendChild(row);
    }
  }

  function renderDashboard() {
    var tbody = $('risk-table').querySelector('tbody');
    tbody.innerHTML = '';
    var rows = state.students.map(function (st) {
      return { st: st, m: computeMetrics(st.id) };
    });
    rows.sort(function (a, b) {
      if (a.m.score == null) return 1;
      if (b.m.score == null) return -1;
      return b.m.score - a.m.score;
    });
    rows.forEach(function (r) {
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td>' + esc(r.st.name) + ' (' + esc(r.st.studentId.slice(-4)) + ')</td>' +
        '<td>' + pct(r.m.attendance) + '</td>' +
        '<td>' + pct(r.m.accuracy) + '</td>' +
        '<td>' + pct(r.m.participation) + '</td>' +
        '<td class="score-cell">' + (r.m.score == null ? '\u2014' : r.m.score) + '</td>' +
        '<td><span class="band ' + esc(r.m.band || 'none') + '">' + (r.m.band || '\u2014') + '</span></td>';
      tbody.appendChild(tr);
    });
  }

  // ---------- student ----------
  function renderStudent() {
    var signedIn = !!me;
    $('student-signin').classList.toggle('hidden', signedIn);
    $('student-main').classList.toggle('hidden', !signedIn);
    $('student-who').textContent = signedIn ? ('Signed in as ' + me.name) : 'Not signed in';
    if (signedIn) {
      renderProgress();
      renderQuiz();
    }
  }

  function renderProgress() {
    var m = computeMetrics(me.id);
    var body = $('progress-body');
    body.innerHTML = '';

    function meter(label, val) {
      var v = val == null ? 0 : Math.round(val * 100);
      var div = document.createElement('div');
      div.className = 'meter';
      div.innerHTML =
        '<div class="row"><span>' + label + '</span><span>' + pct(val) + '</span></div>' +
        '<div class="bar"><div class="fill" style="width:' + v + '%"></div></div>';
      body.appendChild(div);
    }

    meter('Attendance', m.attendance);
    meter('Accuracy', m.accuracy);
    meter('Participation', m.participation);

    var bandP = document.createElement('p');
    bandP.innerHTML = 'Risk band: <span class="band ' + esc(m.band || 'none') + '">' + (m.band || '\u2014') + '</span>';
    body.appendChild(bandP);

    var ul = document.createElement('ul');
    ul.className = 'reminders';
    remindersFor(m).forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = '\u2022 ' + t;
      ul.appendChild(li);
    });
    body.appendChild(ul);
  }

  function remindersFor(m) {
    if (m.band === 'Red') return ['Book a lecturer consultation', 'Attend every remaining session', 'Retry the past quizzes'];
    if (m.band === 'Amber') return ['Improve accuracy on Derivatives', 'Aim for full attendance', 'Answer every launched question'];
    if (m.band === 'Green') return ['Keep it up \u2014 you are on track', 'Optional: try the challenge questions'];
    return ['No data yet \u2014 check in and answer questions to get a score'];
  }

  function renderQuiz() {
    var cur = state.current;
    var q = (cur && cur.questionId) ? qById(cur.questionId) : null;
    var body = $('quiz-body');
    body.innerHTML = '';

    if (!cur || cur.status !== 'live' || !q) {
      body.innerHTML = '<p class="sub">Waiting for the lecturer to launch a question\u2026</p>';
      return;
    }

    // FR-13: lock after submit
    var existing = null;
    for (var i = 0; i < state.answers.length; i++) {
      var a = state.answers[i];
      if (a.sessionId === cur.id && a.questionId === q.id && a.studentId === me.id) { existing = a; break; }
    }
    if (existing) {
      var fb = document.createElement('div');
      fb.className = 'feedback ' + (existing.correct ? 'ok' : 'bad');
      fb.textContent = existing.correct
        ? 'Correct! Answer submitted.'
        : 'Incorrect. Correct answer: ' + formatAnswer(q.answer);
      body.appendChild(fb);
      return;
    }

    var h = document.createElement('p');
    h.innerHTML = '<b>' + esc(q.id) + ' \u00b7 ' + esc(q.topic) + '</b> \u2014 ' + esc(q.question);
    body.appendChild(h);

    if (q.type === 'single' || q.type === 'multiple') {
      var inputType = q.type === 'single' ? 'radio' : 'checkbox';
      var name = q.type === 'single' ? 'sc' : 'mc';
      Object.keys(q.options).forEach(function (key) {
        var label = document.createElement('label');
        label.className = 'option';
        label.innerHTML = '<input type="' + inputType + '" name="' + name + '" value="' + key + '"> <span>' + key + '. ' + esc(q.options[key]) + '</span>';
        body.appendChild(label);
      });
    } else {
      var inp = document.createElement('input');
      inp.type = 'number';
      inp.id = 'num-input';
      inp.step = 'any';
      inp.placeholder = 'Enter a number';
      body.appendChild(inp);
    }

    var btn = document.createElement('button');
    btn.className = 'primary';
    btn.id = 'btn-submit-answer';
    btn.textContent = 'Submit';
    body.appendChild(btn);
  }

  // ---------- actions ----------
  function startSession() {
    var topic = $('session-topic').value.trim() || 'Live session';
    state.current = {
      id: 'live-' + Date.now(),
      topic: topic,
      status: 'live',
      startTime: Date.now(),
      seed: Math.random().toString(36).slice(2, 10),
      questionId: null,
      launchedCount: 0
    };
    Store.save(state);
    render();
  }

  function endSession() {
    if (state.current) {
      state.current.status = 'ended';
      state.sessions.push(state.current);
      state.current = null;
      Store.save(state);
      render();
    }
  }

  function launchQuestion() {
    if (!state.current) return;
    state.current.questionId = $('q-select').value;
    state.current.launchedCount++;
    Store.save(state);
    render();
  }

  function closeQuestion() {
    if (state.current) {
      state.current.questionId = null;
      Store.save(state);
      render();
    }
  }

  function signIn() {
    var name = $('name-input').value.trim();
    var sid = $('sid-input').value.trim();
    var fb = $('signin-feedback');

    var match = null;
    for (var i = 0; i < state.students.length; i++) {
      var st = state.students[i];
      if (st.name.toLowerCase() === name.toLowerCase() && st.studentId === sid) { match = st; break; }
    }

    if (match) {
      me = match;
      fb.textContent = '';
      fb.className = 'sub';
      render();
    } else {
      fb.textContent = 'Name and student ID do not match.';
      fb.className = 'feedback bad';
    }
  }

  function readCodeInput() {
    var boxes = document.querySelectorAll('.code-box');
    var code = '';
    for (var i = 0; i < boxes.length; i++) code += boxes[i].value;
    return code;
  }

  function clearCodeInput() {
    var boxes = document.querySelectorAll('.code-box');
    for (var i = 0; i < boxes.length; i++) boxes[i].value = '';
    if (boxes.length) boxes[0].focus();
  }

  function checkIn() {
    var cur = state.current;
    var code = readCodeInput();
    var fb = $('checkin-feedback');

    if (!cur || cur.status !== 'live') { fb.textContent = 'No session is running.'; fb.className = 'feedback bad'; return; }
    if (code.length < 6) { fb.textContent = 'Enter the 6-digit code.'; fb.className = 'feedback bad'; return; }

    var already = state.attendance.some(function (r) { return r.sessionId === cur.id && r.studentId === me.id; });
    if (already) { fb.textContent = 'You are already checked in.'; fb.className = 'feedback ok'; return; }

    if (CheckinCode.isValid(code, cur.seed)) {
      state.attendance.push({ sessionId: cur.id, studentId: me.id, ts: Date.now(), attempts: 1 });
      Store.save(state);
      fb.textContent = '\u2713 Checked in!';
      fb.className = 'feedback ok';
      render();
    } else {
      fb.textContent = 'Invalid or expired code. Try again.';
      fb.className = 'feedback bad';
    }
    clearCodeInput();
  }

  function submitAnswer() {
    var cur = state.current;
    var q = qById(cur.questionId);
    var response;

    if (q.type === 'single') {
      var r = $('quiz-body').querySelector('input[name="sc"]:checked');
      if (!r) return;
      response = r.value;
    } else if (q.type === 'multiple') {
      var cs = $('quiz-body').querySelectorAll('input[name="mc"]:checked');
      response = Array.prototype.map.call(cs, function (c) { return c.value; });
    } else {
      var v = $('num-input').value;
      if (v === '') return;
      response = Number(v);
    }

    var result = AnswerJudge.judge(q, response);
    state.answers.push({
      sessionId: cur.id,
      questionId: q.id,
      studentId: me.id,
      response: response,
      correct: result.correct,
      submittedAt: Date.now()
    });
    Store.save(state);
    render();
  }

  function doReset() {
    if (!window.confirm('Wipe all data and restore the demo seed?')) return;
    state = Store.reset();
    state.sessions = Store.seedDemoHistory(state);
    Store.save(state);
    render();
  }

  // ---------- export (FR-23) ----------
  function downloadCsv(filename, rows) {
    var csv = rows.map(function (r) {
      return r.map(function (cell) {
        var s = String(cell);
        if (/[",\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
        return s;
      }).join(',');
    }).join('\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  }

  function exportAttendanceCsv() {
    var cur = state.current;
    var targetId = cur ? cur.id : (state.sessions.length ? state.sessions[state.sessions.length - 1].id : null);
    if (!targetId) return;
    var rows = [['Name', 'Student ID', 'Checked in at']];
    state.attendance.filter(function (r) { return r.sessionId === targetId; })
      .sort(function (a, b) { return a.ts - b.ts; })
      .forEach(function (r) {
        var st = studentById(r.studentId);
        rows.push([st ? st.name : r.studentId, st ? st.studentId : '', new Date(r.ts).toLocaleString()]);
      });
    downloadCsv('attendance-' + targetId + '.csv', rows);
  }

  function exportDashboardCsv() {
    var rows = [['Name', 'Student ID', 'Attendance', 'Accuracy', 'Participation', 'Score', 'Band']];
    state.students.forEach(function (st) {
      var m = computeMetrics(st.id);
      rows.push([
        st.name, st.studentId,
        m.attendance == null ? '' : Math.round(m.attendance * 100) + '%',
        m.accuracy == null ? '' : Math.round(m.accuracy * 100) + '%',
        m.participation == null ? '' : Math.round(m.participation * 100) + '%',
        m.score == null ? '' : m.score,
        m.band || ''
      ]);
    });
    downloadCsv('risk-dashboard.csv', rows);
  }

  // ---------- timer ----------
  function tick() {
    var cur = state.current;
    if (role !== 'lecturer' || !cur || cur.status !== 'live') return;
    var now = Date.now();
    $('code-display').textContent = CheckinCode.generate(cur.seed, now);
    var remaining = CheckinCode.EPOCH_MS - (now % CheckinCode.EPOCH_MS);
    $('code-timer').textContent = 'Refreshes in ' + Math.ceil(remaining / 1000) + ' s';
  }

  // ---------- wiring ----------
  function bindEvents() {
    $('btn-lecturer').addEventListener('click', function () { chooseRole('lecturer'); });
    $('btn-student').addEventListener('click', function () { chooseRole('student'); });
    $('nav-console').addEventListener('click', function () { switchPanel('console'); });
    $('nav-dashboard').addEventListener('click', function () { switchPanel('dashboard'); });
    $('btn-start').addEventListener('click', startSession);
    $('btn-end').addEventListener('click', endSession);
    $('btn-launch').addEventListener('click', launchQuestion);
    $('btn-close-q').addEventListener('click', closeQuestion);
    $('btn-reset').addEventListener('click', doReset);
    $('btn-signin').addEventListener('click', signIn);
    $('btn-checkin').addEventListener('click', checkIn);
    $('btn-export-att').addEventListener('click', exportAttendanceCsv);
    $('btn-export-dash').addEventListener('click', exportDashboardCsv);

    var boxes = document.querySelectorAll('.code-box');
    for (var bi = 0; bi < boxes.length; bi++) {
      (function (idx) {
        boxes[idx].addEventListener('input', function () {
          var v = boxes[idx].value.replace(/\D/g, '');
          if (v !== boxes[idx].value) boxes[idx].value = v;
          if (v && idx < boxes.length - 1) boxes[idx + 1].focus();
        });
        boxes[idx].addEventListener('keydown', function (e) {
          if (e.key === 'Backspace' && !boxes[idx].value && idx > 0) boxes[idx - 1].focus();
        });
      })(bi);
    }

    $('quiz-body').addEventListener('click', function (e) {
      if (e.target && e.target.id === 'btn-submit-answer') submitAnswer();
    });
    $('quiz-body').addEventListener('change', function (e) {
      var input = e.target;
      if (input.name === 'sc') {
        var labels = $('quiz-body').querySelectorAll('.option');
        for (var i = 0; i < labels.length; i++) labels[i].classList.remove('selected');
        if (input.checked) input.closest('.option').classList.add('selected');
      } else if (input.name === 'mc') {
        input.closest('.option').classList.toggle('selected', input.checked);
      }
    });
  }

  // ---------- init ----------
  function init() {
    state = Store.load();
    if (!state.sessions.length && !state.current) {
      state.sessions = Store.seedDemoHistory(state);
      Store.save(state);
    }
    bindEvents();
    Sync.onChange(function () {
      state = Store.load();
      render();
    });
    setInterval(tick, 1000);
    render();
  }

  init();
})();
