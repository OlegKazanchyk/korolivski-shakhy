/* Школа новачків: задачі на мат */
(function(){
const TOTAL=1000;
const SETS=['Qk','RRk','Rk','QRkr','RBkn','QNkb','RNk','QBkr','BBk','QNkn'];
const DIR={R:[[1,0],[-1,0],[0,1],[0,-1]],B:[[1,1],[1,-1],[-1,1],[-1,-1]],N:[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]};
DIR.Q=DIR.K=DIR.R.concat(DIR.B);
const white=p=>p===p.toUpperCase();
function pseudo(b,w){
  const out=[];
  b.forEach((p,i)=>{
    if(p==='.'||white(p)!==w)return;
    const t=p.toUpperCase();
    for(const [dx,dy] of DIR[t]){
      let x=i%8,y=i>>3;
      for(;;){
        x+=dx;y+=dy;
        if(x<0||x>7||y<0||y>7)break;
        const j=y*8+x,q=b[j];
        if(q!=='.'&&white(q)===w)break;
        out.push([i,j]);
        if(q!=='.'||t==='K'||t==='N')break;
      }
    }
  });
  return out;
}
const make=(b,m)=>{const c=b.slice();c[m[1]]=c[m[0]];c[m[0]]='.';return c;};
/* чи під ударом король: дивимось від нього назовні */
function check(b,w){
  const k=b.indexOf(w?'K':'k'),x0=k%8,y0=k>>3;
  for(let d=0;d<8;d++){
    const [dx,dy]=DIR.Q[d];
    let x=x0+dx,y=y0+dy,far=false;
    while(x>=0&&x<8&&y>=0&&y<8){
      const q=b[y*8+x];
      if(q!=='.'){
        if(white(q)!==w){const t=q.toUpperCase();if(t==='Q'||t===(d<4?'R':'B')||(t==='K'&&!far))return true;}
        break;
      }
      x+=dx;y+=dy;far=true;
    }
  }
  return DIR.N.some(([dx,dy])=>{const x=x0+dx,y=y0+dy;return x>=0&&x<8&&y>=0&&y<8&&b[y*8+x]===(w?'n':'N');});
}
const legal=(b,w)=>pseudo(b,w).filter(m=>{
  const a=b[m[0]],c=b[m[1]];b[m[1]]=a;b[m[0]]='.';
  const ok=!check(b,w);b[m[0]]=a;b[m[1]]=c;return ok;
});
/* чи ставить хід m мат не більше ніж за n ходів */
function wins(b,m,n){
  const c=make(b,m),ch=check(c,false);
  if(n===1&&!ch)return false;
  const r=legal(c,false);
  if(!r.length)return ch;
  return n>1&&r.every(x=>{const d=make(c,x);return legal(d,true).some(y=>wins(d,y,n-1));});
}

/* задача № n: щоразу та сама, рівно один правильний перший хід */
function puzzle(n){
  let s=(n+1)*7919;
  const rnd=()=>(s=s*48271%2147483647)/2147483647;
  const set='K'+SETS[n%SETS.length];
  for(;;){
    const b=Array(64).fill('.');
    for(const p of set){let i;do i=Math.floor(rnd()*64);while(b[i]!=='.');b[i]=p;}
    const k=b.indexOf('K'),q=b.indexOf('k');
    if(Math.abs(k%8-q%8)<2&&Math.abs((k>>3)-(q>>3))<2)continue;
    const bs=[...b.keys()].filter(i=>b[i]==='B');
    if(bs.length===2&&(bs[0]%8+(bs[0]>>3))%2===(bs[1]%8+(bs[1]>>3))%2)continue;
    if(check(b,false))continue;
    if(check(b,true))continue;
    const all=legal(b,true);
    if(all.some(m=>wins(b,m,1)))continue;
    let found=0;
    for(const m of all){if(wins(b,m,2)&&++found>1)break;}
    if(found===1)return b;
  }
}

const KEY='kc_school';
let done=[];
try{done=JSON.parse(localStorage.getItem(KEY))||[];}catch(e){}
const rank=()=>done.length>=500?'Академія чемпіонів':done.length>=100?'Коледж шахів':'Школа новачків';

const css=document.createElement('style');
css.textContent=`
#school{position:fixed;inset:0;z-index:60;background:#1a0610;color:#f4ead2;overflow:auto;padding:calc(6px + env(safe-area-inset-top)) 6px 10px;text-align:center}
#school[hidden]{display:none}
#school .top{display:flex;align-items:center;gap:8px}
#school .top .back{margin:0;flex:none}
#school h2{color:#d8b45e;margin:0;flex:1;padding-right:44px;font-size:24px}
#school .row4{display:flex;gap:6px;margin:8px 0 4px}
#school button:not(.back){border:1px solid #d8b45e;border-radius:10px;background:linear-gradient(#5a1228,#3a0a18);color:#f4ead2;font-size:16px;padding:8px 4px;flex:1;min-width:0}
#school button:disabled{opacity:.45}
#school p{margin:6px 0;min-height:2.4em;line-height:1.2}
#scb{display:grid;grid-template-columns:repeat(8,1fr);width:min(100%,calc(100dvh - 230px));aspect-ratio:1;margin:0 auto;border:2px solid #d8b45e}
#school #scb button{margin:0;padding:0;border:0;border-radius:0;aspect-ratio:1;background:#f0d9a8;color:#000;font-size:min(9.5vw,6vh);line-height:1}
#school #scb button.d{background:#8a3b3f}
#school #scb button.w{color:#fff;text-shadow:0 0 2px #000,0 0 2px #000}
#school #scb button.s{box-shadow:inset 0 0 0 4px #2e9e5b}
.duo{display:grid;grid-template-columns:repeat(3,minmax(0,100px));max-width:none}
.duo button{padding:6px 2px;font-size:13px;line-height:1.2}
.duo b,.duo i{display:block;margin:0;font-style:normal;font-size:18px;color:var(--gold)}`;
document.head.appendChild(css);

const el=document.createElement('div');
el.id='school';el.hidden=true;
el.innerHTML=`<div class="top"><button id="scx" class="back" aria-label="Назад"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5M11 5l-7 7 7 7"/></svg></button><h2 id="sct"></h2></div>
<div class="row4"><button>Мат за 2</button><button disabled>Мат за 3</button><button disabled>Мат за 4</button><button disabled>Мат за 5</button></div>
<p id="scm" role="status"></p><div id="scb"></div>
<div class="row4"><button id="sch">💡 Покажи хід</button><button id="scr">↻ Спочатку</button><button id="scn">Наступна →</button></div>`;
document.body.appendChild(el);
const $=id=>el.querySelector('#'+id);

let n=0,b,left,sel=null,hint=null,busy=false,timer;
const say=t=>{$('scm').textContent=t;};
function voice(t){
  if(!window.speechSynthesis)return;
  const snd=document.getElementById('snd');
  if(snd&&!snd.checked)return;
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(t);u.lang='uk-UA';speechSynthesis.speak(u);
}
function draw(){
  const g={K:'♚',Q:'♛',R:'♜',B:'♝',N:'♞'};
  $('scb').innerHTML='';
  b.forEach((p,i)=>{
    const c=document.createElement('button');
    c.className=(((i%8)+(i>>3))%2?'d ':'')+(p!=='.'&&white(p)?'w ':'')+(i===sel||(hint&&hint.includes(i))?'s':'');
    c.textContent=p==='.'?'':g[p.toUpperCase()]+'\uFE0E';
    c.onclick=()=>tap(i);
    $('scb').appendChild(c);
  });
}
function load(){
  clearTimeout(timer);
  sel=hint=null;busy=true;
  $('sct').textContent=rank();
  say('Готую задачу…');$('scb').innerHTML='';
  timer=setTimeout(()=>{
    b=puzzle(n);left=2;busy=false;
    say(`Задача ${n+1} з ${TOTAL}. Білі ставлять мат за 2 ходи`);
    draw();
  },30);
}
function tap(i){
  if(busy)return;
  if(b[i]!=='.'&&white(b[i])){sel=i;hint=null;draw();return;}
  if(sel===null)return;
  const m=legal(b,true).find(x=>x[0]===sel&&x[1]===i);
  if(!m)return;
  sel=hint=null;
  const good=wins(b,m,left),before=b;
  b=make(b,m);draw();busy=true;
  if(!good){
    say('Так мату не буде. Спробуй інакше');
    timer=setTimeout(()=>{b=before;busy=false;draw();},1100);
    return;
  }
  const r=legal(b,false);
  if(!r.length){
    if(!done.includes(n))done.push(n);
    try{localStorage.setItem(KEY,JSON.stringify(done));}catch(e){}
    say('🏆 Мат! Чудово!');voice('Мат! Чудово!');
    return;
  }
  say('Правильно! Суперник відповідає…');
  timer=setTimeout(()=>{
    b=make(b,r[Math.floor(Math.random()*r.length)]);
    left--;busy=false;say('Тепер постав мат');draw();
  },800);
}
$('scx').onclick=()=>{clearTimeout(timer);el.hidden=true;};
$('scr').onclick=load;
$('scn').onclick=()=>{n=(n+1)%TOTAL;load();};
$('sch').onclick=()=>{
  if(busy)return;
  const m=legal(b,true).find(x=>wins(b,x,left));
  if(!m)return;
  hint=m;sel=m[0];draw();
  const who={K:'королем',Q:'ферзем',R:'турою',B:'слоном',N:'конем'}[b[m[0]]];
  const t=`Піди ${who} на поле ${'abcdefgh'[m[1]%8]}${8-(m[1]>>3)}`;
  say(t);voice(t);
};

/* кнопка на головній: між «Клан» і «Оголошення» */
const tiles=document.querySelector('#home .tiles');
const btn=document.createElement('button');
btn.type='button';
const label=()=>{btn.innerHTML='<i>&#127891;&#xFE0E;</i>'+rank().replace(' ','<br>');};
label();
btn.onclick=()=>{el.hidden=false;n=0;while(n<TOTAL-1&&done.includes(n))n++;load();};
$('scx').addEventListener('click',label);
function place(){
  const all=[...document.querySelectorAll('#home button')];
  const ads=all.find(x=>/Оголошен/i.test(x.textContent));
  const clan=all.find(x=>/Клан/i.test(x.textContent));
  if(ads)ads.before(btn);else if(clan)clan.after(btn);else tiles.appendChild(btn);
}
place();
window.addEventListener('load',place);
})();
