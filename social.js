/* Соціальна частина: турніри, запити в друзі з лічильником, чорний список (ЧС).
   Зараз усе працює як демо на пристрої. Коли буде сервер, дані братимуться з нього. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
var L=function(s){return typeof tr==='function'?tr(s):s};
if(!$('trList')||!$('reqList'))return;

var SKEY='rc_social_v1',TKEY='rc_tour_v1';

/* вигадані гравці для прикладу */
var POOL=[
 {pid:'90000001',n:'Олена',cc:'ua',city:'Львів',r:1480},
 {pid:'90000002',n:'Marek',cc:'pl',city:'Kraków',r:1320},
 {pid:'90000003',n:'Hana',cc:'jp',city:'Tokyo',r:1650},
 {pid:'90000004',n:'Deniz',cc:'tr',city:'İzmir',r:1210},
 {pid:'90000005',n:'Lukas',cc:'at',city:'Wien',r:1555},
 {pid:'90000006',n:'Sofia',cc:'es',city:'Valencia',r:1390},
 {pid:'90000007',n:'Arjun',cc:'in',city:'Pune',r:1710},
 {pid:'90000008',n:'Mei',cc:'cn',city:'Shenzhen',r:1830},
 {pid:'90000009',n:'Jonas',cc:'se',city:'Malmö',r:1275},
 {pid:'90000010',n:'Noa',cc:'il',city:'Haifa',r:1490}
];
function byId(id){for(var i=0;i<POOL.length;i++)if(POOL[i].pid===id)return POOL[i];return null}

/* ---------- збереження ---------- */
var st={inc:[],out:[],bl:[],names:{},seeded:0};
try{var s0=JSON.parse(localStorage.getItem(SKEY)||'null');if(s0&&typeof s0==='object')st=Object.assign(st,s0)}catch(e){}
if(!st.names)st.names={};
function saveS(){try{localStorage.setItem(SKEY,JSON.stringify(st))}catch(e){}}
/* при першому запуску показуємо два приклади вхідних запитів, щоб було видно лічильник */
if(!st.seeded){
  st.inc=[Object.assign({},byId('90000006'),{sample:true}),Object.assign({},byId('90000007'),{sample:true})];
  st.seeded=1;saveS()}

var tour={joined:{},mine:[]};
try{var t0=JSON.parse(localStorage.getItem(TKEY)||'null');if(t0&&typeof t0==='object')tour=Object.assign(tour,t0)}catch(e){}
function saveT(){try{localStorage.setItem(TKEY,JSON.stringify(tour))}catch(e){}}

/* ---------- допоміжне ---------- */
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function toast(s){var t=el('div','toast',s);document.body.append(t);setTimeout(function(){t.remove()},2400)}
function flag(cc){if(!cc)return null;var im=document.createElement('img');im.src='https://flagcdn.com/w40/'+cc+'.png';im.alt='';im.width=22;im.height=15;return im}
function nameBox(p,extra){
  var d=el('span','rn');d.append(el('b',null,p.n));
  var sub=[];if(p.city)sub.push(p.city);if(extra)sub.push(extra);
  if(sub.length)d.append(el('small',null,sub.join(' · ')));
  return d}
function fmtDate(ts){
  var lang=(typeof CFG!=='undefined'&&CFG.lang)?CFG.lang:'uk';
  try{return new Date(ts).toLocaleString(lang,{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
  catch(e){return new Date(ts).toLocaleString()}}
function localISO(d){var p=function(x){return String(x).padStart(2,'0')};
  return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes())}
/* дані гравця беруться з ui.js: CFG (ім'я, місто, країна), ID (номер), ST (рейтинг) */
function me(){
  var c=(typeof CFG!=='undefined')?CFG:{};
  return{pid:(typeof ID!=='undefined'&&ID)||'00000000',n:c.name||L('Гравець'),cc:c.cc||'',city:c.city||'',
    r:(typeof ST!=='undefined'&&ST.r>0)?ST.r:1200,me:true}}

/* ---------- друзі, запити, ЧС ---------- */
/* додаємо друга прямо в список друзів із ui.js (FR) і запам'ятовуємо його ім'я */
function addFriendNow(p){
  if(typeof FR==='undefined')return false;
  if(FR.indexOf(p.pid)<0){FR.push(p.pid);try{save()}catch(e){}}
  st.names[p.pid]=p.n;
  var f=$('friends');if(f&&!f.hidden&&typeof fr==='function')fr();
  return true}
function removeFriendNow(pid){
  if(typeof FR==='undefined')return;
  var i=FR.indexOf(pid);if(i>-1){FR.splice(i,1);try{save()}catch(e){}}}

function isBlocked(id){return st.bl.some(function(x){return x.pid===id})}
function badge(){var n=st.inc.length,b=$('friendsBadge');if(!b)return;b.textContent=n>9?'9+':String(n);b.hidden=!n}

function request(p){
  if(!p||!p.pid)return;
  if(isBlocked(p.pid)){toast(L('Гравець у ЧС'));return}
  if(st.inc.some(function(x){return x.pid===p.pid})){accept(p.pid);return}
  if(st.out.some(function(x){return x.pid===p.pid})){toast(L('Запит уже надіслано'));return}
  st.out.push({pid:p.pid,n:p.n,cc:p.cc,city:p.city,sample:!!p.sample});
  saveS();refresh();toast(p.n+': '+L('запит у друзі надіслано'))}
function accept(id){
  var p=st.inc.filter(function(x){return x.pid===id})[0];if(!p)return;
  addFriendNow(p);
  st.inc=st.inc.filter(function(x){return x.pid!==id});
  saveS();refresh();toast(p.n+': '+L('додано до друзів'))}
function decline(id){st.inc=st.inc.filter(function(x){return x.pid!==id});saveS();refresh()}
function block(p){
  if(!p||!p.pid||isBlocked(p.pid))return;
  st.bl.push({pid:p.pid,n:p.n,cc:p.cc,city:p.city});
  st.inc=st.inc.filter(function(x){return x.pid!==p.pid});
  st.out=st.out.filter(function(x){return x.pid!==p.pid});
  removeFriendNow(p.pid);
  saveS();refresh();toast(p.n+': '+L('додано до ЧС'))}
function unblock(id){st.bl=st.bl.filter(function(x){return x.pid!==id});saveS();refresh()}

function renderReq(){
  var ul=$('reqList');ul.innerHTML='';
  st.inc.forEach(function(p){
    var li=el('li'),f=flag(p.cc);if(f)li.append(f);
    li.append(nameBox(p,p.sample?L('приклад'):''));
    var a=el('span','ra');
    var y=el('button','sbtn go',L('Прийняти'));y.onclick=function(){accept(p.pid)};
    var n=el('button','sbtn',L('Відхилити'));n.onclick=function(){decline(p.pid)};
    var b=el('button','sbtn',L('ЧС'));b.title=L('Додати в чорний список');b.onclick=function(){block(p)};
    a.append(y,n,b);li.append(a);ul.append(li)});
  st.out.forEach(function(p){
    var li=el('li'),f=flag(p.cc);if(f)li.append(f);
    li.append(nameBox(p,L('Очікує відповіді')));
    ul.append(li)});
  if(!st.inc.length&&!st.out.length)ul.append(el('li','empty',L('Запитів немає')))}

function renderBl(){
  var ul=$('blList');ul.innerHTML='';
  st.bl.forEach(function(p){
    var li=el('li'),f=flag(p.cc);if(f)li.append(f);
    li.append(nameBox(p,''));
    var a=el('span','ra'),u=el('button','sbtn',L('Розблокувати'));
    u.onclick=function(){unblock(p.pid)};a.append(u);li.append(a);ul.append(li)});
  $('blEmpty').hidden=st.bl.length>0}

/* у списку друзів біля номера показуємо ім'я, якщо воно відоме */
function decorateFriends(){
  document.querySelectorAll('#fl li b').forEach(function(b){
    var id=b.textContent.trim(),n=st.names[id];
    if(n)b.textContent=n+' · '+id})}
if(typeof window.fr==='function'){
  var _fr=window.fr;
  window.fr=function(){var r=_fr.apply(this,arguments);decorateFriends();return r}}

/* ---------- турніри ---------- */
/* приклади турнірів; час рахується від поточного моменту */
function samples(){
  var h=3600000,t=Math.ceil(Date.now()/h)*h;
  return[
    {id:'s1',n:'Blitz Cup',min:5,max:8,at:t+2*h,pl:['90000001','90000002','90000004','90000009','90000006'],sample:true},
    {id:'s2',n:'Weekend Cup',min:10,max:16,at:t+26*h,pl:['90000001','90000003','90000005','90000007','90000008','90000010','90000002','90000009'],sample:true},
    {id:'s3',n:'Night Marathon',min:15,max:32,at:t+50*h,pl:['90000003','90000005','90000007','90000008','90000010','90000006','90000004'],sample:true}]}
function allTours(){return tour.mine.concat(samples())}

function renderTournaments(){
  var box=$('trList');box.innerHTML='';
  allTours().forEach(function(t){
    var joined=!!tour.joined[t.id],n=t.pl.length+(joined?1:0),full=n>=t.max&&!joined;
    var c=el('div','trc'),h=el('div','trh');
    h.append(el('b',null,t.n));
    h.append(el('span','tag',t.sample?L('приклад'):L('Мій турнір')));
    c.append(h);
    c.append(el('div','trm',t.min+' '+L('хвилин')+' · '+n+'/'+t.max+' · '+fmtDate(t.at)));
    var a=el('div','tra');
    var j=el('button','sbtn'+(joined?'':' go')+(full?' off':''),joined?L('Вийти з турніру'):(full?L('Місць немає'):L('Долучитись')));
    j.onclick=function(){toggleJoin(t)};a.append(j);
    var pb=el('button','sbtn',L('Учасники')+' ('+n+')');
    pb.onclick=function(){showPlayers(t)};a.append(pb);
    if(!t.sample){var d=el('button','sbtn',L('Видалити'));d.onclick=function(){delTour(t.id)};a.append(d)}
    c.append(a);box.append(c)})}

function toggleJoin(t){
  if(!tour.joined[t.id]){
    if(t.pl.length>=t.max){toast(L('Місць немає'));return}
    tour.joined[t.id]=true;toast(t.n+': '+L('ви долучились до турніру'))}
  else{delete tour.joined[t.id];toast(t.n+': '+L('ви вийшли з турніру'))}
  saveT();renderTournaments();renderPlayers()}
function delTour(id){
  tour.mine=tour.mine.filter(function(x){return x.id!==id});
  delete tour.joined[id];
  if(curT&&curT.id===id){curT=null;$('trPl').hidden=true}
  saveT();renderTournaments()}

var curT=null;
function showPlayers(t){curT=t;$('trPl').hidden=false;renderPlayers()}
function renderPlayers(){
  if(!curT||$('trPl').hidden)return;
  var t=curT,list=t.pl.map(byId).filter(Boolean);
  if(tour.joined[t.id])list.push(me());
  list.sort(function(a,b){return b.r-a.r});
  var avg=list.length?Math.round(list.reduce(function(s,p){return s+p.r},0)/list.length):0;
  $('trPlT').textContent=t.n;
  $('trPlS').textContent=L('Учасників')+': '+list.length+'/'+t.max+(avg?' · '+L('Середній рейтинг')+': '+avg:'');
  var ul=$('trPlL');ul.innerHTML='';
  if(!list.length){ul.append(el('li','empty',L('Поки що немає учасників')));return}
  list.forEach(function(p){
    var blocked=!p.me&&isBlocked(p.pid);
    var li=el('li',blocked?'blk':null),f=flag(p.cc);if(f)li.append(f);
    li.append(nameBox(p,p.me?L('Це ви'):''));
    li.append(el('span','rtg','★ '+p.r));
    if(!p.me){
      var a=el('span','ra');
      if(blocked){
        var u=el('button','sbtn off',L('ЧС')+' ✓');u.title=L('Розблокувати');
        u.onclick=function(){unblock(p.pid)};a.append(u)}
      else{
        var pending=st.out.some(function(x){return x.pid===p.pid});
        var fb=el('button','sbtn'+(pending?' off':' go'),pending?L('Очікує відповіді'):L('+ Друг'));
        fb.onclick=function(){request(p)};
        var bb=el('button','sbtn',L('ЧС'));bb.title=L('Додати в чорний список');
        bb.onclick=function(){block(p)};
        a.append(fb,bb)}
      li.append(a)}
    ul.append(li)})}

/* форма створення турніру */
$('trNew').onclick=function(){
  var f=$('trForm');f.hidden=!f.hidden;
  if(!f.hidden){var d=new Date(Date.now()+3600000);d.setMinutes(0,0,0);$('trWhen').value=localISO(d);$('trName').focus()}};
$('trCancel').onclick=function(){$('trForm').hidden=true};
$('trOk').onclick=function(){
  var name=$('trName').value.trim()||L('Мій турнір'),at=new Date($('trWhen').value).getTime();
  if(!isFinite(at))at=Date.now()+3600000;
  var t={id:'m'+Date.now(),n:name,min:+$('trMin').value,max:+$('trMax').value,at:at,pl:[]};
  tour.mine.unshift(t);tour.joined[t.id]=true;saveT();
  $('trForm').hidden=true;$('trName').value='';
  renderTournaments();toast(name+': '+L('турнір створено'))};

/* кнопка ЧС у друзях */
$('blBtn').onclick=function(){renderBl();$('blPanel').hidden=false};

function refresh(){
  badge();renderReq();renderBl();renderTournaments();renderPlayers();decorateFriends();
  if(typeof window.lobbyRefresh==='function')window.lobbyRefresh()}

/* при переході на екрани оновлюємо їх, щоб мова вже була готова */
document.addEventListener('click',function(e){
  if(e.target.closest('[data-go="tournament"],[data-go="friends"]'))setTimeout(refresh,0)});

window.Social={request:request,accept:accept,decline:decline,block:block,unblock:unblock,isBlocked:isBlocked,refresh:refresh,pool:POOL,byId:byId};
refresh();
})();
