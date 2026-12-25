(function(){
  const R=document.documentElement,B=document.getElementById('board'),
        K=document.getElementById('rk'),F=document.getElementById('fk'),
        W=document.querySelector('.bw');
  let S=0,C=0;
  function size(){
    const w=innerWidth,h=innerHeight;
    S=Math.floor(w>900?Math.min(w*.52,h-170,640):Math.min(w-84,640));
    S=S-(S-10)%8;
    C=(S-10)/8;
    R.style.setProperty('--sz',S+'px');
    R.style.setProperty('--cell',C+'px');
    W.style.cssText='display:grid;grid-template-columns:22px '+S+'px 22px;width:'+(S+44)+'px;margin:0 auto';
    B.style.cssText='display:grid;box-sizing:border-box;overflow:hidden;width:'+S+'px;height:'+S+'px;grid-template-columns:repeat(8,'+C+'px);grid-template-rows:repeat(8,'+C+'px)';
    K.style.cssText='display:grid;height:'+S+'px;padding:5px 0;grid-template-rows:repeat(8,'+C+'px)';
    F.style.cssText='grid-column:2;display:grid;padding:0 5px;grid-template-columns:repeat(8,'+C+'px)';
    cells()}
  function cells(){
    B.querySelectorAll('.sq').forEach(q=>{
      q.style.width=C+'px';q.style.height=C+'px';q.style.minHeight='0';
      q.style.overflow='hidden';q.style.fontSize=(C*.74)+'px'})}
  new MutationObserver(cells).observe(B,{childList:true});
  addEventListener('resize',size);
  addEventListener('orientationchange',size);
  size();
})();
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
