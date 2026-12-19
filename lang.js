/* Переклади: [код, українською, англійською]. Інші мови лежать у файлах lang-xx.js і lang-xx-2.js */
const T=[
['lbnote','Тут шукають суперників для партії та нові шахові знайомства. Поки що це демо на вашому пристрої: живі повідомлення з’являться після підключення сервера.','Here people look for opponents and new chess friends. For now this is a demo on your device: live messages will appear once the server is connected.'],
['lbcancel','Скасувати відповідь','Cancel reply'],
['smileys','Смайли','Emoji'],
['premium','Преміум','Premium'],
['seekgame','Шукаю партію','Looking for a game'],
['sample','приклад','example'],
['reply','Відповісти','Reply'],
['addfriend','Додати в друзі','Add friend'],
['offer','Запропонувати партію','Offer a game'],
['soonmatch','Онлайн-партії з’являться незабаром','Online games are coming soon'],
['soonstk','Преміум-стікери з’являться незабаром','Premium stickers are coming soon'],
['nofriend','Друзів поки не можна додати','Friends cannot be added yet'],
['friendadded','додано до друзів','added to friends'],
['stkcheck','Шах!','Check!'],
['stkmate','Мат!','Mate!'],
['stkgood','Гарний хід!','Nice move!'],
['stkrev','Реванш?','Rematch?'],
['stkbril','Блиск!','Brilliant!'],
['stkpawn','Пішак іде!','Pawn forward!'],
['stkqueen','Королева партії','Queen of the game'],
['trnote','Створіть турнір або долучіться до майбутнього. Поки що це демо на вашому пристрої: справжні турніри з’являться після підключення сервера.','Create a tournament or join an upcoming one. For now this is a demo on your device: real tournaments will appear once the server is connected.'],
['trcreate','Створити турнір','Create tournament'],
['trname','Назва турніру','Tournament name'],
['trcount','Кількість гравців','Number of players'],
['trstart','Початок','Start'],
['create','Створити','Create'],
['cancel','Скасувати','Cancel'],
['trfuture','Майбутні турніри','Upcoming tournaments'],
['reqtitle','Запити в друзі','Friend requests'],
['blname','Чорний список','Blacklist'],
['bl','ЧС','BL'],
['listempty','Список порожній','The list is empty'],
['members','Учасники','Participants'],
['inbl','Гравець у ЧС','Player is blacklisted'],
['reqdup','Запит уже надіслано','Request already sent'],
['reqsent','запит у друзі надіслано','friend request sent'],
['addedbl','додано до ЧС','added to blacklist'],
['accept','Прийняти','Accept'],
['decline','Відхилити','Decline'],
['addbl','Додати в чорний список','Add to blacklist'],
['pending','Очікує відповіді','Awaiting reply'],
['noreq','Запитів немає','No requests'],
['unblock','Розблокувати','Unblock'],
['mytour','Мій турнір','My tournament'],
['leavetour','Вийти з турніру','Leave tournament'],
['nofull','Місць немає','No spots left'],
['jointour','Долучитись','Join'],
['delete','Видалити','Delete'],
['joinedmsg','ви долучились до турніру','you joined the tournament'],
['leftmsg','ви вийшли з турніру','you left the tournament'],
['membersn','Учасників','Participants'],
['avgrating','Середній рейтинг','Average rating'],
['nomembers','Поки що немає учасників','No participants yet'],
['itsyou','Це ви','That’s you'],
['plusfriend','+ Друг','+ Friend'],
['tourmade','турнір створено','tournament created'],
['home','Головна','Home'],
['newgame','Нова гра','New game'],
['rating','Рейтинг','Rating'],
['friends','Друзі','Friends'],
['settings','Налаштування','Settings'],
['sound','Звук','Sound'],
['chat','Чат','Chat'],
['brand','Королівські шахи','Royal Chess'],
['slogan','Стратегія. Розум. Перемога.','Strategy. Mind. Victory.'],
['player','Гравець','Player'],
['computer','Комп’ютер','Computer'],
['andstats','і статистика','and statistics'],
['showmind','Покажи свій розум у грі!','Show your mind in the game!'],
['tagline','Королівські шахи — це не просто гра, а мистецтво стратегії та логіки.','Royal Chess is not just a game but the art of strategy and logic.'],
['playcomp','Грайте з комп’ютером','Play the computer'],
['compete','Змагайтеся з друзями','Compete with friends'],
['learn','Вивчайте шахові стратегії','Learn chess strategies'],
['undo','Повернути хід','Undo move'],
['savegame','Зберегти гру','Save game'],
['load','Завантажити','Load'],
['whiteU','Білі','White'],
['blackU','Чорні','Black'],
['whiteL','білі','white'],
['blackL','чорні','black'],
['whitemove','Хід білих','White to move'],
['blackmove','Хід чорних','Black to move'],
['check',', шах!',', check!'],
['mate','Мат! Перемогли ','Checkmate! Winner: '],
['stalemate','Пат: нічия','Stalemate: draw'],
['timeup','Час вийшов! Перемогли ','Time is up! Winner: '],
['gameinfo','Ігрова інформація','Game info'],
['captured','Захоплені фігури','Captured pieces'],
['equal','Рівна гра','Equal game'],
['whiteahead','Білі мають перевагу','White is ahead'],
['blackahead','Чорні мають перевагу','Black is ahead'],
['nomoves','Ходів ще немає','No moves yet'],
['tip','Порада:','Tip:'],
['tiptext','контроль центру дає перевагу.','controlling the center gives an advantage.'],
['ratingstats','Рейтинг і статистика','Rating and statistics'],
['globaltable','Загальна таблиця гравців з’явиться, коли підключимо сервер. Зараз тут ваші результати в партіях з комп’ютером.','The global player table will appear once the server is connected. For now these are your results against the computer.'],
['wins','Перемог','Wins'],
['draws','Нічиїх','Draws'],
['losses','Поразок','Losses'],
['nocity','Місто не вказано','City not set'],
['yournum','Ваш номер гравця','Your player number'],
['sharelink','Поділитися посиланням','Share link'],
['addbynum','Додати друга за номером','Add a friend by number'],
['add','Додати','Add'],
['nofriends','Друзів ще немає','No friends yet'],
['chatvoice','Чат і голос: незабаром','Chat and voice: coming soon'],
['nearby','Гравці поруч за GPS','Players nearby by GPS'],
['voicechat','Голосовий чат','Voice chat'],
['needserver','Потрібен сервер. Незабаром','Needs a server. Coming soon'],
['pname','Ім’я гравця','Player name'],
['pcity','Місто або село','City or village'],
['complevel','Складність комп’ютера','Computer level'],
['gametime','Час на партію','Game time'],
['minutes','хвилин','minutes'],
['saved','Гру збережено','Game saved'],
['savefail','Не вдалося зберегти','Could not save'],
['nosaved','Збереженої гри немає','No saved game'],
['enter8','Введіть 8 цифр номера друга','Enter the friend’s 8-digit number'],
['digits8','8 цифр','8 digits'],
['mypieces','Мої фігури проти комп’ютера','My pieces against the computer'],
['withwhite','Білими','White'],
['withblack','Чорними','Black'],
['random','Випадково','Random'],
['rotate','Обертати дошку в грі вдвох','Rotate board in two-player games'],
['changelang','Змінити країну і мову','Change country and language'],
['send','Надіслати','Send'],
['translate','Перекласти','Translate'],
['hidetr','Сховати переклад','Hide translation'],
['trfail','Не вдалося перекласти','Could not translate'],
['writemsg','Написати повідомлення','Write a message'],
['exforeign','Приклад чужою мовою','Example in another language'],
['chatonline','Чат працює в онлайн-партії.','Chat works in online games.'],
['playonline','Гра онлайн','Online game'],
['onlinegames','Онлайн-партії','Online games'],
['tournament','Турнір','Tournament'],
['tournaments','Турніри','Tournaments'],
['music','Музика','Music'],
['privacy','Конфіденційність','Privacy'],
['onlinenote','Тут можна буде знайти суперника й грати з ним у реальному часі. А поки що грайте з комп’ютером: плитка «Гравець vs Комп’ютер» на головній.','Here you will be able to find an opponent and play in real time. For now, play the computer: use the “Player vs Computer” tile on the home screen.'],
['radiooff','Радіо вимкнено','Radio is off'],
['country','Країна','Country'],
['station','Назва станції','Station name'],
['search','Знайти','Search'],
['stop','Стоп','Stop'],
['volume','Гучність','Volume'],
['thinking','Комп’ютер думає…','Computer is thinking…'],
['exitconfirm','Вийти в головне меню? Поточна партія не збережеться.','Return to the main menu? The current game will not be saved.'],
['wipeconfirm','Видалити всі ваші дані на цьому пристрої (ім’я, налаштування, статистику, друзів, збережену гру)?','Delete all your data on this device (name, settings, statistics, friends, saved game)?'],
['chooselevel','Оберіть складність','Choose a level'],
['lvEasy','Легкий','Easy'],
['lvMid','Середній','Medium'],
['lvHard','Складний','Hard'],
['lvMax','Надскладний (ШІ)','Super hard (AI)'],
['level','Складність','Level'],
['lvEasyD','Для початківців','For beginners'],
['lvMidD','Помічає найближчі загрози','Spots immediate threats'],
['lvHardD','Думає на кілька ходів уперед','Thinks several moves ahead'],
['lvMaxD','Найсильніший. Хід може тривати кілька секунд','The strongest. A move may take a few seconds'],
['rules','Правила гри','Game rules'],
['loadgame','Завантажити гру','Load game'],
['tohome','На головну','Home'],
['close','Закрити','Close'],
['board','Шахова дошка','Chessboard'],
['goal','Мета','Goal'],
['goaltext','Поставити мат королю суперника: напасти на нього так, щоб він не міг уникнути удару.','Checkmate the opponent’s king: attack it so that it cannot escape capture.'],
['whitefirst','Білі ходять першими, далі ходи чергуються.','White moves first, then players alternate.'],
['howmove','Як ходять фігури','How the pieces move'],
['pawn','Пішак','Pawn'],
['pawntext','вперед на 1 клітинку, з початкової позиції можна на 2.','forward 1 square, or 2 squares from its starting position.'],
['pawncap','Б’є по діагоналі вперед.','Captures diagonally forward.'],
['rook','Тура','Rook'],
['rooktext','по прямих, на будь-яку кількість клітинок.','in straight lines, any number of squares.'],
['bishop','Слон','Bishop'],
['bishoptext','по діагоналях.','diagonally.'],
['queen','Ферзь','Queen'],
['queentext','як тура і слон разом.','like a rook and bishop combined.'],
['knight','Кінь','Knight'],
['knighttext','літерою «Г» (дві клітинки в один бік і одна вбік), єдина фігура, що перестрибує інші.','in an “L” shape (two squares one way and one to the side); the only piece that can jump over others.'],
['king','Король','King'],
['kingtext','на 1 клітинку в будь-який бік. Не можна ставити його під удар.','1 square in any direction. It cannot be placed under attack.'],
['special','Особливі ходи','Special moves'],
['castling','Рокіровка','Castling'],
['castlingtext','король на 2 клітинки до тури, а тура стає поруч із ним.','the king moves 2 squares toward a rook, and the rook lands next to it.'],
['castlingcond','Можлива, якщо король і ця тура ще не ходили, між ними порожньо, король не під шахом і не проходить через клітинку під ударом.','Possible if the king and that rook have not moved, the squares between them are empty, and the king is not in check and does not pass through an attacked square.'],
['enpassant','Взяття на проході','En passant'],
['enpassanttext','якщо пішак суперника пройшов 2 клітинки й став поруч із вашим пішаком, ви можете взяти його одразу наступним ходом, ніби він пройшов 1 клітинку.','if an opponent’s pawn moves 2 squares and lands next to your pawn, you can capture it immediately on your next move as if it had moved 1 square.'],
['promotion','Перетворення пішака','Promotion'],
['promotiontext','дійшовши до останньої горизонталі, пішак стає ферзем (у цьому додатку автоматично).','on reaching the last rank, a pawn becomes a queen (automatic in this app).'],
['endsH','Шах, мат і пат','Check, checkmate and stalemate'],
['checkW','Шах','Check'],
['checktext','королю загрожує удар. Його треба відвести, закрити або побити атакуючу фігуру.','the king is under attack. Move it, block, or capture the attacking piece.'],
['mateW','Мат','Checkmate'],
['matetext','шах, від якого не вберегтися. Партія закінчується перемогою.','a check that cannot be escaped. The game ends in a win.'],
['staleW','Пат','Stalemate'],
['staletext','ходити нічим, а шаху немає. Це нічия.','there is no legal move and no check. It is a draw.'],
['nodraw','Нічия за повторенням ходів і правило 50 ходів у додатку поки не застосовуються.','Draws by repetition and the 50-move rule are not applied in the app yet.'],
['howapp','Як грати в додатку','How to play in the app'],
['howapp1','Торкніться своєї фігури: точки покажуть, куди можна піти, а червона рамка — які фігури можна побити. Потім торкніться клітинки для ходу.','Tap your piece: dots show where it can move, and a red frame shows which pieces can be captured. Then tap a square to move.'],
['howapp2','Кнопки зліва: повернути хід, зберегти й завантажити гру. Стрілка вгорі повертає на головну.','Buttons on the left: undo, save and load a game. The arrow at the top returns to the home screen.'],
['howapp3','Складність комп’ютера обирається перед початком партії: від легкого до надскладного (ШІ). Час на партію змінюється в Налаштуваннях.','The computer level is chosen before the game starts: from easy to super hard (AI). Game time is changed in Settings.'],
['ptitle','Політика конфіденційності','Privacy policy'],
['pdate','Оновлено: 18 грудня 2026','Updated: December 18, 2026'],
['p1h','1. Про додаток','1. About the app'],
['p1a','«Королівські шахи» — безкоштовний веб-додаток для гри в шахи.','Royal Chess is a free web app for playing chess.'],
['p1b','Ми цінуємо вашу приватність і збираємо мінімум даних.','We value your privacy and collect as little data as possible.'],
['p1c','Ми не продаємо ваші дані.','We do not sell your data.'],
['p1d','Питання щодо конфіденційності:','Privacy questions:'],
['pemail','[ВКАЖІТЬ ВАШУ ЕЛЕКТРОННУ ПОШТУ]','[ENTER YOUR EMAIL]'],
['p2h','2. Що зберігається на вашому пристрої','2. What is stored on your device'],
['p2a','У пам’яті вашого браузера зберігаються: ім’я гравця, місто або село, країна й мова, налаштування (складність, час, колір фігур), результати партій, список друзів, ваш 8-значний номер гравця та збережена партія.','Your browser stores: player name, city or village, country and language, settings (level, time, piece color), game results, friends list, your 8-digit player number and a saved game.'],
['p2b','Ці дані лишаються на вашому пристрої й нікуди не передаються: власного сервера в додатка поки немає.','This data stays on your device and is not sent anywhere: the app does not have its own server yet.'],
['p3h','3. Геолокація (GPS)','3. Geolocation (GPS)'],
['p3a','Зараз додаток не використовує ваше місцезнаходження.','The app does not currently use your location.'],
['p3b','Коли з’явиться пошук гравців поруч, додаток попросить доступ до GPS окремо.','When nearby player search appears, the app will ask for GPS access separately.'],
['p3c','Без вашого дозволу місцезнаходження не визначатиметься.','Without your permission, your location will not be determined.'],
['p3d','Дозвіл можна будь-коли вимкнути в налаштуваннях браузера або телефону.','You can turn the permission off at any time in your browser or phone settings.'],
['p3e','Ми не передаватимемо ваше місцезнаходження третім особам, а іншим гравцям показуватимемо лише приблизну відстань, а не точні координати.','We will not share your location with third parties, and other players will see only an approximate distance, not exact coordinates.'],
['p4h','4. Чат і онлайн-партії','4. Chat and online games'],
['p4a','Зараз чат працює лише як демонстрація.','For now the chat works only as a demo.'],
['p4b','Коли з’являться онлайн-партії, ваші повідомлення передаватимуться вибраному співрозмовнику.','When online games appear, your messages will be sent to the chosen opponent.'],
['p4c','Щоб захищати гравців від образ і шахрайства, адміністрація зможе переглядати чат під час розгляду скарг.','To protect players from abuse and cheating, administrators will be able to view the chat when reviewing complaints.'],
['p4d','Ви зможете поскаржитися на гравця й додати його до чорного списку.','You will be able to report a player and add them to a blacklist.'],
['p5h','5. Сторонні сервіси','5. Third-party services'],
['p5a','Під час роботи додаток звертається до сторонніх сервісів, яким при цьому стає видно вашу IP-адресу та тип браузера: Google Fonts (шрифти), cdnjs (бібліотека для QR-коду), каталог радіостанцій і самі радіостанції (розділ «Музика»), а також хостинг GitHub Pages, який може вести технічні журнали відвідувань.','While running, the app contacts third-party services, which can then see your IP address and browser type: Google Fonts (fonts), cdnjs (QR code library), the radio station directory and the radio stations themselves (the “Music” section), and GitHub Pages hosting, which may keep technical visit logs.'],
['p5b','На цих сервісах діють їхні власні політики конфіденційності.','These services have their own privacy policies.'],
['p6h','6. Діти','6. Children'],
['p6a','Ми свідомо не збираємо особисті дані дітей.','We do not knowingly collect personal data from children.'],
['p6b','Для онлайн-функцій діти повинні користуватися додатком за згодою батьків чи опікунів.','For online features, children must use the app with the consent of a parent or guardian.'],
['p7h','7. Ваші права','7. Your rights'],
['p7a','Ви можете в будь-який момент видалити всі дані, збережені на вашому пристрої, кнопкою нижче.','You can delete all data stored on your device at any time with the button below.'],
['p7b','Також ви можете звернутися за вказаною електронною поштою із запитом про доступ до даних, їх виправлення чи видалення.','You can also contact us at the email address provided to request access to, correction of, or deletion of your data.'],
['wipebtn','Видалити мої дані на цьому пристрої','Delete my data on this device'],
['p8h','8. Зміни','8. Changes'],
['p8a','Коли в додатку з’являться нові функції (реєстрація, онлайн-партії, GPS), ця політика буде оновлена, а дата зверху зміниться.','When new features appear in the app (registration, online games, GPS), this policy will be updated and the date at the top will change.']
];
/* довші тексти замінюються першими, щоб короткі слова не ламали речення */
const UKS=T.map(r=>[r[1],r[0]]).sort((a,b)=>b[0].length-a[0].length);
const EN={};T.forEach(r=>{EN[r[0]]=r[2]});
const LANGS={en:EN};
/* файли lang-xx.js і lang-xx-2.js викликають regLang; їхні рядки зливаються, чого бракує, показується англійською */
function regLang(l,d){LANGS[l]=Object.assign({},EN,LANGS[l]||{},d)}
function tr(s){if(!CFG.lang||CFG.lang==='uk')return s;const D=LANGS[CFG.lang]||EN;for(const[k,id]of UKS)s=s.split(k).join(D[id]);return s}
const LOADED={};
function loadLang(l,cb){
  if(!l||l==='uk'||l==='en'||LOADED[l])return cb();
  LOADED[l]=1;let n=2;const done=()=>{if(--n===0)cb()};
  ['','-2'].forEach(x=>{const s=document.createElement('script');s.src='./lang-'+l+x+'.js?v=1';s.onload=done;s.onerror=done;document.head.append(s)})}

/* мови, що пишуться справа наліво (перська, іврит): дошка лишається звичайною, a-h зліва направо */
const RTL=['fa','he'];
function setDir(){const l=CFG.lang||'uk',r=RTL.includes(l);
  document.documentElement.lang=l;document.documentElement.dir=r?'rtl':'ltr';
  let st=document.getElementById('rtlfix');
  if(!st){st=document.createElement('style');st.id='rtlfix';document.head.append(st)}
  st.textContent=r?'.bw,#board,#fk,.rk{direction:ltr}':''}
function trDom(r){setDir();r=r||document.body;if(!CFG.lang||CFG.lang==='uk')return;
  const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){const p=n.parentNode;if(/^(SCRIPT|STYLE)$/.test(p.tagName)||p.closest('#msgs'))continue;const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}
  r.querySelectorAll('[placeholder]').forEach(e=>e.placeholder=tr(e.placeholder));
  r.querySelectorAll('[title],[aria-label]').forEach(e=>{if(e.title)e.title=tr(e.title);const a=e.getAttribute('aria-label');if(a)e.setAttribute('aria-label',tr(a))})}

/* країни: [прапор, назва, мова] */
const CN=[['ua','Україна','uk'],['gb','United Kingdom','en'],['us','United States','en'],['au','Australia','en'],['pl','Polska','pl'],['de','Deutschland','de'],['at','Österreich','de'],['fr','France','fr'],['es','España','es'],['it','Italia','it'],['pt','Portugal','pt'],['tr','Türkiye','tr'],['cz','Česko','cs'],['sk','Slovensko','sk'],['ro','România','ro'],['nl','Nederland','nl'],['hu','Magyarország','hu'],['se','Sverige','sv'],['dk','Danmark','da'],['in','भारत','hi'],['cn','中国','zh'],['jp','日本','ja'],['ir','ایران','fa'],['il','ישראל','he']];
function pick(){const o=document.createElement('div');o.id='lang';
  o.innerHTML='<div class="lw"><h2>Оберіть країну і мову<br><small>Choose your country and language</small></h2><div class="cg">'+CN.map(c=>'<button data-c="'+c[0]+'" data-l="'+c[2]+'"><img src="https://flagcdn.com/w40/'+c[0]+'.png" alt="" width="32" height="22">'+c[1]+'</button>').join('')+'</div></div>';
  document.body.append(o);
  o.onclick=e=>{const b=e.target.closest('button[data-l]');if(!b)return;const had=CFG.lang;CFG.lang=b.dataset.l;CFG.cc=b.dataset.c;save();
    if(had&&had!==CFG.lang)return location.reload();o.remove();loadLang(CFG.lang,trDom)}}
$('chl').onclick=pick;

/* переклад повідомлень у чаті (MyMemory); китайська має код zh-CN */
const LC=x=>x==='zh'?'zh-CN':x;
async function xlate(t,src){const r=await fetch('https://api.mymemory.translated.net/get?q='+encodeURIComponent(t)+'&langpair='+(src?LC(src):'Autodetect')+'|'+LC(CFG.lang||'uk'));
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
function showChat(){$('chat').hidden=false;const off=!window.sendOut;$('cin').disabled=off;$('csend').disabled=off}
const _os=onStart;onStart=function(){_os();$('msgs').innerHTML='';showChat()};
showChat();
if(!CFG.lang)pick();else loadLang(CFG.lang,trDom);
