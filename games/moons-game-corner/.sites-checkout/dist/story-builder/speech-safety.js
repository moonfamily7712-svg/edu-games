/* Keep read-aloud on voices the browser explicitly marks as on-device.
   No automatic/network voice fallback; unavailable speech leaves text usable. */
(()=>{'use strict';
 const synth=window.speechSynthesis;if(!synth||typeof synth.getVoices!=='function'||typeof synth.speak!=='function')return;
 const nativeVoices=synth.getVoices.bind(synth),nativeSpeak=synth.speak.bind(synth);
 const localVoices=()=>nativeVoices().filter(v=>v.localService===true);
 synth.getVoices=localVoices;
 synth.speak=function(utterance){
  const voices=localVoices(),language=(utterance.lang||utterance.voice?.lang||'en-US').toLowerCase(),prefix=language.split(/[-_]/)[0];
  const voice=voices.find(v=>utterance.voice&&(v===utterance.voice||v.voiceURI===utterance.voice.voiceURI)&&v.lang.toLowerCase().split(/[-_]/)[0]===prefix)
   ||voices.find(v=>v.lang.toLowerCase()===language)||voices.find(v=>v.lang.toLowerCase().split(/[-_]/)[0]===prefix);
  if(voice){utterance.voice=voice;return nativeSpeak(utterance);}
  let notice=document.getElementById('localSpeechNotice');
  if(!notice&&document.body){notice=document.createElement('p');notice.id='localSpeechNotice';notice.setAttribute('role','status');notice.style.cssText='padding:12px 18px;margin:8px;background:#fff4d5;color:#40371e;font:16px/1.5 system-ui;border:1px solid #a48e4e;border-radius:8px';document.body.prepend(notice);}
  if(notice)notice.textContent='Read-aloud needs an on-device voice for this language. Install an English or Korean voice in your device settings, or continue with the text. 음성 읽기를 사용하려면 기기에 해당 언어의 음성을 설치해 주세요.';
  queueMicrotask(()=>{if(typeof utterance.onerror==='function')utterance.onerror({error:'local-voice-unavailable'});});
 };
})();
