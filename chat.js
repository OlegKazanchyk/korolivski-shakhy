(function(){
const q=id=>document.getElementById(id);
let why='',shown=false;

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
  d0();why='';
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
'#endBox[hidden]{display:none}'+
'.toast{z-index:70}'+
'#endBox div{width:min(86vw,340px);padding:20px;border:2px solid var(--gold);border-radius:18px;background:#2b0912;text-align:center}'+
'#endBox h2{margin:0 0 12px;font-size:24px}'+
'#endBox button{border:1px solid var(--gold);border-radius:12px;background:linear-gradient(#5a1228,#3a0a18);color:var(--iv);font-size:20px;padding:11px}'+
'#endBox button{display:block;width:100%;margin-top:9px}'+
'</style>');

document.body.insertAdjacentHTML('beforeend',
'<div id="endBox" hidden><div><h2 id="endT"></h2><button id="eRe">Реванш</button><button id="eNew">Нова гра</button><button id="eAdd">Додати в друзі</button><button id="eX">Закрити</button></div></div>');

/* кінець партії: МВП або рукостискання, потім вікно */
function finish(){
  const won=tmo||(!why&&att(S.b,S.b.indexOf(S.turn==='w'?'K':'k'),S.turn!=='w'));
  const open=()=>{if(!over)return;q('endT').textContent=q('status').textContent;q('eAdd').disabled=false;q('eAdd').textContent=tr('Додати в друзі');q('endBox').hidden=false};
  if(tmo&&window.sfx&&(!vsAI||(tw<=0?'w':'b')!==ME()))sfx.fireworks();
  const d=document.createElement('div');d.id='mvp';d.innerHTML=won?'<b>MVP</b>':'<b>🤝</b>';document.body.append(d);
  setTimeout(()=>{d.remove();open()},1700)}
setInterval(()=>{
  const on=!q('game').hidden;
  if(!on)q('endBox').hidden=true;
  if(!over){shown=false;q('endBox').hidden=true;return}
  if(on&&!shown&&mlog.length){shown=true;finish()}},400);

q('eX').onclick=()=>q('endBox').hidden=true;
q('eRe').onclick=()=>{q('endBox').hidden=true;const c=CFG.col;
  if(vsAI)CFG.col=ME()==='w'?'b':'w';start(vsAI);CFG.col=c};
q('eNew').onclick=()=>{q('endBox').hidden=true;const ai=vsAI;go('home');if(ai)q('lvpick').hidden=false;else go('online')};

/* запит у друзі одразу супернику, без пошуку */
const AI={uk:'Комп’ютер не можна додати в друзі',en:'You cannot add the computer as a friend',pl:'Komputera nie można dodać do znajomych',de:'Der Computer kann kein Freund sein',fr:'Impossible d’ajouter l’ordinateur en ami',es:'No puedes agregar al ordenador como amigo',it:'Non puoi aggiungere il computer agli amici',pt:'Não é possível adicionar o computador',tr:'Bilgisayar arkadaş eklenemez',cs:'Počítač nelze přidat do přátel',sk:'Počítač nemožno pridať do priateľov',ro:'Nu poți adăuga calculatorul ca prieten',nl:'De computer kun je niet als vriend toevoegen',hu:'A számítógépet nem lehet barátnak jelölni',sv:'Datorn kan inte läggas till som vän',da:'Computeren kan ikke tilføjes som ven',hi:'कंप्यूटर को दोस्त नहीं बना सकते',zh:'无法添加电脑为好友',ja:'コンピューターはフレンドに追加できません',fa:'نمی‌توان رایانه را دوست کرد',he:'אי אפשר להוסיף את המחשב כחבר'};
let rival=null;
const op0=window.setOpponent;
window.setOpponent=o=>{rival=o;if(op0)op0(o)};
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),2600)}
function askRival(){
  if(rival&&rival.pid&&window.Social){Social.request({pid:rival.pid,n:rival.name,cc:rival.cc});return true}
  if(vsAI){toast(AI[CFG.lang||'uk']||AI.en);return false}
  toast(tr('Гравець 2')+': '+tr('запит у друзі надіслано'));return true}
q('eAdd').onclick=()=>{if(askRival()){q('eAdd').disabled=true;q('eAdd').textContent=tr('Запит уже надіслано')}};

/* кнопка «додати в друзі» під час гри */
const f=document.createElement('button');
f.className='ib';f.title='Додати в друзі';f.setAttribute('aria-label','Додати в друзі');
f.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/></svg>';
f.onclick=askRival;
document.querySelector('#game .tools').append(f);
})();

/* рокіровка: можна торкнутися короля, а потім своєї тури */
(function(){
const c0=click;
click=function(i){
  if(sel!==null){
    const m=moves.find(x=>x.cs&&i===(x.cs>0?sel+3:sel-4));
    if(m){c0(m.t);return}}
  c0(i)};

/* натиснута кнопка темніє */
document.head.insertAdjacentHTML('beforeend','<style>.pr{filter:brightness(.5)!important}</style>');
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('button,[role="button"]');
  if(!b||b.classList.contains('sq'))return;
  b.classList.add('pr');
  const off=()=>{setTimeout(()=>b.classList.remove('pr'),200);
    removeEventListener('pointerup',off);removeEventListener('pointercancel',off)};
  addEventListener('pointerup',off);addEventListener('pointercancel',off)},true);
})();
