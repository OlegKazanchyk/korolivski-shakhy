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
