(function(){
const AK='rc-ava';
const $=id=>document.getElementById(id);
const get=()=>{try{return localStorage.getItem(AK)||''}catch(e){return ''}};
const put=v=>{try{localStorage.setItem(AK,v)}catch(e){alert('Не вдалося зберегти фото')}paint()};

/* шеврони: кожні 20 очок рейтингу +1 галочка (до 5), далі наступний матеріал */
const T=[['#d2a878','#6e4626','Дерево'],['#f0b07a','#8a4b1f','Бронза'],['#ffffff','#8e99a8','Срібло'],
['#ffe9a0','#b8860b','Золото'],['#f4fbff','#7fa7b8','Платина'],['#d9fff6','#4fd1c5','Кришталь'],['#e8fdff','#3bbcff','Діамант']];
const BASE=1200,STEP=20,MAX=5;
const rating=()=>{try{return ST.r}catch(e){return BASE}};
/* перемоги в турнірах: без них корони немає */
const wins=()=>{try{return ST.tw||0}catch(e){return 0}};
const rank=()=>{const k=Math.max(0,Math.min(T.length*MAX-1,Math.floor((rating()-BASE)/STEP)));return{i:Math.floor(k/MAX),n:k%MAX+1}};

function grad(id,a,b){return '<defs><linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="40" y2="40"><stop offset="0" stop-color="'+a+'"/><stop offset=".55" stop-color="'+b+'"/><stop offset="1" stop-color="'+a+'"/></linearGradient></defs>'}
function crown(){const w=wins();if(!w)return '';const i=Math.min(w,T.length)-1,t=T[i];
 return '<svg class="sw'+(i>2?' gl':'')+'" style="--g:'+t[0]+'" viewBox="0 0 40 30">'+grad('cg'+i,t[0],t[1])+'<g fill="url(#cg'+i+')" stroke="#2b0912" stroke-width="1"><path d="M8 24L5 9l9 7 6-12 6 12 9-7-3 15z"/><path d="M8 25h24v4H8z"/><circle cx="5" cy="8" r="2.5"/><circle cx="20" cy="4" r="2.5"/><circle cx="35" cy="8" r="2.5"/></g></svg>'}
function chev(){const {i,n}=rank(),t=T[i];let p='';
 for(let k=0;k<n;k++){const d='M7 '+(28-k*6)+'l13 8 13-8';
  p+='<path d="'+d+'" fill="none" stroke="#2b0912" stroke-width="6"/><path d="'+d+'" fill="none" stroke="'+(k%2?t[0]:t[1])+'" stroke-width="3.5"/>'}
 return '<svg'+(i>2?' class="gl" style="--g:'+t[0]+'"':'')+' viewBox="0 0 40 40">'+p+'</svg>'}

const STD={'':'♟','n':'♞','k':'♚','q':'♛'};
function face(){const a=get();return a.startsWith('data:')?'<img src="'+a+'" alt="">':'<span>'+(STD[a]||'♟')+'\uFE0E</span>'}

document.head.insertAdjacentHTML('beforeend','<style>'+
'.ava{position:relative;width:54px;height:54px;padding:0;margin:0 auto 0 0;border:0;background:none;cursor:pointer;flex:none}'+
'.ava .fc{width:100%;height:100%;border-radius:8px;overflow:hidden;border:2px solid var(--gold);background:#3a0a18;display:flex;align-items:center;justify-content:center;color:var(--gold);font-size:32px;box-sizing:border-box}'+
'.ava img{width:100%;height:100%;object-fit:cover}'+
'.ava .cr,.ava .ch{position:absolute;right:-8px;width:25px;height:25px}.ava .cr{top:-9px;width:22px;height:17px}.ava .ch{bottom:-5px}.ava svg{width:100%;height:100%}'+
'.avbox{text-align:center;margin:8px 0 14px}.avbox .ava{width:120px;height:120px;margin:8px auto;display:block}.avbox .ava .fc{font-size:72px}.avbox .ava .ch{width:50px;height:50px}.avbox .ava .cr{width:40px;height:30px;top:-18px}'+
'.avrow{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.avrow button{min-width:46px;height:44px;padding:0 12px;border-radius:10px;border:1px solid var(--gold);background:#3a0a18;color:var(--iv);font-size:18px}'+
'.aw{margin:16px auto;max-width:440px;text-align:center;border-radius:18px;padding:18px 14px;border:2px solid var(--a);background:radial-gradient(circle at 50% 0,#6b1730,#22060f 75%);box-shadow:0 0 18px color-mix(in srgb,var(--a) 45%,transparent)}'+
'.aw svg{width:110px;height:110px}.aw h3{margin:6px 0;font-size:25px;color:var(--a)}.aw p{margin:4px 0;font-size:17px}'+
'#card .av{display:none}#card h2{font-size:34px;margin:46px 0 4px;word-break:break-word}'+
'#avMenu .avrow{flex-direction:column;min-width:240px}'+
'.ava svg{overflow:visible}.ava svg.gl{filter:drop-shadow(0 0 2px var(--g)) drop-shadow(0 0 6px var(--g))}.ava svg.sw{transform-origin:50% 90%;animation:avSw 2.4s ease-in-out infinite}@keyframes avSw{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}'+
'#avAsk img{width:200px;height:200px;border-radius:12px;border:2px solid var(--gold)}#avAsk .ovb{text-align:center;max-width:340px}'+
'</style>');

/* аватарка в шапці замість назви */
const brand=document.querySelector('header .brand');
const hb=document.createElement('button');
hb.className='ava';hb.setAttribute('aria-label','Рейтинг і статистика');
hb.onclick=()=>go('rating');
brand.replaceWith(hb);

/* вибір фото на екрані рейтингу: нове фото зберігається лише після підтвердження */
/* тексти: моє фото, нікнейм, прибрати фото, зберегти, скасувати, запитання, прибрати?, новий нікнейм */
const W={uk:'Моє фото|Змінити нікнейм|Прибрати фото|Зберегти|Скасувати|Зберегти це фото?|Прибрати фото?|Ваш нікнейм',
en:'My photo|Change nickname|Remove photo|Save|Cancel|Save this photo?|Remove the photo?|Your nickname',
pl:'Moje zdjęcie|Zmień nick|Usuń zdjęcie|Zapisz|Anuluj|Zapisać to zdjęcie?|Usunąć zdjęcie?|Twój nick',
de:'Mein Foto|Nickname ändern|Foto entfernen|Speichern|Abbrechen|Dieses Foto speichern?|Foto entfernen?|Dein Nickname',
fr:'Ma photo|Changer de pseudo|Retirer la photo|Enregistrer|Annuler|Enregistrer cette photo ?|Retirer la photo ?|Votre pseudo',
es:'Mi foto|Cambiar apodo|Quitar foto|Guardar|Cancelar|¿Guardar esta foto?|¿Quitar la foto?|Tu apodo',
it:'La mia foto|Cambia nickname|Rimuovi foto|Salva|Annulla|Salvare questa foto?|Rimuovere la foto?|Il tuo nickname',
pt:'A minha foto|Mudar alcunha|Remover foto|Guardar|Cancelar|Guardar esta foto?|Remover a foto?|A sua alcunha',
tr:'Fotoğrafım|Takma adı değiştir|Fotoğrafı kaldır|Kaydet|İptal|Bu fotoğraf kaydedilsin mi?|Fotoğraf kaldırılsın mı?|Takma adın',
cs:'Moje fotka|Změnit přezdívku|Odebrat fotku|Uložit|Zrušit|Uložit tuto fotku?|Odebrat fotku?|Vaše přezdívka',
sk:'Moja fotka|Zmeniť prezývku|Odstrániť fotku|Uložiť|Zrušiť|Uložiť túto fotku?|Odstrániť fotku?|Vaša prezývka',
ro:'Fotografia mea|Schimbă porecla|Elimină fotografia|Salvează|Anulează|Salvezi această fotografie?|Elimini fotografia?|Porecla ta',
nl:'Mijn foto|Bijnaam wijzigen|Foto verwijderen|Opslaan|Annuleren|Deze foto opslaan?|Foto verwijderen?|Je bijnaam',
hu:'Fotóm|Becenév módosítása|Fotó eltávolítása|Mentés|Mégse|Elmented ezt a fotót?|Eltávolítod a fotót?|A beceneved',
sv:'Mitt foto|Byt smeknamn|Ta bort foto|Spara|Avbryt|Spara det här fotot?|Ta bort fotot?|Ditt smeknamn',
da:'Mit foto|Skift kaldenavn|Fjern foto|Gem|Annuller|Gem dette foto?|Fjern fotoet?|Dit kaldenavn',
hi:'मेरी फ़ोटो|उपनाम बदलें|फ़ोटो हटाएँ|सहेजें|रद्द करें|यह फ़ोटो सहेजें?|फ़ोटो हटाएँ?|आपका उपनाम',
zh:'我的照片|修改昵称|删除照片|保存|取消|保存这张照片？|删除照片？|您的昵称',
ja:'自分の写真|ニックネーム変更|写真を削除|保存|キャンセル|この写真を保存しますか？|写真を削除しますか？|ニックネーム',
fa:'عکس من|تغییر نام مستعار|حذف عکس|ذخیره|لغو|این عکس ذخیره شود؟|عکس حذف شود؟|نام مستعار شما',
he:'התמונה שלי|שינוי כינוי|הסרת תמונה|שמירה|ביטול|לשמור את התמונה?|להסיר את התמונה?|הכינוי שלך'};
const w=i=>{let l='uk';try{l=CFG.lang||'uk'}catch(e){}return (W[l]||W.en).split('|')[i]};
const box=document.createElement('div');box.className='avbox';
box.innerHTML='<div class="ava" id="avBig"></div><p id="avLv"></p><input type="file" id="avFile" accept="image/*" hidden>';
$('card').before(box);
document.body.insertAdjacentHTML('beforeend','<div id="avAsk" class="ovl" hidden role="dialog" aria-modal="true"><div class="ovb"><p id="avQ"></p><img id="avPrev" alt=""><div class="avrow" style="margin-top:12px"><button id="avYes"></button><button id="avNo"></button></div></div></div>');
/* кнопки профілю: відкриваються шестернею лише на цьому екрані */
document.body.insertAdjacentHTML('beforeend','<div id="avMenu" class="ovl" hidden role="dialog" aria-modal="true"><div class="ovb"><div class="avrow"><button id="avUp"></button><button id="avNick"></button><button id="avDel"></button><button id="avClose" aria-label="Закрити">✕</button></div></div></div>');
document.addEventListener('click',e=>{
 if(!e.target.closest('header .gear[data-go="settings"]')||$('rating').hidden)return;
 e.preventDefault();e.stopImmediatePropagation();texts();$('avMenu').hidden=false},true);
$('avMenu').addEventListener('click',e=>{if(e.target.id==='avMenu'||e.target.closest('button'))$('avMenu').hidden=true});
let next='';
function texts(){$('avUp').textContent=w(0);$('avNick').textContent=w(1);$('avDel').textContent=w(2);$('avYes').textContent=w(3);$('avNo').textContent=w(4);$('avQ').textContent=w(5);
 $('avDel').hidden=!get().startsWith('data:')}
$('avUp').onclick=()=>$('avFile').click();
$('avNo').onclick=()=>{next='';$('avAsk').hidden=true};
$('avYes').onclick=()=>{if(next)put(next);next='';$('avAsk').hidden=true};
$('avDel').onclick=()=>{if(confirm(w(6)))put('')};
$('avNick').onclick=()=>{const v=prompt(w(7),CFG.name);if(v===null||!v.trim())return;CFG.name=v.trim().slice(0,20);save();card()};
$('avFile').onchange=function(){const f=this.files[0];if(!f)return;
 const im=new Image(),u=URL.createObjectURL(f);
 im.onload=()=>{const c=document.createElement('canvas'),s=Math.min(im.width,im.height);c.width=c.height=240;
  c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,240,240);
  URL.revokeObjectURL(u);next=c.toDataURL('image/jpeg',.85);texts();$('avPrev').src=next;$('avAsk').hidden=false};
 im.src=u;this.value=''};

let last='';
function paint(){texts();const {i,n}=rank(),key=get()+rating()+':'+wins();if(key===last)return;last=key;
 const h='<div class="fc">'+face()+'</div><span class="cr">'+crown()+'</span><span class="ch">'+chev()+'</span>';
 hb.innerHTML=h;$('avBig').innerHTML=h;
 $('avLv').textContent=T[i][2]+' '+n+' • рейтинг '+rating()}
paint();setInterval(paint,1500);

/* плитка «Королівський зал» замість «Рейтинг» */
const tile=document.querySelector('#home .tiles [data-go="rating"]');
const nt=document.createElement('button');
nt.innerHTML='<i>♛\uFE0E</i>Королівський<br>зал';
nt.onclick=()=>go('hall');
tile.replaceWith(nt);

/* переможці: {name,title,date} додаються сюди після фіналів */
const HALL=[
 {t:'Діамантовий суперкубок',a:'#7fdcff',b:'#2a7fd0',d:'Найвища нагорода залу: переможцю фіналу чемпіонів.',w:[]},
 {t:'Платиновий суперкубок',a:'#e5f1f6',b:'#8aa6b5',d:'Переможцю фіналу великих турнірів.',w:[]},
 {t:'Золотий кубок',a:'#ffd86b',b:'#a8760a',d:'Перше місце у фіналі турніру.',w:[]},
 {t:'Срібний кубок',a:'#dfe4ea',b:'#7d8794',d:'Друге місце у фіналі турніру.',w:[]},
 {t:'Бронзовий кубок',a:'#e79a62',b:'#7c3f17',d:'Третє місце турніру.',w:[]}];
const cup=(c,i)=>'<svg viewBox="0 0 64 64">'+grad('hc'+i,c.a,c.b)+'<g fill="url(#hc'+i+')"><path d="M18 8h28v14c0 11-6 18-14 18s-14-7-14-18zM29 39h6v10h-6zM20 49h24l3 9H17z"/></g><path d="M18 13H9c0 11 5 16 12 16M46 13h9c0 11-5 16-12 16" fill="none" stroke="url(#hc'+i+')" stroke-width="4"/>'+
 (i<2?'<path d="M32 13l7 8-7 11-7-11z" fill="#fff" opacity=".85"/>':'<path d="M32 14l2.5 6h6l-5 4 2 7-5.500-4-5.500 4 2-7-5-4h6z" fill="#fff8" />')+'</svg>';

const s=document.createElement('section');
s.id='hall';s.className='screen';s.hidden=true;
s.innerHTML='<button class="back" aria-label="На головну">←</button><h2 style="text-align:center">Королівський зал</h2>'+
 HALL.map((c,i)=>'<div class="aw" style="--a:'+c.a+'">'+cup(c,i)+'<h3>'+c.t+'</h3><p>'+c.d+'</p><div id="hw'+i+'"></div></div>').join('');
$('rating').before(s);
s.querySelector('.back').onclick=()=>go('home');
HALL.forEach((c,i)=>{const el=$('hw'+i);
 if(!c.w.length){el.innerHTML='<p><i>Переможця ще немає. Місце чекає на вас!</i></p>';return}
 c.w.forEach(w=>{const p=document.createElement('p');p.textContent=w.name+' • '+w.title+' • '+w.date;el.append(p)})});

/* рамки аватарок — в окремому файлі */
const fj=document.createElement('script');fj.src='./frames.js';document.body.append(fj);
})();
