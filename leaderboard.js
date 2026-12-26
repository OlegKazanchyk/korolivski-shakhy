(()=>{
/* Поки немає сервера, суперники демонстраційні.
   Потім замінити на window.LB_PLAYERS = [{n:'Нік', r:1500}, ...] */
const DEMO=[['Grandmaster_UA',2450],['Королева',2210],['Козак64',2040],['Тихий_Кінь',1890],
['Ферзь777',1720],['Олена',1580],['Tura',1460],['Пішак_Петро',1330],['Mira',1210],
['Новачок',900],['Учень',540],['Перший_хід',0]].map(a=>({n:a[0],r:a[1]}));

const css=document.createElement('style');
css.textContent=`
#ldrBtn{margin-left:auto;flex:none;width:44px;height:44px;padding:4px;border-radius:12px;border:1px solid var(--gold);background:linear-gradient(#5a1228,#2b0912);cursor:pointer}
#ldrBtn svg{width:100%;height:100%;display:block}
#ldrBtn~.sw{margin-left:0}
#ldr{position:fixed;inset:0;z-index:999;display:flex;flex-direction:column;background:#1a0610;color:#f3e6c8;padding:env(safe-area-inset-top) 12px env(safe-area-inset-bottom)}
#ldr[hidden]{display:none}
.ldrh{display:flex;justify-content:space-between;align-items:center;padding:10px 0;color:var(--gold);font-size:24px;font-weight:700}
.ldrh button{width:44px;height:44px;border-radius:50%;border:1px solid var(--gold);background:#2b0912;color:var(--gold);font-size:22px}
.ldrn{font-size:13px;opacity:.7;margin-bottom:8px}
#ldrList{flex:1;overflow:auto}
.ldrr{display:flex;gap:10px;align-items:center;padding:8px 12px;margin-bottom:4px;border-radius:8px;border-bottom:1px solid #d8b45e33;font-size:17px}
.ldrr i{font-style:normal;min-width:34px}
.ldrr b{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.p1,.p2,.p3,.p4{padding:14px 12px;font-size:20px;border:0;font-weight:700}
.p1{background:linear-gradient(120deg,#a97c1f,#ffe9a0,#c99a2e);color:#3a2500;box-shadow:0 0 12px #ffd76688}
.p2{background:linear-gradient(120deg,#8d949c,#f4f6f8,#a7aeb6);color:#1d2329}
.p3{background:linear-gradient(120deg,#7a451d,#e2a36a,#8f5326);color:#2a1200}
.p4{background:repeating-linear-gradient(175deg,#6b4423 0 6px,#7d522c 6px 11px,#5d3a1d 11px 14px);color:#fff1d6}
.ldrr.me{outline:2px solid #6fdc8c}
#ldrMe{margin:8px 0 10px;border:2px solid var(--gold);background:#4a0f20}`;
document.head.append(css);

const btn=document.createElement('button');
btn.id='ldrBtn';
btn.title='Таблиця лідерів';
btn.setAttribute('aria-label',btn.title);
btn.innerHTML=`<svg viewBox="0 0 32 32">
<path d="M9 11 7 3l5 4 4-6 4 6 5-4-2 8z" fill="#ffd766"/>
<path d="M11 15h10v16H11z" fill="#f0c24b"/>
<path d="M1 20h10v11H1z" fill="#cfd5dc"/>
<path d="M21 23h10v8H21z" fill="#c98545"/>
<g fill="#2b0912" font-size="8" font-weight="700" text-anchor="middle"><text x="16" y="25">1</text><text x="6" y="28">2</text><text x="26" y="30">3</text></g></svg>`;
const sw=document.querySelector('header .sw');
sw.parentNode.insertBefore(btn,sw);

const box=document.createElement('div');
box.id='ldr';box.hidden=true;
box.innerHTML='<div class="ldrh">Таблиця лідерів<button aria-label="Закрити">✕</button></div><div class="ldrn"></div><div id="ldrList"></div><div class="ldrr" id="ldrMe"></div>';
document.body.append(box);

const row=(p,i)=>`<i>${['🥇','🥈','🥉','🪵'][i]||i+1}</i><b>${esc(p.n)}</b><span>${p.r}</span>`;

btn.onclick=()=>{
  const me={n:CFG.name,r:ST.r,me:true};
  const real=window.LB_PLAYERS;
  const all=[...(real||DEMO).filter(p=>!p.me),me].sort((a,b)=>b.r-a.r);
  const at=all.indexOf(me);
  box.querySelector('.ldrn').textContent=(real?'':'Суперники поки демонстраційні. ')+'Гравців: '+all.length;
  box.querySelector('#ldrList').innerHTML=all.map((p,i)=>
    `<div class="ldrr ${i<4?'p'+(i+1):''} ${p.me?'me':''}">${row(p,i)}</div>`).join('');
  const up=all[at-1];
  box.querySelector('#ldrMe').innerHTML=row(me,at)+(up?`<small>↑ ще ${up.r-me.r+1}</small>`:'<small>👑</small>');
  box.hidden=false;
};
box.querySelector('.ldrh button').onclick=()=>box.hidden=true;
})();
