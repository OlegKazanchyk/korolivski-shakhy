var mlog=[];
const J=(k,d)=>{try{return Object.assign(d,JSON.parse(localStorage[k]||'{}'))}catch(e){return d}};
const CFG=J('cfg',{name:'Гравець',city:'',lv:'hard',min:10,snd:true,col:'w',rot:true,lang:'',cc:'',chat:false});
const ST=J('st',{r:1200,w:0,d:0,l:0});
let ID;try{ID=localStorage.pid;if(!ID)localStorage.pid=ID=String(Math.random()*1e8|0).padStart(8,'0')}catch(e){ID='00000000'}
let FR=[];try{FR=JSON.parse(localStorage.fr||'[]')}catch(e){}
let tw=600,tb=600,counted=false,tmo=false,pc=0,AC;
const save=()=>{try{localStorage.cfg=JSON.stringify(CFG);localStorage.st=JSON.stringify(ST);localStorage.fr=JSON.stringify(FR)}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=s=>String(Math.max(0,s)/60|0).padStart(2,'0')+':'+String(Math.max(0,s)%60).padStart(2,'0');
const link=()=>location.origin+location.pathname+'?friend='+ID;

function go(n){document.querySelectorAll('.screen').forEach(s=>s.hidden=s.id!==n);
  document.querySelectorAll('nav [data-go]').forEach(b=>b.classList.toggle('on',b.dataset.go===n));
  if(n==='rating')card();if(n==='friends')fr();if(n==='settings')setf();window.trDom&&trDom($(n));try{scrollTo(0,0)}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go],[data-new]');if(!b)return;
  if(b.dataset.go)go(b.dataset.go);else start(b.dataset.new==='ai')});

$('rk').innerHTML=[8,7,6,5,4,3,2,1].map(n=>'<i>'+n+'</i>').join('');
$('fk').innerHTML='abcdefgh'.split('').map(n=>'<i>'+n+'</i>').join('');

function beep(){try{AC=AC||new(window.AudioContext||webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();o.connect(g);g.connect(AC.destination);o.frequency.value=420;g.gain.value=.05;o.start();o.stop(AC.currentTime+.06)}catch(e){}}
function timers(){const m=ME();$('t1').textContent=fmt(m==='w'?tw:tb);$('t2').textContent=fmt(m==='w'?tb:tw);$('p1').classList.toggle('act',S&&S.turn===m);$('p2').classList.toggle('act',S&&S.turn!==m)}
function labels(){const a=[8,7,6,5,4,3,2,1],f='abcdefgh'.split('');if(FLIP){a.reverse();f.reverse()}$('rk').innerHTML=a.map(n=>'<i>'+n+'</i>').join('');$('fk').innerHTML=f.map(n=>'<i>'+n+'</i>').join('')}
const ME=()=>vsAI?(AIS==='b'?'w':'b'):'w';
function onStart(){if(vsAI)AIS=CFG.col==='b'?'w':CFG.col==='r'?(Math.random()<.5?'w':'b'):'b';mlog.length=0;tw=tb=CFG.min*60;counted=false;tmo=false;pc=0}
const I={q:1,r:2,b:2,n:2,p:8};
const cap=up=>Object.keys(I).map(t=>GL[t].repeat(Math.max(0,I[t]-S.b.filter(q=>q===(up?t.toUpperCase():t)).length))).join('');
const sqn=i=>'abcdefgh'[i&7]+(8-(i>>3));

function onDraw(ck){mlog.length=hist.length;const n=mlog.length;if(n>pc&&CFG.snd)beep();pc=n;
  $('n1').textContent=CFG.name;$('n2').textContent=vsAI?'Комп’ютер':'Гравець 2';const m=ME();$('s1').textContent=m==='w'?'Білі':'Чорні';$('s2').textContent=m==='w'?'Чорні':'Білі';labels();timers();
  $('mv').textContent=mlog.map((m,i)=>(i%2?'':((i/2|0)+1)+'. ')+sqn(m.f)+sqn(m.t)).join(' ')||'Ходів ще немає';
  $('c1').textContent=cap(false);$('c2').textContent=cap(true);
  const d=-mat(S.b),p=Math.max(5,Math.min(95,50+d*5));$('adv').style.width=p+'%';
  $('advt').textContent=d>0?'Білі мають перевагу':d<0?'Чорні мають перевагу':'Рівна гра';
  $('pct').textContent='Білі: '+p+'%, чорні: '+(100-p)+'%';
  if(over&&!counted&&n&&vsAI){counted=true;const win=ck?(S.turn===AIS?1:0):.5;
    ST.r+=Math.round(20*(win-1/(1+Math.pow(10,(1200-ST.r)/400))));win===1?ST.w++:win===0?ST.l++:ST.d++;save()}window.trDom&&trDom($('game'))}

setInterval(()=>{if($('game').hidden||over||!mlog.length||tmo)return;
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

go('home');
const q=new URLSearchParams(location.search).get('friend');
if(/^\d{8}$/.test(q||'')&&q!==ID){if(!FR.includes(q)){FR.push(q);save()}go('friends')}
