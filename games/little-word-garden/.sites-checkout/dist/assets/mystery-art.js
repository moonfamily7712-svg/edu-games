'use strict';
/* Original drawings for the mystery notebook. Fixed markup, no outside content. */
const mysteryArt=(()=>{
 const svg=s=>'<svg viewBox="0 0 100 100" aria-hidden="true">'+s+'</svg>';
 const paw=(x,y,r,f=1)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${f})" fill="#7a5230"><ellipse cx="0" cy="8" rx="13" ry="11"/><ellipse cx="-15" cy="-6" rx="5" ry="7"/><ellipse cx="-5" cy="-14" rx="5" ry="7"/><ellipse cx="6" cy="-14" rx="5" ry="7"/><ellipse cx="16" cy="-5" rx="5" ry="7"/></g>`;
 const bird=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})" fill="none" stroke="#8a4b12" stroke-width="5" stroke-linecap="round"><path d="M0 16V-16M0 4L-15-10M0 4L15-10"/></g>`;
 const dots=y=>[0,1,2].map(i=>`<ellipse cx="${36-i*4}" cy="${y+i*9}" rx="3" ry="4.5"/><ellipse cx="${64+i*4}" cy="${y+i*9}" rx="3" ry="4.5"/>`).join('');
 const bubble=(t,c)=>svg(`<path d="M12 18h76a8 8 0 0 1 8 8v36a8 8 0 0 1-8 8H46L30 88l2-18H12a8 8 0 0 1-8-8V26a8 8 0 0 1 8-8z" fill="#fff" stroke="${c}" stroke-width="4"/><text x="50" y="53" text-anchor="middle" font-family="Arial Rounded MT Bold,Arial,sans-serif" font-weight="900" font-size="25" fill="${c}">${t}</text>`);
 return {
  paw:svg(paw(34,68,-14)+paw(68,30,12,.9)),
  birdfoot:svg(bird(32,68,-14)+bird(66,32,12)),
  bugfoot:svg(`<g fill="#2f6b3a">${dots(12)}${dots(56)}</g>`),
  bone:svg('<g transform="rotate(-32 50 50)" fill="#fffaf0" stroke="#8a6a3c" stroke-width="4" stroke-linejoin="round"><path d="M26 42h48c-4-16 16-18 16-5 0 5-3 8-6 10 3 2 6 5 6 10 0 13-20 11-16-5H26c4 16-16 18-16 5 0-5 3-8 6-10-3-2-6-5-6-10 0-13 20-11 16 5z"/></g>'),
  nest:svg('<g><ellipse cx="38" cy="46" rx="12" ry="16" fill="#9fd3ea" stroke="#4a87a4" stroke-width="3"/><ellipse cx="60" cy="45" rx="12" ry="16" fill="#b9e2f2" stroke="#4a87a4" stroke-width="3"/><path d="M8 50h84c0 26-18 38-42 38S8 76 8 50z" fill="#a8733a" stroke="#6b4319" stroke-width="4"/><path d="M14 60l24 8M30 54l30 14M52 54l30 10M24 74l28 6M50 78l26-10" stroke="#6b4319" stroke-width="3" stroke-linecap="round"/></g>'),
  leaf:svg('<path d="M14 84C6 40 34 10 88 12c2 14 0 24-4 32a9 9 0 0 0-12 12 10 10 0 0 0-14 10 9 9 0 0 0-14 8c-10 6-20 8-30 10z" fill="#6fb35a" stroke="#2f6b3a" stroke-width="4" stroke-linejoin="round"/><path d="M14 84C30 60 50 38 74 24M36 58l-4-22M52 42l-2-18" fill="none" stroke="#2f6b3a" stroke-width="3" stroke-linecap="round"/><circle cx="42" cy="66" r="5" fill="#fff8e2" stroke="#2f6b3a" stroke-width="2"/>'),
  fur:svg('<g fill="none" stroke-linecap="round" stroke-width="7"><path d="M50 86C22 70 18 44 26 20" stroke="#8a5a30"/><path d="M50 86C34 64 34 40 42 14" stroke="#b27a45"/><path d="M50 86C48 60 52 38 58 14" stroke="#8a5a30"/><path d="M50 86C62 64 70 44 74 22" stroke="#b27a45"/><path d="M50 86C74 72 82 56 86 38" stroke="#8a5a30"/></g>'),
  feather:svg('<path d="M20 88C24 40 50 12 86 10c2 34-16 62-56 66z" fill="#5a8fd0" stroke="#2c4f86" stroke-width="4" stroke-linejoin="round"/><path d="M14 94C30 66 50 42 74 24M40 58l-4-16M54 42l-4-14M46 60l18 2M60 44l16 0" fill="none" stroke="#2c4f86" stroke-width="3" stroke-linecap="round"/>'),
  wing:svg('<path d="M52 10c30 6 40 38 30 80C48 84 26 60 30 30c2-12 10-20 22-20z" fill="#3f9d4c" stroke="#1f5a2c" stroke-width="4"/><path d="M50 20c-10 10-10 30 0 46" fill="none" stroke="#b7f0b0" stroke-width="6" stroke-linecap="round"/><path d="M66 24c8 16 10 34 8 54" fill="none" stroke="#1f5a2c" stroke-width="3"/>'),
  woof:bubble('Woof!','#7a5230'),tweet:bubble('Tweet!','#2c4f86').replace('font-size="25"','font-size="22"'),buzz:bubble('Buzz!','#1f5a2c')
 };
})();
