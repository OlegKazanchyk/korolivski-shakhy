var mlog=[];
const J=(k,d)=>{try{return Object.assign(d,JSON.parse(localStorage[k]||'{}'))}catch(e){return d}};
const CFG=J('cfg',{name:'Гравець',city:'',lv:'hard',min:10,snd:true,col:'w',rot:true,lang:'',cc:''});
const ST=J('st',{r:1200,w:0,d:0,l:0});
let ID;try{ID=localStorage.pid;if(!ID)localStorage.pid=ID=String(Math.random()*1e8|0).padStart(8,'0')}catch(e){ID='00000000'}
let FR=[];try{FR=JSON.parse(localStorage.fr||'[]')}catch(e){}
let tw=600,tb=600,counted=false,tmo=false,pc=0;
const save=()=>{try{localStorage.cfg=JSON.stringify(CFG);localStorage.st=JSON.stringify(ST);localStorage.fr=JSON.stringify(FR)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=s=>String(Math.max(0,s)/60|0).padStart(2,'0')+':'+String(Math.max(0,s)%60).padStart(2,'0');
const link=()=>location.origin+location.pathname+'?friend='+ID;
const T=(id,v)=>{const e=$(id);if(e)e.textContent=v};

function go(n){document.querySelectorAll('.screen').forEach(s=>s.hidden=s.id!==n);
  if(n==='rating')card();if(n==='friends')fr();if(n==='settings')setf();window.trDom&&trDom($(n));try{scrollTo(0,0)}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go],[data-new]');if(!b)return;
  if(b.dataset.go)go(b.dataset.go);else start(b.dataset.new==='ai')});

$('rk').innerHTML=[8,7,6,5,4,3,2,1].map(n=>'<i>'+n+'</i>').join('');
$('fk').innerHTML='abcdefgh'.split('').map(n=>'<i>'+n+'</i>').join('');

/* час: якщо CFG.min дорівнює 0, партія без часу і годинник показує ∞ */
function timers(){const m=ME(),u=!CFG.min;$('t1').textContent=u?'∞':fmt(m==='w'?tw:tb);$('t2').textContent=u?'∞':fmt(m==='w'?tb:tw);$('p1').classList.toggle('act',S&&S.turn===m);$('p2').classList.toggle('act',S&&S.turn!==m)}
function labels(){const a=[8,7,6,5,4,3,2,1],f='abcdefgh'.split('');if(FLIP){a.reverse();f.reverse()}$('rk').innerHTML=a.map(n=>'<i>'+n+'</i>').join('');$('fk').innerHTML=f.map(n=>'<i>'+n+'</i>').join('')}
const ME=()=>vsAI?(AIS==='b'?'w':'b'):'w';
function onStart(){if(vsAI)AIS=CFG.col==='b'?'w':CFG.col==='r'?(Math.random()<.5?'w':'b'):'b';mlog.length=0;tw=tb=CFG.min*60;counted=false;tmo=false;pc=0}
const I={q:1,r:2,b:2,n:2,p:8};
const cap=up=>Object.keys(I).map(t=>GL[t].repeat(Math.max(0,I[t]-S.b.filter(q=>q===(up?t.toUpperCase():t)).length))).join('');
const sqn=i=>'abcdefgh'[i&7]+(8-(i>>3));

// фігури без захисту під ударом: own = своїх, tgt = чужих
function tac(b,w){const own=[],tgt=[];
  b.forEach((q,i)=>{
    if(q===' '||q.toLowerCase()==='k')return;
    const pw=isW(q);
    if(att(b,i,!pw)&&!att(b,i,pw))(pw===w?own:tgt).push(GL[q.toLowerCase()]+sqn(i))});
  return{own,tgt}}

// смужка гравця: n = 1 або 2, col = 'w' або 'b', d = перевага білих у фігурах
function strip(n,col,d,ck){
  const w=col==='w',mine=w?d:-d;
  const list=[];
  for(let i=w?0:1;i<mlog.length;i+=2)list.push(((i/2|0)+1)+'. '+sqn(mlog[i].f)+sqn(mlog[i].t));
  const mv=$('m'+n);
  if(mv){mv.textContent=list.join('  ')||'Ходів ще немає';mv.scrollTop=mv.scrollHeight}
  T('a'+n,(w?cap(false):cap(true))+' '+(mine>0?'Виграє у фігурах: +'+mine:mine<0?'Програє у фігурах: '+mine:'У фігурах рівно'));
  const t=tac(S.b,w),parts=[];
  if(ck&&S.turn===col)parts.push('король під шахом');
  if(t.own.length)parts.push('під ударом: '+t.own.slice(0,3).join(' '));
  if(t.tgt.length)parts.push('може взяти: '+t.tgt.slice(0,3).join(' '));
  T('k'+n,'Тактика: '+(parts.join('; ')||'спокійно'))}

function onDraw(ck){mlog.length=hist.length;const n=mlog.length;pc=n;
  T('n1',CFG.name);T('n2',vsAI?'Комп’ютер':'Гравець 2');const m=ME();T('s1',m==='w'?'Білі':'Чорні');T('s2',m==='w'?'Чорні':'Білі');labels();timers();
  const d=-mat(S.b);
  strip(1,m,d,ck);strip(2,m==='w'?'b':'w',d,ck);
  if(over&&!counted&&n&&vsAI){counted=true;const win=ck?(S.turn===AIS?1:0):.5;
    ST.r+=Math.round(20*(win-1/(1+Math.pow(10,(1200-ST.r)/400))));win===1?ST.w++:win===0?ST.l++:ST.d++;save()}window.trDom&&trDom($('game'))}

setInterval(()=>{if($('game').hidden||over||!mlog.length||tmo||!CFG.min)return;
  S.turn==='w'?tw--:tb--;
  if(tw<=0||tb<=0){tmo=true;over=true;$('status').textContent='Час вийшов! Перемогли '+(tw<=0?'чорні':'білі');
    if(vsAI&&!counted){counted=true;if((tw<=0?'w':'b')===ME()){ST.l++;ST.r-=10}else{ST.w++;ST.r+=10}save()}window.trDom&&trDom($('game'))}
  timers()},1000);

$('sv').onclick=()=>{try{localStorage.game=JSON.stringify({S,hist,mlog,vsAI,AIS,tw,tb});alert(tr('Гру збережено'))}catch(e){alert(tr('Не вдалося зберегти'))}};
$('ld').onclick=()=>{let o;try{o=JSON.parse(localStorage.game||'null')}catch(e){}
  if(!o)return alert(tr('Збереженої гри немає'));
  S=o.S;hist=o.hist;mlog.length=0;mlog.push(...o.mlog);vsAI=o.vsAI;AIS=o.AIS||'b';tw=o.tw;tb=o.tb;last=null;sel=null;moves=[];tmo=false;counted=false;pc=mlog.length;go('game');draw()};

function qr(id){const el=$(id);el.innerHTML='';try{new QRCode(el,{text:link(),width:120,height:120})}catch(e){el.textContent=ID}}
function card(){const ini=(CFG.name.match(/\p{L}/gu)||['?']).slice(0,2).join('').toUpperCase();
  $('card').innerHTML='<div class="rt">'+ST.r+'</div><div class="av">'+esc(ini)+'</div><h2>'+esc(CFG.name)+'</h2><p class="cl">'+(esc(CFG.city)||'Місто не вказано')+', №'+ID+'</p><div class="tr"><div><b>'+ST.w+'</b>Перемог</div><div><b>'+ST.d+'</b>Нічиїх</div><div><b>'+ST.l+'</b>Поразок</div></div><div class="qr" id="qr1"></div>';qr('qr1')}
function fr(){$('myid').textContent=ID;qr('qr2');
  $('fl').innerHTML=FR.map(f=>'<li><b>'+esc(f)+'</b><span>Чат і голос: незабаром</span></li>').join('')||'<li>Друзів ще немає</li>'}
$('addf').onclick=()=>{const v=$('fid').value.trim();if(!/^\d{8}$/.test(v)||v===ID)return alert(tr('Введіть 8 цифр номера друга'));
  if(!FR.includes(v))FR.push(v);save();$('fid').value='';fr()};
$('share').onclick=()=>{navigator.share?navigator.share({title:'Королівські шахи',text:'Грай зі мною!',url:link()}).catch(()=>{}):prompt('Скопіюйте посилання',link())};

function setf(){$('nm').value=CFG.name;$('ct').value=CFG.city;$('lv').value=CFG.lv;$('mn').value=CFG.min;$('col').value=CFG.col;$('rot').checked=CFG.rot}
['nm','ct','lv','mn','col','rot'].forEach(k=>$(k).onchange=()=>{CFG.name=$('nm').value.trim()||'Гравець';CFG.city=$('ct').value.trim();CFG.lv=$('lv').value;CFG.min=+$('mn').value;CFG.col=$('col').value;CFG.rot=$('rot').checked;save()});
$('snd').checked=CFG.snd;$('snd').onchange=()=>{CFG.snd=$('snd').checked;save()};

// звук нового чужого повідомлення в чаті
new MutationObserver(list=>{
  for(const r of list)for(const n of r.addedNodes){
    if(n.nodeType===1&&n.classList.contains('m')&&!n.classList.contains('me')&&window.sfx)sfx.chat()}
}).observe($('msgs'),{childList:true});

go('home');
const q=new URLSearchParams(location.search).get('friend');
if(/^\d{8}$/.test(q||'')&&q!==ID){if(!FR.includes(q)){FR.push(q);save()}go('friends')}
