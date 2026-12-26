/* Соціальна частина: друзі (меню друга, мій QR-код, сканування камерою), запити,
   чорний список (ЧС), турніри. Зараз усе працює як демо на пристрої.
   Коли буде сервер, дані братимуться з нього. */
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

/* ---------- тексти нових кнопок різними мовами ---------- */
var FT={
 uk:{qm:'Мій QR-код',qs:'Сканувати QR-код',sh:'Наведіть камеру на QR-код друга',cf:'Не вдалося увімкнути камеру',sb:'Це не код друга',rm:'Видалити з друзів',rq:'Видалити цього друга?',dm:'Особисті повідомлення з’являться після підключення сервера'},
 en:{qm:'My QR code',qs:'Scan QR code',sh:'Point the camera at your friend’s QR code',cf:'Could not turn on the camera',sb:'This is not a friend’s code',rm:'Remove from friends',rq:'Remove this friend?',dm:'Private messages will appear once the server is connected'},
 pl:{qm:'Mój kod QR',qs:'Skanuj kod QR',sh:'Skieruj aparat na kod QR znajomego',cf:'Nie udało się włączyć aparatu',sb:'To nie jest kod znajomego',rm:'Usuń ze znajomych',rq:'Usunąć tego znajomego?',dm:'Wiadomości prywatne pojawią się po podłączeniu serwera'},
 de:{qm:'Mein QR-Code',qs:'QR-Code scannen',sh:'Richten Sie die Kamera auf den QR-Code Ihres Freundes',cf:'Kamera konnte nicht gestartet werden',sb:'Das ist kein Freundescode',rm:'Aus Freunden entfernen',rq:'Diesen Freund entfernen?',dm:'Private Nachrichten erscheinen, sobald der Server angebunden ist'},
 fr:{qm:'Mon code QR',qs:'Scanner un code QR',sh:'Dirigez la caméra vers le code QR de votre ami',cf:'Impossible d’activer la caméra',sb:'Ce n’est pas un code d’ami',rm:'Retirer des amis',rq:'Retirer cet ami ?',dm:'Les messages privés apparaîtront une fois le serveur connecté'},
 es:{qm:'Mi código QR',qs:'Escanear código QR',sh:'Apunta la cámara al código QR de tu amigo',cf:'No se pudo activar la cámara',sb:'Este no es un código de amigo',rm:'Eliminar de amigos',rq:'¿Eliminar a este amigo?',dm:'Los mensajes privados aparecerán cuando se conecte el servidor'},
 it:{qm:'Il mio codice QR',qs:'Scansiona codice QR',sh:'Inquadra il codice QR del tuo amico',cf:'Impossibile attivare la fotocamera',sb:'Questo non è un codice amico',rm:'Rimuovi dagli amici',rq:'Rimuovere questo amico?',dm:'I messaggi privati appariranno quando il server sarà collegato'},
 pt:{qm:'O meu código QR',qs:'Ler código QR',sh:'Aponte a câmara para o código QR do seu amigo',cf:'Não foi possível ativar a câmara',sb:'Este não é um código de amigo',rm:'Remover dos amigos',rq:'Remover este amigo?',dm:'As mensagens privadas aparecerão quando o servidor estiver ligado'},
 tr:{qm:'QR kodum',qs:'QR kodu tara',sh:'Kamerayı arkadaşının QR koduna tut',cf:'Kamera açılamadı',sb:'Bu bir arkadaş kodu değil',rm:'Arkadaşlardan çıkar',rq:'Bu arkadaş çıkarılsın mı?',dm:'Özel mesajlar sunucu bağlandığında görünecek'},
 cs:{qm:'Můj QR kód',qs:'Skenovat QR kód',sh:'Namiřte fotoaparát na QR kód přítele',cf:'Fotoaparát se nepodařilo zapnout',sb:'Toto není kód přítele',rm:'Odebrat z přátel',rq:'Odebrat tohoto přítele?',dm:'Soukromé zprávy se objeví po připojení serveru'},
 sk:{qm:'Môj QR kód',qs:'Skenovať QR kód',sh:'Namierte fotoaparát na QR kód priateľa',cf:'Fotoaparát sa nepodarilo zapnúť',sb:'Toto nie je kód priateľa',rm:'Odstrániť z priateľov',rq:'Odstrániť tohto priateľa?',dm:'Súkromné správy sa objavia po pripojení servera'},
 ro:{qm:'Codul meu QR',qs:'Scanează cod QR',sh:'Îndreaptă camera spre codul QR al prietenului',cf:'Camera nu a putut fi pornită',sb:'Acesta nu este un cod de prieten',rm:'Elimină din prieteni',rq:'Elimini acest prieten?',dm:'Mesajele private vor apărea după conectarea serverului'},
 nl:{qm:'Mijn QR-code',qs:'QR-code scannen',sh:'Richt de camera op de QR-code van je vriend',cf:'Camera kon niet worden ingeschakeld',sb:'Dit is geen vriendencode',rm:'Uit vrienden verwijderen',rq:'Deze vriend verwijderen?',dm:'Privéberichten verschijnen zodra de server is gekoppeld'},
 hu:{qm:'Az én QR-kódom',qs:'QR-kód beolvasása',sh:'Irányítsd a kamerát a barátod QR-kódjára',cf:'Nem sikerült bekapcsolni a kamerát',sb:'Ez nem barátkód',rm:'Eltávolítás a barátok közül',rq:'Eltávolítod ezt a barátot?',dm:'A privát üzenetek a szerver csatlakoztatása után jelennek meg'},
 sv:{qm:'Min QR-kod',qs:'Skanna QR-kod',sh:'Rikta kameran mot din väns QR-kod',cf:'Det gick inte att starta kameran',sb:'Det här är ingen vänkod',rm:'Ta bort från vänner',rq:'Ta bort den här vännen?',dm:'Privata meddelanden visas när servern är ansluten'},
 da:{qm:'Min QR-kode',qs:'Scan QR-kode',sh:'Ret kameraet mod din vens QR-kode',cf:'Kameraet kunne ikke tændes',sb:'Det er ikke en vennekode',rm:'Fjern fra venner',rq:'Fjern denne ven?',dm:'Private beskeder vises, når serveren er forbundet'},
 hi:{qm:'मेरा QR कोड',qs:'QR कोड स्कैन करें',sh:'कैमरा दोस्त के QR कोड की ओर करें',cf:'कैमरा चालू नहीं हो सका',sb:'यह दोस्त का कोड नहीं है',rm:'दोस्तों से हटाएँ',rq:'इस दोस्त को हटाएँ?',dm:'सर्वर जुड़ने पर निजी संदेश दिखेंगे'},
 zh:{qm:'我的二维码',qs:'扫描二维码',sh:'请将摄像头对准好友的二维码',cf:'无法打开摄像头',sb:'这不是好友的二维码',rm:'从好友中删除',rq:'删除这位好友吗？',dm:'服务器连接后将出现私信'},
 ja:{qm:'マイQRコード',qs:'QRコードを読み取る',sh:'フレンドのQRコードにカメラを向けてください',cf:'カメラを起動できませんでした',sb:'フレンドのコードではありません',rm:'フレンドから削除',rq:'このフレンドを削除しますか？',dm:'サーバーに接続されると個人メッセージが使えます'},
 fa:{qm:'کد QR من',qs:'اسکن کد QR',sh:'دوربین را به سمت کد QR دوستتان بگیرید',cf:'روشن کردن دوربین ممکن نشد',sb:'این کد یک دوست نیست',rm:'حذف از دوستان',rq:'این دوست حذف شود؟',dm:'پیام‌های خصوصی پس از اتصال سرور نمایش داده می‌شوند'},
 he:{qm:'קוד ה-QR שלי',qs:'סריקת קוד QR',sh:'כוונו את המצלמה אל קוד ה-QR של החבר',cf:'לא ניתן להפעיל את המצלמה',sb:'זה לא קוד של חבר',rm:'הסרה מהחברים',rq:'להסיר את החבר הזה?',dm:'הודעות פרטיות יופיעו לאחר חיבור השרת'}
};
function ft(k){var l=(typeof CFG!=='undefined'&&CFG.lang)||'uk';return(FT[l]&&FT[l][k])||FT.en[k]}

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
function toast(s){var t=el('div','toast',s);document.body.append(t);setTimeout(function(){t.remove()},2600)}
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
function myId(){return(typeof ID!=='undefined'&&ID)||''}

/* ---------- друзі: список, дії, меню ---------- */
function nameOf(id){return st.names[id]||(byId(id)||{}).n||''}
/* додаємо друга прямо в список друзів із ui.js (FR) і запам'ятовуємо його ім'я */
function addFriendNow(p){
  if(typeof FR==='undefined')return false;
  if(FR.indexOf(p.pid)<0){FR.push(p.pid);try{save()}catch(e){}}
  if(p.n)st.names[p.pid]=p.n;
  saveS();reloadFriends();
  return true}
function removeFriendNow(pid){
  if(typeof FR==='undefined')return;
  var i=FR.indexOf(pid);if(i>-1){FR.splice(i,1);try{save()}catch(e){}}}
function reloadFriends(){
  if(typeof window.fr==='function')window.fr();else decorateFriends()}
/* у списку друзів показуємо ім'я та номер, рядок стає натискним */
function decorateFriends(){
  document.querySelectorAll('#fl li').forEach(function(li){
    var b=li.querySelector('b');if(!b)return;
    var m=b.textContent.trim().match(/(\d{8})\s*$/);if(!m)return;
    var id=m[1],n=nameOf(id);
    b.textContent=(n||L('Гравець'))+' · '+id;
    li.classList.add('fr1');li.dataset.pid=id})}
if(typeof window.fr==='function'){
  var _fr=window.fr;
  window.fr=function(){var r=_fr.apply(this,arguments);decorateFriends();return r}}

var curF=null;
function openMenu(id){
  curF=id;
  $('fmName').textContent=(nameOf(id)||L('Гравець'))+' · '+id;
  $('fmMsgT').textContent=L('Написати повідомлення');
  $('fmDelT').textContent=ft('rm');
  $('fmBlT').textContent=L('Додати в чорний список');
  $('fmenu').hidden=false}
$('fl').addEventListener('click',function(e){
  var li=e.target.closest('li.fr1');if(li)openMenu(li.dataset.pid)});
/* написати повідомлення: відкриваємо чат із ім'ям друга (особисті листи будуть із сервером) */
$('fmMsg').onclick=function(){
  var id=curF;$('fmenu').hidden=true;if(!id)return;
  var n=nameOf(id)||id;
  if(typeof go==='function')go('lobby');
  setTimeout(function(){var i=$('lbIn');if(i){i.value='@'+n+' ';i.focus()}toast(ft('dm'))},60)};
$('fmDel').onclick=function(){
  var id=curF;if(!id)return;
  if(!confirm(ft('rq')))return;
  $('fmenu').hidden=true;removeFriendNow(id);reloadFriends()};
/* чорний список: гравець зникає з друзів, чату й турнірів, доки його не розблокують */
$('fmBl').onclick=function(){
  var id=curF;if(!id)return;$('fmenu').hidden=true;
  var p=byId(id)||{};
  block({pid:id,n:nameOf(id)||p.n||id,cc:p.cc,city:p.city});
  reloadFriends()};

/* ---------- запити, чорний список ---------- */
function isBlocked(id){return st.bl.some(function(x){return x.pid===id})}
function badge(){
  var n=st.inc.length,t=n>9?'9+':String(n);
  var b=$('friendsBadge');if(b){b.textContent=t;b.hidden=!n}
  var r=$('reqBadge');if(r){r.textContent=t;r.hidden=!n}}

function request(p){
  if(!p||!p.pid)return;
  if(isBlocked(p.pid)){toast(L('Гравець у ЧС'));return}
  if(st.inc.some(function(x){return x.pid===p.pid})){accept(p.pid);return}
  if(st.out.some(function(x){return x.pid===p.pid})){toast(L('Запит уже надіслано'));return}
  st.out.push({pid:p.pid,n:p.n,cc:p.cc,city:p.city,sample:!!p.sample});
  saveS();refresh();toast(p.n+': '+L('запит у друзі надіслано'))}
function accept(id){
  var p=st.inc.filter(function(x){return x.pid===id})[0];if(!p)return;
  st.inc=st.inc.filter(function(x){return x.pid!==id});
  addFriendNow(p);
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

/* ---------- верхні кнопки на екрані «Друзі» ---------- */
$('reqBtn').onclick=function(){renderReq();$('reqPanel').hidden=false};
$('addBtn').onclick=function(){$('addPanel').hidden=false;setTimeout(function(){$('fid').focus()},60)};
$('blBtn').onclick=function(){renderBl();$('blPanel').hidden=false};

/* додати за номером: кнопка «Додати» з ui.js, а після успіху закриваємо вікно */
var addPre='';
$('addf').addEventListener('click',function(){addPre=($('fid').value||'').trim()},true);
$('addf').addEventListener('click',function(){
  setTimeout(function(){
    if(/^\d{8}$/.test(addPre)&&$('fid').value===''){
      $('addPanel').hidden=true;decorateFriends();toast(addPre+': '+L('додано до друзів'))}},0)});
$('fid').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();$('addf').click()}});

/* мій QR-код: збільшений, із номером і кнопкою «Поділитися» */
$('qrBtn').onclick=function(){
  $('qrTitle').textContent=ft('qm');
  $('myid').textContent=myId();
  var box=$('qr2');box.innerHTML='';
  try{new QRCode(box,{text:link(),width:240,height:240})}catch(e){box.textContent=myId()}
  $('qrPanel').hidden=false};

/* сканування QR-коду друга камерою */
var stream=null,scanOn=false,det=null,cv=document.createElement('canvas');
function parseFriend(t){
  t=String(t||'');
  var m=t.match(/[?&]friend=(\d{8})/)||t.match(/^\s*(\d{8})\s*$/);
  return m?m[1]:null}
function stopScan(){
  scanOn=false;
  if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}
  var v=$('scanVid');if(v){try{v.pause()}catch(e){}v.srcObject=null}}
function startScan(){
  $('scanTitle').textContent=ft('qs');$('scanHint').textContent=ft('sh');
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){toast(ft('cf'));return}
  $('scanPanel').hidden=false;
  navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false}).then(function(s){
    if($('scanPanel').hidden){s.getTracks().forEach(function(t){t.stop()});return}
    stream=s;var v=$('scanVid');v.srcObject=s;
    var pl=v.play();if(pl&&pl.catch)pl.catch(function(){});
    try{det=('BarcodeDetector' in window)?new BarcodeDetector({formats:['qr_code']}):null}catch(e){det=null}
    scanOn=true;tick()
  }).catch(function(){$('scanPanel').hidden=true;toast(ft('cf'))})}
function tick(){
  if(!scanOn)return;
  var v=$('scanVid');
  if(!v.videoWidth){setTimeout(tick,150);return}
  var next=function(){setTimeout(tick,160)};
  if(det){
    det.detect(v).then(function(r){if(r&&r.length)found(r[0].rawValue);else next()}).catch(function(){det=null;next()})}
  else if(window.jsQR){
    var w=Math.min(480,v.videoWidth),h=Math.round(v.videoHeight*w/v.videoWidth);
    cv.width=w;cv.height=h;
    var cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(v,0,0,w,h);
    var d=cx.getImageData(0,0,w,h),c=window.jsQR(d.data,w,h);
    if(c&&c.data)found(c.data);else next()}
  else next()}
function found(txt){
  var id=parseFriend(txt);
  if(!id||id===myId()){toast(ft('sb'));setTimeout(tick,1000);return}
  scanOn=false;$('scanPanel').hidden=true;
  if(typeof FR!=='undefined'&&FR.indexOf(id)<0){FR.push(id);try{save()}catch(e){}}
  reloadFriends();toast(id+': '+L('додано до друзів'))}
$('scanBtn').onclick=startScan;
new MutationObserver(function(){if($('scanPanel').hidden)stopScan()}).observe($('scanPanel'),{attributes:true,attributeFilter:['hidden']});

/* підписи значків (залежать від мови) */
function labels(){
  var t=function(id,s){var e=$(id);if(e){e.title=s;e.setAttribute('aria-label',s)}};
  t('qrBtn',ft('qm'));t('scanBtn',ft('qs'));
  t('addBtn',L('Додати друга за номером'));t('blBtn',L('Чорний список'))}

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
  var t=curT;
  /* гравці з чорного списку зникають зі списку учасників */
  var list=t.pl.map(byId).filter(function(p){return p&&!isBlocked(p.pid)});
  if(tour.joined[t.id])list.push(me());
  list.sort(function(a,b){return b.r-a.r});
  var avg=list.length?Math.round(list.reduce(function(s,p){return s+p.r},0)/list.length):0;
  $('trPlT').textContent=t.n;
  $('trPlS').textContent=L('Учасників')+': '+list.length+'/'+t.max+(avg?' · '+L('Середній рейтинг')+': '+avg:'');
  var ul=$('trPlL');ul.innerHTML='';
  if(!list.length){ul.append(el('li','empty',L('Поки що немає учасників')));return}
  list.forEach(function(p){
    var li=el('li'),f=flag(p.cc);if(f)li.append(f);
    li.append(nameBox(p,p.me?L('Це ви'):''));
    li.append(el('span','rtg','★ '+p.r));
    if(!p.me){
      var a=el('span','ra');
      var pending=st.out.some(function(x){return x.pid===p.pid});
      var fb=el('button','sbtn'+(pending?' off':' go'),pending?L('Очікує відповіді'):L('+ Друг'));
      fb.onclick=function(){request(p)};
      var bb=el('button','sbtn',L('ЧС'));bb.title=L('Додати в чорний список');
      bb.onclick=function(){block(p)};
      a.append(fb,bb);li.append(a)}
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

function refresh(){
  badge();renderReq();renderBl();renderTournaments();renderPlayers();decorateFriends();labels();
  if(typeof window.lobbyRefresh==='function')window.lobbyRefresh()}

/* при переході на екрани оновлюємо їх, щоб мова вже була готова */
document.addEventListener('click',function(e){
  if(e.target.closest('[data-go="tournament"],[data-go="friends"]'))setTimeout(refresh,0)});
addEventListener('load',function(){labels();decorateFriends()});

window.Social={request:request,accept:accept,decline:decline,block:block,unblock:unblock,isBlocked:isBlocked,refresh:refresh,pool:POOL,byId:byId};
refresh();
})();
