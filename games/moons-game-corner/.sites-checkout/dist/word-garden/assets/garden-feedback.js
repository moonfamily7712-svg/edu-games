/* Local sound effects and a bounded, decorative victory animation. */
(() => {
  const SOUND_KEY='little-word-garden-effects-v1';
  let enabled=true,celebrating=false,frame=0,canvas=null,toggle=null;
  const playing=new Set();
  try{enabled=localStorage.getItem(SOUND_KEY)!=='off';}catch{}
  function sound(file){
    if(!enabled)return;
    const audio=new Audio('assets/'+file);audio.volume=.72;playing.add(audio);
    const done=()=>playing.delete(audio);
    audio.addEventListener('ended',done,{once:true});audio.addEventListener('error',done,{once:true});
    audio.play().catch(done);
  }
  function stopAudio(){for(const audio of playing){audio.pause();audio.currentTime=0;}playing.clear();}
  function stop(){cancelAnimationFrame(frame);frame=0;canvas?.remove();canvas=null;celebrating=false;stopAudio();}
  function confetti(){
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const host=document.getElementById('winDialog');if(!host?.open)return;
    canvas=document.createElement('canvas');canvas.id='gardenConfetti';canvas.setAttribute('aria-hidden','true');canvas.inert=true;host.append(canvas);
    const ctx=canvas.getContext('2d');if(!ctx){canvas.remove();canvas=null;return;}
    const ratio=Math.min(window.devicePixelRatio||1,2),width=window.innerWidth,height=window.innerHeight;
    canvas.width=width*ratio;canvas.height=height*ratio;ctx.scale(ratio,ratio);
    const colors=['#f7c75a','#76c5a2','#f693b3','#8e9ce7','#f8efe0','#ee8a4b'];
    const pieces=Array.from({length:180},(_,i)=>{const side=i%2;return {x:side?width+12:-12,y:height*(.25+Math.random()*.45),vx:(side?-1:1)*(4+Math.random()*10)*Math.max(.6,width/1200),vy:-3-Math.random()*9,size:5+Math.random()*7,angle:Math.random()*Math.PI,spin:(Math.random()-.5)*.25,color:colors[i%colors.length],delay:(i%3)*.32};});
    const start=performance.now();let previous=start;
    const tick=now=>{
      if(!host.open){stop();return;}
      const age=(now-start)/1000,dt=Math.min(2.5,(now-previous)/16.667);previous=now;ctx.clearRect(0,0,width,height);
      for(const p of pieces){if(age<p.delay)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=.12*dt;p.vx*=Math.pow(.994,dt);p.angle+=p.spin*dt;ctx.save();ctx.globalAlpha=Math.min(1,Math.max(0,5.5-age));ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.fillStyle=p.color;ctx.fillRect(-p.size/2,-p.size/4,p.size,p.size/2);ctx.restore();}
      if(age<5.5)frame=requestAnimationFrame(tick);else{canvas?.remove();canvas=null;frame=0;}
    };frame=requestAnimationFrame(tick);
  }
  function setEnabled(value){enabled=!!value;if(!enabled)stopAudio();try{localStorage.setItem(SOUND_KEY,enabled?'on':'off');}catch{}if(toggle){toggle.textContent=enabled?'♫ Effects on':'♫ Effects off';toggle.setAttribute('aria-pressed',String(enabled));}const check=document.getElementById('gardenEffectsEnabled');if(check)check.checked=enabled;}
  window.gardenFeedback={answer(correct){sound(correct?'answer-bell.wav':'answer-buzzer.wav');},win(){if(celebrating)return;celebrating=true;sound('garden-victory.wav');confetti();},stop};
  document.addEventListener('DOMContentLoaded',()=>{
    toggle=document.createElement('button');toggle.id='gardenEffectsToggle';toggle.type='button';toggle.setAttribute('aria-label','Toggle answer and victory sounds');
    const teacher=document.getElementById('teacher');teacher.before(toggle);toggle.onclick=()=>setEnabled(!enabled);setEnabled(enabled);
    const options=document.createElement('details');options.id='gardenEffectsSettings';options.innerHTML='<summary>Answer & celebration sounds</summary><label><input id="gardenEffectsEnabled" type="checkbox"> Play success bells, retry buzzers, and the final victory fanfare with applause</label><p>Confetti celebrates the final escape. The avatar keeps its gentle movement and talking animation. Your device’s reduced-motion preference is respected.</p><button type="button" id="gardenTestBell">Test success bell</button> <button type="button" id="gardenTestBuzzer">Test retry buzzer</button> <button type="button" id="gardenTestVictory">Test victory sound</button>';
    document.getElementById('speakerSettings').after(options);document.getElementById('gardenEffectsEnabled').checked=enabled;
    document.getElementById('gardenEffectsEnabled').onchange=e=>setEnabled(e.target.checked);
    document.getElementById('gardenTestBell').onclick=()=>window.gardenFeedback.answer(true);
    document.getElementById('gardenTestBuzzer').onclick=()=>window.gardenFeedback.answer(false);
    document.getElementById('gardenTestVictory').onclick=()=>sound('garden-victory.wav');
    document.getElementById('winDialog').addEventListener('close',stop);
    for(const file of ['answer-bell.wav','answer-buzzer.wav','garden-victory.wav']){const link=document.createElement('link');link.rel='preload';link.as='audio';link.href='assets/'+file;document.head.append(link);}
  });
  window.addEventListener('pagehide',stop);
})();
