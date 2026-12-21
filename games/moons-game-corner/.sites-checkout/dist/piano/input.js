/* Physical QWERTY piano layout. Repeat suppression and focus checks are shared with tests. */
const PianoInput=(()=>{
 const mapping={KeyA:'C',KeyW:'C#',KeyS:'D',KeyE:'D#',KeyD:'E',KeyF:'F',KeyT:'F#',KeyG:'G',KeyY:'G#',KeyH:'A',KeyU:'A#',KeyJ:'B',KeyK:'C5'};
 const label=Object.fromEntries(Object.entries(mapping).map(([code,note])=>[note,code.slice(3)]));
 const typing=target=>!!target&&(target.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(target.tagName));
 function note(event,blocked){if(blocked||event.repeat||event.ctrlKey||event.metaKey||event.altKey||typing(event.target))return null;return mapping[event.code]||null;}
 return {mapping,label,typing,note};
})();
if(typeof module!=='undefined')module.exports=PianoInput;
