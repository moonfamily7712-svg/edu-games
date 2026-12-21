'use strict';
// Adapter for re-running QA's garden-repro.cjs after A11Y-C-15: the game now asks with an in-page
// <dialog id="gardenConfirm"> instead of window.confirm. This answers that dialog with h.c.confirm(),
// exactly as the original repro answered window.confirm, so the repro steps keep their meaning.
const base=require('../qa/garden-harness.cjs');
function load(){const raw=base.load();return saved=>{const h=raw(saved);const d=h.nodes.get('gardenConfirm');if(d){const show=d.showModal;d.showModal=function(){show.call(this);if(typeof h.c.confirm==='function'){const ok=h.c.confirm(h.nodes.get('gardenConfirmText').textContent);h.nodes.get(ok?'gardenConfirmYes':'gardenConfirmNo').click();}};}return h;};}
module.exports={load,KEY:base.KEY};
