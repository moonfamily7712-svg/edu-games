// Voice availability is provided by the visitor's browser and operating system.
let availableVoices = [];
let speechToken = 0;
let activeUtterance = null;
let speechPurpose = '';
let voiceListSignature = null;
let voiceRefreshDeferred = false;
function supportsSpeech() {
  return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}
function voiceKey(voice) {
  return voice.voiceURI || voice.name + '|' + voice.lang;
}
function refreshVoiceChoices(preferred) {
  const select = $('voiceChoice');
  const supported = supportsSpeech();
  const selected = preferred === undefined ? ($('teacher').open ? select.value : config.voiceURI || '') : preferred;
  availableVoices = supported ? window.speechSynthesis.getVoices().filter(v=>v.localService===true) : [];
  availableVoices.sort((a,b) => Number(/^en(?:-|_)/i.test(b.lang)) - Number(/^en(?:-|_)/i.test(a.lang)) || a.name.localeCompare(b.name) || a.lang.localeCompare(b.lang));
  voiceListSignature = JSON.stringify([supported, availableVoices.map(v => voiceKey(v) + '|' + v.name + '|' + v.lang)]);
  voiceRefreshDeferred = false;
  select.replaceChildren();
  const option = (value,label,disabled=false) => {
    const item = document.createElement('option');
    item.value = value;
    item.textContent = label;
    item.disabled = disabled;
    select.append(item);
  };
  option('', 'Automatic on-device English voice');
  const seen = new Set();
  for (const voice of availableVoices) {
    const key = voiceKey(voice);
    if (seen.has(key)) continue;
    seen.add(key);
    option(key, voice.name + ' — ' + voice.lang);
  }
  const missing = selected && !seen.has(selected);
  if (missing) option(selected, 'Saved voice unavailable on this device', true);
  select.value = selected || '';
  select.disabled = !supported;
  $('previewVoice').disabled = !supported;
  $('voiceStatus').textContent = !supported
    ? 'Read aloud is unavailable in this browser.'
    : missing
      ? 'Your saved voice is unavailable here. An on-device English voice will be used until you choose another voice.'
      : availableVoices.length
        ? 'Only installed on-device voices are listed. English voices appear first.'
        : 'No on-device voices are available yet. Install an English voice in your device settings, then reopen this list. The story remains available as text.';
}
function findVoice(key) {
  const voices = window.speechSynthesis.getVoices().filter(v=>v.localService===true);
  return voices.find(v => voiceKey(v) === key)
    || voices.find(v => /^en(?:-|_)/i.test(v.lang) && v.default)
    || voices.find(v => /^en-US$/i.test(v.lang))
    || voices.find(v => /^en(?:-|_)/i.test(v.lang))
    || null;
}
function resetSpeechButtons() {
  if ($('read')) $('read').textContent = '🔊 Read aloud';
  $('previewVoice').textContent = '🔊 Preview voice';
  if ($('narratorListen')) $('narratorListen').textContent = '🔊 Listen';
}
function cancelSpeech() {
  speechToken++;
  if (supportsSpeech()) window.speechSynthesis.cancel();
  activeUtterance = null;
  speechPurpose = '';
  resetSpeechButtons();
}
function speakWithVoice(text, key, purpose) {
  if (!supportsSpeech()) { toast('Read aloud is unavailable in this browser.'); return; }
  cancelSpeech();
  const token = speechToken;
  const utterance = new window.SpeechSynthesisUtterance(text);
  const voice = findVoice(key);
  if (!voice) { toast('Install an on-device English voice to use read aloud. Your story stays available as text.'); return; }
  utterance.voice = voice;
  utterance.lang = voice ? voice.lang : 'en-US';
  utterance.rate = .85;
  activeUtterance = utterance;
  speechPurpose = purpose;
  const finish = () => {
    if (token !== speechToken) return;
    activeUtterance = null;
    speechPurpose = '';
    resetSpeechButtons();
  };
  utterance.onend = finish;
  utterance.onerror = event => {
    if (token !== speechToken) return;
    finish();
    if (!['canceled','interrupted'].includes(event.error)) {
      const message = 'This voice could not play. Try another installed on-device voice.';
      if ($('teacher').open) $('voiceStatus').textContent = message;
      else toast(message);
    }
  };
  if (purpose === 'preview') $('previewVoice').textContent = '■ Stop preview';
  else if (purpose === 'story' && $('read')) $('read').textContent = '■ Stop reading';
  else if (purpose === 'narrator' && $('narratorIntro')?.open) $('narratorListen').textContent = '■ Stop listening';
  try { window.speechSynthesis.speak(utterance); }
  catch { finish(); toast('This voice could not play. Try another voice.'); }
}
function readStory() {
  if (speechPurpose === 'story') { cancelSpeech(); return; }
  speakWithVoice(storyText(), config.voiceURI || '', 'story');
}
function currentVoiceSignature() {
  const supported = supportsSpeech();
  const voices = supported ? window.speechSynthesis.getVoices().filter(v=>v.localService===true) : [];
  voices.sort((a,b) => Number(/^en(?:-|_)/i.test(b.lang)) - Number(/^en(?:-|_)/i.test(a.lang)) || a.name.localeCompare(b.name) || a.lang.localeCompare(b.lang));
  return JSON.stringify([supported, voices.map(v => voiceKey(v) + '|' + v.name + '|' + v.lang)]);
}
function voicesChanged() {
  if (currentVoiceSignature() === voiceListSignature) return false;
  if (document.activeElement === $('voiceChoice')) { voiceRefreshDeferred = true; return false; }
  refreshVoiceChoices();
  return true;
}
function initVoiceSettings() {
  refreshVoiceChoices(config.voiceURI || '');
  // A11Y-C-20: browsers fire voiceschanged repeatedly. Rebuild the list only when the set of on-device voices really changed,
  // and never while the teacher is using the list (that can collapse an open picker); refresh once it loses focus instead.
  if (supportsSpeech()) window.speechSynthesis.addEventListener('voiceschanged', voicesChanged);
  $('voiceChoice').addEventListener('blur', () => { if (voiceRefreshDeferred) refreshVoiceChoices(); });
  $('voiceChoice').onchange = () => {
    cancelSpeech();
    $('voiceStatus').textContent = 'Use Preview voice to listen, then Save settings to keep your choice.';
  };
  $('previewVoice').onclick = () => {
    if (speechPurpose === 'preview') { cancelSpeech(); return; }
    speakWithVoice('Welcome to Silly Story Builder! Choose your words, imagine an adventure, and read your funny story aloud.', $('voiceChoice').value, 'preview');
  };
  $('teacher').addEventListener('close', cancelSpeech);
  window.addEventListener('pagehide', cancelSpeech);
}
