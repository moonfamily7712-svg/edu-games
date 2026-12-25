/* Moon's Game Corner: "Next student" rules shared by the homepage and the hub games.
   Copy this exact file into each game folder that uses it (byte-identical; a test checks this).
   Rule: remove what a learner created (progress, evidence, rewards, rotation history, saved
   adventure/session); keep what a teacher created (settings, lesson versions, custom banks,
   uploaded media, named setups, drafts) and the teacher login. Missing progress fields are
   restored to defaults by each game's own loader, so older saves keep loading.
   Nothing is sent anywhere; this only edits this browser's storage for this site. */
(function (root) {
  'use strict';
  var MQ_TOP = ['gold', 'xp', 'done', 'used', 'stats', 'miss', 'plots', 'guardians', 'resources', 'inventory', 'bankUsed', 'story', 'gradual', 'overworld'];
  var MQ_EXPANSION = ['used', 'questionLog', 'analytics', 'review', 'missions', 'daily', 'buildings', 'equipment', 'costume', 'color'];
  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  /* Each reset mutates the parsed save in place and returns the field names it removed. */
  function mathquest(s) {
    var cleared = [];
    if (!isObj(s)) return cleared;
    MQ_TOP.forEach(function (k) { if (has(s, k)) { delete s[k]; cleared.push(k); } });
    if (isObj(s.expansion)) MQ_EXPANSION.forEach(function (k) { if (has(s.expansion, k)) { delete s.expansion[k]; cleared.push('expansion.' + k); } });
    if (isObj(s.learning) && has(s.learning, 'seen')) { delete s.learning.seen; cleared.push('learning.seen'); }
    if (isObj(s.accessibility) && has(s.accessibility, 'evidence')) { delete s.accessibility.evidence; cleared.push('accessibility.evidence'); }
    return cleared;
  }
  function mysteryRescue(db) {
    var cleared = [];
    if (!isObj(db)) return cleared;
    if (db.session != null) cleared.push('session');
    db.session = null;
    ['rotations', 'questionRotations'].forEach(function (k) { if (isObj(db[k]) && Object.keys(db[k]).length) cleared.push(k); db[k] = {}; });
    return cleared;
  }
  function piano(p) {
    var cleared = [];
    if (!isObj(p)) return cleared;
    if (isObj(p.best) && Object.keys(p.best).length) cleared.push('best');
    if (has(p, 'best')) p.best = {};
    return cleared;
  }
  function sentenceBridge(st) {
    var cleared = [];
    if (!isObj(st)) return cleared;
    ['profiles', 'decks'].forEach(function (k) { if (isObj(st[k]) && Object.keys(st[k]).length) cleared.push(k); if (has(st, k)) st[k] = {}; });
    if (has(st, 'lastName')) { delete st.lastName; cleared.push('lastName'); }
    if (has(st, 'lastProfile')) { if (st.lastProfile !== 'explorer-1') cleared.push('lastProfile'); st.lastProfile = 'explorer-1'; }
    return cleared;
  }

  /* The generation number tells an open Story Builder tab to forget its words instead of saving them again. */
  function storyBuilder(d) {
    var cleared = [];
    if (!isObj(d)) return cleared;
    if (d.lastKey || (isObj(d.drafts) && Object.keys(d.drafts).length)) {
      cleared.push('drafts'); d.drafts = {}; d.lastKey = ''; d.cleared = {};
      d.generation = (d.generation > 0 ? Math.floor(d.generation) : 0) + 1;
    }
    return cleared;
  }

  /* Storage plan for the homepage. kind "partial": rewrite the JSON key with only learner data
     removed. kind "remove": delete whole keys that hold learner data only. */
  var GAMES = [
    { id: 'mathquest', name: 'MathQuest', kind: 'partial', store: 'localStorage', key: 'mq-v1', reset: mathquest,
      kept: 'teacher settings, language, question banks, named setups, topic choices, narrator and companions' },
    { id: 'mystery-rescue', name: 'Mystery Rescue', kind: 'partial', store: 'localStorage', key: 'moon.mystery-rescue.v1', reset: mysteryRescue,
      kept: 'lesson versions, words, pictures, challenges, settings and the editor draft' },
    { id: 'letter-catcher', name: 'Little Letter Catcher', kind: 'remove', store: 'sessionStorage', keys: ['catcher-tutorial'],
      kept: 'teacher settings, presets, word lists, pictures and recordings (it saves no scores)' },
    { id: 'sentence-bridge', name: 'Sentence Bridge', kind: 'partial', store: 'localStorage', key: 'moon-sentence-bridge-v1', reset: sentenceBridge,
      kept: 'settings and the sentence bank' },
    { id: 'piano', name: 'Piano Parade', kind: 'partial', store: 'localStorage', key: 'moon-piano-parade-v1', reset: piano,
      kept: 'speed, sound, note names and other play settings' },
    { id: 'word-garden', name: 'Little Word Garden', kind: 'remove', store: 'localStorage', keys: ['little-word-garden-session-v1', 'little-word-garden-session-v1-enabled'],
      kept: 'teacher settings, lessons and sound choice' },
    { id: 'story-builder', name: 'Silly Story Builder', kind: 'partial', store: 'localStorage', key: 'silly-story-drafts-v1', reset: storyBuilder,
      kept: 'teacher settings, custom story, narrator and reading level' }
  ];

  function storage(win, kind) { try { return win[kind] || null; } catch (e) { return null; } }

  /* Reset one game in the given window's storage. Never throws.
     Returns {id,name,status:'cleared'|'nothing'|'failed',cleared:[...],reason?,kept}. */
  function resetGame(win, game) {
    var out = { id: game.id, name: game.name, status: 'nothing', cleared: [], kept: game.kept };
    var s = storage(win, game.store);
    if (!s) { out.status = 'failed'; out.reason = 'storage unavailable'; return out; }
    try {
      if (game.kind === 'remove') {
        game.keys.forEach(function (k) { if (s.getItem(k) !== null) { s.removeItem(k); if (s.getItem(k) !== null) throw new Error('could not remove ' + k); out.cleared.push(k); } });
      } else {
        var raw = s.getItem(game.key);
        if (raw === null) return out;
        var data;
        try { data = JSON.parse(raw); } catch (e) { out.status = 'failed'; out.reason = 'saved data could not be read, so it was left unchanged'; return out; }
        out.cleared = game.reset(data);
        if (out.cleared.length) {
          var text = JSON.stringify(data);
          s.setItem(game.key, text);
          if (s.getItem(game.key) !== text) throw new Error('the browser did not keep the change');
        }
      }
      out.status = out.cleared.length ? 'cleared' : 'nothing';
    } catch (e) { out.status = 'failed'; out.reason = String(e && e.message || e); }
    return out;
  }
  /* A counter that open game tabs can watch, so a song in progress stops even when there were no scores to clear. */
  var MARK = 'studio-next-student-v1';
  function mark(win) { var s = storage(win, 'localStorage'); try { if (s) s.setItem(MARK, String((parseInt(s.getItem(MARK), 10) || 0) + 1)); } catch (e) { /* the results already report storage problems */ } }
  function resetAll(win) { var rows = GAMES.map(function (g) { return resetGame(win, g); }); mark(win); return rows; }
  function game(id) { for (var i = 0; i < GAMES.length; i++) if (GAMES[i].id === id) return GAMES[i]; return null; }

  var api = { mathquest: mathquest, mysteryRescue: mysteryRescue, piano: piano, sentenceBridge: sentenceBridge, storyBuilder: storyBuilder, MARK: MARK, mark: mark,
    GAMES: GAMES, game: game, resetGame: resetGame, resetAll: resetAll, MQ_TOP: MQ_TOP, MQ_EXPANSION: MQ_EXPANSION };
  root.StudioStudentReset = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
