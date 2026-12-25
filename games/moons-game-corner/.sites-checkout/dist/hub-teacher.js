'use strict';
/* 2026-12-21 homepage Teacher control (owner request: teacher ID/password and a reset for the next
   student). One device-local teacher login (teacher-auth.js) covers every game on this site.
   "Next student for all games on this page" clears only learner data, using the per-game rules in
   student-reset.js, and reports each game's result. Nothing is sent anywhere. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var A = function () { return window.StudioTeacherAuth || null; };
  var panel = $('teacherPanel'), btn = $('teacherBtn'), confirmBox = $('tpConfirm'), result = $('tpResult'), live = $('tpLive');
  function openPanel() { panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); $('tpTitle').focus(); }
  function closePanel(msg) { panel.hidden = true; confirmBox.hidden = true; btn.setAttribute('aria-expanded', 'false'); live.textContent = msg || ''; btn.focus(); }
  function withTeacher(fn) {
    if (!A()) { live.textContent = 'Teacher tools are unavailable because the teacher login file did not load. Reload the page.'; return; }
    A().requireTeacher(function (ok) { if (ok) fn(); }, { lang: 'en' });
  }
  btn.addEventListener('click', function () { if (!panel.hidden) { closePanel(); return; } withTeacher(openPanel); });
  $('tpClose').addEventListener('click', function () { closePanel(); });
  $('tpLock').addEventListener('click', function () { if (A()) A().lock(); closePanel('Teacher area locked.'); });
  $('tpNext').addEventListener('click', function () { result.replaceChildren(); confirmBox.hidden = false; $('tpNo').focus(); });
  $('tpNo').addEventListener('click', function () { confirmBox.hidden = true; $('tpNext').focus(); });
  $('tpYes').addEventListener('click', function () {
    if (!A() || !A().isUnlocked()) { confirmBox.hidden = true; withTeacher(function () { openPanel(); confirmBox.hidden = false; $('tpNo').focus(); }); return; }
    confirmBox.hidden = true;
    var R = window.StudioStudentReset;
    var rows = R ? R.resetAll(window) : [{ name: 'All games', status: 'failed', reason: 'student-reset.js did not load', cleared: [], kept: '' }];
    // The next learner is about to sit down, so close the teacher session. The results stay on screen.
    if (A()) A().lock();
    renderResults(rows);
  });
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !document.querySelector('.sta-dialog')) { e.preventDefault(); closePanel(); } });
  function renderResults(rows) {
    var failed = rows.filter(function (r) { return r.status === 'failed'; });
    var head = document.createElement('p'); head.className = 'tp-summary';
    head.textContent = failed.length ? failed.length + ' of ' + rows.length + ' games could not be cleared. Their saved progress is still on this device; see below.' : 'Ready for the next student. Student progress was cleared for all ' + rows.length + ' games on this page.';
    var list = document.createElement('ul'); list.className = 'tp-list';
    rows.forEach(function (r) {
      var li = document.createElement('li'), b = document.createElement('strong'); b.textContent = r.name + ': ';
      li.appendChild(b);
      var text = r.status === 'cleared' ? 'student progress cleared.' : r.status === 'nothing' ? 'no student progress was saved.' : 'NOT cleared (' + (r.reason || 'unknown error') + ').';
      if (r.kept) text += ' Kept: ' + r.kept + '.';
      li.appendChild(document.createTextNode(text));
      if (r.status === 'failed') li.className = 'tp-failed';
      list.appendChild(li);
    });
    var note = document.createElement('p'); note.className = 'tp-note';
    note.textContent = 'Close any other tabs where these games are open, or they may save the previous learner’s progress again. Little Word Garden and Silly Story Builder keep their own progress. Use Next student inside each of them.';
    result.replaceChildren(head, list, note);
    $('tpNext').focus();
  }
})();
