(function(){
  const $=id=>document.getElementById(id);
  if(!$('music'))return;
  const HOSTS=['https://de1.api.radio-browser.info','https://at1.api.radio-browser.info','https://nl1.api.radio-browser.info'];
  const FALL=['UA','PL','DE','GB','US','FR','ES','IT','PT','TR','CZ','SK','RO','NL','HU','SE','JP','BR','CA','AU'];
  const A=new Audio();A.preload='none';
  let cur=null,started=false,tok=0,DN=null;
  const LS={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
  const LANG=()=>{try{return CFG.lang||'uk'}catch(e){return 'uk'}};
  const msg=t=>{$('rmsg').textContent=t};

  async function get(url){
    const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);
    try{const r=await fetch(url,{signal:c.signal});if(!r.ok)throw new Error(r.status);return await r.json()}
    finally{clearTimeout(t)}}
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
    let d='';try{d=(CFG.cc||'').toUpperCase()}catch(e){}
    d=LS.get('rc')||d||'UA';
    sel.value=cs.includes(d)?d:cs.includes('UA')?'UA':cs[0]}

  const mark=()=>document.querySelectorAll('#rl .st').forEach(b=>b.classList.toggle('on',!!cur&&b.dataset.u===cur.stationuuid));

  function render(a){
    const ul=$('rl');ul.innerHTML='';
    const seen=new Set();
    const list=a.filter(s=>{
      const k=(s.name||'').trim().toLowerCase();
      if(!k||!s.url_resolved||s.hls===1||seen.has(k))return false;
      seen.add(k);return true});
    if(!list.length){msg('Нічого не знайдено. Спробуйте іншу країну чи назву.');return}
    msg('Станцій: '+list.length+'. Оберіть, щоб слухати.');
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
    msg('Завантаження…');$('rl').innerHTML='';
    const f=q?'name='+encodeURIComponent(q):'countrycode='+encodeURIComponent($('rc').value);
    try{
      const a=await api('/json/stations/search?'+f+'&is_https=true&hidebroken=true&order=clickcount&reverse=true&limit=60');
      if(my===tok)render(a)}
    catch(e){if(my===tok)msg('Не вдалося завантажити станції. Перевірте інтернет.')}}

  function play(s){
    cur=s;mark();
    $('rnow').textContent='⏳ '+s.name.trim();
    msg('Підключення…');
    A.src=s.url_resolved;
    const p=A.play();if(p&&p.catch)p.catch(()=>{});
    fetch(HOSTS[0]+'/json/url/'+s.stationuuid).catch(()=>{});
    try{if('mediaSession' in navigator){
      navigator.mediaSession.metadata=new MediaMetadata({title:s.name.trim(),artist:'Королівські шахи'});
      navigator.mediaSession.setActionHandler('pause',stop);
      navigator.mediaSession.setActionHandler('stop',stop)}}catch(e){}}

  function stop(){
    cur=null;A.pause();A.removeAttribute('src');A.load();
    $('rnow').textContent='Радіо вимкнено';msg('');mark()}

  A.addEventListener('playing',()=>{if(cur){$('rnow').textContent='▶ '+cur.name.trim();msg('')}});
  A.addEventListener('waiting',()=>{if(cur)msg('Буферизація…')});
  A.addEventListener('error',()=>{if(!cur)return;$('rnow').textContent='⚠ '+cur.name.trim();msg('Ця станція не відповідає. Оберіть іншу.')});

  const v=LS.get('rv');
  A.volume=v!==null&&!isNaN(+v)?Math.min(1,Math.max(0,+v)):0.7;
  $('rvol').value=Math.round(A.volume*100);
  $('rvol').oninput=()=>{A.volume=$('rvol').value/100;LS.set('rv',A.volume)};
  $('rstop').onclick=stop;
  $('rc').onchange=()=>{LS.set('rc',$('rc').value);$('rq').value='';load()};
  $('rs').onclick=()=>{const q=$('rq').value.trim();if(q)load(q)};
  $('rq').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('rs').click()}});

  async function init(){
    if(started)return;started=true;
    msg('Завантаження…');
    await countries();
    load()}
  const _go=go;
  go=function(n){_go(n);if(n==='music')init()};
})();
