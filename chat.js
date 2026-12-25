/* Чат: пошук суперників і шахові знайомства.
   Зараз це демо на пристрої. Коли буде сервер, підключимо його через
   window.lobbyOut (надсилання) і window.lobbyReceive (отримання). */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var L=function(s){return typeof tr==='function'?tr(s):s};
if(!$('lobby')||!$('lbList'))return;

/* true: преміум-стікери можна надсилати (для перевірки вигляду); false: показується замок */
var PREMIUM=false;
var KEY='rc_lobby_v1';

/* приклади гравців (вигадані), щоб було видно, як виглядатиме чат */
var SAMPLES=[
 {n:'Олена',cc:'ua',city:'Львів',pid:'90000001',t:'Привіт усім! Шукаю партію на 10 хвилин ♟',seek:true},
 {n:'Marek',cc:'pl',city:'Kraków',pid:'90000002',t:'Cześć! Ktoś chętny na szybką partię? ♞'},
 {n:'Hana',cc:'jp',city:'Tokyo',pid:'90000003',t:'こんにちは！チェス仲間を探しています ♛'},
 {n:'Deniz',cc:'tr',city:'İzmir',pid:'90000004',t:'Merhaba! Rövanş maçı için hazırım 🔥',seek:true}
];

/* безкоштовні смайли, багато шахових */
var FREE=['♔','♕','♖','♗','♘','♙','♚','♛','♜','♝','♞','♟','👑','🏆','🥇','⏱️','🤝','🔥','😎','🤔','😮','😅','😂','😍','👏','👍','🙏','💪','🎯','⚔️','🛡️','🧠','🎉','🌟','😤','🤯'];
/* преміум-стікери: [значок, напис] */
var STK=[['♛','Шах!'],['♚','Мат!'],['♞','Гарний хід!'],['♜','Реванш?'],['♝','Блиск!'],['♟','Пішак іде!'],['👑','Королева партії'],['🏆','GG']];

var own=[],reply=null,tab='free';
try{own=JSON.parse(localStorage.getItem(KEY)||'[]')||[]}catch(e){own=[]}
function save(){try{localStorage.setItem(KEY,JSON.stringify(own.slice(-50)))}catch(e){}}

function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function toast(s){var t=el('div','toast',s);document.body.append(t);setTimeout(function(){t.remove()},2400)}
/* дані гравця беруться з ui.js: CFG (ім'я, місто, країна) і ID (номер) */
function myName(){return (typeof CFG!=='undefined'&&CFG.name)||L('Гравець')}
function myCity(){return (typeof CFG!=='undefined'&&CFG.city)||''}
function myId(){return (typeof ID!=='undefined'&&ID)||''}
function myCc(){return (typeof CFG!=='undefined'&&CFG.cc)||''}
function blocked(pid){return !!(pid&&window.Social&&window.Social.isBlocked(pid))}

/* запит у друзі: через модуль запитів; без нього додаємо напряму */
function addFriend(m){
  if(window.Social){window.Social.request({pid:m.pid,n:m.n,cc:m.cc,city:m.city,sample:m.sample});return}
  if(!m.pid||typeof FR==='undefined'){toast(L('Друзів поки не можна додати'));return}
  if(FR.indexOf(m.pid)<0){FR.push(m.pid);try{save_fr()}catch(e){}}
  toast(m.n+': '+L('додано до друзів'))}
function save_fr(){try{localStorage.fr=JSON.stringify(FR)}catch(e){}}
function blockPlayer(m){
  if(!window.Social||!m.pid)return;
  window.Social.block({pid:m.pid,n:m.n,cc:m.cc,city:m.city})}

function setReply(q){reply=q;showReply();if(q&&$('lbIn'))$('lbIn').focus()}
function showReply(){
  var bar=$('lbReply');if(!bar)return;
  bar.hidden=!reply;
  if(reply)$('lbReplyTxt').textContent='↩ '+reply.n+': '+reply.t}

function bubble(m){
  var d=el('div','lbm'+(m.me?' me':''));
  var h=el('div','lbh');
  if(m.cc){var im=document.createElement('img');im.src='https://flagcdn.com/w40/'+m.cc+'.png';im.alt='';im.width=20;im.height=14;h.append(im)}
  h.append(el('b',null,m.n||''));
  if(m.city)h.append(el('small',null,m.city));
  if(m.sample)h.append(el('span','tag',L('приклад')));
  d.append(h);
  if(m.q)d.append(el('div','lbq','↩ '+m.q.n+': '+m.q.t));
  d.append(el('div','lbt'+(m.stk?' stkm':''),m.t));
  if(!m.me){
    var a=el('div','lba');
    var r=el('button',null,L('Відповісти'));
    r.onclick=function(){setReply({n:m.n,t:m.t.length>60?m.t.slice(0,60)+'…':m.t})};
    a.append(r);
    var f=el('button',null,L('Додати в друзі'));
    f.onclick=function(){addFriend(m)};
    a.append(f);
    if(m.pid&&window.Social){
      var bl=el('button',null,L('ЧС'));
      bl.title=L('Додати в чорний список');
      bl.onclick=function(){blockPlayer(m)};
      a.append(bl)}
    if(m.seek){
      var g=el('button',null,L('Запропонувати партію'));
      g.onclick=function(){toast(L('Онлайн-партії з’являться незабаром'))};
      a.append(g)}
    d.append(a)}
  return d}

function render(){
  var box=$('lbList');box.innerHTML='';
  SAMPLES.map(function(s){return Object.assign({sample:true},s)}).concat(own)
    .filter(function(m){return m.me||!blocked(m.pid)})
    .forEach(function(m){box.append(bubble(m))});
  box.scrollTop=box.scrollHeight}
/* модуль друзів і ЧС викликає це, коли щось змінилося */
window.lobbyRefresh=render;

function send(text,stk,seek){
  text=(text||'').trim();if(!text)return;
  var m={me:true,n:myName(),cc:myCc(),city:myCity(),pid:myId(),t:text,stk:!!stk,seek:!!seek,q:reply};
  own.push(m);if(own.length>50)own.shift();save();
  reply=null;showReply();render();
  if(typeof window.lobbyOut==='function'){try{window.lobbyOut(m)}catch(e){}}}

/* вхідні повідомлення з майбутнього сервера */
window.lobbyReceive=function(m){
  if(!m||blocked(m.pid))return;
  m.me=false;$('lbList').append(bubble(m));$('lbList').scrollTop=$('lbList').scrollHeight};

function insertAtCaret(s){
  var i=$('lbIn'),a=i.selectionStart==null?i.value.length:i.selectionStart,b=i.selectionEnd==null?a:i.selectionEnd;
  if((i.value.length+s.length)>(i.maxLength>0?i.maxLength:200))return;
  i.value=i.value.slice(0,a)+s+i.value.slice(b);
  i.focus();try{i.setSelectionRange(a+s.length,a+s.length)}catch(e){}}

function panel(){
  var g=$('lbEmoji');g.innerHTML='';g.className='lbgrid'+(tab==='prem'?' prem':'');
  if(tab==='free'){
    FREE.forEach(function(c){var b=el('button',null,c);b.type='button';b.onclick=function(){insertAtCaret(c)};g.append(b)})}
  else{
    STK.forEach(function(s){
      var t=s[0]+' '+L(s[1]);
      var b=el('button','stk');b.type='button';
      b.append(el('span',null,t));
      if(!PREMIUM)b.append(el('span','lk','🔒'));
      b.onclick=function(){
        if(PREMIUM){send(t,true);$('lbPanel').hidden=true}
        else toast(L('Преміум-стікери з’являться незабаром'))};
      g.append(b)})}
  document.querySelectorAll('#lbPanel [data-pt]').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-pt')===tab)})}

$('lbSend').onclick=function(){var i=$('lbIn');send(i.value);i.value=''};
$('lbIn').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();$('lbSend').click()}});
$('lbEmo').onclick=function(){var p=$('lbPanel');p.hidden=!p.hidden;if(!p.hidden)panel()};
document.querySelectorAll('#lbPanel [data-pt]').forEach(function(b){b.onclick=function(){tab=b.getAttribute('data-pt');panel()}});
$('lbReplyX').onclick=function(){setReply(null)};
$('lbSeek').onclick=function(){send(L('Шукаю партію')+' ♟',false,true)};

/* при відкритті чату малюємо його заново (так мова інтерфейсу вже готова) */
document.addEventListener('click',function(e){if(e.target.closest('[data-go="lobby"]'))setTimeout(render,0)});
render();
})();
/* ===== Клан, платні оголошення, великі турніри (демо на пристрої) ===== */
;(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
if($('clan')||!$('home'))return;
var D={clan:null,msgs:[],ads:[]};
try{Object.assign(D,JSON.parse(localStorage.club||'{}'))}catch(e){}
function keep(){try{localStorage.club=JSON.stringify(D)}catch(e){}}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}

document.head.insertAdjacentHTML('beforeend','<style>.duo{display:flex;justify-content:center;gap:8px;margin:-4px auto 12px;max-width:316px}.duo button{flex:1;padding:9px 4px;border-radius:10px;border:1px solid var(--gold);background:linear-gradient(#5a1228,#3a0a18);color:var(--iv);font-size:15px;cursor:pointer}.duo b{color:var(--gold);margin-right:6px}.cw{max-width:640px}.cw .lblist{margin:10px 0}.cw textarea,.cw input,.cw select{width:100%;font:inherit;color:inherit;padding:10px;border-radius:8px;border:1px solid var(--gold);background:#2b0912}.cw textarea{min-height:80px}.cw .stack{display:grid;gap:8px}</style>');

var duo=el('div','duo');
duo.innerHTML='<button data-go="clan"><b>&#9876;&#xFE0E;</b>Клан</button><button data-go="ads"><b>&#9733;&#xFE0E;</b>Оголошення</button>';
var tiles=document.querySelector('#home .tiles');tiles.after(duo);

var back=document.querySelector('#music .back').outerHTML;
function screen(id,title){var s=el('section','screen cw');s.id=id;s.hidden=true;
  s.innerHTML=back+'<h2>'+title+'</h2><div></div>';$('fw').before(s);return s.lastChild}
var clanBox=screen('clan','Клан'),adsBox=screen('ads','Оголошення');

function myName(){return (typeof CFG!=='undefined'&&CFG.name)||'Гравець'}
function message(head,text){var m=el('div','lbm');m.append(el('div','lbh',head),el('p','lbt',text));return m}

function drawClan(){
  clanBox.innerHTML='';
  if(!D.clan){
    clanBox.append(el('p','note','Створіть свій клан і спілкуйтеся окремо від усіх.'));
    var f=el('div','stack'),inp=el('input'),btn=el('button','gbtn','Створити клан');
    inp.maxLength=30;inp.placeholder='Назва клану';
    btn.onclick=function(){var n=inp.value.trim();if(!n){inp.focus();return}D.clan=n;D.msgs=[];keep();drawClan()};
    f.append(inp,btn);clanBox.append(f);return}
  clanBox.append(el('h3','',D.clan));
  clanBox.append(el('p','note','Чат лише для членів клану. Поки це демо: інші гравці побачать його після підключення сервера.'));
  var list=el('div','lblist');
  D.msgs.forEach(function(m){list.append(message(m.who,m.text))});
  var bar=el('div','lbbar'),inp2=el('input'),send=el('button','gbtn','Надіслати');
  inp2.maxLength=200;inp2.placeholder='Повідомлення клану';
  send.onclick=function(){var v=inp2.value.trim();if(!v)return;D.msgs.push({who:myName(),text:v});D.msgs=D.msgs.slice(-100);keep();drawClan()};
  inp2.onkeydown=function(e){if(e.key==='Enter')send.onclick()};
  bar.append(inp2,send);
  var leave=el('button','ghost','Вийти з клану');
  leave.onclick=function(){if(confirm('Вийти з клану? Чат буде видалено.')){D.clan=null;D.msgs=[];keep();drawClan()}};
  var p=el('p','center');p.append(leave);
  clanBox.append(list,bar,p);list.scrollTop=list.scrollHeight}

function drawAds(){
  adsBox.innerHTML='';
  adsBox.append(el('p','note','Платна дошка для всіх: привітання, запрошення на турнір, оголошення. Зараз демо, гроші не списуються.'));
  var f=el('div','stack'),kind=el('select'),text=el('textarea'),btn=el('button','gbtn','Опублікувати (платно, демо)');
  ['🎂 Привітання з днем народження','🏆 Запрошення на турнір','📢 Оголошення'].forEach(function(k){kind.append(el('option','',k))});
  text.maxLength=300;text.placeholder='Ваш текст';
  btn.onclick=function(){var v=text.value.trim();if(!v){text.focus();return}
    D.ads.unshift({kind:kind.value,who:myName(),text:v});D.ads=D.ads.slice(0,50);keep();drawAds()};
  f.append(kind,text,btn);
  var list=el('div','lblist');
  D.ads.forEach(function(a){list.append(message(a.kind+' · '+a.who,a.text))});
  if(!D.ads.length)list.append(el('p','note','Оголошень ще немає'));
  adsBox.append(f,list)}

document.addEventListener('click',function(e){
  if(e.target.closest('[data-go="clan"]'))drawClan();
  if(e.target.closest('[data-go="ads"]'))drawAds()});

/* турніри: творець сам задає кількість учасників */
var old=$('trMax');
if(old){var n=el('input');n.id='trMax';n.type='number';n.min=2;n.max=10000;n.value=64;n.inputMode='numeric';old.replaceWith(n);
  document.addEventListener('click',function(e){
    if(e.target.id==='trOk')n.value=Math.min(10000,Math.max(2,Math.floor(+n.value)||64))},true)}
})();
/* ===== Друзі: лампочка статусу й запрошення на партію (демо) ===== */
;(function(){
'use strict';
var list=document.getElementById('fl');
if(!list||window.inviteReceive)return;

document.head.insertAdjacentHTML('beforeend','<style>.dot{flex:none;width:13px;height:13px;border-radius:50%}.dot.free{background:#3ddc62;box-shadow:0 0 8px #3ddc62}.dot.busy{background:#ff4b3e;box-shadow:0 0 8px #ff4b3e}.dot.off{background:#8d8d8d}.inv{flex:none;padding:4px 10px;font-size:13px;border-radius:8px;border:1px solid var(--gold);background:linear-gradient(#7a1832,#46091a);color:var(--iv);cursor:pointer}.inv:disabled{opacity:.4;cursor:default}.invpop{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 8px);z-index:50;width:min(92vw,340px);padding:10px 12px;border:1.5px solid var(--gold);border-radius:14px;background:#2b0912;box-shadow:0 6px 20px #000a;text-align:center;font-size:16px}.invpop div{display:flex;gap:8px;margin-top:8px}.invpop button{flex:1;padding:7px;border-radius:8px;border:1px solid var(--gold);background:transparent;color:var(--iv);cursor:pointer}.invpop .yes{background:var(--gold);color:#2b0912;font-weight:700}</style>');

var NAMES={free:'вільний',busy:'грає в шахи',off:'не в мережі'};
/* демо-статуси прикладів; справжні передаватиме сервер через window.setStatus(номер, статус) */
var ST={'90000006':'free','90000007':'busy'};
function status(id){return ST[id]||'off'}

function note(text){var t=document.createElement('div');t.className='toast';t.textContent=text;document.body.append(t);setTimeout(function(){t.remove()},2600)}

/* віконце запрошення: зникає саме через 20 секунд */
var pop=null,timer=null;
function close(){clearInterval(timer);if(pop)pop.remove();pop=null}
window.inviteReceive=function(name,answer){
  close();
  var left=20;
  pop=document.createElement('div');pop.className='invpop';pop.setAttribute('role','alertdialog');
  var text=document.createElement('p'),time=document.createElement('small'),row=document.createElement('div');
  text.style.margin='0';text.textContent=name+' запрошує вас зіграти партію';
  time.textContent=left+' с';
  [['Так',true,'yes'],['Ні',false,'no']].forEach(function(x){
    var b=document.createElement('button');b.type='button';b.textContent=x[0];b.className=x[2];
    b.onclick=function(){close();if(answer)answer(x[1])};row.append(b)});
  pop.append(text,time,row);document.body.append(pop);
  timer=setInterval(function(){if(--left<=0){close();return}time.textContent=left+' с'},1000)};

function invite(id,name){
  if(typeof window.inviteOut==='function'){window.inviteOut(id);note('Запрошення надіслано');return}
  note('Демо: так друг побачить ваше запрошення');
  window.inviteReceive((typeof CFG!=='undefined'&&CFG.name)||'Гравець',function(yes){
    note(yes?'Партія почнеться після підключення сервера':'Запрошення відхилено')})}

function decorate(){
  list.querySelectorAll('li.fr1').forEach(function(li){
    var id=li.dataset.pid,s=status(id),name=li.querySelector('b');
    var dot=li.querySelector('.dot'),btn=li.querySelector('.inv');
    if(!dot){
      dot=document.createElement('i');li.prepend(dot);
      btn=document.createElement('button');btn.type='button';btn.className='inv';btn.textContent='Грати';
      btn.onclick=function(e){e.stopPropagation();invite(id,name?name.textContent:id)};
      li.append(btn)}
    if(dot.className!=='dot '+s)dot.className='dot '+s;
    dot.title=NAMES[s];dot.setAttribute('aria-label',NAMES[s]);
    btn.disabled=s==='off'})}

window.setStatus=function(id,s){ST[id]=s;decorate()};
new MutationObserver(decorate).observe(list,{childList:true,subtree:true,attributes:true,attributeFilter:['data-pid','class']});
decorate();
})();
/* ===== Велика дошка: букви й цифри всередині клітинок ===== */
;(function(){
'use strict';
var board=document.getElementById('board'),rk=document.getElementById('rk'),fk=document.getElementById('fk');
if(!board||!rk||!fk||document.querySelector('.co'))return;

document.head.insertAdjacentHTML('beforeend','<style>'+
'#game{--s:min(100vw,640px)}@media(min-width:901px){#game{--s:min(52vw,100vh - 170px,640px)}}'+
'#game .bw{display:block!important;position:relative;width:var(--s)!important;margin:0!important;justify-self:center}'+
'#game .mid{grid-template-columns:minmax(0,1fr)}'+
'#game .rk,#game #fk{display:none!important}'+
'#game #board{width:var(--s)!important;height:var(--s)!important;border:0!important;outline:0!important;grid-template-columns:repeat(8,1fr)!important;grid-template-rows:repeat(8,1fr)!important}'+
'#game #board .sq{width:auto!important;height:auto!important;font-size:calc(var(--s) / 8 * .9)!important}'+
'.co{position:absolute;left:0;top:0;width:var(--s);height:var(--s);pointer-events:none;font:700 12px/1 system-ui,sans-serif;color:#3a1c08}'+
'.co i{position:absolute;font-style:normal;text-shadow:0 0 2px #fff,0 0 3px #fff}'+
'</style>');

var co=document.createElement('div');co.className='co';board.parentNode.append(co);

/* беремо підписи з прихованих смужок, тому вони правильні й для перевернутої дошки */
function paint(){
  co.textContent='';
  [].forEach.call(rk.children,function(x,i){
    var e=document.createElement('i');e.textContent=x.textContent;
    e.style.left='2px';e.style.top='calc('+i*12.5+'% + 2px)';co.append(e)});
  [].forEach.call(fk.children,function(x,i){
    var e=document.createElement('i');e.textContent=x.textContent;
    e.style.right='calc('+(7-i)*12.5+'% + 2px)';e.style.bottom='2px';co.append(e)})}
var watch=new MutationObserver(paint);
[rk,fk].forEach(function(x){watch.observe(x,{childList:true,subtree:true,characterData:true})});
paint();
})();
/* ===== Панелі гравців, перевага у фігурах, 20 кольорів дошки й фігур ===== */
;(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var bw=document.querySelector('#game .bw'),form=document.querySelector('#settings .form');
if(!bw||!form||$('pbTop'))return;

var BOARDS=['f0d9b5-a9733d','eeeed2-769656','dee3e6-8ca2ad','e8dcf0-8763a8','f5e1c8-b5533c','ffe4ea-c96a85','e0f2f1-3f8f86','fff3c4-d19a2a','dbe9f6-4a78a8','e6e6e6-6e6e6e','f2e3c6-7a4b2a','e3f0d3-4f7d3a','fbe0c3-d9772e','d9f4ff-2f91b5','f0e6d2-8c6f56','f7d9d9-9e2b35','d8d8f0-4d4f9e','e9f5e1-2f6b52','cfd8dc-37474f','f3e6c8-6b1f36'];
var PIECES=['fff8e7','14100e','d32f2f','1565c0','2e7d32','f9a825','6a1b9a','ef6c00','00838f','c2185b','5d4037','455a64','ffd54f','80deea','f48fb1','aed581','b71c1c','0d2a6b','004d40','cfd8dc'];
var C={};try{C=JSON.parse(localStorage.colors||'{}')}catch(e){}

document.head.insertAdjacentHTML('beforeend','<style>.pbar{display:flex;align-items:center;gap:8px;width:100%;padding:6px 4px}.pbar .who{flex:1;min-width:0;display:flex;align-items:center;gap:6px;white-space:nowrap;overflow:hidden}.pbar .who b{overflow:hidden;text-overflow:ellipsis}.pbar img{width:24px;height:17px;border-radius:2px}.pbar .df{color:var(--gold);font-weight:700}.pbar time{padding:4px 12px;border-radius:8px;background:#000a;font-size:22px;font-weight:700;border:1px solid #d8b45e55}.pbar.act time{background:var(--gold);color:#2b0912}#game .pr .pl,#game .adv{display:none}'+
'#game #board.cb .lt{background-color:var(--lt)!important}#game #board.cb .dk{background-color:var(--dk)!important}#game #board.cp .pw{color:var(--wc)!important;text-shadow:0 0 2px var(--ws),0 0 2px var(--ws)!important}#game #board.cp .pb{color:var(--bc)!important;text-shadow:0 0 2px var(--bs),0 0 2px var(--bs)!important}'+
'.sws{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-top:4px}.sws button{aspect-ratio:1/1;border-radius:8px;border:2px solid #d8b45e55;cursor:pointer}.sws button.on{border-color:#fff;box-shadow:0 0 0 3px var(--gold)}</style>');

function light(h){return (parseInt(h.slice(0,2),16)*.3+parseInt(h.slice(2,4),16)*.59+parseInt(h.slice(4),16)*.11)>110}
function apply(){
  var b=$('board'),me=typeof ME==='function'?ME():'w';
  b.classList.toggle('cb',!!C.board);
  if(C.board){var p=C.board.split('-');b.style.setProperty('--lt','#'+p[0]);b.style.setProperty('--dk','#'+p[1])}
  b.classList.toggle('cp',!!C.piece);
  if(C.piece){
    /* суперник завжди отримує контрастний колір */
    var mine='#'+C.piece,opp=light(C.piece)?'#14100e':'#fff8e7';
    var w=me==='w'?mine:opp,k=me==='w'?opp:mine;
    [['--wc',w],['--bc',k],['--ws',light(w.slice(1))?'#000':'#fff'],['--bs',light(k.slice(1))?'#000':'#fff']].forEach(function(x){b.style.setProperty(x[0],x[1])})}}

function picker(title,key,items,paint){
  var box=document.createElement('div'),grid=document.createElement('div');grid.className='sws';
  box.append(title,grid);
  items.forEach(function(v,i){
    var s=document.createElement('button');s.type='button';s.setAttribute('aria-label',title+' '+(i+1));
    s.style.background=paint(v);s.classList.toggle('on',C[key]===v);
    s.onclick=function(){C[key]=v;try{localStorage.colors=JSON.stringify(C)}catch(e){}
      grid.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===s)});apply()};
    grid.append(s)});
  form.append(box)}
picker('Колір дошки','board',BOARDS,function(v){var p=v.split('-');return 'linear-gradient(135deg,#'+p[0]+' 50%,#'+p[1]+' 50%)'});
picker('Колір моїх фігур (суперник отримає контрастний)','piece',PIECES,function(v){return '#'+v});

function bar(id){var d=document.createElement('div');d.id=id;d.className='pbar';
  d.innerHTML='<div class="who"><span></span><b></b><small></small><span class="df"></span></div><time></time>';return d}
var top=bar('pbTop'),bottom=bar('pbBottom');bw.before(top);bw.after(bottom);

/* дані суперника передаватиме сервер: window.setOpponent({name,rating,cc}) */
var rival=null;
var LEVEL={easy:800,mid:1200,hard:1600,max:2000};
function fill(d,col){
  var mine=col===ME(),name,r,cc='';
  if(mine){name=CFG.name;r=ST.r;cc=CFG.cc}
  else if(rival){name=rival.name;r=rival.rating;cc=rival.cc}
  else if(vsAI){name='Комп’ютер';r=LEVEL[CFG.lv]||1200}
  else{name='Гравець 2';r=1200}
  var flag=d.querySelector('.who span');
  if(flag.dataset.cc!==(cc||'-')){flag.dataset.cc=cc||'-';flag.textContent='';
    if(cc){var im=document.createElement('img');im.src='https://flagcdn.com/w40/'+cc+'.png';im.alt=cc.toUpperCase();flag.append(im)}
    else flag.textContent=mine?'🏳️':'🤖'}
  d.querySelector('b').textContent=name;d.querySelector('small').textContent='('+r+')';
  var diff=0;S.b.forEach(function(q){if(q!==' ')diff+=((q===q.toUpperCase())===(col==='w'))?1:-1});
  d.querySelector('.df').textContent=diff>0?'+'+diff:diff<0?'−'+(-diff):'';
  d.querySelector('time').textContent=CFG.min?fmt(col==='w'?tw:tb):'∞';
  d.classList.toggle('act',S.turn===col)}
function update(){
  if(typeof S==='undefined'||!S)return;
  var low=FLIP?'b':'w';fill(bottom,low);fill(top,low==='w'?'b':'w');apply()}
window.setOpponent=function(o){rival=o;update()};

var draw0=window.onDraw,time0=window.timers;
window.onDraw=function(ck){draw0(ck);update()};
window.timers=function(){time0();update()};
})();
/* ===== Чат у партії: лише з людьми, згорнутий, із лічильником ===== */
;(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var game=$('game'),chat=$('chat'),msgs=$('msgs'),online=$('online');
if(!game||!chat||!msgs||$('cbadge'))return;

document.head.insertAdjacentHTML('beforeend','<style>#game.ai #chat{display:none!important}#game.pvp .side .box:not(#chat),#game.pvp .tac{display:none!important}'+
'#chat{width:calc(100% - 4px);margin:8px 0 0;padding:8px 12px}#chat h3{display:flex;align-items:center;gap:8px;margin:0;cursor:pointer}#chat h3::after{content:"▾";margin-left:auto}#chat.fold h3::after{content:"▴"}#chat.fold>:not(h3){display:none!important}'+
'#cbadge{min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#e0523f;color:#fff;font-size:13px;line-height:22px;text-align:center}'+
'#chat #msgs{max-height:45vh;min-height:140px;overflow-y:scroll;align-content:start;margin:8px 0;padding-right:6px}#msgs::-webkit-scrollbar{width:9px}#msgs::-webkit-scrollbar-thumb{background:var(--gold);border-radius:5px}#msgs::-webkit-scrollbar-track{background:#0006;border-radius:5px}</style>');

var title=chat.querySelector('h3'),badge=document.createElement('b'),count=0;
badge.id='cbadge';badge.hidden=true;title.append(badge);
chat.classList.add('fold');
/* чат стоїть одразу під дошкою і вашим часом */
game.querySelector('.mid').append(chat);

function show(n){count=n;badge.textContent=n;badge.hidden=!n}
title.onclick=function(){
  chat.classList.toggle('fold');
  if(!chat.classList.contains('fold')){show(0);msgs.scrollTop=msgs.scrollHeight}};

new MutationObserver(function(list){
  if(!msgs.children.length){show(0);return}
  if(!chat.classList.contains('fold'))return;
  list.forEach(function(r){r.addedNodes.forEach(function(x){
    if(x.nodeType===1&&x.classList.contains('m')&&!x.classList.contains('me'))show(count+1)})})
}).observe(msgs,{childList:true});

/* поки сервера немає, повідомлення лишаються на телефоні */
var demo=false;
if(!window.sendOut){demo=true;window.sendOut=function(){}}
if(demo){var note=chat.querySelector('.note');if(note)note.textContent='Демо: суперник побачить повідомлення після підключення сервера.'}

function mode(){
  game.classList.toggle('ai',!!vsAI);game.classList.toggle('pvp',!vsAI)}
var draw1=window.onDraw,start1=window.onStart;
window.onDraw=function(ck){draw1(ck);mode()};
window.onStart=function(){start1();chat.classList.add('fold');show(0);mode()};

/* кнопка, щоб спробувати партію з людиною без сервера */
if(online){var b=document.createElement('button'),p=document.createElement('p');
  b.type='button';b.className='gbtn';b.textContent='Спробувати гру вдвох (демо)';p.className='center';p.append(b);online.append(p);
  b.onclick=function(){start(false);
    if(demo)setTimeout(function(){if(!vsAI&&typeof addMsg==='function')addMsg('Привіт! Удачі! (приклад)',false,'uk')},2500)}}
})();
/* ===== Кнопка «Перекласти» в загальному чаті ===== */
;(function(){
'use strict';
var list=document.getElementById('lbList');
if(!list||list.dataset.tr)return;
list.dataset.tr='1';

document.head.insertAdjacentHTML('beforeend','<style>.lbtr{display:block;margin:0 0 6px;color:var(--gold);font-style:normal}.lbtr[hidden]{display:none}</style>');
var L=function(s){return typeof tr==='function'?tr(s):s};

function decorate(){
  list.querySelectorAll('.lbm:not(.me)').forEach(function(m){
    var row=m.querySelector('.lba'),text=m.querySelector('.lbt');
    if(!row||!text||row.querySelector('.trbtn'))return;
    var mine=(typeof CFG!=='undefined'&&CFG.lang)||'uk';
    /* повідомлення вашою мовою перекладати не треба */
    if(mine==='uk'&&/[іїєґ]/i.test(text.textContent))return;
    var b=document.createElement('button'),out=document.createElement('em'),done=false;
    b.type='button';b.className='trbtn';b.textContent=L('Перекласти');
    out.className='lbtr';out.hidden=true;
    b.onclick=function(){
      if(done){out.hidden=!out.hidden;b.textContent=L(out.hidden?'Перекласти':'Сховати переклад');return}
      b.disabled=true;out.hidden=false;out.textContent='…';
      xlate(text.textContent,'').then(function(t){
        if(!t||/DISTINCT LANGUAGES|MYMEMORY WARNING|INVALID/i.test(t))throw 0;
        out.textContent=t;done=true;b.textContent=L('Сховати переклад')
      }).catch(function(){out.textContent=L('Не вдалося перекласти')}).then(function(){b.disabled=false})};
    row.before(out);row.prepend(b)})}

new MutationObserver(decorate).observe(list,{childList:true});
decorate();
})();
/* ===== Фігури з однаковими підніжками, дошка вище, компактні «Друзі» ===== */
;(function(){
'use strict';
var board=document.getElementById('board');
if(!board||document.getElementById('pieceCss'))return;

document.head.insertAdjacentHTML('beforeend','<style>'+
'#game.screen{padding-top:6px}#game .mid{position:relative}#gback{position:absolute;left:4px;top:0;margin:0;z-index:2}#game #status{margin:0 46px 2px;min-height:34px;line-height:34px;font-size:21px}#game .pbar{padding:3px 4px}'+
'#friends.screen{padding-top:10px}#friends>.back{float:left;margin:0 12px 0 0}#friends .rowh{margin:0 0 8px;min-height:34px}#friends .rowh h2{margin:0;line-height:34px}#friends .fbar{clear:both;margin:0 0 8px}#friends #fl{margin-bottom:8px}'+
'#game #board .sq[data-p]{font-size:0!important}#board .sq[data-p]::before{content:"";width:94%;height:94%;background:center/contain no-repeat;pointer-events:none}'+
'</style><style id="pieceCss"></style>');

/* у всіх фігур та сама підніжка */
var BASE='<path d="M9 42v-3q0-3 3-3h21q3 0 3 3v3z"/>';
var SHAPE={
k:'<path d="M21 3h3v4h4v3h-4v6h-3v-6h-4V7h4z"/><path d="M15 36C6 26 8 16 16 16c4 0 6 2 6.5 5 .5-3 2.500-5 6.500-5 8 0 10 10 1 20z"/>',
q:'<path d="M13 36 8 13l8 10 2-14 4.500 13L27 9l2 14 8-10-5 23z"/><circle cx="8" cy="11" r="2.500"/><circle cx="18" cy="7" r="2.500"/><circle cx="27" cy="7" r="2.500"/><circle cx="37" cy="11" r="2.500"/>',
r:'<path d="M14 36l1-19h15l1 19z"/><path d="M11 18V8h6v4h3V8h5v4h3V8h6v10z"/>',
b:'<path d="M17 36l2-10h7l2 10z"/><path d="M22.500 8c9 6 10 13 4 19h-8c-6-6-5-13 4-19z"/><circle cx="22.500" cy="6" r="3"/><path fill="none" d="M22.500 13v8M19 17h7"/>',
n:'<path d="M15 36c0-9 8-10 8-15l-7 4c-4 2-8-2-5-6l8-9 2-6 4 5c9 3 12 13 9 27z"/><circle cx="19" cy="15" r="1"/>',
p:'<path d="M16 36c0-7 4-9 4-15h5c0 6 4 8 4 15z"/><circle cx="22.500" cy="15" r="7"/>'};
var ORDER='kqrbnp';

var last='';
function colours(){
  var cp=board.classList.contains('cp');
  return {w:(cp&&board.style.getPropertyValue('--wc'))||'#fff6e0',b:(cp&&board.style.getPropertyValue('--bc'))||'#140b06'}}
function light(h){h=h.replace('#','');return (parseInt(h.slice(0,2),16)*.3+parseInt(h.slice(2,4),16)*.59+parseInt(h.slice(4),16)*.11)>110}
function css(){
  var c=colours(),key=c.w+c.b;if(key===last)return;last=key;
  var out='';
  ['w','b'].forEach(function(side){
    var fill=c[side],line=light(fill)?'#2a1608':'#f6e3bd';
    for(var i=0;i<ORDER.length;i++){var t=ORDER[i];
      var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" fill="'+fill+'" stroke="'+line+'" stroke-width="1.400" stroke-linejoin="round" stroke-linecap="round">'+SHAPE[t]+BASE+'</svg>';
      out+='#board .sq.p'+side+'[data-p="'+t+'"]::before{background-image:url("data:image/svg+xml,'+encodeURIComponent(svg)+'")}'}});
  document.getElementById('pieceCss').textContent=out}

function mark(){
  board.querySelectorAll('.sq').forEach(function(q){
    var n=(q.textContent.charCodeAt(0)||0)-0x2654;
    if(n>=0&&n<12)q.dataset.p=ORDER[n%6];else delete q.dataset.p});
  css()}
new MutationObserver(mark).observe(board,{childList:true,subtree:true,characterData:true});
new MutationObserver(css).observe(board,{attributes:true,attributeFilter:['style','class']});
mark();
})();
/* ===== Заголовки біля стрілки: «Налаштування» і «Чат»; без обертання дошки ===== */
;(function(){
'use strict';
if(document.getElementById('headCss'))return;
document.head.insertAdjacentHTML('beforeend','<style id="headCss">'+
'#settings.screen,#lobby.screen{position:relative;padding-top:8px}'+
'#settings>.back,#lobby>.back{position:absolute;left:14px;top:8px;margin:0;z-index:2}'+
'#settings>h2,#lobby>h2{margin:0 0 8px;min-height:34px;line-height:34px;text-align:center}'+
'#lobby .lbnote{margin:0 0 6px}#lobby .lblist{max-height:60vh}'+
'</style>');
/* перемикач «Обертати дошку в грі вдвох» прибрано */
var rot=document.getElementById('rot');
if(typeof CFG!=='undefined')CFG.rot=false;
if(rot){rot.checked=false;rot.closest('label').style.display='none'}
})();
/* ===== Заголовки біля стрілки: «Налаштування» і «Чат»; без обертання дошки ===== */
;(function(){
'use strict';
if(document.getElementById('headCss'))return;
document.head.insertAdjacentHTML('beforeend','<style id="headCss">'+
'#settings.screen,#lobby.screen{position:relative;padding-top:8px}'+
'#settings>.back,#lobby>.back{position:absolute;left:14px;top:8px;margin:0;z-index:2}'+
'#settings>h2,#lobby>h2{margin:0 0 8px;min-height:34px;line-height:34px;text-align:center}'+
'#lobby .lbnote{margin:0 0 6px}#lobby .lblist{max-height:60vh}'+
'</style>');
/* перемикач «Обертати дошку в грі вдвох» прибрано */
var rot=document.getElementById('rot');
if(typeof CFG!=='undefined')CFG.rot=false;
if(rot){rot.checked=false;rot.closest('label').style.display='none'}
})();
/* ===== Заголовки біля стрілки: «Налаштування» і «Чат»; без обертання дошки ===== */
;(function(){
'use strict';
if(document.getElementById('headCss'))return;
document.head.insertAdjacentHTML('beforeend','<style id="headCss">'+
'#settings.screen,#lobby.screen{position:relative;padding-top:8px}'+
'#settings>.back,#lobby>.back{position:absolute;left:14px;top:8px;margin:0;z-index:2}'+
'#settings>h2,#lobby>h2{margin:0 0 8px;min-height:34px;line-height:34px;text-align:center}'+
'#lobby .lbnote{margin:0 0 6px}#lobby .lblist{max-height:60vh}'+
'</style>');
/* перемикач «Обертати дошку в грі вдвох» прибрано */
var rot=document.getElementById('rot');
if(typeof CFG!=='undefined')CFG.rot=false;
if(rot){rot.checked=false;rot.closest('label').style.display='none'}
})();
/* ===== Назва кожного меню по центру, в одному рядку зі стрілкою ===== */
;(function(){
'use strict';
if(document.getElementById('titleCss'))return;
var S='section.screen:not(#game)';
document.head.insertAdjacentHTML('beforeend','<style id="titleCss">'+
S+'{position:relative;padding-top:8px}'+
S+'>.back{position:absolute;left:14px;top:8px;margin:0;float:none;z-index:2}'+
S+'>h2,'+S+'>.rowh h2{margin:0 0 8px;min-height:34px;line-height:34px;text-align:center;padding:0 40px;font-size:clamp(19px,6vw,28px)}'+
S+'>.rowh{position:relative;justify-content:center;margin:0;min-height:34px}'+
'#friends #blBtn{position:absolute;right:0;top:2px}'+
'#online .tq{margin-top:0}'+
'</style>');
})();
/* ===== Попередні фігури з однаковою рівною підніжкою ===== */
;(function(){
'use strict';
var board=document.getElementById('board'),src=document.getElementById('pieceCss');
if(!board||!src||document.getElementById('oldPieces'))return;
var st=document.createElement('style');st.id='oldPieces';document.head.append(st);

/* символи тих самих фігур, що були раніше, і яку частину знизу замінити рівною підніжкою */
var CH={k:'\u265A',q:'\u265B',r:'\u265C',b:'\u265D',n:'\u265E',p:'\u265F'};
var CUT={k:.15,q:.15,r:.15,b:.21,n:.15,p:.15};
var FONT='170px "Segoe UI Symbol","Noto Sans Symbols 2","Apple Symbols",serif';

function canvas(){var c=document.createElement('canvas');c.width=c.height=200;return c}
function draw(t,fill){
  var a=canvas(),x=a.getContext('2d',{willReadFrequently:true});
  x.font=FONT;x.textAlign='center';x.textBaseline='middle';x.fillStyle=fill;
  x.fillText(CH[t]+'\uFE0E',100,100);
  /* межі намальованої фігури */
  var d=x.getImageData(0,0,200,200).data,L=200,R=0,T=200,B=0;
  for(var j=0;j<200;j++)for(var i=0;i<200;i++)if(d[(j*200+i)*4+3]>60){if(i<L)L=i;if(i>R)R=i;if(j<T)T=j;if(j>B)B=j}
  return B>T?{a:a,L:L,T:T,w:R-L+1,h:Math.round((B-T+1)*(1-CUT[t]))}:null}
function piece(t,fill,shade){
  var g=draw(t,fill),king=draw('k',fill);if(!g||!king)return '';
  var a=g.a,L=g.L,T=g.T,w=g.w,h=g.h;
  /* один масштаб для всіх, тому пропорції фігур зберігаються */
  var k=Math.min(172/king.h,192/w,172/h);
  var out=canvas(),y=out.getContext('2d'),body=canvas(),z=body.getContext('2d');
  z.drawImage(a,L,T,w,h,100-w*k/2,176-h*k,w*k,h*k);
  /* однакова підніжка для всіх */
  z.fillStyle=fill;z.beginPath();
  z.moveTo(36,194);z.lineTo(36,184);z.quadraticCurveTo(37,175,48,175);z.lineTo(152,175);z.quadraticCurveTo(163,175,164,184);z.lineTo(164,194);z.closePath();z.fill();
  y.shadowColor=shade;y.shadowBlur=7;
  y.drawImage(body,0,0);y.drawImage(body,0,0);
  return out.toDataURL()}

function light(h){h=h.replace('#','');return (parseInt(h.slice(0,2),16)*.3+parseInt(h.slice(2,4),16)*.59+parseInt(h.slice(4),16)*.11)>110}
function build(){
  var cp=board.classList.contains('cp');
  var col={w:(cp&&board.style.getPropertyValue('--wc'))||'#fff6e0',b:(cp&&board.style.getPropertyValue('--bc'))||'#140b06'};
  var out='';
  ['w','b'].forEach(function(side){
    var shade=light(col[side])?'#000000':'#ffe9b8';
    Object.keys(CH).forEach(function(t){
      out+='#game #board .sq.p'+side+'[data-p="'+t+'"]::before{background-image:url("'+piece(t,col[side],shade)+'")}'})});
  st.textContent=out}
new MutationObserver(build).observe(src,{childList:true});
build();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(build);
addEventListener('load',build);
})();
/* ===== «Клан (назва)» у заголовку, все по центру й вище ===== */
;(function(){
'use strict';
var clan=document.getElementById('clan');
if(!clan||document.getElementById('clanCss'))return;
document.head.insertAdjacentHTML('beforeend','<style id="clanCss">'+
'#clan h3{display:none}#clan .note{margin:0 0 6px;text-align:center}#clan .lblist{margin:0 0 8px;min-height:0}#clan .lbbar{margin-top:0}#clan .center{margin:8px 0 0}'+
'</style>');
var title=clan.querySelector('h2'),box=clan.lastElementChild;
function paint(){
  var name=box.querySelector('h3');
  title.textContent=name?'Клан ('+name.textContent+')':'Клан'}
new MutationObserver(paint).observe(box,{childList:true});
paint();
})();
/* ===== Відблиск фігур, як був раніше ===== */
;(function(){
'use strict';
if(document.getElementById('glowCss'))return;
document.head.insertAdjacentHTML('beforeend','<style id="glowCss">'+
'#game #board:not(.cp) .sq.pw[data-p]::before{filter:drop-shadow(0 0 1px #000) drop-shadow(0 0 2px #000)}'+
'#game #board:not(.cp) .sq.pb[data-p]::before{filter:drop-shadow(0 0 2px #ffe9b8aa) drop-shadow(0 0 2px #ffe9b8aa)}'+
'</style>');
})();
