(function(){
const q=id=>document.getElementById(id);
let why='',shown=false,snap=null,pos=0;

/* нічиї: повторення, 50 ходів, мало фігур */
const key=s=>s.b.join('')+s.turn+s.c+(s.ep>=0&&all(s).some(m=>m.e)?s.ep:'-');
function drawReason(){
  const k=key(S);
  if([...hist,S].filter(s=>key(s)===k).length>=3)return 'Нічия: позиція повторилася 3 рази';
  let n=0,after=S;
  for(let i=hist.length-1;i>=0;i--){const b=hist[i];
    const quiet=b.b.filter(x=>x!==' ').length===after.b.filter(x=>x!==' ').length&&
      b.b.every((x,j)=>(x.toLowerCase()==='p')===(after.b[j].toLowerCase()==='p'));
    if(!quiet)break;n++;after=b}
  if(n>=100)return 'Нічия: правило 50 ходів';
  const left=S.b.map((p,i)=>({p:p.toLowerCase(),c:((i>>3)+i)&1})).filter(x=>x.p!==' '&&x.p!=='k');
  if(!left.length||(left.length===1&&'bn'.includes(left[0].p))||left.every(x=>x.p==='b'&&x.c===left[0].c))
    return 'Нічия: недостатньо фігур для мату';
  return ''}

const d0=draw;
draw=function(){
  d0();why='';q('rvBar').hidden=true;snap=null;
  if(over||!mlog.length)return;
  why=drawReason();
  if(!why)return;
  over=true;q('status').textContent=why;
  if(vsAI&&!counted){counted=true;ST.r+=Math.round(20*(.5-1/(1+Math.pow(10,(1200-ST.r)/400))));ST.d++;save()}};

if(window.sfx){const m0=sfx.move;sfx.move=o=>{if(why){o.mate=false;o.stale=true}m0(o)}}

document.head.insertAdjacentHTML('beforeend','<style>'+
'#mvp{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;pointer-events:none}'+
'#mvp b{font-size:34vw;max-width:100%;color:#ffd86b;text-shadow:0 0 30px #ffb300,0 6px 0 #7a4b00;animation:mvp 1.6s ease forwards}'+
'@keyframes mvp{0%{transform:scale(.2);opacity:0}25%{transform:scale(1.1);opacity:1}75%{transform:scale(1);opacity:1}100%{transform:scale(1.5);opacity:0}}'+
'#endBox{position:fixed;inset:0;z-index:55;background:#000a;display:flex;align-items:center;justify-content:center}'+
'#endBox[hidden],#rvBar[hidden]{display:none}'+
'#endBox div{width:min(86vw,340px);padding:20px;border:2px solid var(--gold);border-radius:18px;background:#2b0912;text-align:center}'+
'#endBox h2{margin:0 0 12px;font-size:24px}'+
'#endBox button,#rvBar button{border:1px solid var(--gold);border-radius:12px;background:linear-gradient(#5a1228,#3a0a18);color:var(--iv);font-size:20px;padding:11px}'+
'#endBox button{display:block;width:100%;margin-top:9px}'+
'#rvBar{position:fixed;left:8px;right:8px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:50;display:flex;gap:6px;align-items:center;justify-content:center;padding:8px;background:#12040aee;border:1px solid var(--gold);border-radius:14px}'+
'</style>');

document.body.insertAdjacentHTML('beforeend',
'<div id="endBox" hidden><div><h2 id="endT"></h2><button id="eRe">Реванш</button><button id="eNew">Нова гра</button><button id="eRv">Розбір гри</button><button id="eX">Закрити</button></div></div>'+
'<div id="rvBar" hidden><button data-r="0">⏮</button><button data-r="-1">◀</button><span id="rvT"></span><button data-r="+1">▶</button><button data-r="end">⏭</button><button data-r="x">✕</button></div>');

/* кінець партії: МВП, потім вікно */
function finish(){
  const won=tmo||q('status').textContent.startsWith('Мат');
  const open=()=>{if(!over)return;q('endT').textContent=q('status').textContent;q('endBox').hidden=false};
  if(!won){setTimeout(open,700);return}
  if(tmo&&window.sfx&&(!vsAI||(tw<=0?'w':'b')!==ME()))sfx.fireworks();
  const d=document.createElement('div');d.id='mvp';d.innerHTML='<b>MVP</b>';document.body.append(d);
  setTimeout(()=>{d.remove();open()},1700)}
setInterval(()=>{
  const on=!q('game').hidden;
  if(!on){q('endBox').hidden=true;q('rvBar').hidden=true}
  if(!over){shown=false;q('endBox').hidden=true;return}
  if(on&&!shown&&mlog.length){shown=true;finish()}},400);

q('eX').onclick=()=>q('endBox').hidden=true;
q('eRe').onclick=()=>{q('endBox').hidden=true;const c=CFG.col;
  if(vsAI)CFG.col=ME()==='w'?'b':'w';start(vsAI);CFG.col=c};
q('eNew').onclick=()=>{q('endBox').hidden=true;const ai=vsAI;go('home');if(ai)q('lvpick').hidden=false;else go('online')};

/* розбір гри */
function show(){
  const s=snap.states[pos],m=snap.moves[pos-1];
  [...q('board').children].forEach((c,j)=>{const i=FLIP?63-j:j,p=s.b[i];
    c.className='sq '+(((i>>3)+(i&7))%2?'dk':'lt')+(m&&(i===m.f||i===m.t)?' lm':'')+(p===' '?'':isW(p)?' pw':' pb');
    c.textContent=p===' '?'':GL[p.toLowerCase()]});
  const d=-mat(s.b);
  q('rvT').textContent=pos+'/'+(snap.states.length-1)+(d?' • '+(d>0?'білі':'чорні')+' +'+Math.abs(d):' • рівно')}
q('eRv').onclick=()=>{q('endBox').hidden=true;snap={states:[...hist,S],moves:[...mlog]};pos=0;q('rvBar').hidden=false;show();q('board').scrollIntoView({block:'center'})};
q('rvBar').onclick=e=>{const b=e.target.closest('[data-r]');if(!b||!snap)return;
  const r=b.dataset.r,n=snap.states.length-1;
  if(r==='x'){pos=n;show();q('rvBar').hidden=true;q('endBox').hidden=false;return}
  pos=r==='0'?0:r==='end'?n:Math.max(0,Math.min(n,pos+Number(r)));show()};

/* кнопка «додати в друзі» під час гри */
const f=document.createElement('button');
f.className='ib';f.title='Додати в друзі';f.setAttribute('aria-label','Додати в друзі');
f.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/></svg>';
f.onclick=()=>{q('addPanel').hidden=false};
document.querySelector('#game .tools').append(f);
})();
