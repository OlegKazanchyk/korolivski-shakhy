(function(){
const $=id=>document.getElementById(id),K='rc-frame';
const L=[];
const add=(n,tier,a,b,c,type)=>L.push({n,tier,a,b,c,type});
/* 5 безкоштовних */
[['Класика','#f3d98b','#9a7422'],['Срібна нитка','#ffffff','#7f8a99'],['Бронзова','#f0b07a','#8a4b1f'],['Рубін','#ff7a8a','#7a1230'],['Смарагд','#7dffb0','#0c6b3c']].forEach(x=>add(x[0],0,x[1],x[2],x[1],'flat'));
/* 20 легких платних */
'Світанок:ffb36b:ff5e8a,Лагуна:6ff3ff:1769aa,Лаванда:d9b8ff:6a3fb5,М’ята:caffdd:2bb389,Захід:ffd05e:c2361b,Крига:ffffff:6cc7ff,Сакура:ffd1e8:e0569b,Ліс:b6e36a:2f6b1f,Океан:4fd8ff:12306b,Мідь:ffcfa8:a4532a,Ніч:7d8bff:141a4d,Лимон:fff9a8:c9a800,Вишня:ff8fa3:8d0f2e,Перлина:ffffff:d8c7b0,Графіт:cfd6dd:333a44,Прапор:3b8cff:ffd500,Корал:ffb199:e2506a,Аметист:f0c4ff:8a1fb0,Пісок:ffe8b5:b08950,Неон:b4ff39:00b3ff'.split(',').forEach((s,i)=>{const x=s.split(':');add(x[0],1,'#'+x[1],'#'+x[2],'#'+x[1],i%2?'soft':'flat')});
/* 25 VIP кіберпанк: 5 ефектів × 5 палітр */
const fx=[['spin','Вихор'],['seg','Реактор'],['glitch','Глітч'],['cut','Імплант'],['scan','Сканер']];
const pal=[['#00f0ff','#ff2bd6','Токіо'],['#fcee0a','#ff003c','Найт'],['#39ff14','#00b8ff','Матриця'],['#b026ff','#00ffd5','Плазма'],['#ff7a00','#fff200','Магма']];
fx.forEach(f=>pal.forEach(p=>add(f[1]+' '+p[2],2,p[0],p[1],p[0],f[0])));

document.head.insertAdjacentHTML('beforeend','<style>'+
'@property --an{syntax:"<angle>";inherits:false;initial-value:0deg}'+
'.fr .fc{border-color:transparent!important;box-shadow:0 0 8px var(--c)}'+
'.fr::before{content:"";position:absolute;inset:-3px;border-radius:10px;padding:5px;pointer-events:none;background:linear-gradient(135deg,var(--a),var(--b),var(--a));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}'+
'.f-soft::before{animation:frP 2.4s ease-in-out infinite}'+
'.f-spin::before{background:conic-gradient(from var(--an),var(--a),#0000 25%,var(--b) 50%,#0000 75%,var(--a));animation:frS 2s linear infinite}'+
'.f-seg::before{border-radius:4px;background:repeating-conic-gradient(from var(--an),var(--a) 0 20deg,#111 20deg 30deg,var(--b) 30deg 50deg,#111 50deg 60deg);animation:frS 6s linear infinite}'+
'.f-glitch::before{border-radius:0;background:linear-gradient(90deg,var(--a) 50%,var(--b) 50%);animation:frG 1.3s steps(2) infinite}'+
'.f-cut::before{inset:-5px;border-radius:0;padding:7px;clip-path:polygon(22% 0,100% 0,100% 78%,78% 100%,0 100%,0 22%);animation:frP 1.2s ease-in-out infinite}'+
'.f-scan::before{background:linear-gradient(var(--a),var(--b),#fff,var(--b),var(--a)) 0 0/100% 250%;animation:frL 1.8s linear infinite}'+
'@keyframes frS{to{--an:360deg}}@keyframes frP{50%{filter:brightness(1.7)}}@keyframes frL{to{background-position:0 250%}}'+
'@keyframes frG{0%,70%{transform:none}80%{transform:translate(2px,-1px)}90%{transform:translate(-2px,1px)}}'+
'#frBox .ovb{max-height:88vh;overflow:auto;width:92vw;max-width:420px;text-align:center;box-sizing:border-box}'+
'#frList{display:grid;grid-template-columns:repeat(4,1fr);gap:14px 8px;padding:8px}#frList h4{grid-column:1/-1;margin:6px 0;color:var(--gold)}'+
'#frList button{background:none;border:0;padding:0;color:var(--iv);font-size:12px}#frList .ava{display:block;margin:0 auto 6px;width:50px;height:50px}'+
'#frPrev .ava{display:block;margin:12px auto;width:100px;height:100px}#frPrev .ava .fc{font-size:56px}'+
'</style>');

const paintFrame=(el,i)=>{const f=L[i];el.classList.remove('f-flat','f-soft','f-spin','f-seg','f-glitch','f-cut','f-scan');el.classList.add('fr','f-'+f.type);['a','b','c'].forEach(k=>el.style.setProperty('--'+k,f[k]))};
let cur=0;try{const v=+localStorage.getItem(K);if(L[v]&&L[v].tier===0)cur=v}catch(e){}
const apply=()=>[document.querySelector('header .ava'),$('avBig')].forEach(el=>el&&paintFrame(el,cur));
apply();

document.body.insertAdjacentHTML('beforeend','<div id="frBox" class="ovl" hidden role="dialog" aria-modal="true"><div class="ovb"><h3>Рамки аватарок</h3><div id="frPrev"><div class="ava"></div><p id="frName" aria-live="polite"></p></div><div class="avrow"><button id="frSave">Зберегти</button><button id="frClose">Закрити</button></div><div id="frList"></div></div></div>');
let pick=cur;
const face=()=>{const x=document.querySelector('#avBig .fc');return x?x.outerHTML:'<div class="fc">♟</div>'};
function show(i){pick=i;const f=L[i],p=document.querySelector('#frPrev .ava');p.innerHTML=face();paintFrame(p,i);
 $('frName').textContent=f.n+' • '+['Безкоштовна','Платна (незабаром)','VIP-підписка (незабаром)'][f.tier];
 $('frSave').disabled=f.tier>0}
function open(){const g=$('frList');g.innerHTML='';let t=-1;
 L.forEach((f,i)=>{if(f.tier!==t){t=f.tier;const h=document.createElement('h4');h.textContent=['Безкоштовні','Легкі','VIP • кіберпанк'][t];g.append(h)}
  const b=document.createElement('button');b.innerHTML='<span class="ava">'+face()+'</span>'+f.n;paintFrame(b.firstChild,i);
  b.onclick=()=>{show(i);document.querySelector('#frBox .ovb').scrollTop=0};g.append(b)});
 show(cur);$('frBox').hidden=false}
$('frClose').onclick=()=>$('frBox').hidden=true;
$('frSave').onclick=()=>{cur=pick;try{localStorage.setItem(K,cur)}catch(e){}apply();$('frBox').hidden=true};

const mk=()=>{const b=document.createElement('button');b.type='button';b.textContent='Рамки аватарок';b.onclick=open;return b};
const s=document.querySelector('#settings .form');if(s){const b=mk();b.className='ghost';s.append(b)}
const m=document.querySelector('#avMenu .avrow');if(m)m.insertBefore(mk(),$('avClose'));
})();
