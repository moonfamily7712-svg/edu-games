const narratorAvatars = {owl:'Quill the owl',fox:'Fox',cat:'Cat',robot:'Robot',rabbit:'Rabbit',custom:'Uploaded image'};
const narratorSymbols = {fox:'🦊',cat:'🐱',robot:'🤖',rabbit:'🐰'};
let narratorDraft = null;
let narratorStep = 0;
let avatarLoadToken = 0;
let narratorPhase = '';
function safeNarrator(value) {
  const image = typeof value.npcImage === 'string' && value.npcImage.length <= 550000 && /^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(value.npcImage) ? value.npcImage : '';
  let avatar = Object.hasOwn(narratorAvatars,value.npcAvatar) ? value.npcAvatar : 'owl';
  if (avatar === 'custom' && !image) avatar = 'owl';
  return {npcName:typeof value.npcName==='string' && value.npcName.trim() ? value.npcName.trim().slice(0,30) : 'Quill',npcAvatar:avatar,npcImage:image,npcEnabled:value.npcEnabled!==false,npcAutoVoice:value.npcAutoVoice===true};
}
function paintNarratorAvatar(target, settings) {
  target.replaceChildren();
  if (settings.npcAvatar === 'owl' || settings.npcAvatar === 'custom') {
    const img = document.createElement('img');
    img.src = settings.npcAvatar === 'custom' ? settings.npcImage : 'quill.webp';
    img.alt = settings.npcName + ', your story buddy';
    target.append(img);
  } else {
    const icon = document.createElement('span');
    icon.textContent = narratorSymbols[settings.npcAvatar];
    icon.setAttribute('role','img');
    icon.setAttribute('aria-label',settings.npcName+', your story buddy');
    target.append(icon);
  }
}
function narratorMessages() {
  return [
    {title:'A story needs your imagination!',text:`Hello! I’m ${config.npcName}, your story buddy. Our storybook is full of adventures, but some words are missing. Will you help me fill them in?`},
    {title:'Your words make the magic',text:`Choose an adventure and add your own names, describing words, actions, and other surprises. Pick Beginner, Intermediate, or Advanced. You will choose 12 to 15 words, and those words will return throughout your story. You can also use Surprise me for ideas!`},
    {title:'Ready for a silly surprise?',text:'Choose Reveal my story to see what happens! Then read it aloud, listen, or print it. Build another story to discover a new adventure. Let’s make something wonderfully silly!'}
  ];
}
function guideMessage() {
  if (revealed) return 'You did it! Your words brought this story to life. Read it aloud, listen, or build another story for a new surprise!';
  const count = keys().filter(k=>words[k]?.trim()).length;
  if (count === keys().length) return 'All your words are ready! Choose Reveal my story to discover your silly adventure.';
  if (count) return `Great imagination! You have ${keys().length-count} more word choices to make before we reveal the story.`;
  const adventure = all().find(a=>a.id===chosen);
  return `Let’s explore ${adventure?.title || 'a new adventure'}! Add your words and keep the story a surprise until the big reveal.`;
}
function updateNarratorGuide() {
  const panel=$('narratorGuide');
  panel.hidden=!config.npcEnabled;
  if (!config.npcEnabled) return;
  paintNarratorAvatar($('guideAvatar'),config);
  $('guideName').textContent=config.npcName+' · Your story buddy';
  $('talkNarrator').textContent='Talk to '+config.npcName;
  const message=guideMessage();
  if ($('guideMessage').textContent!==message) $('guideMessage').textContent=message;
}
function renderNarrator() {
  updateNarratorGuide();
  const phase=chosen+':'+selectedLevel+':'+revealed;
  if (narratorPhase && narratorPhase!==phase && revealed && config.npcEnabled && config.npcAutoVoice) speakWithVoice(guideMessage(),config.voiceURI||'','narrator');
  narratorPhase=phase;
}
function showNarratorStep() {
  const message=narratorMessages()[narratorStep];
  paintNarratorAvatar($('introAvatar'),config);
  $('introName').textContent=config.npcName+' · Your story buddy';
  $('introCount').textContent=`Message ${narratorStep+1} of 3`;
  $('introTitle').textContent=message.title;
  $('introText').textContent=message.text;
  $('introNext').textContent=narratorStep===2?'Let’s build!':'Next';
  $('introBack').disabled=narratorStep===0;
  if (config.npcAutoVoice) speakWithVoice(message.text,config.voiceURI||'','narrator');
}
function openNarrator() {
  if (!config.npcEnabled) return;
  stop();narratorStep=0;
  $('narratorIntro').showModal();showNarratorStep();
}
function previewNarratorDraft() {
  narratorDraft.npcName=$('npcName').value.trim() || 'Quill';
  narratorDraft.npcAvatar=$('npcAvatar').value;
  paintNarratorAvatar($('npcPreviewAvatar'),narratorDraft);
  $('npcPreviewName').textContent=narratorDraft.npcName+' · Your story buddy';
}
function openNarratorSettings() {
  narratorDraft=safeNarrator(config);
  $('npcName').value=narratorDraft.npcName;
  $('npcAvatar').value=narratorDraft.npcAvatar;
  $('npcEnabled').checked=narratorDraft.npcEnabled;
  $('npcAutoVoice').checked=narratorDraft.npcAutoVoice;
  $('npcAvatar').querySelector('option[value="custom"]').disabled=!narratorDraft.npcImage;
  $('npcImageStatus').textContent='Choose a character or upload a PNG, JPG, or WebP image. Changes save in this browser.';
  $('npcUpload').value='';
  previewNarratorDraft();
}
function narratorSettingsToSave() {
  if ($('save').disabled) return null;
  if (!$('npcName').value.trim()) { $('npcImageStatus').textContent='Please give your story buddy a name.';$('npcName').focus();return null; }
  return safeNarrator({...narratorDraft,npcName:$('npcName').value,npcAvatar:$('npcAvatar').value,npcEnabled:$('npcEnabled').checked,npcAutoVoice:$('npcAutoVoice').checked});
}
async function uploadNarratorAvatar(event) {
  const file=event.target.files[0];if(!file)return;
  const token=++avatarLoadToken;
  $('save').disabled=true;$('npcImageStatus').textContent='Preparing avatar…';
  let url;
  try {
    if(!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Choose a PNG, JPG, or WebP image.');
    if(file.size>10000000)throw Error('Choose an image smaller than 10 MB.');
    const image=new Image();url=URL.createObjectURL(file);
    await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error('This image could not be opened. Please try another.'));image.src=url;});
    const scale=Math.min(1,512/Math.max(image.naturalWidth,image.naturalHeight));
    const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
    const context=canvas.getContext('2d');context.drawImage(image,0,0,canvas.width,canvas.height);
    let data=canvas.toDataURL('image/png');
    if(data.length>550000)data=canvas.toDataURL('image/webp',.8);
    if(data.length>550000)throw Error('This image is too detailed. Try a smaller or simpler image.');
    if(token!==avatarLoadToken)return;
    narratorDraft.npcImage=data;$('npcAvatar').querySelector('option[value="custom"]').disabled=false;$('npcAvatar').value='custom';previewNarratorDraft();
    $('npcImageStatus').textContent='Avatar ready! Choose Save settings to use it.';
  }catch(error){if(token===avatarLoadToken)$('npcImageStatus').textContent=error.message;}
  finally{if(url)URL.revokeObjectURL(url);if(token===avatarLoadToken){$('save').disabled=false;event.target.value='';}}
}
function initNarrator() {
  Object.assign(config,safeNarrator(config));
  $('talkNarrator').onclick=openNarrator;
  $('introSkip').onclick=()=>$('narratorIntro').close();
  $('introNext').onclick=()=>{stop();if(narratorStep===2)$('narratorIntro').close();else{narratorStep++;showNarratorStep();}};
  $('introBack').onclick=()=>{stop();narratorStep=Math.max(0,narratorStep-1);showNarratorStep();};
  $('narratorListen').onclick=()=>{if(speechPurpose==='narrator'){stop();return;}speakWithVoice(narratorMessages()[narratorStep].text,config.voiceURI||'','narrator');};
  $('narratorListen').disabled=!supportsSpeech();
  $('narratorIntro').addEventListener('close',stop);
  $('npcName').oninput=previewNarratorDraft;
  $('npcAvatar').onchange=previewNarratorDraft;
  $('npcUpload').onchange=uploadNarratorAvatar;
  $('removeNpcImage').onclick=()=>{avatarLoadToken++;$('save').disabled=false;narratorDraft.npcImage='';$('npcAvatar').querySelector('option[value="custom"]').disabled=true;$('npcAvatar').value='owl';previewNarratorDraft();$('npcImageStatus').textContent='Uploaded image removed. Save settings to keep this change.';};
  $('teacher').addEventListener('close',()=>{avatarLoadToken++;$('save').disabled=false;});
  renderNarrator();
  if(config.npcEnabled)openNarrator();
}
