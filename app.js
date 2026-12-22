const GL={k:'\u265A\uFE0E',q:'\u265B\uFE0E',r:'\u265C\uFE0E',b:'\u265D\uFE0E',n:'\u265E\uFE0E',p:'\u265F\uFE0E'};
const $=id=>document.getElementById(id);
const START='rnbqkbnrpppppppp'+' '.repeat(32)+'PPPPPPPPRNBQKBNR';
const NM=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const DR=[[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]];
const V={p:1,n:3,b:3,r:5,q:9,k:0};
let S,sel=null,moves=[],hist=[],vsAI=true,last=null,over=false,AIS='b',FLIP=false;
const isW=p=>p!==' '&&p<'a';

function att(b,sq,byW){const r=sq>>3,c=sq&7;
  const at=(rr,cc,ch)=>rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===(byW?ch.toUpperCase():ch);
  const pr=r+(byW?1:-1);if(at(pr,c-1,'p')||at(pr,c+1,'p'))return true;
  for(const[a,d]of NM)if(at(r+a,c+d,'n'))return true;
  for(const a of[-1,0,1])for(const d of[-1,0,1])if((a||d)&&at(r+a,c+d,'k'))return true;
  for(const[a,d]of DR){let rr=r+a,cc=c+d;
    while(rr>=0&&rr<8&&cc>=0&&cc<8){const q=b[rr*8+cc];
      if(q!==' '){const l=q.toLowerCase();if(isW(q)===byW&&(l==='q'||(a&&d?l==='b':l==='r')))return true;break}
      rr+=a;cc+=d}}
  return false}

function gen(s,i){const b=s.b,p=b[i],w=isW(p),t=p.toLowerCase(),r=i>>3,c=i&7,m=[];
  const tgt=(rr,cc)=>{if(rr<0||rr>7||cc<0||cc>7)return 2;const q=b[rr*8+cc];return q===' '?0:(isW(q)!==w?1:2)};
  const push=(rr,cc,x)=>m.push({f:i,t:rr*8+cc,...x});
  if(t==='p'){const d=w?-1:1;
    if(tgt(r+d,c)===0){push(r+d,c);if(r===(w?6:1)&&tgt(r+2*d,c)===0)push(r+2*d,c,{dp:1})}
    for(const dc of[-1,1]){const x=tgt(r+d,c+dc);
      if(x===1)push(r+d,c+dc);else if(x===0&&(r+d)*8+c+dc===s.ep)push(r+d,c+dc,{e:1})}}
  else if(t==='n'){for(const[a,d]of NM)if(tgt(r+a,c+d)<2)push(r+a,c+d)}
  else if(t==='k'){
    for(const a of[-1,0,1])for(const d of[-1,0,1])if((a||d)&&tgt(r+a,c+d)<2)push(r+a,c+d);
    const h=w?7:0,R=w?'R':'r';
    if(i===h*8+4&&!att(b,i,!w)){
      if(s.c.includes(w?'K':'k')&&b[h*8+5]===' '&&b[h*8+6]===' '&&b[h*8+7]===R&&!att(b,h*8+5,!w))push(h,6,{cs:1});
      if(s.c.includes(w?'Q':'q')&&b[h*8+3]===' '&&b[h*8+2]===' '&&b[h*8+1]===' '&&b[h*8]===R&&!att(b,h*8+3,!w))push(h,2,{cs:-1})}}
  else{for(const[a,d]of DR){if(t==='b'&&!(a&&d))continue;if(t==='r'&&a&&d)continue;
    let rr=r+a,cc=c+d,x;while((x=tgt(rr,cc))<2){push(rr,cc);if(x)break;rr+=a;cc+=d}}}
  return m}

function apply(s,m){const b=[...s.b],p=b[m.f],w=isW(p);let c=s.c;
  b[m.t]=p;b[m.f]=' ';
  if(m.e)b[m.t+(w?8:-8)]=' ';
  if(m.cs){const h=w?56:0;if(m.cs>0){b[h+5]=b[h+7];b[h+7]=' '}else{b[h+3]=b[h];b[h]=' '}}
  if(p.toLowerCase()==='p'&&(m.t>>3)===(w?0:7))b[m.t]=w?'Q':'q';
  const st=x=>{c=c.replace(x,'')};
  if(p==='K'){st('K');st('Q')}if(p==='k'){st('k');st('q')}
  for(const[sq,ch]of[[63,'K'],[56,'Q'],[7,'k'],[0,'q']])if(m.f===sq||m.t===sq)st(ch);
  return{b,c,ep:m.dp?(m.f+m.t)/2:-1,turn:s.turn==='w'?'b':'w'}}

function legal(s,i){const w=s.turn==='w';
  return gen(s,i).filter(m=>{const n=apply(s,m);return!att(n.b,n.b.indexOf(w?'K':'k'),!w)})}
function all(s){const r=[];s.b.forEach((p,i)=>{if(p!==' '&&isW(p)===(s.turn==='w'))r.push(...legal(s,i))});return r}

function draw(){FLIP=vsAI?AIS==='w':(CFG.rot&&S.turn==='b');const bd=$('board');bd.innerHTML='';
  for(let k=0;k<64;k++){const i=FLIP?63-k:k,q=S.b[i],d=document.createElement('button');
    d.className='sq '+(((i>>3)+(i&7))%2?'dk':'lt');
    if(i===sel)d.classList.add('sel');
    if(last&&(i===last.f||i===last.t))d.classList.add('lm');
    const mv=moves.find(m=>m.t===i);if(mv)d.classList.add(q===' '&&!mv.e?'hint':'cap');
    if(q!==' '){d.textContent=GL[q.toLowerCase()];d.classList.add(isW(q)?'pw':'pb')}
    d.setAttribute('aria-label','Клітинка '+'abcdefgh'[i&7]+(8-(i>>3)));
    d.onclick=()=>click(i);bd.append(d)}
  const w=S.turn==='w',ck=att(S.b,S.b.indexOf(w?'K':'k'),!w);
  over=!all(S).length;
  $('status').textContent=over?(ck?'Мат! Перемогли '+(w?'чорні':'білі'):'Пат: нічия'):(w?'Хід білих':'Хід чорних')+(ck?', шах!':'');if(window.onDraw)onDraw(ck)}

function click(i){if(over||(vsAI&&S.turn===AIS))return;
  const m=moves.find(x=>x.t===i);if(m){play(m);return}
  const q=S.b[i];
  if(q!==' '&&isW(q)===(S.turn==='w')){sel=i;moves=legal(S,i)}else{sel=null;moves=[]}
  draw()}

/* звук ходу: справжня шахова фігура (файл chess-move.mp3) */
const MVS=new Audio('./chess-move.mp3');MVS.preload='auto';
function moveSound(){
  try{if(typeof CFG!=='undefined'&&CFG.snd===false)return;
    MVS.currentTime=0;const p=MVS.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}

function play(m){hist.push(S);mlog.push(m);last=m;S=apply(S,m);sel=null;moves=[];draw();
  const w=S.turn==='w',ck=att(S.b,S.b.indexOf(w?'K':'k'),!w);
  moveSound();
  /* спеціальні звуки (шах, мат, пат, перемога) лишаються зі старого sfx.js */
  if(window.sfx&&(ck||over))sfx.move({check:ck,mate:over&&ck,stale:over&&!ck,winner:w?'b':'w',vsAI:vsAI,ai:AIS});
  if(vsAI&&!over&&S.turn===AIS)setTimeout(ai,350)}

/* ---------- комп'ютер ---------- */
const mat=b=>{let s=0;for(const q of b)if(q!==' ')s+=(isW(q)?-1:1)*V[q.toLowerCase()];return s};
const M=b=>AIS==='b'?mat(b):-mat(b);

/* оцінка позиції для рівнів «складний» і «надскладний»: матеріал + зручні поля фігур */
const PV={p:100,n:320,b:330,r:500,q:900,k:0};
const PST={
p:[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
n:[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
b:[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
r:[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
q:[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
k:[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]};
const ev=b=>{let s=0;for(let i=0;i<64;i++){const q=b[i];if(q===' ')continue;const t=q.toLowerCase();
  if(isW(q))s+=PV[t]+PST[t][i];else s-=PV[t]+PST[t][i^56]}return s};

let dl=0,halt=false;
/* спершу взяття (так пошук швидший) */
function ord(s,ms){return ms.map(m=>{const x=s.b[m.t];
  return[x!==' '?10000+10*PV[x.toLowerCase()]-PV[s.b[m.f].toLowerCase()]:(m.e?10000:0),m]})
  .sort((a,b)=>b[0]-a[0]).map(x=>x[1])}
/* пошук з відсіканням; оцінка з боку того, хто ходить */
function neg(s,d,a,b,pl){
  if(Date.now()>dl){halt=true;return 0}
  if(d===0)return(s.turn==='w'?1:-1)*ev(s.b);
  const ms=all(s);
  if(!ms.length){const w=s.turn==='w';return att(s.b,s.b.indexOf(w?'K':'k'),!w)?-30000+pl:0}
  let best=-1e9;
  for(const m of ord(s,ms)){const v=-neg(apply(s,m),d-1,-b,-a,pl+1);
    if(halt)return 0;if(v>best)best=v;if(v>a)a=v;if(a>=b)break}
  return best}
/* поступове заглиблення: якщо час вийшов, беремо найкращий хід попередньої глибини */
function srch(ms,maxD,ms_){dl=Date.now()+ms_;let best=ms[0];
  for(let d=1;d<=maxD;d++){halt=false;let cb=null,cs=-1e9,al=-1e9;
    const o=ord(S,ms),k=o.indexOf(best);if(k>0){o.splice(k,1);o.unshift(best)}
    for(const m of o){const v=-neg(apply(S,m),d-1,-1e9,-al,1);
      if(halt)break;if(v>cs||!cb){cs=v;cb=m}if(v>al)al=v}
    if(halt)break;best=cb;if(cs>29000)break}
  return best}

function ai(){if(S.turn!==AIS||tmo)return;const ms=all(S);if(!ms.length)return;
  const lv=CFG.lv;
  if(lv==='easy'){play(ms[Math.random()*ms.length|0]);return}
  if(lv==='hard'||lv==='max'){const s0=S,mx=lv==='max';
    $('status').textContent=typeof tr==='function'?tr('Комп’ютер думає…'):'Комп’ютер думає…';
    setTimeout(()=>{if(S!==s0||over)return;play(srch(ms,mx?6:3,mx?3500:1200))},40);return}
  /* середній */
  let best=-1e9,pick=ms[0];
  for(const m of ms){const n=apply(S,m),rep=all(n);let v=M(n.b);
    for(const r of rep){const x=M(apply(n,r).b);if(x<v)v=x}
    if(!rep.length&&att(n.b,n.b.indexOf(AIS==='b'?'K':'k'),AIS==='w'))v=1000;
    v+=Math.random()*.3;if(v>best){best=v;pick=m}}
  play(pick)}

function start(a){vsAI=a;S={b:[...START],c:'KQkq',ep:-1,turn:'w'};hist=[];last=null;sel=null;moves=[];
  go('game');onStart();draw();if(vsAI&&AIS==='w')setTimeout(ai,400)}

$('again').onclick=()=>start(vsAI);
$('undo').onclick=()=>{let n=vsAI?2:1;while(n--&&hist.length)S=hist.pop();last=null;sel=null;moves=[];draw();if(vsAI&&S.turn===AIS&&!over)setTimeout(ai,350)};

if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
