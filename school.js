/* Школа новачків: задачі на мат */
(function(){
const P=['1k6/8/8/1K6/1Q6/8/8/8','8/8/2Q5/k7/8/2K5/8/8','8/8/6R1/3K4/5k2/8/6R1/8','6RK/2R5/8/8/8/8/8/3k4','8/8/8/6R1/k7/8/1K6/8','2K5/8/k7/3R4/8/8/8/8','8/2R2K2/6Q1/8/1k6/8/8/r7','6Q1/5R2/8/8/4K3/2r5/8/7k','3R4/8/8/n7/8/8/B7/4K2k','7B/8/8/8/8/4nK2/7k/5R2','b7/8/8/8/7N/1Q6/3K1k2/8','k7/8/3N4/1b4Q1/8/8/8/3K4','8/8/8/N7/3R4/8/6K1/4k3','4k3/8/R4K2/8/8/8/2N5/8','4Q3/8/6r1/8/8/8/2K4k/5B2','8/K7/8/4r1Q1/8/8/4B3/k7','8/3BB3/8/8/8/8/5K1k/8','k1K5/8/B7/8/8/6B1/8/8','8/8/7K/4Q3/8/1n2N3/8/6k1','8/6n1/k2N4/7Q/8/8/8/4K3'];
const DIR={R:[[1,0],[-1,0],[0,1],[0,-1]],B:[[1,1],[1,-1],[-1,1],[-1,-1]],N:[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]};
DIR.Q=DIR.K=DIR.R.concat(DIR.B);
const white=p=>p===p.toUpperCase();
const parse=f=>f.split('/').join('').replace(/\d/g,n=>'.'.repeat(+n)).split('');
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
const check=(b,w)=>{const k=b.indexOf(w?'K':'k');return pseudo(b,!w).some(m=>m[1]===k);};
const legal=(b,w)=>pseudo(b,w).filter(m=>!check(make(b,m),w));
/* чи ставить хід m мат не більше ніж за n ходів */
function wins(b,m,n){
  const c=make(b,m),r=legal(c,false);
  if(!r.length)return check(c,false);
  return n>1&&r.every(x=>{const d=make(c,x);return legal(d,true).some(y=>wins(d,y,n-1));});
}

const KEY='kc_school';
let done=[];
try{done=JSON.parse(localStorage.getItem(KEY))||[];}catch(e){}
const rank=()=>done.length>=500?'Академія чемпіонів':done.length>=100?'Коледж шахів':'Школа новачків';

const css=document.createElement('style');
css.textContent=`
#school{position:fixed;inset:0;z-index:60;background:#1a0610;color:#f4ead2;overflow:auto;padding:calc(12px + env(safe-area-inset-top)) 12px 24px;text-align:center}
#school[hidden]{display:none}
#school h2{color:#d8b45e;margin:6px 0}
#school button{border:1px solid #d8b45e;border-radius:10px;background:linear-gradient(#5a1228,#3a0a18);color:#f4ead2;font-size:17px;padding:10px 14px;margin:4px}
#school button:disabled{opacity:.45}
#scb{display:grid;grid-template-columns:repeat(8,1fr);width:min(94vw,58vh);aspect-ratio:1;margin:10px auto;border:2px solid #d8b45e}
#school #scb button{margin:0;padding:0;border:0;border-radius:0;aspect-ratio:1;min-width:0;background:#f0d9a8;color:#000;font-size:min(9.5vw,6vh);line-height:1}
#school #scb button.d{background:#8a3b3f}
#school #scb button.w{color:#fff;text-shadow:0 0 2px #000,0 0 2px #000}
#school #scb button.s{box-shadow:inset 0 0 0 4px #2e9e5b}`;
document.head.appendChild(css);

const el=document.createElement('div');
el.id='school';el.hidden=true;
el.innerHTML=`<button id="scx">← Назад</button><h2 id="sct"></h2>
<div><button>Мат за 2</button><button disabled>Мат за 3</button><button disabled>Мат за 4</button><button disabled>Мат за 5</button></div>
<p id="scm" role="status"></p><div id="scb"></div>
<button id="sch">💡 Покажи хід</button><button id="scr">↻ Спочатку</button><button id="scn">Наступна →</button>`;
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
  b=parse(P[n]);left=2;sel=hint=null;busy=false;
  $('sct').textContent=rank();
  say(`Задача ${n+1} з ${P.length}. Білі ставлять мат за 2 ходи`);
  draw();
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
$('scn').onclick=()=>{n=(n+1)%P.length;load();};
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
btn.onclick=()=>{el.hidden=false;load();};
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
