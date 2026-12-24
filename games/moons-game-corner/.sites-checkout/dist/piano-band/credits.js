'use strict';
/* Shows the credits in the language chosen for the game. */
try{const saved=JSON.parse(localStorage.getItem('moon-piano-parade-v1')||'{}');if(saved?.band?.lang==='ko'){document.documentElement.lang='ko';document.title=BandText.KO[document.title];for(const e of document.querySelectorAll('main>[lang]'))e.hidden=e.lang!=='ko'}}catch{}
