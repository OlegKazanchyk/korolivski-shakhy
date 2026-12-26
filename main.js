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

// одне поле: ім'я або номер, гра сама визначає
(function(){
  var T={uk:['Додати друга','Ім’я або номер','Гравця не знайдено'],en:['Add a friend','Name or number','Player not found'],pl:['Dodaj znajomego','Imię lub numer','Nie znaleziono gracza'],de:['Freund hinzufügen','Name oder Nummer','Spieler nicht gefunden'],fr:['Ajouter un ami','Nom ou numéro','Joueur introuvable'],es:['Añadir amigo','Nombre o número','Jugador no encontrado'],it:['Aggiungi amico','Nome o numero','Giocatore non trovato'],pt:['Adicionar amigo','Nome ou número','Jogador não encontrado'],tr:['Arkadaş ekle','Ad veya numara','Oyuncu bulunamadı'],cs:['Přidat přítele','Jméno nebo číslo','Hráč nenalezen'],sk:['Pridať priateľa','Meno alebo číslo','Hráč sa nenašiel'],ro:['Adaugă prieten','Nume sau număr','Jucătorul nu a fost găsit'],nl:['Vriend toevoegen','Naam of nummer','Speler niet gevonden'],hu:['Barát hozzáadása','Név vagy szám','A játékos nem található'],sv:['Lägg till vän','Namn eller nummer','Spelaren hittades inte'],da:['Tilføj ven','Navn eller nummer','Spilleren blev ikke fundet'],hi:['दोस्त जोड़ें','नाम या नंबर','खिलाड़ी नहीं मिला'],zh:['添加好友','昵称或编号','未找到玩家'],ja:['フレンド追加','名前または番号','プレイヤーが見つかりません'],fa:['افزودن دوست','نام یا شماره','بازیکن پیدا نشد'],he:['הוספת חבר','שם או מספר','השחקן לא נמצא']};
  function t(){return T[CFG.lang||'uk']||T.en}
  var inp=document.getElementById('fid'),btn=document.getElementById('addf'),
      panel=document.getElementById('addPanel'),head=panel.querySelector('h2'),old=btn.onclick;
  inp.setAttribute('inputmode','text');inp.maxLength=20;
  function labels(){head.textContent=t()[0];inp.placeholder=t()[1]}
  function toast(s){var d=document.createElement('div');d.className='toast';d.textContent=s;document.body.append(d);setTimeout(function(){d.remove()},2600)}
  btn.onclick=function(){
    var v=inp.value.trim();
    if(!v)return;
    if(/^\d+$/.test(v))return old.call(btn);
    var p=window.Social.pool.filter(function(x){return x.n.toLowerCase()===v.toLowerCase()})[0];
    if(!p||window.Social.isBlocked(p.pid)){toast(t()[2]);return}
    inp.value=p.pid;old.call(btn);
    panel.hidden=true;toast(p.n+': '+tr('додано до друзів'))};
  document.getElementById('addBtn').addEventListener('click',labels);
  labels();
})();

// шестерня: більша, чітка й точно по центру
document.querySelector('header .gear[data-go="settings"]').innerHTML='<svg viewBox="2 2 20 20" width="28" height="28" fill="currentColor" aria-hidden="true" style="display:block;pointer-events:none"><path d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>';
document.head.insertAdjacentHTML('beforeend','<style>header .gear[data-go="settings"]{width:40px;height:40px}</style>');
