(function(){
const rowh=document.querySelector('#friends .rowh'),list=document.getElementById('fl');
if(!rowh||!list)return;
const $=id=>document.getElementById(id);
const load=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}};
const keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

document.head.insertAdjacentHTML('beforeend','<style>'+
'#gtabs{flex:1;display:flex;gap:8px;margin:0 52px 0 48px}#gtabs button{flex:1;height:38px;border-radius:10px;border:1px solid var(--gold);background:#3a0a18;color:var(--iv);font-size:19px}'+
'#gtabs button[aria-pressed="true"]{background:var(--gold);color:#2b0912;font-weight:700}#gtabs b{background:#e0463a;color:#fff;border-radius:9px;padding:0 6px;margin-left:5px;font-size:13px}'+
'#friends #fl{display:flex;flex-direction:column}#fl li{order:3}#fl li:has(.dot.free){order:1;box-shadow:0 0 10px #3ddc6288;border-color:#3ddc62}#fl li:has(.dot.busy){order:2}#fl li:has(.dot.off){opacity:.65}'+
'#gvis{display:flex;justify-content:space-between;align-items:center;margin:4px 0 10px}#gvis input{width:24px;height:24px}'+
'#friends.gchat .fbar,#friends.gchat #fl,#friends.gchat .tiles,#friends.gchat #gvis,#friends:not(.gchat) #gc{display:none!important}'+
'#gc{clear:both}#gon{font-size:15px;margin:6px 0}#gmsgs{height:50vh;overflow-y:auto;padding:4px}'+
'.gm{width:fit-content;max-width:82%;margin:8px 0;padding:7px 11px;border-radius:12px;background:#451020;word-break:break-word}.gm small{display:block;color:var(--gold)}.gm.me{margin-left:auto;background:#6b5420}'+
'#gform{display:flex;gap:8px}#gin{flex:1;min-width:0;height:42px;border-radius:10px;border:1px solid var(--gold);background:#22060f;color:var(--iv);padding:0 10px;font-size:17px}#gsend{width:50px;border:0;border-radius:10px;background:var(--gold);color:#2b0912;font-size:20px}'+
'</style>');

const h=rowh.querySelector('h2');
const tabs=document.createElement('div');tabs.id='gtabs';
tabs.innerHTML='<button type="button" id="tChat">Чат<b id="gbadge"></b></button><button type="button" id="tFr">Друзі</button>';
if(h)h.replaceWith(tabs);else rowh.prepend(tabs);

list.insertAdjacentHTML('beforebegin','<label id="gvis">Показувати, що я в мережі<input type="checkbox" id="gvisC"></label>');
$('gvisC').checked=load('rc-vis',false);
$('gvisC').onchange=e=>{keep('rc-vis',e.target.checked);if(window.setPresence)window.setPresence(e.target.checked)};

list.insertAdjacentHTML('afterend','<div id="gc"><div id="gon"></div><div id="gmsgs" aria-live="polite"></div><form id="gform"><input id="gin" maxlength="300" placeholder="Повідомлення…" autocomplete="off"><button id="gsend" aria-label="Надіслати">➤</button></form><p class="note">Демо: повідомлення поки бачите лише ви. Для справжнього чату потрібен сервер.</p></div>');

const demo=[{id:'90000006',n:'Sofia',t:'Хто зіграє на 10 хвилин?'},{id:'90000007',n:'Arjun',t:'Я після цієї партії'}];
const friends=()=>{try{return FR}catch(e){return []}};
let mine=load('rc-gchat',[]),seen=load('rc-gseen',false);
const badge=()=>{const n=seen?0:demo.filter(m=>friends().includes(m.id)).length;$('gbadge').textContent=n;$('gbadge').hidden=!n};

function draw(){
 const box=$('gmsgs');box.textContent='';
 demo.filter(m=>friends().includes(m.id)).concat(mine).forEach(m=>{
  const d=document.createElement('div');d.className='gm'+(m.id?'':' me');
  if(m.id){const s=document.createElement('small');s.textContent=m.n+' (демо)';d.append(s)}
  d.append(m.t);box.append(d)});
 box.scrollTop=box.scrollHeight;
 const on=[...list.querySelectorAll('li.fr1')].filter(li=>li.querySelector('.dot.free,.dot.busy')).map(li=>li.querySelector('b').textContent.split(' · ')[0]);
 $('gon').textContent=on.length?'🟢 Зараз у мережі: '+on.join(', '):'Зараз нікого з друзів немає в мережі'}

function tab(chat){
 $('friends').classList.toggle('gchat',chat);
 $('tChat').setAttribute('aria-pressed',chat);$('tFr').setAttribute('aria-pressed',!chat);
 if(chat){seen=true;keep('rc-gseen',true);draw()}
 badge()}
$('tChat').onclick=()=>tab(true);
$('tFr').onclick=()=>tab(false);
$('gform').onsubmit=e=>{e.preventDefault();const t=$('gin').value.trim();if(!t)return;
 mine=mine.concat({t}).slice(-100);keep('rc-gchat',mine);$('gin').value='';draw()};
new MutationObserver(badge).observe(list,{childList:true});
tab(false);
})();
