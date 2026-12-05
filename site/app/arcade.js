/* =========================================================
   DARO ARCADE — 10 free games + 40 level games (10 engines × 5 variants)
   ========================================================= */
(function(){
const PAL=['#E74C3C','#F5B700','#1E9E6A','#2D6CDF','#9B59B6','#E67E22','#16A085'];
let STAGE=null;
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function mkCanvas(host,ratio){const W=Math.min(host.clientWidth||360,440),H=Math.round(W*ratio);const c=document.createElement('canvas');const d=window.devicePixelRatio||1;c.width=W*d;c.height=H*d;Object.assign(c.style,{width:W+'px',height:H+'px',display:'block',margin:'0 auto',borderRadius:'14px',touchAction:'none',background:'#0E1E2B'});host.appendChild(c);const x=c.getContext('2d');x.scale(d,d);return{c,x,W,H}}
function loop(fn){let on=true,last=performance.now();(function f(t){if(!on)return;if(!STAGE||!document.body.contains(STAGE)){on=false;return}const dt=Math.min(50,t-last);last=t;fn(dt,t);requestAnimationFrame(f)})(last);return()=>{on=false}}
const pos=(c,e)=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
function swipe(el,cb){let s=null;el.addEventListener('pointerdown',e=>{s=[e.clientX,e.clientY]});el.addEventListener('pointerup',e=>{if(!s)return;const dx=e.clientX-s[0],dy=e.clientY-s[1];s=null;if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;cb(Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U'))})}
function keys(cb){const h=e=>{const m={ArrowUp:'U',ArrowDown:'D',ArrowLeft:'L',ArrowRight:'R'}[e.key];if(m){e.preventDefault();cb(m)}};window.addEventListener('keydown',h);return()=>window.removeEventListener('keydown',h)}
function arrows(ctl,cb){ctl.innerHTML=`<div style="display:grid;grid-template-columns:repeat(3,58px);gap:6px;justify-content:center;margin-top:10px">${[['','U',''],['L','D','R']].flat().map(d=>d?`<button class="btn ghost" style="padding:12px 0;font-size:18px" data-d="${d}">${{U:'▲',D:'▼',L:'◀',R:'▶'}[d]}</button>`:'<span></span>').join('')}</div>`;ctl.onclick=e=>{const d=e.target.closest('[data-d]');if(d)cb(d.dataset.d)}}
const aiMiss=(lv,base=.5)=>Math.max(.04,base-lv*.05);

/* ---------- 1. BRICKS ---------- */
function bricks(h,o){
 const {c,x,W,H}=mkCanvas(h,1.35),p=o.p,lv=o.lv,cols=8,rows=Math.min(3+lv,11),bw=(W-16)/cols,bh=14;
 let B=[];for(let r=0;r<rows;r++)for(let k=0;k<cols;k++)B.push({x:8+k*bw,y:44+r*(bh+5),w:bw-4,h:bh,hp:p.hp&&r%2===0?2:1,col:PAL[r%PAL.length]});
 const pw=W*.24*(p.paddle||1),sp=(3+lv*.28)*(p.speed||1);let px=W/2,lives=3,score=0,off=0;
 const ball=()=>{const a=-Math.PI/2+(Math.random()-.5)*.9;return{x:px,y:H-44,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp}};
 let balls=Array.from({length:p.balls||1},ball);
 const mv=e=>{px=Math.max(pw/2,Math.min(W-pw/2,pos(c,e)[0]))};c.addEventListener('pointermove',mv);c.addEventListener('pointerdown',mv);
 const hud=()=>o.hud(`<span>❤️ ${lives}</span><span>🧱 ${B.length}</span><span>⭐ ${score}</span>`);hud();
 return loop((dt,t)=>{
  const k=dt/16.7;off=p.move?Math.sin(t/700)*18:0;
  balls.forEach(b=>{b.x+=b.vx*k;b.y+=b.vy*k;
   if(b.x<6||b.x>W-6){b.vx*=-1;b.x=Math.max(6,Math.min(W-6,b.x))}if(b.y<6){b.vy=Math.abs(b.vy)}
   if(b.vy>0&&b.y>H-30&&b.y<H-16&&Math.abs(b.x-px)<pw/2+6){const f=(b.x-px)/(pw/2),a=-Math.PI/2+f*1.05;b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp}
   for(const r of B){const rx=r.x+off;if(b.x>rx-5&&b.x<rx+r.w+5&&b.y>r.y-5&&b.y<r.y+r.h+5){b.vy*=-1;r.hp--;score+=10;if(!r.hp)B.splice(B.indexOf(r),1);hud();break}}});
  balls=balls.filter(b=>b.y<H+10);
  if(!balls.length){lives--;hud();if(lives<=0)return o.end(false,score);balls=[ball()]}
  if(!B.length)return o.end(true,score+lives*50);
  x.fillStyle='#0E1E2B';x.fillRect(0,0,W,H);
  B.forEach(r=>{x.fillStyle=r.hp>1?'#9AA7B2':r.col;x.beginPath();x.roundRect(r.x+off,r.y,r.w,r.h,4);x.fill()});
  x.fillStyle='#F5B700';x.beginPath();x.roundRect(px-pw/2,H-26,pw,10,5);x.fill();
  x.fillStyle='#fff';balls.forEach(b=>{x.beginPath();x.arc(b.x,b.y,6,0,7);x.fill()});
 });
}

/* ---------- 2. SHANGA SHOOTER (bead chain) ---------- */
function shanga(h,o){
 const {c,x,W,H}=mkCanvas(h,1.2),p=o.p,lv=o.lv,cx=W/2,cy=H/2,D=18;
 const P=[];{let a=0,last=null;const turns=2.4*Math.PI*2,R0=Math.min(W,H)*.46,R1=Math.min(W,H)*.2;for(a=0;a<=turns;a+=.004){const r=R0-(R0-R1)*(a/turns),pt=[cx+Math.cos(a-Math.PI/2)*r,cy+Math.sin(a-Math.PI/2)*r];if(!last||Math.hypot(pt[0]-last[0],pt[1]-last[1])>=1){P.push(pt);last=pt}}}
 const L=P.length-1,at=s=>P[Math.max(0,Math.min(L,Math.round(s)))];
 const nc=Math.min(7,3+Math.floor((lv-1)/3)+(p.colors||0));let N=Math.round((18+lv*3)*(p.len||1));
 let beads=[],head=0,score=0,combo=1;for(let i=0;i<N;i++){let cl=rnd(0,nc-1);if(i>1&&beads[i-1].c===cl&&beads[i-2].c===cl)cl=(cl+1)%nc;beads.push({c:cl})}
 const v=(.28+lv*.045)*(p.speed||1);let intro=true,shot=null,aim=[cx,cy-60];
 const pick=()=>{const cs=[...new Set(beads.map(b=>b.c))];return cs.length?cs[rnd(0,cs.length-1)]:0};let cur=pick(),nxt=pick();
 const sOf=i=>head-i*D;
 const hud=()=>o.hud(`<span>⚪ ${beads.length} beads</span><span>⭐ ${score}</span>`);hud();
 c.addEventListener('pointermove',e=>{aim=pos(c,e)});
 c.addEventListener('pointerdown',e=>{const [mx,my]=pos(c,e);aim=[mx,my];if(Math.hypot(mx-cx,my-cy)<26){[cur,nxt]=[nxt,cur];return}if(shot)return;const a=Math.atan2(my-cy,mx-cx);shot={x:cx,y:cy,vx:Math.cos(a)*9,vy:Math.sin(a)*9,c:cur};cur=nxt;nxt=pick()});
 function resolve(k){if(!beads[k])return;const col=beads[k].c;let l=k,r=k;while(l>0&&beads[l-1].c===col)l--;while(r<beads.length-1&&beads[r+1].c===col)r++;const n=r-l+1;if(n<3){combo=1;return}
  beads.splice(l,n);score+=n*10*combo;combo++;if(l===0)head-=n*D;hud();if(l>0&&l<beads.length&&beads[l-1].c===beads[l].c)resolve(l);else combo=1}
 return loop(dt=>{
  const k=dt/16.7;head+=(intro?v*7:v)*k;if(intro&&sOf(beads.length-1)>L*.12)intro=false;
  if(beads.length&&head>=L)return o.end(false,score);
  if(!beads.length)return o.end(true,score+200);
  if(shot){for(let s=0;s<2;s++){shot.x+=shot.vx*k/2;shot.y+=shot.vy*k/2;
    let hit=-1,bd=1e9;beads.forEach((b,i)=>{const sp=sOf(i);if(sp<0)return;const q=at(sp),d=Math.hypot(q[0]-shot.x,q[1]-shot.y);if(d<D*.95&&d<bd){bd=d;hit=i}});
    if(hit>=0){const dF=hit>0?Math.hypot(...[0,1].map(j=>at(sOf(hit-1))[j]-[shot.x,shot.y][j])):1e9,dB=hit<beads.length-1?Math.hypot(...[0,1].map(j=>at(sOf(hit+1))[j]-[shot.x,shot.y][j])):1e9;const ins=dF<dB?hit:hit+1;beads.splice(ins,0,{c:shot.c});shot=null;resolve(ins);if(cur>=nc||!beads.some(b=>b.c===cur))cur=pick();break}}
   if(shot&&(shot.x<-20||shot.x>W+20||shot.y<-20||shot.y>H+20))shot=null}
  x.fillStyle='#14281F';x.fillRect(0,0,W,H);
  x.strokeStyle='#3B5A45';x.lineWidth=D+6;x.lineCap='round';x.beginPath();P.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke();
  x.fillStyle='#000';x.beginPath();x.arc(...P[L],D*.8,0,7);x.fill();x.strokeStyle='#D93A3A';x.lineWidth=3;x.stroke();
  beads.forEach((b,i)=>{const sp=sOf(i);if(sp<0)return;const q=at(sp);x.fillStyle=PAL[b.c];x.beginPath();x.arc(q[0],q[1],D/2-1,0,7);x.fill();x.fillStyle='rgba(255,255,255,.45)';x.beginPath();x.arc(q[0]-3,q[1]-3,3,0,7);x.fill()});
  x.setLineDash([4,6]);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;x.beginPath();x.moveTo(cx,cy);const a=Math.atan2(aim[1]-cy,aim[0]-cx);x.lineTo(cx+Math.cos(a)*90,cy+Math.sin(a)*90);x.stroke();x.setLineDash([]);
  x.fillStyle='#F5B700';x.beginPath();x.arc(cx,cy,22,0,7);x.fill();x.fillStyle=PAL[cur];x.beginPath();x.arc(cx+Math.cos(a)*12,cy+Math.sin(a)*12,D/2,0,7);x.fill();x.fillStyle=PAL[nxt];x.beginPath();x.arc(cx-Math.cos(a)*10,cy-Math.sin(a)*10,5,0,7);x.fill();
  if(shot){x.fillStyle=PAL[shot.c];x.beginPath();x.arc(shot.x,shot.y,D/2,0,7);x.fill()}
 });
}

/* ---------- 3. SNAKE ---------- */
function snake(h,o){
 const {c,x,W}=mkCanvas(h,1),p=o.p,lv=o.lv,N=16,cs=W/N,target=4+lv*3;
 let sn=[[8,8],[7,8],[6,8]],dir='R',nd='R',walls=new Set(),food=[],eaten=0,acc=0;
 const tick=Math.max(55,175-lv*11)/(p.speed||1);
 if(p.maze){for(let i=0;i<4+lv;i++){const wx=rnd(2,13),wy=rnd(2,13);if(wy!==8)for(let j=0;j<3;j++)walls.add((wx+(i%2?j:0))+','+(wy+(i%2?0:j)))}}
 const free=()=>{let q;do{q=[rnd(0,N-1),rnd(0,N-1)]}while(walls.has(q+'')||sn.some(s=>s+''===q+'')||food.some(f=>f+''===q+''));return q};
 for(let i=0;i<(p.food||1);i++)food.push(free());
 const turn=d=>{if({U:'D',D:'U',L:'R',R:'L'}[d]!==dir)nd=d};swipe(c,turn);const uk=keys(turn);arrows(o.ctl,turn);
 const hud=()=>o.hud(`<span>🍎 ${eaten}/${target}</span><span>📏 ${sn.length}</span><span>⭐ ${eaten*10}</span>`);hud();
 const stop=loop(dt=>{acc+=dt;if(acc>=tick){acc=0;dir=nd;let [hx,hy]=sn[0];hx+={L:-1,R:1}[dir]||0;hy+={U:-1,D:1}[dir]||0;
   if(p.wrap){hx=(hx+N)%N;hy=(hy+N)%N}
   if(hx<0||hy<0||hx>=N||hy>=N||walls.has(hx+','+hy)||sn.some(s=>s[0]===hx&&s[1]===hy)){uk();return o.end(false,eaten*10)}
   sn.unshift([hx,hy]);const fi=food.findIndex(f=>f[0]===hx&&f[1]===hy);if(fi>=0){eaten++;food[fi]=free();hud();if(eaten>=target){uk();return o.end(true,eaten*10+50)}}else sn.pop()}
  x.fillStyle='#10261A';x.fillRect(0,0,W,W);x.fillStyle='#16321F';for(let i=0;i<N;i++)for(let j=0;j<N;j++)if((i+j)%2)x.fillRect(i*cs,j*cs,cs,cs);
  x.fillStyle='#5D6B76';walls.forEach(w=>{const [a,b]=w.split(',').map(Number);x.fillRect(a*cs+1,b*cs+1,cs-2,cs-2)});
  food.forEach(f=>{x.fillStyle='#E74C3C';x.beginPath();x.arc(f[0]*cs+cs/2,f[1]*cs+cs/2,cs/2.6,0,7);x.fill()});
  sn.forEach((s,i)=>{x.fillStyle=i?'#2ECC71':'#F5B700';x.beginPath();x.roundRect(s[0]*cs+1,s[1]*cs+1,cs-2,cs-2,5);x.fill()});
 });
 return()=>{stop();uk()};
}

/* ---------- 4. TIC-TAC-TOE family ---------- */
function lines(n,k){const L=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++)[[0,1],[1,0],[1,1],[1,-1]].forEach(([dr,dc])=>{const cells=[];for(let i=0;i<k;i++){const rr=r+dr*i,cc=c+dc*i;if(rr<0||cc<0||rr>=n||cc>=n)return;cells.push(rr*n+cc)}L.push(cells)});return L}
function ttt(h,o){
 const p=o.p,lv=o.lv,n=p.size||3,k=p.need||3,mis=!!p.misere,LN=lines(n,k);let b=Array(n*n).fill(''),turn='X',over=false;
 const vsAI=o.mode!=='friend',oppName=o.mode==='online'?o.rival:'AI';
 const won=(bd,pl)=>LN.some(l=>l.every(i=>bd[i]===pl));
 const loser=pl=>mis?won(b,pl):false;
 function mm(bd,pl,d,a,be){const opp=pl==='O'?'X':'O';if(won(bd,'O'))return mis?-10+d:10-d;if(won(bd,'X'))return mis?10-d:d-10;if(!bd.includes(''))return 0;
  let best=pl==='O'?-99:99;for(let i=0;i<bd.length;i++)if(!bd[i]){bd[i]=pl;const v=mm(bd,opp,d+1,a,be);bd[i]='';if(pl==='O'){best=Math.max(best,v);a=Math.max(a,v)}else{best=Math.min(best,v);be=Math.min(be,v)}if(be<=a)break}return best}
 function aiMove(){const empty=b.map((v,i)=>v?null:i).filter(i=>i!==null);if(Math.random()<aiMiss(lv,.55))return empty[rnd(0,empty.length-1)];
  if(n===3){let bi=empty[0],bv=-99;for(const i of empty){b[i]='O';const v=mm(b,'X',1,-99,99);b[i]='';if(v>bv){bv=v;bi=i}}return bi}
  const tryWin=pl=>empty.find(i=>{b[i]=pl;const w=won(b,pl);b[i]='';return w});
  if(mis){const safe=empty.filter(i=>{b[i]='O';const w=won(b,'O');b[i]='';return!w});return(safe.length?safe:empty)[rnd(0,(safe.length?safe:empty).length-1)]}
  let m=tryWin('O');if(m!=null)return m;m=tryWin('X');if(m!=null)return m;
  let best=empty[0],bs=-1;empty.forEach(i=>{let s=0;LN.forEach(l=>{if(!l.includes(i))return;const xs=l.filter(j=>b[j]==='X').length,os=l.filter(j=>b[j]==='O').length;if(!xs)s+=1+os*os*2;if(!os)s+=xs*xs})
  ;if(s>bs){bs=s;best=i}});return best}
 const sz=Math.min(64,Math.floor(320/n));
 const draw=()=>{h.innerHTML=`<div style="display:grid;grid-template-columns:repeat(${n},${sz}px);gap:6px;justify-content:center">${b.map((v,i)=>`<button data-i="${i}" style="width:${sz}px;height:${sz}px;border-radius:12px;background:#fff;border:2px solid var(--line);font-size:${sz*.55}px;font-weight:800;color:${v==='X'?'#2D6CDF':'#D93A3A'}">${v}</button>`).join('')}</div>`;
  o.hud(`<span style="color:#2D6CDF">✕ ${o.mode==='friend'?'Player 1':'You'}</span><span>${over?'':turn==='X'?'Your turn':(vsAI?oppName+' thinking…':'Player 2’s turn')}</span><span style="color:#D93A3A">◯ ${vsAI?oppName:'Player 2'}</span>`)};
 function check(){const xw=won(b,'X'),ow=won(b,'O');if(xw||ow){over=true;draw();const xWins=mis?ow:xw;setTimeout(()=>o.end(xWins,xWins?100:0,o.mode==='friend'?(xWins?'Player 1 (✕) wins!':'Player 2 (◯) wins!'):null),500);return true}
  if(!b.includes('')){over=true;draw();setTimeout(()=>o.end(false,30,'Draw!'),500);return true}return false}
 h.onclick=e=>{const c=e.target.closest('[data-i]');if(!c||over)return;const i=+c.dataset.i;if(b[i])return;if(vsAI&&turn!=='X')return;b[i]=turn;if(check())return;turn=turn==='X'?'O':'X';draw();
  if(vsAI&&turn==='O')setTimeout(()=>{if(over||!document.body.contains(h))return;b[aiMove()]='O';if(check())return;turn='X';draw()},o.mode==='online'?rnd(700,1500):450)};
 draw();return()=>{};
}

/* ---------- 5. FOUR IN A ROW ---------- */
function c4(h,o){
 const p=o.p,lv=o.lv,R=p.rows||6,C=p.cols||7,K=p.need||4;let b=Array.from({length:R},()=>Array(C).fill(0)),turn=1,over=false;
 const vsAI=o.mode!=='friend',opp=o.mode==='online'?o.rival:'AI';
 const drop=(bd,c,pl)=>{for(let r=R-1;r>=0;r--)if(!bd[r][c]){bd[r][c]=pl;return r}return -1};
 const win=(bd,pl)=>{for(let r=0;r<R;r++)for(let c=0;c<C;c++)for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){let ok=true;for(let i=0;i<K;i++){const rr=r+dr*i,cc=c+dc*i;if(rr<0||cc<0||rr>=R||cc>=C||bd[rr][cc]!==pl){ok=false;break}}if(ok)return true}return false};
 const valid=bd=>[...Array(C).keys()].filter(c=>!bd[0][c]);
 const evalB=bd=>{let s=0;for(let r=0;r<R;r++)for(let c=0;c<C;c++)for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){let a=0,m=0,ok=true;for(let i=0;i<K;i++){const rr=r+dr*i,cc=c+dc*i;if(rr<0||cc<0||rr>=R||cc>=C){ok=false;break}if(bd[rr][cc]===2)a++;else if(bd[rr][cc]===1)m++}if(!ok)continue;if(a&&!m)s+=a*a*a;if(m&&!a)s-=m*m*m*1.2}for(let r=0;r<R;r++)if(bd[r][C>>1]===2)s+=2;return s};
 function mm(bd,d,a,be,mx){if(win(bd,2))return 1e6+d;if(win(bd,1))return -1e6-d;const v=valid(bd);if(!d||!v.length)return evalB(bd);
  if(mx){let best=-1e9;for(const c of v){const r=drop(bd,c,2);best=Math.max(best,mm(bd,d-1,a,be,false));bd[r][c]=0;a=Math.max(a,best);if(a>=be)break}return best}
  let best=1e9;for(const c of v){const r=drop(bd,c,1);best=Math.min(best,mm(bd,d-1,a,be,true));bd[r][c]=0;be=Math.min(be,best);if(a>=be)break}return best}
 const aiMove=()=>{const v=valid(b);if(Math.random()<aiMiss(lv,.45))return v[rnd(0,v.length-1)];const depth=Math.min(C>7?3:5,1+Math.floor(lv/2));let bc=v[0],bv=-1e12;shuffle([...v]).forEach(c=>{const r=drop(b,c,2);const s=mm(b,depth-1,-1e12,1e12,false);b[r][c]=0;if(s>bv){bv=s;bc=c}});return bc};
 const cw=Math.min(46,Math.floor(330/C));
 const draw=()=>{h.innerHTML=`<div style="background:#2D6CDF;border-radius:14px;padding:6px;display:grid;grid-template-columns:repeat(${C},${cw}px);gap:4px;justify-content:center;width:max-content;margin:0 auto">${b.flat().map((v,i)=>`<div data-c="${i%C}" style="width:${cw}px;height:${cw}px;border-radius:50%;cursor:pointer;background:${v===1?'#F5B700':v===2?'#D93A3A':'#EAF1F8'}"></div>`).join('')}</div>`;
  o.hud(`<span>🟡 ${o.mode==='friend'?'Player 1':'You'}</span><span>${over?'':turn===1?'Tap a column':(vsAI?opp+' thinking…':'Player 2')}</span><span>🔴 ${vsAI?opp:'Player 2'}</span>`)};
 const after=pl=>{if(win(b,pl)){over=true;draw();setTimeout(()=>o.end(pl===1,pl===1?120:0,o.mode==='friend'?`Player ${pl} wins!`:null),500);return true}if(!valid(b).length){over=true;draw();setTimeout(()=>o.end(false,40,'Draw!'),500);return true}return false};
 h.onclick=e=>{const c=e.target.closest('[data-c]');if(!c||over)return;if(vsAI&&turn!==1)return;const col=+c.dataset.c;if(drop(b,col,turn)<0)return;if(after(turn))return;turn=3-turn;draw();
  if(vsAI&&turn===2)setTimeout(()=>{if(over||!document.body.contains(h))return;drop(b,aiMove(),2);if(after(2))return;turn=1;draw()},o.mode==='online'?rnd(700,1400):350)};
 draw();return()=>{};
}

/* ---------- 6. MEMORY MATCH ---------- */
const MSETS=[['🦁','🐘','🦒','🦓','🐆','🦏','🐊','🦛','🐒','🦩','🐢','🦜'],['🥭','🍌','🍍','🥑','🍉','🍊','🥥','🍋','🍇','🍓','🍎','🫐'],['🔬','🧪','🧲','🌋','🪐','🧬','⚡','🌡','🔭','💧','🌱','🦠'],['👩🏾‍⚕️','👨🏾‍🌾','👩🏾‍🏫','👨🏾‍🔧','👩🏾‍💻','👨🏾‍🍳','👩🏾‍✈️','👨🏾‍🎨','👩🏾‍🔬','👨🏾‍🚒','👩🏾‍⚖️','👨🏾‍💼'],['⚽','🏀','🏐','🏃🏾','🏊🏾','🚴🏾','🏓','🎾','🥊','🏏','🏉','🏸']];
function memory(h,o){
 const p=o.p,lv=o.lv,P=Math.min(12,5+lv),set=MSETS[p.set||0].slice(0,P),deck=shuffle([...set,...set].map((e,i)=>({e,id:i,up:false,done:false})));
 const duel=o.mode!=='solo',vsAI=duel&&o.mode!=='friend',opp=o.mode==='online'?o.rival:o.mode==='friend'?'Player 2':'AI';
 let open=[],moves=0,limit=P*2+Math.max(2,12-lv),sc=[0,0],turn=0,lock=false;const seen=new Map(),mem=.3+lv*.06;
 const cols=P*2<=12?4:P*2<=20?5:6,cw=Math.min(62,Math.floor(330/cols));
 const draw=()=>{h.innerHTML=`<div style="display:grid;grid-template-columns:repeat(${cols},${cw}px);gap:6px;justify-content:center">${deck.map((d,i)=>`<button data-i="${i}" style="width:${cw}px;height:${cw*1.15}px;border-radius:10px;font-size:${cw*.5}px;background:${d.done?'#E3F5EC':d.up?'#fff':'linear-gradient(135deg,#6B4FC9,#4F37A3)'};border:2px solid ${d.done?'#BFE6D2':'var(--line)'}">${d.up||d.done?d.e:''}</button>`).join('')}</div>`;
  o.hud(duel?`<span>${turn===0?'👉 ':''}${o.mode==='friend'?'Player 1':'You'}: ${sc[0]}</span><span>${turn===1?'👉 ':''}${opp}: ${sc[1]}</span>`:`<span>🃏 ${deck.filter(d=>d.done).length/2}/${P} pairs</span><span>👣 ${limit-moves} moves left</span>`)};
 const finish=()=>{if(!deck.every(d=>d.done))return false;setTimeout(()=>duel?o.end(sc[0]>sc[1],sc[0]*20,sc[0]===sc[1]?'Draw!':o.mode==='friend'?(sc[0]>sc[1]?'Player 1 wins!':'Player 2 wins!'):null):o.end(true,P*20+(limit-moves)*5),400);return true};
 function flip(i){const d=deck[i];if(d.up||d.done||lock)return;d.up=true;seen.set(i,d.e);open.push(i);draw();
  if(open.length===2){lock=true;moves++;const [a,b]=open;setTimeout(()=>{if(deck[a].e===deck[b].e){deck[a].done=deck[b].done=true;if(duel)sc[turn]++}else{deck[a].up=deck[b].up=false;if(duel)turn=1-turn}open=[];lock=false;draw();if(finish())return;
   if(!duel&&moves>=limit)return o.end(false,deck.filter(d=>d.done).length*10);if(vsAI&&turn===1)aiTurn()},700)}}
 function aiTurn(){const hidden=deck.map((d,i)=>(!d.done&&!d.up)?i:null).filter(i=>i!==null);const known=[...seen.entries()].filter(([i])=>!deck[i].done&&Math.random()<mem);
  let pair=null;for(let a=0;a<known.length&&!pair;a++)for(let b=a+1;b<known.length;b++)if(known[a][1]===known[b][1]&&known[a][0]!==known[b][0]){pair=[known[a][0],known[b][0]];break}
  const first=pair?pair[0]:hidden[rnd(0,hidden.length-1)];setTimeout(()=>{flip(first);const m=pair?pair[1]:(known.find(([i,e])=>e===deck[first].e&&i!==first)||[])[0];
   setTimeout(()=>{const rest=deck.map((d,i)=>(!d.done&&!d.up)?i:null).filter(i=>i!==null);flip(m!=null&&!deck[m].up?m:rest[rnd(0,rest.length-1)])},600)},o.mode==='online'?900:500)}
 h.onclick=e=>{const c=e.target.closest('[data-i]');if(!c)return;if(vsAI&&turn===1)return;flip(+c.dataset.i)};
 draw();return()=>{};
}

/* ---------- 7. PONG ---------- */
function pong(h,o){
 const {c,x,W,H}=mkCanvas(h,1.4),p=o.p,lv=o.lv,pw=W*.26*(p.paddle||1),to=p.to||5,friend=o.mode==='friend',opp=o.mode==='online'?o.rival:friend?'Player 2':'AI';
 let me=W/2,op=W/2,s=[0,0];const sp0=(3.4+lv*.22)*(p.speed||1),aiSp=1.6+lv*.38;
 const ball=d=>({x:W/2,y:H/2,vx:(Math.random()-.5)*3,vy:sp0*d,sp:sp0});let balls=Array.from({length:p.balls||1},(_,i)=>ball(i%2?-1:1));
 const mv=e=>{const [mx,my]=pos(c,e);if(friend&&my<H/2)op=mx;else me=mx};c.addEventListener('pointermove',mv);c.addEventListener('pointerdown',mv);
 const hud=()=>o.hud(`<span>${friend?'Player 1':'You'}: ${s[0]}</span><span>First to ${to}</span><span>${opp}: ${s[1]}</span>`);hud();
 return loop(dt=>{const k=dt/16.7;
  if(!friend){const tgt=balls.reduce((a,b)=>b.vy<0&&b.y<a.y?b:a,{y:1e9,x:W/2});const d=(tgt.x||W/2)-op;op+=Math.sign(d)*Math.min(Math.abs(d),aiSp*k)}
  me=Math.max(pw/2,Math.min(W-pw/2,me));op=Math.max(pw/2,Math.min(W-pw/2,op));
  for(const b of balls){b.x+=b.vx*k;b.y+=b.vy*k;if(b.x<7||b.x>W-7)b.vx*=-1;
   if(b.vy>0&&b.y>H-28&&b.y<H-14&&Math.abs(b.x-me)<pw/2+7){b.sp*=1.04;b.vy=-b.sp;b.vx=(b.x-me)/(pw/2)*b.sp*.9}
   if(b.vy<0&&b.y<28&&b.y>14&&Math.abs(b.x-op)<pw/2+7){b.sp*=1.04;b.vy=b.sp;b.vx=(b.x-op)/(pw/2)*b.sp*.9}
   if(b.y<-10||b.y>H+10){s[b.y<0?0:1]++;hud();Object.assign(b,ball(b.y<0?1:-1));if(s[0]>=to||s[1]>=to)return o.end(s[0]>=to,s[0]*20,friend?(s[0]>=to?'Player 1 wins!':'Player 2 wins!'):null)}}
  x.fillStyle='#0E1E2B';x.fillRect(0,0,W,H);x.setLineDash([8,8]);x.strokeStyle='#2B4357';x.beginPath();x.moveTo(0,H/2);x.lineTo(W,H/2);x.stroke();x.setLineDash([]);
  x.fillStyle='#F5B700';x.beginPath();x.roundRect(me-pw/2,H-24,pw,10,5);x.fill();x.fillStyle='#D93A3A';x.beginPath();x.roundRect(op-pw/2,14,pw,10,5);x.fill();
  x.fillStyle='#fff';balls.forEach(b=>{x.beginPath();x.arc(b.x,b.y,7,0,7);x.fill()});
 });
}

/* ---------- 8. 2048 ---------- */
function g2048(h,o){
 const p=o.p,lv=o.lv,n=p.size||4,base=[64,128,128,256,256,512,512,1024,1024,2048][lv-1],target=n===3?Math.max(32,base/8):n===5?base*2:base;
 let g=Array(n*n).fill(0),score=0,tl=p.time?Math.max(60,150-lv*6):0,done=false;if(p.block)g[rnd(0,n*n-1)]=-1;
 const add=()=>{const e=g.map((v,i)=>v?null:i).filter(i=>i!==null);if(e.length)g[e[rnd(0,e.length-1)]]=Math.random()<.9?2:4};add();add();
 const line=a=>{const out=[],segs=[];let cur=[];a.forEach(v=>{if(v===-1){segs.push(cur);segs.push('B');cur=[]}else cur.push(v)});segs.push(cur);
  segs.forEach(sg=>{if(sg==='B'){out.push(-1);return}const t=sg.filter(v=>v),r=[];for(let i=0;i<t.length;i++){if(t[i]===t[i+1]){r.push(t[i]*2);score+=t[i]*2;i++}else r.push(t[i])}while(r.length<sg.length)r.push(0);out.push(...r)});return out};
 const idx=(d,l,i)=>d==='L'?l*n+i:d==='R'?l*n+(n-1-i):d==='U'?i*n+l:(n-1-i)*n+l;
 const move=d=>{if(done)return;const before=g.join();for(let l=0;l<n;l++){const a=[...Array(n)].map((_,i)=>g[idx(d,l,i)]),r=line(a);r.forEach((v,i)=>g[idx(d,l,i)]=v)}
  if(g.join()!==before){add();draw();if(g.some(v=>v>=target)){done=true;return o.end(true,score)}if(!canMove()){done=true;return o.end(false,score)}}};
 const canMove=()=>{if(g.includes(0))return true;for(let r=0;r<n;r++)for(let c=0;c<n;c++){const v=g[r*n+c];if(v<0)continue;if(c<n-1&&g[r*n+c+1]===v)return true;if(r<n-1&&g[(r+1)*n+c]===v)return true}return false};
 const COL={2:'#EEE4DA',4:'#EDE0C8',8:'#F2B179',16:'#F59563',32:'#F67C5F',64:'#F65E3B',128:'#EDCF72',256:'#EDCC61',512:'#EDC850',1024:'#EDC53F',2048:'#EDC22E'};
 const cw=Math.floor(Math.min(330,(h.clientWidth||340))/n)-6;
 const draw=()=>{h.firstElementChild?.remove();const d=document.createElement('div');d.innerHTML=`<div style="background:#BBADA0;border-radius:12px;padding:6px;display:grid;grid-template-columns:repeat(${n},${cw}px);gap:6px;width:max-content;margin:0 auto;touch-action:none">${g.map(v=>`<div style="width:${cw}px;height:${cw}px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:${v>=1024?cw*.26:v>=128?cw*.32:cw*.4}px;background:${v===-1?'#5D6B76':COL[v]||(v?'#3C3A32':'#CDC1B4')};color:${v>4?'#fff':'#776E65'}">${v===-1?'🪨':v||''}</div>`).join('')}</div>`;h.prepend(d);
  o.hud(`<span>🎯 Reach ${target}</span><span>⭐ ${score}</span>${tl?`<span>⏱ ${Math.ceil(tl)}s</span>`:''}`)};
 draw();swipe(h,move);const uk=keys(move);arrows(o.ctl,move);
 let stop=()=>{};if(tl){stop=loop(dt=>{if(done)return;tl-=dt/1000;if(tl<=0){done=true;o.end(false,score);return}if(Math.random()<.05)draw()})}
 return()=>{uk();stop()};
}

/* ---------- 9. MATHS BALLOONS ---------- */
function balloons(h,o){
 const {c,x,W,H}=mkCanvas(h,1.3),p=o.p,lv=o.lv,need=8+lv,op=p.op;let bl=[],good=0,lives=3,acc=0,q=null,score=0;
 const isPrime=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true};
 const newQ=()=>{const bd=typeof myBand==='function'?myBand():'junior',m=({early:3,upper:5,junior:6,senior:12})[bd]+lv*({early:1,upper:2,junior:2,senior:4})[bd];if(op==='add'){const a=rnd(1,m),b=rnd(1,m);q={t:`${a} + ${b} = ?`,ok:v=>v===a+b,ans:a+b,miss:true}}
  else if(op==='sub'){const a=rnd(5,m+8),b=rnd(1,a-1);q={t:`${a} − ${b} = ?`,ok:v=>v===a-b,ans:a-b,miss:true}}
  else if(op==='mul'){const a=rnd(2,Math.min((typeof myBand==='function'&&myBand()==='early')?5:12,3+lv)),b=rnd(2,10);q={t:`${a} × ${b} = ?`,ok:v=>v===a*b,ans:a*b,miss:true}}
  else if(op==='parity'){const ev=Math.random()<.5;q={t:`Pop ${ev?'EVEN':'ODD'} numbers`,ok:v=>v%2===(ev?0:1),miss:false}}
  else q={t:'Pop PRIME numbers',ok:isPrime,miss:false}};newQ();
 const spawn=()=>{let v;if(q.ans!=null&&Math.random()<.4)v=q.ans;else if(q.ans!=null)v=Math.max(0,q.ans+rnd(-6,6)||1);else v=rnd(1,op==='prime'?40:60);bl.push({x:rnd(28,W-28),y:H+30,v,col:PAL[rnd(0,PAL.length-1)],sp:(.55+lv*.1)*(1+Math.random()*.4)})};
 const hud=()=>o.hud(`<span>❤️ ${lives}</span><span>✅ ${good}/${need}</span><span>⭐ ${score}</span>`);hud();
 c.addEventListener('pointerdown',e=>{const [mx,my]=pos(c,e);const b=bl.find(b=>Math.hypot(b.x-mx,b.y-my)<26);if(!b)return;bl.splice(bl.indexOf(b),1);
  if(q.ok(b.v)){good++;score+=10+lv;if(q.miss)newQ()}else{lives--;score=Math.max(0,score-5)}hud();if(lives<=0)return o.end(false,score);if(good>=need)o.end(true,score+lives*20)});
 return loop(dt=>{const k=dt/16.7;acc+=dt;if(acc>Math.max(450,1100-lv*60)){acc=0;spawn()}
  bl.forEach(b=>b.y-=b.sp*k*1.6);const esc=bl.filter(b=>b.y<-30);bl=bl.filter(b=>b.y>=-30);
  if(q.miss&&esc.some(b=>q.ok(b.v))){lives--;newQ();hud();if(lives<=0)return o.end(false,score)}
  x.fillStyle='#BFE3F7';x.fillRect(0,0,W,H);x.fillStyle='#0E3B5C';x.font='800 18px Plus Jakarta Sans,sans-serif';x.textAlign='center';x.fillText(q.t,W/2,30);
  bl.forEach(b=>{x.strokeStyle='#5D6B76';x.beginPath();x.moveTo(b.x,b.y+24);x.lineTo(b.x,b.y+44);x.stroke();x.fillStyle=b.col;x.beginPath();x.ellipse(b.x,b.y,22,26,0,0,7);x.fill();x.fillStyle='#fff';x.font='800 16px Plus Jakarta Sans,sans-serif';x.fillText(b.v,b.x,b.y+6)});
 });
}

/* ---------- 10. MANCALA (Kalah rules) ---------- */
function mancala(h,o){
 const p=o.p,lv=o.lv,n=p.pits||6,s0=p.seeds||4,vsAI=o.mode!=='friend',opp=o.mode==='online'?o.rival:vsAI?'AI':'Player 2';
 let b=Array(2*n+2).fill(s0);b[n]=0;b[2*n+1]=0;let turn=0,over=false;
 const store=pl=>pl?2*n+1:n,own=(pl,i)=>pl?i>n&&i<2*n+1:i<n;
 function sow(bd,i,pl){let s=bd[i];bd[i]=0;let j=i;while(s){j=(j+1)%(2*n+2);if(j===store(1-pl))continue;bd[j]++;s--}
  if(own(pl,j)&&bd[j]===1&&bd[2*n-j]>0){bd[store(pl)]+=bd[2*n-j]+1;bd[j]=0;bd[2*n-j]=0}
  const e0=b0=>[...Array(n).keys()].every(k=>!b0[k]),e1=b0=>[...Array(n).keys()].every(k=>!b0[n+1+k]);
  if(e0(bd)||e1(bd)){for(let k=0;k<n;k++){bd[n]+=bd[k];bd[k]=0;bd[2*n+1]+=bd[n+1+k];bd[n+1+k]=0}return'end'}return j===store(pl)?'again':'next'}
 const moves=(bd,pl)=>[...Array(n).keys()].map(k=>pl?n+1+k:k).filter(i=>bd[i]>0);
 function mm(bd,pl,d){const ms=moves(bd,pl);if(!d||!ms.length)return bd[2*n+1]-bd[n];let best=pl?-99:99;for(const m of ms){const c=[...bd],r=sow(c,m,pl);const v=r==='end'?c[2*n+1]-c[n]:mm(c,r==='again'?pl:1-pl,d-1);best=pl?Math.max(best,v):Math.min(best,v)}return best}
 const aiMove=()=>{const ms=moves(b,1);if(Math.random()<aiMiss(lv,.4))return ms[rnd(0,ms.length-1)];const d=Math.min(6,1+Math.floor(lv/2));let bm=ms[0],bv=-99;shuffle([...ms]).forEach(m=>{const c=[...b],r=sow(c,m,1);const v=r==='end'?c[2*n+1]-c[n]:mm(c,r==='again'?1:0,d-1);if(v>bv){bv=v;bm=m}});return bm};
 const pw_=Math.max(26,Math.min(42,Math.floor(((h.clientWidth||340)-120)/n)));const pit=(i,clk)=>`<button ${clk?`data-i="${i}"`:''} style="width:${pw_}px;height:52px;border-radius:24px;background:#8B5A2B;color:#fff;font-weight:800;font-size:16px;box-shadow:inset 0 3px 6px rgba(0,0,0,.4);${clk?'outline:2px solid #F5B700':''}">${b[i]}</button>`;
 const draw=()=>{const my=turn===0&&!over,their=turn===1&&!over&&!vsAI;
  h.innerHTML=`<div style="background:#C68A4E;border-radius:22px;padding:8px;display:flex;align-items:center;gap:6px;justify-content:center;width:max-content;max-width:100%;margin:0 auto">
   <div style="width:36px;height:120px;border-radius:18px;background:#8B5A2B;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:18px">${b[2*n+1]}</div>
   <div><div style="display:flex;gap:5px;margin-bottom:8px">${[...Array(n).keys()].map(k=>pit(2*n-k,their&&b[2*n-k]>0)).join('')}</div><div style="display:flex;gap:5px">${[...Array(n).keys()].map(k=>pit(k,my&&b[k]>0)).join('')}</div></div>
   <div style="width:36px;height:120px;border-radius:18px;background:#8B5A2B;color:#F5B700;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:18px">${b[n]}</div></div>
   <p class="mut" style="text-align:center;font-size:12px;margin-top:8px">Sow seeds anticlockwise. Land in your store → extra turn. Land in your empty pit → capture!</p>`;
  o.hud(`<span>🟡 ${o.mode==='friend'?'Player 1':'You'} (bottom): ${b[n]}</span><span>${opp} (top): ${b[2*n+1]}</span>`)};
 const play=i=>{const r=sow(b,i,turn);if(r==='end'){over=true;draw();const w=b[n]>b[2*n+1];setTimeout(()=>o.end(w,b[n]*5,b[n]===b[2*n+1]?'Draw!':o.mode==='friend'?(w?'Player 1 wins!':'Player 2 wins!'):null),600);return}
  if(r==='next')turn=1-turn;draw();if(vsAI&&turn===1)setTimeout(()=>{if(!over&&document.body.contains(h))play(aiMove())},o.mode==='online'?rnd(800,1500):600)};
 h.onclick=e=>{const c=e.target.closest('[data-i]');if(!c||over)return;play(+c.dataset.i)};
 draw();return()=>{};
}

/* ---------- registry: 10 engines × 5 variants = 50 games ---------- */
const ENG={
 bricks:{i:'🧱',n:'Bricks',f:bricks,t:'solo',d:'Bounce the ball and break every brick.',v:[{n:'Bricks Classic'},{n:'Bricks: Multi-ball',p:{balls:2}},{n:'Bricks: Moving Wall',p:{move:1}},{n:'Bricks: Steel',p:{hp:2}},{n:'Bricks: Tiny Paddle',p:{paddle:.65}}]},
 shanga:{i:'🔮',n:'Shanga Shooter',f:shanga,t:'solo',d:'Beads roll toward the hole. Shoot to make 3 of a colour and pop them. Tap the shooter to swap.',v:[{n:'Shanga Shooter'},{n:'Shanga: Rush',p:{speed:1.4}},{n:'Shanga: Rainbow',p:{colors:1}},{n:'Shanga: Long Chain',p:{len:1.6}},{n:'Shanga: Master',p:{speed:1.25,colors:1}}]},
 snake:{i:'🐍',n:'Snake',f:snake,t:'solo',d:'Eat fruit and grow. Don’t hit walls or yourself. Swipe or use arrows.',v:[{n:'Snake Classic'},{n:'Snake: No Walls',p:{wrap:1}},{n:'Snake: Maze',p:{maze:1}},{n:'Snake: Speed Run',p:{speed:1.5}},{n:'Snake: Feast',p:{food:3}}]},
 ttt:{i:'❌',n:'Tic-Tac-Toe',f:ttt,t:'duel',d:'Get a line before your opponent.',v:[{n:'Tic-Tac-Toe'},{n:'Tic-Tac-Toe 4×4',p:{size:4,need:4}},{n:'Big Board 5×5',p:{size:5,need:4}},{n:'Reverse Tic-Tac-Toe',p:{misere:1}},{n:'Giant 6×6',p:{size:6,need:5}}]},
 c4:{i:'🔴',n:'Four in a Row',f:c4,t:'duel',d:'Drop discs and connect a line.',v:[{n:'Four in a Row'},{n:'Four in a Row: Wide',p:{cols:8,rows:7}},{n:'Five in a Row',p:{cols:9,rows:7,need:5}},{n:'Three in a Row',p:{cols:5,rows:4,need:3}},{n:'Four in a Row: Tall',p:{cols:6,rows:8}}]},
 memory:{i:'🃏',n:'Memory Match',f:memory,t:'both',d:'Flip cards and find the pairs.',v:[{n:'Memory: Animals'},{n:'Memory: Fruits',p:{set:1}},{n:'Memory: Science',p:{set:2}},{n:'Memory: Careers',p:{set:3}},{n:'Memory: Sports',p:{set:4}}]},
 pong:{i:'🏓',n:'Pong',f:pong,t:'duel',d:'Slide your paddle. First to score wins.',v:[{n:'Pong'},{n:'Pong: Fast Ball',p:{speed:1.35}},{n:'Pong: Mini Paddles',p:{paddle:.7}},{n:'Pong: Two Balls',p:{balls:2}},{n:'Pong: Marathon',p:{to:9}}]},
 g2048:{i:'🔢',n:'2048',f:g2048,t:'solo',d:'Swipe to merge equal numbers and reach the target tile.',v:[{n:'2048'},{n:'2048: 5×5',p:{size:5}},{n:'2048: 3×3',p:{size:3}},{n:'2048: Time Attack',p:{time:1}},{n:'2048: Rock',p:{block:1}}]},
 balloons:{i:'🎈',n:'Maths Balloons',f:balloons,t:'solo',d:'Pop the balloons with the right answers.',v:[{n:'Balloons: Addition',p:{op:'add'}},{n:'Balloons: Times Tables',p:{op:'mul'}},{n:'Balloons: Even & Odd',p:{op:'parity'}},{n:'Balloons: Subtraction',p:{op:'sub'}},{n:'Balloons: Primes',p:{op:'prime'}}]},
 mancala:{i:'🟤',n:'Mancala',f:mancala,t:'duel',d:'The classic African seed game. Collect more seeds in your store.',v:[{n:'Mancala'},{n:'Mancala: 3 Seeds',p:{seeds:3}},{n:'Mancala: 5 Seeds',p:{seeds:5}},{n:'Mancala: 6 Seeds',p:{seeds:6}},{n:'Mancala: Long Board',p:{pits:8,seeds:3}}]}
};
const EKEYS=Object.keys(ENG);
S.arc=S.arc??store.get('arc',{});S.arcWins=S.arcWins??store.get('arcWins',0);
const lvOf=id=>S.arc[id]||1;
const CLASSMATES=['Faith N.','Brian O.','Zawadi K.','Kevin M.','Mercy A.','Ian K.','Lucy W.'];
let PLAY=null;
function gameSheet(e,vi){
 const E=ENG[e],V=E.v[vi],id=e+vi,free=vi===0,un=lvOf(id);
 if(!free&&!gamesUnlocked()){toast(`Level games unlock after 4 h of learning · ${fmtDur(learnSec())} done`,'trophy');return}
 const modes=E.t==='solo'?[['solo','🎯 Solo'],['ai','🤖 Race the AI'],['online','🧑🏾‍🎓 Race a student']]:E.t==='duel'?[['ai','🤖 vs AI'],['friend','👫 vs friend (same phone)'],['online','🧑🏾‍🎓 vs online student']]:[['solo','🎯 Solo'],['ai','🤖 vs AI'],['friend','👫 vs friend'],['online','🧑🏾‍🎓 vs student']];
 let lv=Math.min(un,10),mode=modes[0][0];
 sheet(`<div class="row"><span style="font-size:40px">${E.i}</span><div style="flex:1"><h3 style="margin:0">${V.n}</h3><div class="mut">${free?'🎁 Free game':'🏆 Level game · win to unlock the next level'}</div></div></div>
 <p style="margin:10px 0">${E.d}</p>
 <label class="l">Level ${free?'':'(unlocked: '+un+' of 10)'}</label><div style="display:flex;gap:6px;flex-wrap:wrap" id="lvp">${[...Array(10).keys()].map(k=>k+1).map(l=>`<button class="chip" style="padding:8px 12px;${l===lv?'background:var(--navy);color:#fff':''}${l>un?';opacity:.4':''}" data-l="${l}">${l>un?'🔒':l}</button>`).join('')}</div>
 <label class="l">Play</label><div class="types" id="mdp" style="grid-template-columns:1fr 1fr">${modes.map(([k,l],i)=>`<button data-m="${k}" class="${i?'':'on'}" style="font-size:13px">${l}</button>`).join('')}</div>
 <p class="mut" style="font-size:12px;margin-bottom:10px">Online student games are played by the computer in this demo.</p>
 <button class="btn full" id="goG">▶ Play level ${lv}</button>`);
 $('#lvp').onclick=ev=>{const b=ev.target.closest('[data-l]');if(!b)return;const l=+b.dataset.l;if(l>un){toast('Win level '+(l-1)+' to unlock','trophy');return}lv=l;[...$('#lvp').children].forEach(x=>{const on=+x.dataset.l===lv;x.style.background=on?'var(--navy)':'';x.style.color=on?'#fff':''});$('#goG').textContent='▶ Play level '+lv};
 $('#mdp').onclick=ev=>{const b=ev.target.closest('[data-m]');if(!b)return;mode=b.dataset.m;[...$('#mdp').children].forEach(x=>x.classList.toggle('on',x===b))};
 $('#goG').onclick=()=>{PLAY={e,vi,lv,mode,rival:CLASSMATES[rnd(0,CLASSMATES.length-1)]};closeSheet();go('play')};
}
const ghost=(e,lv)=>({bricks:200+lv*90,shanga:300+lv*120,snake:40+lv*30,g2048:400+lv*350,balloons:90+lv*25,memory:100+lv*20}[e]||100);
VIEWS.play=el=>{
 if(!PLAY){go('games');return}
 const E=ENG[PLAY.e],V=E.v[PLAY.vi],mL={solo:'🎯 Solo',ai:E.t==='solo'?'🤖 Racing the AI':'🤖 vs AI',friend:'👫 vs friend',online:`🧑🏾‍🎓 vs ${PLAY.rival}`}[PLAY.mode];
 el.innerHTML=`<div class="row" style="margin-bottom:8px"><div style="flex:1"><b style="font-size:17px">${E.i} ${V.n}</b><div class="mut">${PLAY.t?{daily:'🤖 Daily AI challenge',regional:'🗺 Regional match',national:C().f+' National match'}[PLAY.t]+' · ':''}Level ${PLAY.lv}/10 · ${mL}</div></div><button class="chip" onclick="go('${PLAY.t?'tourney':'games'}')">✕ Quit</button></div>
 <div id="ghud" class="row" style="justify-content:space-between;font-weight:800;font-size:13.5px;margin-bottom:8px;gap:8px"></div><div id="stage"></div><div id="gctl"></div><div id="gend"></div>`;
 STAGE=$('#stage');let ended=false,stop=null;
 const end=(win,score,msg)=>{if(ended)return;ended=true;if(stop)stop();
  const free=PLAY.vi===0,id=PLAY.e+PLAY.vi,race=E.t!=='duel'&&(PLAY.mode==='ai'||PLAY.mode==='online'),g=race?ghost(PLAY.e,PLAY.lv):0;
  const tmsg=PLAY.t?tResult(PLAY.t,win,msg):'';const counted=win&&PLAY.mode!=='friend'&&!PLAY.t,coins0=counted?(free?1:1+Math.floor(PLAY.lv/4)):0;
  let up=false;if(counted){S.arcWins++;if(PLAY.lv>=lvOf(id)&&PLAY.lv<10){S.arc[id]=PLAY.lv+1;up=true}S.points+=coins0*20;save()}const coins=coins0?earn(coins0):0;
  $('#gend').innerHTML=`<div class="card" style="text-align:center;margin-top:12px;border:2px solid ${win?'var(--green)':'var(--line)'}"><div style="font-size:46px">${win?'🏆':msg==='Draw!'?'🤝':'💪🏾'}</div><h2 style="font-size:21px">${msg||(win?'You win!':'Try again!')}</h2>
   <div class="mut">Score ${score}${race?` · ${PLAY.mode==='ai'?'AI':PLAY.rival} scored ${g} — ${score>=g?'you beat them! 🎉':'so close!'}`:''}</div>
   ${coins?`<div style="font-weight:800;color:var(--bus-d);margin-top:6px">+${coins} 🪙 Daro Coins</div>`:''}${up?`<div class="chip g" style="margin-top:8px">🔓 Level ${PLAY.lv+1} unlocked</div>`:''}
   ${!win&&!free?'<div class="mut" style="font-size:12.5px;margin-top:6px">Every try makes you better. Win to unlock the next level.</div>':''}
   ${tmsg?`<div class="card" style="margin:10px 0 0;background:var(--sky);border:0;font-weight:700;font-size:14px">${tmsg}</div>`:''}
   <div class="row" style="gap:8px;margin-top:12px">${PLAY.t?`<button class="btn full" onclick="go('tourney')">🏆 Back to tournaments</button>`:''}${PLAY.t?'':''}${!PLAY.t&&win&&PLAY.lv<10&&lvOf(id)>PLAY.lv?`<button class="btn" style="flex:1" id="gNext">Next level ▶</button>`:''}${PLAY.t?'':`<button class="btn ghost" style="flex:1" id="gAgain">↻ Play again</button><button class="btn ghost" style="flex:1" onclick="go('games')">Arcade</button>`}</div></div>`;
  $('#gend').scrollIntoView({behavior:'smooth',block:'center'});
  if($('#gNext'))$('#gNext').onclick=()=>{PLAY.lv++;render()};if($('#gAgain'))$('#gAgain').onclick=()=>render()};
 stop=E.f(STAGE,{lv:PLAY.lv,p:V.p||{},mode:PLAY.mode,rival:PLAY.rival,hud:s=>{const hd=$('#ghud');if(hd)hd.innerHTML=s},ctl:$('#gctl'),end});
 cleanup=()=>{if(stop)stop();STAGE=null};
};

/* ---------- new arcade page ---------- */
VIEWS.games=el=>{
 const s=learnSec(),un=gamesUnlocked(),pct=Math.min(100,s/NEED*100);
 const card=(e,vi)=>{const E=ENG[e],V=E.v[vi],id=e+vi,lk=vi>0&&!un,lv=lvOf(id);return `<button class="tile" style="padding:12px 8px;${lk?'opacity:.55':''}" data-e="${e}" data-v="${vi}"><span style="font-size:30px">${E.i}</span><span style="font-size:12.5px;line-height:1.25">${V.n}</span><span class="mut" style="font-size:11px">${vi===0?'🎁 Free':lk?'🔒 Locked':`Level ${Math.min(lv,10)}/10`}</span></button>`};
 el.innerHTML=`<div class="card" style="background:linear-gradient(135deg,#6B4FC9,#4F37A3);color:#fff;border:0">
  <b style="font-size:16px">🎮 Daro Arcade · 50 games</b><div style="opacity:.9;font-size:13px;margin:4px 0 10px">10 free games anytime. 40 level games + learning games unlock after 4 hours of learning today.</div>
  <div class="qbar" style="background:rgba(255,255,255,.25);margin:0 0 6px"><i style="width:${pct}%"></i></div>
  <div class="row" style="font-size:13px;font-weight:700"><span style="flex:1">${un?'🔓 Unlocked for today':fmtDur(s)+' of 4h learned'}</span>${un?'':`<button class="chip" id="skip" style="background:rgba(255,255,255,.2);color:#fff">+1 hour (demo)</button>`}</div></div>
 <div class="card row" onclick="go('rewards')" style="cursor:pointer"><span style="font-size:26px">🪙</span><div style="flex:1"><b>${S.coins.toLocaleString()} Daro Coins · ${S.arcWins} arcade wins</b><div class="mut">Learning first — games are the reward</div></div><span class="mut">›</span></div>
 <div class="card row" onclick="go('tourney')" style="cursor:pointer;border:2px solid var(--bus)"><span style="font-size:28px">🏆</span><div style="flex:1"><b>Tournaments</b><div class="mut">Daily vs AI · weekly regional · national every 2 weeks</div></div><span class="mut">›</span></div>
 <div class="sec-t">🎁 Free games (10)</div><div class="grid" id="freeG">${EKEYS.map(e=>card(e,0)).join('')}</div>
 <div class="sec-t">🧠 Learning challenges</div>
 ${GAMES.map(g=>`<div class="card row" style="${un?'':'opacity:.6'}"><span style="font-size:30px">${g.e}</span><div style="flex:1"><b>${g.n}</b><div class="mut">${g.t} · Best ${S['best_'+g.id]||0} · 🌍 Level ${S.reg[g.id]||1}</div></div><button class="btn ${un?'':'ghost'}" style="padding:9px 14px" data-g="${g.id}">${un?'Play':'🔒'}</button></div>`).join('')}
 <div class="sec-t">🏆 Level games (40) <span class="mut" style="font-size:12px;font-weight:600">10 levels each — win to go up</span></div>
 ${EKEYS.map(e=>`<div class="mut" style="font-weight:800;margin:4px 0 6px">${ENG[e].i} ${ENG[e].n} · ${ENG[e].t==='solo'?'solo or race AI / student':ENG[e].t==='duel'?'vs AI, friend or student':'solo, AI, friend or student'}</div><div class="grid" style="grid-template-columns:repeat(4,1fr);gap:8px">${[1,2,3,4].map(v=>card(e,v)).join('')}</div>`).join('')}`;
 if($('#skip'))$('#skip').onclick=()=>{addLearn(3600);render()};
 el.onclick=ev=>{const t=ev.target.closest('[data-e]');if(t){gameSheet(t.dataset.e,+t.dataset.v);return}
  const b=ev.target.closest('[data-g]');if(!b)return;if(!gamesUnlocked()){toast(`Learn ${fmtDur(NEED-learnSec())} more to unlock`,'trophy');return}const g=b.dataset.g;chooseMode(g,{word:wordGame,blitz:blitzGame,iq:iqGame}[g])};
};
/* ---------- TOURNAMENTS: daily vs AI · weekly regional · national every 2 weeks ---------- */
const REG_BY={KE:['Nairobi','Central','Coast','Eastern','North Eastern','Nyanza','Rift Valley','Western'],UG:['Central','Eastern','Northern','Western','Kampala'],TZ:['Dar es Salaam','Arusha','Mwanza','Dodoma','Mbeya','Zanzibar'],RW:['Kigali','Northern','Southern','Eastern','Western'],NG:['Lagos','Abuja FCT','Kano','Rivers','Oyo','Enugu'],GH:['Greater Accra','Ashanti','Northern','Western','Central','Volta']};
const regs=()=>REG_BY[myCountry()]||REG_BY.KE;
const SCH_REGION=['Nairobi','Nairobi','Nairobi','Central','Nairobi','Central','Eastern'];
const myRegion=()=>myCountry()!=='KE'?regs()[0]:USER&&USER.school!=null?SCH_REGION[USER.school]||'Nairobi':'Nairobi';
const NAMES=['Faith N.','Brian O.','Zawadi K.','Kevin M.','Mercy A.','Ian K.','Lucy W.','Tom J.','Daudi O.','Halima S.','Akoth L.','Baraka T.','Njeri P.','Yusuf A.','Esther W.','Collins O.','Imani J.','Ruth M.','Samuel K.','Nadia H.','Wafula P.','Chebet A.','Mwende K.','Omar S.'];
const weekNo=d=>{const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const dy=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-dy);const y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y)/864e5+1)/7)};
const WK=weekNo(new Date());
const DUELS=[['c4',0],['ttt',2],['mancala',0],['pong',0],['memory',0],['c4',3],['ttt',1]];
const weekGame=DUELS[WK%DUELS.length],dailyGame=()=>{const d=new Date();return DUELS[(d.getDate()+d.getMonth())%DUELS.length]};
const RR=['Round of 16','Quarter-final','Semi-final','Final'],RDAY=['Mon–Tue','Wed–Thu','Fri','Sat'],RCOIN=[5,10,20,50];
const NR=['National round of 16','National quarter-final','National semi-final','National final'],NCOIN=[20,40,80,200];
const sat=off=>{const d=new Date();d.setDate(d.getDate()+((6-d.getDay()+7)%7)+off);return d.toLocaleDateString('en-KE',{weekday:'short',day:'numeric',month:'short'})};
const natDate=()=>sat(WK%2===0?0:7);
function pickNames(seed,n){const r=[...NAMES];let x=seed;for(let i=r.length-1;i>0;i--){x=(x*9301+49297)%233280;const j=x%(i+1);[r[i],r[j]]=[r[j],r[i]]}return r.slice(0,n)}
S.daily=S.daily??store.get('daily',{});S.tour=S.tour??store.get('tour',null);S.natQ=S.natQ??store.get('natQ',null);
if(!S.tour||S.tour.wk!==WK){const ss=SCHOOLS.map(s=>s.n);S.tour={wk:WK,round:0,out:false,champ:false,opps:pickNames(WK,4).map((n,i)=>[n,ss[(WK+i)%ss.length]])};save()}
if(S.natQ&&WK-S.natQ.wk>2)S.natQ=null;
if(S.natQ&&!S.natQ.opps){const oth=regs().filter(r=>r!==myRegion());S.natQ.opps=pickNames(WK*7+3,4).map((n,i)=>[n,oth[(WK+i*2)%oth.length]]);S.natQ.round=0;S.natQ.out=false;save()}
function tCert(title,detail){const c={id:'SC-'+new Date().getFullYear()+'-'+String(rnd(1000,9999)),name:USER.n,school:USER.school!=null?SCHOOLS[USER.school].n:'Independent',title,detail,date:new Date().toLocaleDateString('en-KE',{day:'numeric',month:'long',year:'numeric'}),coins:0};S.certs.unshift(c);return c}
function startT(kind){
 if(!gamesUnlocked()){toast(`Tournaments open after 4 h of learning today · ${fmtDur(learnSec())} done`,'trophy');return}
 let [e,vi]=kind==='daily'?dailyGame():weekGame,lv,mode,rival;
 if(kind==='daily'){if(S.daily.d===dayKey()&&S.daily.done){toast('You’ve played today’s AI challenge — come back tomorrow!','trophy');return}lv=Math.min(10,2+Math.floor((S.daily.streak||0)/2));mode='ai';rival='AI'}
 else if(kind==='regional'){if(S.tour.out||S.tour.champ)return;lv=3+S.tour.round*2;mode='online';rival=S.tour.opps[S.tour.round][0]}
 else{if(!S.natQ||S.natQ.out||S.natQ.round>=4)return;lv=Math.min(10,7+S.natQ.round);mode='online';rival=S.natQ.opps[S.natQ.round][0]}
 PLAY={e,vi,lv,mode,rival,t:kind};go('play');
}
function tResult(kind,win,msg){
 if(msg==='Draw!')return'🤝 Draw — the match must be replayed.';
 if(kind==='daily'){const st=win?(S.daily.streak||0)+1:0;S.daily={d:dayKey(),done:true,win,streak:st};const g=win?earn(5):0;save();return win?`✅ Daily AI challenge won! ${g?'+'+g+' 🪙':''} · 🔥 ${st}-day streak`:'Daily challenge lost — your streak resets. Try again tomorrow!'}
 if(kind==='regional'){const r=S.tour.round,reg=myRegion();
  if(win){const g=earn(RCOIN[r]);S.tour.round++;let t=`✅ ${RR[r]} won! ${g?'+'+g+' 🪙':''}`;
   if(r===2){S.natQ={wk:WK};S.natQ.opps=null;t+=' · '+C().f+' You qualified for the National tournament!'}
   if(r===3){S.tour.champ=true;tCert('Regional Champion',`${reg} Region weekly tournament · Week ${WK} · ${ENG[weekGame[0]].v[weekGame[1]].n}`);t+=' · 🏆 Regional Champion certificate!'}
   save();if(S.natQ&&!S.natQ.opps){const oth=regs().filter(x=>x!==reg);S.natQ.opps=pickNames(WK*7+3,4).map((n,i)=>[n,oth[(WK+i*2)%oth.length]]);S.natQ.round=0;S.natQ.out=false;save()}return t}
  S.tour.out=true;if(r===3)tCert('Regional Runner-up',`${reg} Region weekly tournament · Week ${WK}`);if(r===2)tCert('Regional Semi-finalist',`${reg} Region weekly tournament · Week ${WK}`);save();
  return `Knocked out in the ${RR[r]}.${r>=2?' 📜 Certificate earned.':''} A new regional tournament starts Monday.`}
 const r=S.natQ.round;
 if(win){const g=earn(NCOIN[r]);S.natQ.round++;let t=`✅ ${NR[r]} won! ${g?'+'+g+' 🪙':''}`;if(r===3){tCert('National Champion '+C().f,`Daro School Online National Tournament · ${ENG[weekGame[0]].v[weekGame[1]].n}`);t+=' · 🏆 NATIONAL CHAMPION!'}save();return t}
 S.natQ.out=true;if(r===3)tCert('National Runner-up',`Daro School Online National Tournament`);if(r===2)tCert('National Semi-finalist',`Daro School Online National Tournament`);save();return `Out in the ${NR[r]}. Amazing run — you were one of the best in ${C().n}!`;
}
VIEWS.tourney=el=>{
 const un=gamesUnlocked(),dg=dailyGame(),wg=weekGame,gN=k=>ENG[k[0]].i+' '+ENG[k[0]].v[k[1]].n,reg=myRegion(),T=S.tour,N=S.natQ,dDone=S.daily.d===dayKey()&&S.daily.done;
 const steps=(names,cur,out,done)=>`<div style="display:flex;gap:4px;margin:10px 0">${names.map((n,i)=>`<div style="flex:1;text-align:center"><div style="height:6px;border-radius:6px;background:${i<cur?'var(--green)':i===cur&&!out&&!done?'var(--bus)':out&&i===cur?'var(--red)':'var(--line)'}"></div><div style="font-size:10.5px;font-weight:700;margin-top:4px;color:var(--mut)">${n.replace('National ','')}</div></div>`).join('')}</div>`;
 el.innerHTML=`<div class="card" style="background:linear-gradient(135deg,#0E3B5C,#16507A);color:#fff;border:0"><b style="font-size:17px">🏆 Tournaments · Week ${WK}</b><div style="opacity:.9;font-size:13px;margin-top:4px">Daily vs AI · Weekly ${reg} Region (student vs student) · National every 2 weeks</div></div>
 ${un?'':`<div class="card row" style="background:#FFF8E1;border-color:#F6DE8D"><span style="font-size:24px">🔒</span><div style="flex:1"><b>Learn first, then compete</b><div class="mut">Tournaments open after 4 hours of learning today · ${fmtDur(learnSec())} done</div></div><button class="chip" onclick="addLearn(3600);render()">+1 h (demo)</button></div>`}
 <div class="card"><div class="row"><span style="font-size:30px">🤖</span><div style="flex:1"><b>Daily AI challenge</b><div class="mut">Today: ${gN(dg)} · AI gets harder as your streak grows</div></div><span class="chip y">🔥 ${S.daily.streak||0}</span></div>
  <button class="btn full ${dDone?'ghost':''}" style="margin-top:10px" onclick="ARCADE.startT('daily')">${dDone?(S.daily.win?'✅ Won today — back tomorrow':'Played today — back tomorrow'):'▶ Play today’s challenge · +5 🪙'}</button></div>
 <div class="card"><div class="row"><span style="font-size:30px">🗺</span><div style="flex:1"><b>${reg} Region · weekly knockout</b><div class="mut">16 students · this week: ${gN(wg)} · reach the final to qualify for National</div></div></div>
  ${steps(RR,T.round,T.out,T.champ)}
  ${T.champ?`<div class="card" style="background:#FFF8E1;border-color:#F6DE8D;text-align:center;margin:0"><b>🏆 You are this week’s ${reg} Region champion!</b></div>`:T.out?`<div class="mut" style="text-align:center">Knocked out in the ${RR[T.round]}. New tournament starts Monday.</div>`:`<div class="row" style="background:var(--sky);border-radius:12px;padding:10px;gap:10px"><div class="av" style="width:38px;height:38px;font-size:13px;background:#6B4FC9">${initials(T.opps[T.round][0])}</div><div style="flex:1"><b>${RR[T.round]} vs ${T.opps[T.round][0]}</b><div class="mut" style="font-size:12px">${T.opps[T.round][1]} · scheduled ${RDAY[T.round]}</div></div></div>
   <button class="btn full" style="margin-top:10px" onclick="ARCADE.startT('regional')">▶ Play match · win +${RCOIN[T.round]} 🪙</button><p class="demo">Demo: the other student is played by the computer, and rounds can be played now instead of on their day.</p>`}
  <div class="mut" style="font-size:12px;margin-top:8px">Prizes: semi-finalists get a certificate · runner-up & champion certificates · up to 85 🪙</div></div>
 <div class="card" style="border:2px solid ${N&&!N.out?'var(--green)':'var(--line)'}"><div class="row"><span style="font-size:30px">${C().f}</span><div style="flex:1"><b>National tournament</b><div class="mut">Every 2 weeks · next finals ${natDate()} · regional finalists from all ${regs().length} regions</div></div></div>
  ${!N?`<div class="mut" style="margin-top:8px">🔒 Reach your regional final to qualify.</div>`:N.round>=4?`<div class="card" style="background:#FFF8E1;border-color:#F6DE8D;text-align:center;margin:10px 0 0"><b>🏆 NATIONAL CHAMPION — the best in ${C().n}!</b></div>`:N.out?`${steps(NR,N.round,true,false)}<div class="mut" style="text-align:center">Out in the ${NR[N.round]} — qualify again in your region!</div>`:`${steps(NR,N.round,false,false)}<div class="row" style="background:#E3F5EC;border-radius:12px;padding:10px;gap:10px"><div class="av" style="width:38px;height:38px;font-size:13px;background:#1E9E6A">${initials(N.opps[N.round][0])}</div><div style="flex:1"><b>${NR[N.round]} vs ${N.opps[N.round][0]}</b><div class="mut" style="font-size:12px">${N.opps[N.round][1]} Region champion</div></div></div>
   <button class="btn full" style="margin-top:10px" onclick="ARCADE.startT('national')">▶ Play national match · win +${NCOIN[N.round]} 🪙</button>`}
  <div class="mut" style="font-size:12px;margin-top:8px">National champion: certificate + 200 🪙</div></div>
 <div class="sec-t">Regions</div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">${regs().map(r=>`<span class="chip ${r===reg?'g':''}">${r}</span>`).join('')}</div>
 <button class="btn ghost full" onclick="go('rewards')">📜 My certificates & coins</button>`;
};
TITLES.tourney='Tournaments';PARENT.tourney='compete';

TITLES.play='Arcade';PARENT.play='games';
window.ARCADE={ENG,gameSheet,startT,tResult};
if(['games','play','tourney'].includes(location.hash.slice(1)))render();
})();
