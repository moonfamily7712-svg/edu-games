/* Accurate geometry shared by question drawings and mathematical tests. */
(function(root){
const radians=a=>a*Math.PI/180,vec=a=>[Math.cos(radians(a)),Math.sin(radians(a))],cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
function polygon(angles){const n=angles.length;if(![3,4].includes(n)||angles.some(a=>!Number.isFinite(a)||a<=0||a>=180)||Math.abs(angles.reduce((a,b)=>a+b,0)-(n-2)*180)>1e-6)throw Error('Invalid polygon angles');
if(n===3){const length=Math.sin(radians(angles[1]))/Math.sin(radians(angles[2])),v=vec(angles[0]);return [[0,0],[1,0],[length*v[0],length*v[1]]]}
const v=vec(180-angles[1]),u=vec(360-angles[1]-angles[2]),z=vec(540-angles[1]-angles[2]-angles[3]),det=cross(u,z);let best=null;
for(let i=-150;i<=150;i++){const t=Math.exp(i/20),rhs=[-1-t*v[0],-t*v[1]],c=cross(rhs,z)/det,d=cross(u,rhs)/det;if(c<=1e-8||d<=1e-8)continue;const sides=[1,t,c,d],score=Math.max(...sides)/Math.min(...sides);if(!best||score<best.score)best={score,points:[[0,0],[1,0],[1+t*v[0],t*v[1]],[1+t*v[0]+c*u[0],t*v[1]+c*u[1]]]}}
if(!best)throw Error('Cannot construct polygon');return best.points;}
function interior(points,i){const p=points[i],a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length],x=[a[0]-p[0],a[1]-p[1]],y=[b[0]-p[0],b[1]-p[1]];return Math.acos(Math.max(-1,Math.min(1,(x[0]*y[0]+x[1]*y[1])/(Math.hypot(...x)*Math.hypot(...y)))))*180/Math.PI}
function fit(points,width=440,height=300,pad=55){const xs=points.map(p=>p[0]),ys=points.map(p=>-p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys),scale=Math.min((width-2*pad)/(maxX-minX),(height-2*pad)/(maxY-minY)),ox=(width-(maxX-minX)*scale)/2,oy=(height-(maxY-minY)*scale)/2;return points.map(([x,y])=>[ox+(x-minX)*scale,oy+(-y-minY)*scale])}
function ray(angle,r=155,cx=180,cy=180){return [cx+r*Math.cos(radians(angle)),cy-r*Math.sin(radians(angle))]}
const api={polygon,interior,fit,ray};root.MQGeometry=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
