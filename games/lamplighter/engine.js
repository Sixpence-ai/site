// Lamplighter engine. Map chars: # wall, . floor, L lamp, @ start. Wind: array of dx,dy cycling each move.
const FUEL=8;
function parse(lv){const g=lv.map.map(r=>r.split(''));let start,lamps=[];
 g.forEach((r,y)=>r.forEach((c,x)=>{if(c==='@')start=[x,y];if(c==='L')lamps.push([x,y])}));
 return{g,w:g[0].length,h:g.length,start,lamps,wind:lv.wind,name:lv.name}}
function init(P){return{x:P.start[0],y:P.start[1],t:0,fuel:P.lamps.map(()=>0)}}
function wall(P,x,y){return y<0||x<0||y>=P.h||x>=P.w||P.g[y][x]==='#'}
function sheltered(P,l,t){const[dx,dy]=P.wind[t%P.wind.length];return wall(P,l[0]-dx,l[1]-dy)}
// wind blows toward (dx,dy); lamp is sheltered if the cell it blows FROM is a wall
function step(P,s,dx,dy){const nx=s.x+dx,ny=s.y+dy;if(wall(P,nx,ny))return null;
 const fuel=s.fuel.map((f,i)=>{if(f<=0)return 0;return Math.max(0,f-(sheltered(P,P.lamps[i],s.t)?1:2))});
 P.lamps.forEach((l,i)=>{if(l[0]===nx&&l[1]===ny)fuel[i]=P.fuel||FUEL});
 return{x:nx,y:ny,t:s.t+1,fuel}}
function won(s){return s.fuel.every(f=>f>0)}
function key(P,s){return s.x+','+s.y+','+(s.t%P.wind.length)+','+s.fuel.join('')}
function solve(P,cap=400000){const s0=init(P),q=[[s0,'']],seen=new Set([key(P,s0)]);
 for(let i=0;i<q.length&&i<cap;i++){const[s,path]=q[i];
  for(const[d,dx,dy]of[['R',1,0],['L',-1,0],['D',0,1],['U',0,-1]]){const n=step(P,s,dx,dy);if(!n)continue;
   if(won(n))return path+d;const k=key(P,n);if(!seen.has(k)){seen.add(k);q.push([n,path+d])}}}
 return null}
if(typeof module!=='undefined')module.exports={parse,init,step,won,solve,sheltered,FUEL};
