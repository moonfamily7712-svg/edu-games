// node tests/developer/long-play.mjs
// Plays Unit 3 Lessons 5 and 6 (two-digit quotients) with real clicks and keys: every check of divide-play.mjs, and those of long-checks.mjs.
// ONLY, PART and SHOTS as there. In 60 parts, two at a time, most take about a minute.
process.env.LESSONS = '5,6';
await import('./divide-play.mjs');
