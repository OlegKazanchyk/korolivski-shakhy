(function(){
  const $=id=>document.getElementById(id);
  if(!$('music'))return;
  const HOSTS=['https://de1.api.radio-browser.info','https://at1.api.radio-browser.info','https://nl1.api.radio-browser.info'];
  const FALL=['UA','PL','DE','GB','US','FR','ES','IT','PT','TR','CZ','SK','RO','NL','HU','SE','JP','BR','CA','AU'];

  /* тексти радіо: nf не знайдено, cnt кількість станцій, pk підказка, ld завантаження, fl помилка, cn підключення, bf буферизація, bd станція не відповідає */
  const RS={
    uk:{nf:'Нічого не знайдено. Спробуйте іншу країну чи назву.',cnt:'Станцій: ',pk:'Оберіть, щоб слухати.',ld:'Завантаження…',fl:'Не вдалося завантажити станції. Перевірте інтернет.',cn:'Підключення…',bf:'Буферизація…',bd:'Ця станція не відповідає. Оберіть іншу.'},
    en:{nf:'Nothing found. Try another country or name.',cnt:'Stations: ',pk:'Pick one to listen.',ld:'Loading…',fl:'Could not load stations. Check your internet connection.',cn:'Connecting…',bf:'Buffering…',bd:'This station is not responding. Pick another one.'},
    pl:{nf:'Nic nie znaleziono. Spróbuj innego kraju lub nazwy.',cnt:'Stacji: ',pk:'Wybierz, aby słuchać.',ld:'Ładowanie…',fl:'Nie udało się załadować stacji. Sprawdź połączenie z internetem.',cn:'Łączenie…',bf:'Buforowanie…',bd:'Ta stacja nie odpowiada. Wybierz inną.'},
    de:{nf:'Nichts gefunden. Versuchen Sie ein anderes Land oder einen anderen Namen.',cnt:'Sender: ',pk:'Wählen Sie einen zum Hören aus.',ld:'Wird geladen…',fl:'Sender konnten nicht geladen werden. Prüfen Sie Ihre Internetverbindung.',cn:'Verbindung wird hergestellt…',bf:'Puffern…',bd:'Dieser Sender antwortet nicht. Wählen Sie einen anderen.'},
    fr:{nf:'Rien trouvé. Essayez un autre pays ou un autre nom.',cnt:'Stations : ',pk:'Choisissez-en une pour écouter.',ld:'Chargement…',fl:'Impossible de charger les stations. Vérifiez votre connexion Internet.',cn:'Connexion…',bf:'Mise en mémoire tampon…',bd:'Cette station ne répond pas. Choisissez-en une autre.'},
    es:{nf:'No se encontró nada. Prueba con otro país u otro nombre.',cnt:'Emisoras: ',pk:'Elige una para escuchar.',ld:'Cargando…',fl:'No se pudieron cargar las emisoras. Comprueba tu conexión a internet.',cn:'Conectando…',bf:'Almacenando en búfer…',bd:'Esta emisora no responde. Elige otra.'},
    it:{nf:'Nessun risultato. Prova un altro paese o un altro nome.',cnt:'Stazioni: ',pk:'Scegline una per ascoltare.',ld:'Caricamento…',fl:'Impossibile caricare le stazioni. Controlla la connessione a internet.',cn:'Connessione…',bf:'Buffering…',bd:'Questa stazione non risponde. Scegline un’altra.'},
    pt:{nf:'Nada encontrado. Experimente outro país ou nome.',cnt:'Estações: ',pk:'Escolha uma para ouvir.',ld:'A carregar…',fl:'Não foi possível carregar as estações. Verifique a ligação à internet.',cn:'A ligar…',bf:'A carregar buffer…',bd:'Esta estação não responde. Escolha outra.'},
    tr:{nf:'Hiçbir şey bulunamadı. Başka bir ülke veya ad deneyin.',cnt:'İstasyon: ',pk:'Dinlemek için birini seçin.',ld:'Yükleniyor…',fl:'İstasyonlar yüklenemedi. İnternet bağlantınızı kontrol edin.',cn:'Bağlanıyor…',bf:'Arabelleğe alınıyor…',bd:'Bu istasyon yanıt vermiyor. Başka birini seçin.'},
    cs:{nf:'Nic nenalezeno. Zkuste jinou zemi nebo název.',cnt:'Stanic: ',pk:'Vyberte stanici k poslechu.',ld:'Načítání…',fl:'Stanice se nepodařilo načíst. Zkontrolujte připojení k internetu.',cn:'Připojování…',bf:'Ukládání do vyrovnávací paměti…',bd:'Tato stanice neodpovídá. Vyberte jinou.'},
    sk:{nf:'Nič sa nenašlo. Skúste inú krajinu alebo názov.',cnt:'Staníc: ',pk:'Vyberte stanicu na počúvanie.',ld:'Načítava sa…',fl:'Stanice sa nepodarilo načítať. Skontrolujte pripojenie na internet.',cn:'Pripája sa…',bf:'Ukladá sa do vyrovnávacej pamäte…',bd:'Táto stanica neodpovedá. Vyberte inú.'},
    ro:{nf:'Nu s-a găsit nimic. Încearcă altă țară sau alt nume.',cnt:'Posturi: ',pk:'Alege unul pentru a asculta.',ld:'Se încarcă…',fl:'Nu s-au putut încărca posturile. Verifică conexiunea la internet.',cn:'Se conectează…',bf:'Se încarcă în buffer…',bd:'Acest post nu răspunde. Alege altul.'},
    nl:{nf:'Niets gevonden. Probeer een ander land of een andere naam.',cnt:'Zenders: ',pk:'Kies er een om te luisteren.',ld:'Laden…',fl:'Zenders konden niet worden geladen. Controleer je internetverbinding.',cn:'Verbinden…',bf:'Bufferen…',bd:'Deze zender reageert niet. Kies een andere.'},
    hu:{nf:'Nincs találat. Próbálj ki egy másik országot vagy nevet.',cnt:'Állomások: ',pk:'Válassz egyet a hallgatáshoz.',ld:'Betöltés…',fl:'Az állomásokat nem sikerült betölteni. Ellenőrizd az internetkapcsolatot.',cn:'Csatlakozás…',bf:'Pufferelés…',bd:'Ez az állomás nem válaszol. Válassz másikat.'},
    sv:{nf:'Inget hittades. Prova ett annat land eller namn.',cnt:'Stationer: ',pk:'Välj en för att lyssna.',ld:'Laddar…',fl:'Det gick inte att ladda stationer. Kontrollera din internetanslutning.',cn:'Ansluter…',bf:'Buffrar…',bd:'Den här stationen svarar inte. Välj en annan.'},
    da:{nf:'Intet fundet. Prøv et andet land eller navn.',cnt:'Stationer: ',pk:'Vælg en for at lytte.',ld:'Indlæser…',fl:'Stationerne kunne ikke indlæses. Tjek din internetforbindelse.',cn:'Opretter forbindelse…',bf:'Bufferer…',bd:'Denne station svarer ikke. Vælg en anden.'},
    hi:{nf:'कुछ नहीं मिला। कोई दूसरा देश या नाम आज़माएँ।',cnt:'स्टेशन: ',pk:'सुनने के लिए एक चुनें।',ld:'लोड हो रहा है…',fl:'स्टेशन लोड नहीं हो सके। अपना इंटरनेट कनेक्शन जाँचें।',cn:'कनेक्ट हो रहा है…',bf:'बफ़र हो रहा है…',bd:'यह स्टेशन जवाब नहीं दे रहा। कोई दूसरा चुनें।'},
    zh:{nf:'没有找到结果。请尝试其他国家或名称。',cnt:'电台数量：',pk:'选择一个电台收听。',ld:'加载中…',fl:'无法加载电台。请检查网络连接。',cn:'正在连接…',bf:'正在缓冲…',bd:'该电台没有响应。请选择其他电台。'},
    ja:{nf:'見つかりませんでした。別の国や名前を試してください。',cnt:'局数：',pk:'聴きたい局を選んでください。',ld:'読み込み中…',fl:'局を読み込めませんでした。インターネット接続を確認してください。',cn:'接続中…',bf:'バッファリング中…',bd:'この局は応答していません。別の局を選んでください。'},
    fa:{nf:'چیزی پیدا نشد. کشور یا نام دیگری را امتحان کنید.',cnt:'ایستگاه‌ها: ',pk:'برای گوش دادن یکی را انتخاب کنید.',ld:'در حال بارگذاری…',fl:'بارگذاری ایستگاه‌ها ممکن نشد. اتصال اینترنت خود را بررسی کنید.',cn:'در حال اتصال…',bf:'در حال بافر…',bd:'این ایستگاه پاسخ نمی‌دهد. ایستگاه دیگری انتخاب کنید.'},
    he:{nf:'לא נמצא דבר. נסו מדינה או שם אחרים.',cnt:'תחנות: ',pk:'בחרו תחנה להאזנה.',ld:'טוען…',fl:'לא ניתן לטעון את התחנות. בדקו את חיבור האינטרנט.',cn:'מתחבר…',bf:'טוען למאגר…',bd:'התחנה הזו לא מגיבה. בחרו תחנה אחרת.'}
  };

  const A=new Audio();A.preload='none';
  let cur=null,started=false,tok=0,DN=null;
  const LS={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
  const LANG=()=>{try{return CFG.lang||'uk'}catch(e){return 'uk'}};
  const CC=()=>{try{return(CFG.cc||'').toUpperCase()}catch(e){return ''}};
  const t=k=>{const l=LANG();return(RS[l]&&RS[l][k])||RS.en[k]};
  const msg=x=>{$('rmsg').textContent=x};

  async function get(url){
    const c=new AbortController(),tm=setTimeout(()=>c.abort(),8000);
    try{const r=await fetch(url,{signal:c.signal});if(!r.ok)throw new Error(r.status);return await r.json()}
    finally{clearTimeout(tm)}}
  async function api(path){
    const s=Math.random()*HOSTS.length|0;let err;
    for(let i=0;i<HOSTS.length;i++){
      try{return await get(HOSTS[(s+i)%HOSTS.length]+path)}catch(e){err=e}}
    throw err||new Error('api')}

  const cname=c=>{try{DN=DN||new Intl.DisplayNames([LANG()],{type:'region'});return DN.of(c)||c}catch(e){return c}};
  const flag=c=>[...c].map(x=>String.fromCodePoint(127397+x.charCodeAt(0))).join('');

  async function countries(){
    let cs;
    try{cs=(await api('/json/countries?hidebroken=true')).filter(c=>/^[A-Z]{2}$/.test(c.iso_3166_1||'')&&c.stationcount>0).map(c=>c.iso_3166_1)}catch(e){cs=FALL}
    if(!cs.length)cs=FALL;
    try{cs.sort((a,b)=>cname(a).localeCompare(cname(b),LANG()))}catch(e){cs.sort()}
    const sel=$('rc');sel.innerHTML='';
    cs.forEach(c=>{const o=document.createElement('option');o.value=c;o.textContent=flag(c)+' '+cname(c);sel.append(o)});
    /* країна радіо: ручний вибір пам'ятається, доки гравець не обере інший прапор; інакше береться країна прапора */
    const cc=CC(),saved=LS.get('rc'),savedFor=LS.get('rcc');
    const d=(saved&&savedFor===cc)?saved:(cc||saved||'UA');
    sel.value=cs.includes(d)?d:cs.includes('UA')?'UA':cs[0]}

  const mark=()=>document.querySelectorAll('#rl .st').forEach(b=>b.classList.toggle('on',!!cur&&b.dataset.u===cur.stationuuid));

  function render(a){
    const ul=$('rl');ul.innerHTML='';
    const seen=new Set();
    const list=a.filter(s=>{
      const k=(s.name||'').trim().toLowerCase();
      if(!k||!s.url_resolved||s.hls===1||seen.has(k))return false;
      seen.add(k);return true});
    if(!list.length){msg(t('nf'));return}
    msg(t('cnt')+list.length+' · '+t('pk'));
    list.forEach(s=>{
      const li=document.createElement('li'),b=document.createElement('button');
      b.className='st';b.dataset.u=s.stationuuid;
      const n=document.createElement('b');n.textContent=s.name.trim();
      const m=document.createElement('small');
      m.textContent=[s.countrycode,((s.codec||'').toUpperCase()+(s.bitrate?' '+s.bitrate+'k':'')).trim(),(s.tags||'').split(',').slice(0,2).join(', ')].filter(x=>x&&x.trim()).join(' · ');
      b.append(n,m);b.onclick=()=>play(s);li.append(b);ul.append(li)});
    mark()}

  async function load(q){
    const my=++tok;
    msg(t('ld'));$('rl').innerHTML='';
    const f=q?'name='+encodeURIComponent(q):'countrycode='+encodeURIComponent($('rc').value);
    try{
      const a=await api('/json/stations/search?'+f+'&is_https=true&hidebroken=true&order=clickcount&reverse=true&limit=60');
      if(my===tok)render(a)}
    catch(e){if(my===tok)msg(t('fl'))}}

  function play(s){
    cur=s;mark();
    $('rnow').textContent='⏳ '+s.name.trim();
    msg(t('cn'));
    A.src=s.url_resolved;
    const p=A.play();if(p&&p.catch)p.catch(()=>{});
    fetch(HOSTS[0]+'/json/url/'+s.stationuuid).catch(()=>{});
    try{if('mediaSession' in navigator){
      navigator.mediaSession.metadata=new MediaMetadata({title:s.name.trim(),artist:typeof tr==='function'?tr('Королівські шахи'):'Королівські шахи'});
      navigator.mediaSession.setActionHandler('pause',stop);
      navigator.mediaSession.setActionHandler('stop',stop)}}catch(e){}}

  function stop(){
    cur=null;A.pause();A.removeAttribute('src');A.load();
    $('rnow').textContent=typeof tr==='function'?tr('Радіо вимкнено'):'Радіо вимкнено';msg('');mark()}

  A.addEventListener('playing',()=>{if(cur){$('rnow').textContent='▶ '+cur.name.trim();msg('')}});
  A.addEventListener('waiting',()=>{if(cur)msg(t('bf'))});
  A.addEventListener('error',()=>{if(!cur)return;$('rnow').textContent='⚠ '+cur.name.trim();msg(t('bd'))});

  const v=LS.get('rv');
  A.volume=v!==null&&!isNaN(+v)?Math.min(1,Math.max(0,+v)):0.7;
  $('rvol').value=Math.round(A.volume*100);
  $('rvol').oninput=()=>{A.volume=$('rvol').value/100;LS.set('rv',A.volume)};
  $('rstop').onclick=stop;
  $('rc').onchange=()=>{LS.set('rc',$('rc').value);LS.set('rcc',CC());$('rq').value='';load()};
  $('rs').onclick=()=>{const q=$('rq').value.trim();if(q)load(q)};
  $('rq').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('rs').click()}});

  async function init(){
    if(started)return;started=true;
    msg(t('ld'));
    await countries();
    load()}
  const _go=go;
  go=function(n){_go(n);if(n==='music')init()};
})();
