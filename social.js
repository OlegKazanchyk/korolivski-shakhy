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
 fa:{qm:'کد QR من',qs:'اسکن کد QR
