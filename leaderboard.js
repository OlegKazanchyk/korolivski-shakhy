(()=>{
/* Поки немає сервера, суперники демонстраційні.
   Потім: window.LB_PLAYERS = [{n:'Нік', r:1500, c:'ua', id:'12345678'}, ...] */
const DEMO=[['Grandmaster',2450,'us'],['Королева',2210,'ua'],['Козак64',2040,'ua'],['Kowalski',1890,'pl'],
['Ферзь777',1720,'ua'],['Hans',1580,'de'],['Tura',1460,'pl'],['Пішак_Петро',1330,'ua'],['Mira',1210,'cz'],
['Новачок',900,'ua'],['Luca',540,'it'],['Перший_хід',0,'ua']].map(a=>({n:a[0],r:a[1],c:a[2]}));

/* назва | світ | моя країна | друзі | демо | гравців | ще | за тиждень */
const L={
uk:'Таблиця лідерів|Світ|Моя країна|Друзі|Суперники поки демонстраційні|Гравців|ще|за тиждень',
en:'Leaderboard|World|My country|Friends|Opponents are demo for now|Players|need|this week',
pl:'Tabela liderów|Świat|Mój kraj|Znajomi|Rywale są na razie demo|Gracze|brakuje|w tym tygodniu',
cs:'Žebříček|Svět|Moje země|Přátelé|Soupeři jsou zatím ukázkoví|Hráči|chybí|tento týden',
sk:'Rebríček|Svet|Moja krajina|Priatelia|Súperi sú zatiaľ ukážkoví|Hráči|chýba|tento týždeň',
de:'Bestenliste|Welt|Mein Land|Freunde|Gegner sind vorerst Demo|Spieler|noch|diese Woche',
es:'Clasificación|Mundo|Mi país|Amigos|Rivales de demostración por ahora|Jugadores|faltan|esta semana',
fr:'Classement|Monde|Mon pays|Amis|Adversaires de démonstration pour l’instant|Joueurs|encore|cette semaine',
it:'Classifica|Mondo|Il mio paese|Amici|Avversari demo per ora|Giocatori|mancano|questa settimana',
pt:'Classificação|Mundo|Meu país|Amigos|Adversários de demonstração por enquanto|Jogadores|faltam|esta semana',
nl:'Ranglijst|Wereld|Mijn land|Vrienden|Tegenstanders zijn nu nog demo|Spelers|nog|deze week',
da:'Rangliste|Verden|Mit land|Venner|Modstanderne er demo indtil videre|Spillere|mangler|denne uge',
sv:'Topplista|Världen|Mitt land|Vänner|Motståndarna är demo än så länge|Spelare|saknas|denna vecka',
hu:'Ranglista|Világ|Hazám|Barátok|Az ellenfelek egyelőre demók|Játékosok|még|ezen a héten',
ro:'Clasament|Lume|Țara mea|Prieteni|Adversarii sunt demo deocamdată|Jucători|încă|săptămâna asta',
tr:'Liderlik tablosu|Dünya|Ülkem|Arkadaşlar|Rakipler şimdilik demo|Oyuncular|kaldı|bu hafta',
zh:'排行榜|全球|我的国家|好友|目前对手为演示数据|玩家|还差|本周',
ja:'ランキング|世界|自分の国|フレンド|対戦相手は現在デモです|人数|あと|今週',
hi:'लीडरबोर्ड|विश्व|मेरा देश|मित्र|प्रतिद्वंद्वी अभी डेमो हैं|खिलाड़ी|और चाहिए|इस सप्ताह',
he:'טבלת מובילים|עולם|המדינה שלי|חברים|היריבים כרגע לדוגמה|שחקנים|עוד|השבוע',
fa:'جدول برترین‌ها|جهان|کشور من|دوستان|حریفان فعلاً نمایشی هستند|بازیکنان|مانده|این هفته'};
const t=()=>(L[CFG.lang||'uk']||L.en).split('|');
const flag=c=>c&&c.length===2?String.fromCodePoint(...[...c.toUpperCase()].map(x=>127397+x.charCodeAt(0))):'🏳️';

const css=document.createElement('style');
css.textContent=`
#ldrBtn{margin-left:auto;flex:none;width:44px;height:44px;padding:4px;border-radius:12px;border:1px solid var(--gold);background:linear-gradient(#5a1228,#2b0912);cursor:pointer}
#ldrBtn svg{width:100%;height:100%;display:block}
#ldrBtn~.sw{margin-left:0}
#ldr{position:fixed;inset:0;z-index:999;display:flex;flex-direction:column;background:#1a0610;color:#f3e6c8;padding:env(safe-area-inset-top) 12px env(safe-area-inset-bottom)}
#ldr[hidden]{display:none}
.ldrh{display:flex;justify-content:space-between;align-items:center;padding:10px 0;color:var(--gold);font-size:24px;font-weight:700}
.ldrh button{width:44px;height:44px;border-radius:50%;border:1px solid var(--gold);background:#2b0912;color:var(--gold);font-size:22px}
.ldrt{display:flex;gap:6px;margin-bottom:8px}
.ldrt button{flex:1;min-height:40px;border-radius:10px;border:1px solid var(--gold);background:#2b0912;color:#f3e6c8;font-size:15px}
.ldrt button.on{background:var(--gold);color:#2b0912;font-weight:700}
.ldrn{font-size:13px;opacity:.7;margin-bottom:8px}
#ldrList{flex:1;overflow:auto}
.ldrr{display:flex;gap:8px;align-items:center;padding:8px 12px;margin-bottom:4px;border-radius:8px;border-bottom:1px solid #d8b45e33;font-size:17px}
.ldrr i{font-style:normal;min-width:32px}
.ldrr b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.p1,.p2,.p3,.p4{padding:14px 12px;font-size:20px;border:0;font-weight:700}
.p1{background:linear-gradient(120deg,#a97c1f,#ffe9a0,#c99a2e);color:#3a2500;box-shadow:0 0 12px #ffd76688}
.p2{background:linear-gradient(120deg,#8d949c,#f4f6f8,#a7aeb6);color:#1d2329}
.p3{background:linear-gradient(120deg,#7a451d,#e2a36a,#8f5326);color:#2a1200}
.p4{background:repeating-linear-gradient(175deg,#6b4423 0 6px,#7d522c 6px 11px,#5d3a1d 11px 14px);color:#fff1d6}
.ldrr.me{outline:2px solid #6fdc8c}
#ldrMe{flex-wrap:wrap;margin:8px 0 10px;border:2px solid var(--gold);background:#4a0f20}
#ldrMe small{width:100%}
.up{color:#6fdc8c}.dn{color:#ff7a7a}`;
document.head.append(css);

const btn=document.createElement('button');
btn.id='ldrBtn';
btn.innerHTML=`<svg viewBox="0 0 32 32">
<path d="M9 11 7 3l5 4 4-6 4 6 5-4-2 8z" fill="#ffd766"/>
<path d="M11 15h10v16H11z" fill="#f0c24b"/>
<path d="M1 20h10v11H1z" fill="#cfd5dc"/>
<path d="M21 23h10v8H21z" fill="#c98545"/>
<g fill="#2b0912" font-size="8" font-weight="700" text-anchor="middle"><text x="16" y="25">1</text><text x="6" y="28">2</text><text x="26" y="30">3</text></g></svg>`;
btn.setAttribute('aria-label',t()[0]);
const sw=document.querySelector('header .sw');
sw.parentNode.insertBefore(btn,sw);

const box=document.createElement('div');
box.id='ldr';box.hidden=true;
box.innerHTML='<div class="ldrh"><span></span><button aria-label="✕">✕</button></div><div class="ldrt"><button data-t="world"></button><button data-t="country"></button><button data-t="friends"></button></div><div class="ldrn"></div><div id="ldrList"></div><div class="ldrr" id="ldrMe"></div>';
document.body.append(box);
const q=s=>box.querySelector(s);

/* зміна місця від початку тижня (понеділок) */
function week(tab,place){
  const w=Math.floor((Date.now()/864e5+3)/7);
  let s={};
  try{s=JSON.parse(localStorage.ldrW||'{}')}catch(e){}
  if(s.w!==w)s={w,p:{}};
  const key=tab==='country'?tab+CFG.cc:tab;
  if(!s.p[key]){s.p[key]=place;try{localStorage.ldrW=JSON.stringify(s)}catch(e){}}
  return s.p[key]-place;
}

const row=(p,i)=>`<i>${p.r==null?'•':['🥇','🥈','🥉','🪵'][i]||i+1}</i><span>${flag(p.c)}</span><b>${esc(p.n)}</b><span>${p.r==null?'—':p.r}</span>`;

function show(tab){
  const s=t(),real=window.LB_PLAYERS;
  const me={n:CFG.name,r:ST.r,c:CFG.cc,me:true};
  let list=(real||DEMO).filter(p=>!p.me);
  if(tab==='country')list=list.filter(p=>p.c===CFG.cc);
  if(tab==='friends')list=FR.map(id=>(real||[]).find(p=>p.id===id)||{n:'#'+id,r:null});
  const all=[...list,me].sort((a,b)=>(b.r??-1)-(a.r??-1));
  const at=all.indexOf(me),up=all[at-1],d=week(tab,at+1);

  q('.ldrh span').textContent=s[0];
  box.querySelectorAll('.ldrt button').forEach(b=>{
    const k=b.dataset.t;
    b.textContent=k==='world'?'🌍 '+s[1]:k==='country'?flag(CFG.cc)+' '+s[2]:'👥 '+s[3];
    b.classList.toggle('on',k===tab);
  });
  q('.ldrn').textContent=(real?'':s[4]+'. ')+s[5]+': '+all.length;
  q('#ldrList').innerHTML=all.map((p,i)=>
    `<div class="ldrr ${i<4&&p.r!=null?'p'+(i+1):''} ${p.me?'me':''}">${row(p,i)}</div>`).join('');
  const arrow=d>0?`<span class="up">▲${d}</span>`:d<0?`<span class="dn">▼${-d}</span>`:'<span>–</span>';
  q('#ldrMe').innerHTML=row(me,at)+`<small>${arrow} ${s[7]} · ${up&&up.r!=null?'↑ '+s[6]+' '+(up.r-me.r+1):'👑'}</small>`;
}

btn.onclick=()=>{box.hidden=false;show('world')};
q('.ldrt').onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.t)};
q('.ldrh button').onclick=()=>box.hidden=true;
})();
