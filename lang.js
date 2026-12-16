const EN={'Головна':'Home','Нова гра':'New game','Рейтинг':'Rating','Друзі':'Friends','Налаштування':'Settings','Звук':'Sound','Чат':'Chat','Королівські шахи':'Royal Chess','Стратегія. Розум. Перемога.':'Strategy. Mind. Victory.','Гравець':'Player','Комп’ютер':'Computer','і статистика':'and statistics','Покажи свій розум у грі!':'Show your mind in the game!','Королівські шахи — це не просто гра, а мистецтво стратегії та логіки.':'Royal Chess is not just a game but the art of strategy and logic.','Грайте з комп’ютером':'Play the computer','Змагайтеся з друзями':'Compete with friends','Вивчайте шахові стратегії':'Learn chess strategies','Повернути хід':'Undo move','Зберегти гру':'Save game','Завантажити':'Load','Білі':'White','Чорні':'Black','білі':'white','чорні':'black','Хід білих':'White to move','Хід чорних':'Black to move',', шах!':', check!','Мат! Перемогли ':'Checkmate! Winner: ','Пат: нічия':'Stalemate: draw','Час вийшов! Перемогли ':'Time is up! Winner: ','Ігрова інформація':'Game info','Захоплені фігури':'Captured pieces','Рівна гра':'Equal game','Білі мають перевагу':'White is ahead','Чорні мають перевагу':'Black is ahead','Ходів ще немає':'No moves yet','Порада:':'Tip:','контроль центру дає перевагу.':'controlling the center gives an advantage.','Рейтинг і статистика':'Rating and statistics','Загальна таблиця гравців з’явиться, коли підключимо сервер. Зараз тут ваші результати в партіях з комп’ютером.':'The global player table will appear once the server is connected. For now these are your results against the computer.','Перемог':'Wins','Нічиїх':'Draws','Поразок':'Losses','Місто не вказано':'City not set','Ваш номер гравця':'Your player number','Поділитися посиланням':'Share link','Додати друга за номером':'Add a friend by number','Додати':'Add','Друзів ще немає':'No friends yet','Чат і голос: незабаром':'Chat and voice: coming soon','Гравці поруч за GPS':'Players nearby by GPS','Голосовий чат':'Voice chat','Потрібен сервер. Незабаром':'Needs a server. Coming soon','Ім’я гравця':'Player name','Місто або село':'City or village','Складність комп’ютера':'Computer level','Легко':'Easy','Складніше':'Harder','Час на партію':'Game time','хвилин':'minutes','Гру збережено':'Game saved','Не вдалося зберегти':'Could not save','Збереженої гри немає':'No saved game','Введіть 8 цифр номера друга':'Enter the friend’s 8-digit number','8 цифр':'8 digits','Мої фігури проти комп’ютера':'My pieces against the computer','Білими':'White','Чорними':'Black','Випадково':'Random','Обертати дошку в грі вдвох':'Rotate board in two-player games','Змінити країну і мову':'Change country and language','Надіслати':'Send','Перекласти':'Translate','Сховати переклад':'Hide translation','Не вдалося перекласти':'Could not translate','Написати повідомлення':'Write a message','Приклад чужою мовою':'Example in another language','Чат працює в онлайн-партії.':'Chat works in online games.'};
const KS=Object.keys(EN).sort((a,b)=>b.length-a.length);
function tr(s){if(!CFG.lang||CFG.lang==='uk')return s;for(const k of KS)s=s.split(k).join(EN[k]);return s}
function trDom(r){r=r||document.body;if(!CFG.lang||CFG.lang==='uk')return;
  const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){const p=n.parentNode;if(/^(SCRIPT|STYLE)$/.test(p.tagName)||p.closest('#msgs'))continue;const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}
  r.querySelectorAll('[placeholder]').forEach(e=>e.placeholder=tr(e.placeholder))}

const CN=[['ua','Україна','uk'],['gb','United Kingdom','en'],['us','United States','en'],['pl','Polska','pl'],['de','Deutschland','de'],['fr','France','fr'],['es','España','es'],['it','Italia','it'],['pt','Portugal','pt'],['tr','Türkiye','tr'],['cz','Česko','cs'],['sk','Slovensko','sk'],['ro','România','ro'],['nl','Nederland','nl'],['hu','Magyarország','hu'],['se','Sverige','sv']];
function pick(){const o=document.createElement('div');o.id='lang';
  o.innerHTML='<div class="lw"><h2>Оберіть країну і мову<br><small>Choose your country and language</small></h2><div class="cg">'+CN.map(c=>'<button data-c="'+c[0]+'" data-l="'+c[2]+'"><img src="https://flagcdn.com/w40/'+c[0]+'.png" alt="" width="32" height="22">'+c[1]+'</button>').join('')+'</div></div>';
  document.body.append(o);
  o.onclick=e=>{const b=e.target.closest('button[data-l]');if(!b)return;const had=CFG.lang;CFG.lang=b.dataset.l;CFG.cc=b.dataset.c;save();
    if(had&&had!==CFG.lang)return location.reload();o.remove();trDom()}}
$('chl').onclick=pick;

async function xlate(t,src){const r=await fetch('https://api.mymemory.translated.net/get?q='+encodeURIComponent(t)+'&langpair='+(src||'Autodetect')+'|'+(CFG.lang||'uk'));
  return (await r.json()).responseData.translatedText}
function addMsg(t,mine,src){const d=document.createElement('div');d.className='m'+(mine?' me':'');
  const s=document.createElement('span');s.textContent=t;d.append(s);
  if(!mine&&src!==CFG.lang){const b=document.createElement('button'),e=document.createElement('em');e.hidden=true;let done=false;
    b.textContent=tr('Перекласти');
    b.onclick=async()=>{if(!done){b.disabled=true;try{e.textContent=await xlate(t,src)}catch(x){e.textContent=tr('Не вдалося перекласти')}b.disabled=false;done=true;e.hidden=false;b.textContent=tr('Сховати переклад');return}
      e.hidden=!e.hidden;b.textContent=tr(e.hidden?'Перекласти':'Сховати переклад')};
    d.append(document.createElement('br'),b,e)}
  $('msgs').append(d);$('msgs').scrollTop=1e9}
window.receiveMsg=addMsg;
$('cdemo').onclick=()=>addMsg(CFG.lang==='pl'?'Gute Partie! Viel Glück!':'Dobra gra! Powodzenia!',false,CFG.lang==='pl'?'de':'pl');
$('csend').onclick=()=>{const v=$('cin').value.trim();if(!v||!window.sendOut)return;addMsg(v,true);window.sendOut(v,CFG.lang);$('cin').value=''};
function showChat(){$('chat').hidden=!CFG.chat;const off=!window.sendOut;$('cin').disabled=off;$('csend').disabled=off}
$('cht').checked=CFG.chat;$('cht').onchange=()=>{CFG.chat=$('cht').checked;save();showChat()};
const _os=onStart;onStart=function(){_os();$('msgs').innerHTML='';showChat()};
showChat();
if(!CFG.lang)pick();else trDom();
