// вихід з гри на головну: якщо партія йде, питаємо підтвердження
document.getElementById('gback').onclick=function(){
  var busy=false;try{busy=mlog.length>0&&!over}catch(e){}
  if(!busy||confirm(tr('Вийти в головне меню? Поточна партія не збережеться.')))go('home')};

// правила гри: кнопка «?» справа вгорі
document.getElementById('qbtn').onclick=function(){document.getElementById('rules').hidden=false};

// закриття вікон: хрестик, дотик повз вікно, Esc
document.querySelectorAll('.ovl').forEach(function(o){
  o.addEventListener('click',function(e){
    if(e.target===o||e.target.closest('[data-close]'))o.hidden=true})});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape')document.querySelectorAll('.ovl').forEach(function(o){o.hidden=true})});

// «Гравець vs Комп'ютер»: спершу вибір часу й складності, потім партія починається одразу
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-new]');
  if(!b)return;
  e.preventDefault();e.stopPropagation();
  document.getElementById('lvpick').hidden=false},true);
document.getElementById('lvpick').addEventListener('click',function(e){
  var b=e.target.closest('[data-lv]');
  if(!b)return;
  var v=b.getAttribute('data-lv');
  try{CFG.lv=v}catch(x){}
  var s=document.getElementById('lv');
  if(s){s.value=v;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))}
  this.hidden=true;
  start(true)});

// швидкий вибір часу на партію: картки «Час на партію» у вікні складності та на екрані «Гра онлайн»
(function(){
  var NT={uk:'Без часу',en:'No time limit',pl:'Bez limitu czasu',de:'Ohne Zeitlimit',fr:'Sans limite de temps',es:'Sin límite de tiempo',it:'Senza limite di tempo',pt:'Sem limite de tempo',tr:'Süre sınırı yok',cs:'Bez časového limitu',sk:'Bez časového limitu',ro:'Fără limită de timp',nl:'Geen tijdslimiet',hu:'Időkorlát nélkül',sv:'Ingen tidsgräns',da:'Ingen tidsgrænse',hi:'बिना समय सीमा',zh:'不限时',ja:'時間無制限',fa:'بدون محدودیت زمان',he:'ללא הגבלת זמן'};
  function nt(){var l=(typeof CFG!=='undefined'&&CFG.lang)||'uk';return NT[l]||NT.en}
  function L(s){return typeof tr==='function'?tr(s):s}
  function paint(){
    var m=CFG.min;
    document.querySelectorAll('.tqb button').forEach(function(b){
      var on=(+b.getAttribute('data-tq'))===m;
      b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false')});
    document.querySelectorAll('.tqt').forEach(function(e){e.textContent=m?m+' '+L('хвилин'):nt()});
    document.querySelectorAll('.tqb [data-tq="0"]').forEach(function(b){b.title=nt();b.setAttribute('aria-label',nt())});
    var s=document.getElementById('mn');
    if(s){var o=s.querySelector('option[value="0"]');if(o)o.textContent=nt();s.value=String(m)}}
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-tq]');
    if(b){CFG.min=+b.getAttribute('data-tq');try{save()}catch(x){}}
    setTimeout(paint,0)});
  document.addEventListener('change',function(e){if(e.target.id==='mn')setTimeout(paint,0)});
  addEventListener('load',paint);
  paint();
})();

// політика конфіденційності: видалення даних на цьому пристрої
document.getElementById('wipe').onclick=function(){
  var q='Видалити всі ваші дані на цьому пристрої (ім’я, налаштування, статистику, друзів, збережену гру)?';
  if(!confirm(typeof tr==='function'?tr(q):q))return;
  try{localStorage.clear();sessionStorage.clear()}catch(e){}
  location.reload()};

// «Нова гра»: напис точно по центру під короною
document.head.insertAdjacentHTML('beforeend','<style>.big{position:relative}.big .ar{position:absolute;left:26px;top:50%;transform:translateY(-50%)}</style>');

// значок «Друзі»: троє гравців
document.querySelector('#home [data-go="friends"] i').innerHTML='<svg viewBox="0 0 32 22" width="32" height="22" fill="currentColor" aria-hidden="true" style="display:block;margin:0 auto"><circle cx="16" cy="6" r="5"/><path d="M8 22c0-6 3.5-9 8-9s8 3 8 9z"/><circle cx="5.5" cy="8.5" r="3.5"/><path d="M0 20c0-4.5 2.3-7 5.5-7 1.5 0 2.8.5 3.7 1.5C7.3 16 6.3 18 6.2 20z"/><circle cx="26.5" cy="8.5" r="3.5"/><path d="M32 20c0-4.5-2.3-7-5.5-7-1.5 0-2.8.5-3.7 1.5 1.9 1.500 2.900 3.500 3 5.500z"/></svg>';
// останній хід червоним, перевага з «+» зеленим
document.head.insertAdjacentHTML('beforeend','<style>#game #board .sq.lm{background-image:linear-gradient(#e5393599,#e5393599)}</style>');
document.querySelectorAll('#game .pbar .df').forEach(function(e){
  function paint(){e.style.color=e.textContent.charAt(0)==='+'?'#3ddc6a':''}
  new MutationObserver(paint).observe(e,{childList:true});
  paint();
});
// хрестики закриття: більші й рівно по центру
document.head.insertAdjacentHTML('beforeend','<style>.x{width:40px;height:40px;font-size:0}.x::before,.x::after{content:"";position:absolute;left:50%;top:50%;width:20px;height:3px;border-radius:2px;background:currentColor;transform:translate(-50%,-50%) rotate(45deg)}.x::after{transform:translate(-50%,-50%) rotate(-45deg)}.ovb h2{margin-right:44px}</style>');

// додати друга за нікнеймом (демо: шукає серед прикладів гравців)
(function(){
  var T={uk:['Додати друга за нікнеймом','Нікнейм','Гравця не знайдено'],en:['Add a friend by nickname','Nickname','Player not found'],pl:['Dodaj znajomego po nicku','Nick','Nie znaleziono gracza'],de:['Freund per Nickname hinzufügen','Nickname','Spieler nicht gefunden'],fr:['Ajouter un ami par pseudo','Pseudo','Joueur introuvable'],es:['Añadir amigo por apodo','Apodo','Jugador no encontrado'],it:['Aggiungi amico per nickname','Nickname','Giocatore non trovato'],pt:['Adicionar amigo pela alcunha','Alcunha','Jogador não encontrado'],tr:['Takma adla arkadaş ekle','Takma ad','Oyuncu bulunamadı'],cs:['Přidat přítele podle přezdívky','Přezdívka','Hráč nenalezen'],sk:['Pridať priateľa podľa prezývky','Prezývka','Hráč sa nenašiel'],ro:['Adaugă prieten după poreclă','Poreclă','Jucătorul nu a fost găsit'],nl:['Vriend toevoegen op bijnaam','Bijnaam','Speler niet gevonden'],hu:['Barát hozzáadása becenév alapján','Becenév','A játékos nem található'],sv:['Lägg till vän med smeknamn','Smeknamn','Spelaren hittades inte'],da:['Tilføj ven med kaldenavn','Kaldenavn','Spilleren blev ikke fundet'],hi:['उपनाम से दोस्त जोड़ें','उपनाम','खिलाड़ी नहीं मिला'],zh:['按昵称添加好友','昵称','未找到玩家'],ja:['ニックネームでフレンド追加','ニックネーム','プレイヤーが見つかりません'],fa:['افزودن دوست با نام مستعار','نام مستعار','بازیکن پیدا نشد'],he:['הוספת חבר לפי כינוי','כינוי','השחקן לא נמצא']};
  function t(){return T[CFG.lang||'uk']||T.en}
  var num=document.getElementById('addf'),box=num.closest('.ovb'),head=box.querySelector('h2');
  head.insertAdjacentHTML('beforebegin','<h2></h2><div class="row" style="margin-bottom:14px"><input maxlength="20"><button type="button"></button></div>');
  var row=head.previousElementSibling,title=row.previousElementSibling,inp=row.querySelector('input'),btn=row.querySelector('button');
  function labels(){title.textContent=t()[0];inp.placeholder=t()[1];btn.textContent=num.textContent}
  function toast(s){var d=document.createElement('div');d.className='toast';d.textContent=s;document.body.append(d);setTimeout(function(){d.remove()},2600)}
  function add(){
    var v=inp.value.trim().toLowerCase();if(!v)return;
    var p=window.Social.pool.filter(function(x){return x.n.toLowerCase()===v})[0];
    if(!p||window.Social.isBlocked(p.pid)){toast(t()[2]);return}
    if(FR.indexOf(p.pid)<0){FR.push(p.pid);save()}
    window.fr();inp.value='';document.getElementById('addPanel').hidden=true;
    toast(p.n+': '+tr('додано до друзів'))}
  btn.onclick=add;
  inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();add()}});
  document.getElementById('addBtn').addEventListener('click',labels);
  labels();
})();
