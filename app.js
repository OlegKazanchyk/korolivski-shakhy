
import { Chess } from "https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm";

const game = new Chess();
const $ = id => document.getElementById(id);

const boardEl=$("board"), statusEl=$("status"), turnEl=$("turn"), movesEl=$("moves");
const modeEl=$("mode"), difficultyEl=$("difficulty"), colorEl=$("player-color");
const soundToggle=$("sound-toggle"), recordToggle=$("record-toggle"), timeEl=$("time-control");
const promotionDialog=$("promotion-dialog");

const glyph={wk:"♔",wq:"♕",wr:"♖",wb:"♗",wn:"♘",wp:"♙",bk:"♚",bq:"♛",br:"♜",bb:"♝",bn:"♞",bp:"♟"};
const files="abcdefgh";
const values={p:100,n:320,b:335,r:500,q:900,k:20000};

let selected=null, legalTargets=[], lastMove=null;
let aiThinking=false,audioCtx=null;
let playerColor="w",aiColor="b",gameMode="computer",searchToken=0;
let initialSeconds=600,clocks={w:600,b:600};
let activeClock=null,clockTimer=null,lastTick=0;
let gameStarted=false,pendingPromotion=null;

function audio(){
 if(!soundToggle.checked)return null;
 try{
  if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==="suspended")audioCtx.resume();
  return audioCtx;
 }catch{return null;}
}

function tone(freq,start,duration,type="sine",volume=.04){
 const ctx=audio();
 if(!ctx)return;
 const osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type=type;
 osc.frequency.setValueAtTime(freq,ctx.currentTime+start);
 gain.gain.setValueAtTime(.0001,ctx.currentTime+start);
 gain.gain.exponentialRampToValueAtTime(volume,ctx.currentTime+start+.012);
 gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+start+duration);
 osc.connect(gain);
 gain.connect(ctx.destination);
 osc.start(ctx.currentTime+start);
 osc.stop(ctx.currentTime+start+duration+.03);
}

function playSound(kind){
 if(!soundToggle.checked)return;
 if(kind==="capture"){
  tone(220,0,.12,"triangle");
  tone(150,.07,.16,"triangle");
 }else if(kind==="your-turn"){
  tone(660,0,.13);
  tone(880,.16,.2);
 }else if(kind==="check"){
  tone(520,0,.1,"square",.025);
  tone(390,.12,.18,"square",.025);
 }else{
  tone(440,0,.09,"triangle");
  tone(590,.06,.11,"triangle");
 }
}

function playerTurn(){
 return gameMode==="local"||game.turn()===playerColor;
}

function fmt(sec){
 if(!Number(timeEl.value))return "∞";
 sec=Math.max(0,Math.ceil(sec));
 return `${Math.floor(sec/60)}:${String(sec%60).padStart(2,"0")}`;
}

function renderClocks(){
 $("white-clock").textContent=fmt(clocks.w);
 $("black-clock").textContent=fmt(clocks.b);
 $("white-clock").classList.toggle("running",activeClock==="w");
 $("black-clock").classList.toggle("running",activeClock==="b");
}

function stopClock(){
 if(clockTimer){
  clearInterval(clockTimer);
  clockTimer=null;
 }
 activeClock=null;
 renderClocks();
}

function startClock(color){
 stopClock();
 if(!Number(timeEl.value)||game.isGameOver()||!gameStarted)return;
 activeClock=color;
 lastTick=Date.now();

 clockTimer=setInterval(()=>{
  const now=Date.now();
  const delta=(now-lastTick)/1000;
  lastTick=now;

  clocks[activeClock]=Math.max(0,clocks[activeClock]-delta);
  renderClocks();

  if(clocks[activeClock]<=0){
   const loser=activeClock;
   stopClock();
   gameStarted=false;
   statusEl.textContent=`Час вийшов. Перемогли ${loser==="w"?"чорні":"білі"}.`;
   render();
  }
 },250);

 renderClocks();
}

function updateStatus(){
 if(game.isCheckmate()){
  statusEl.textContent=`Мат! Перемогли ${game.turn()==="w"?"чорні":"білі"}.`;
  $("turn-note").textContent="Партія завершена";
  stopClock();
  return;
 }

 if(game.isDraw()){
  statusEl.textContent="Нічия. Партія завершена.";
  $("turn-note").textContent="Партія завершена";
  stopClock();
  return;
 }

 const side=game.turn()==="w"?"білих":"чорних";

 statusEl.textContent=game.isCheck()
  ?`Шах! Хід ${side}.`
  :aiThinking?"Комп'ютер думає…":`Хід ${side}.`;

 $("turn-note").textContent=gameMode==="local"
  ?(game.turn()==="w"?"Хід білих":"Хід чорних")
  :(playerTurn()?"Твоя черга":"Хід комп'ютера");
}

function render(){
 boardEl.innerHTML="";
 const board=game.board();

 for(let r=0;r<8;r++){
  for(let c=0;c<8;c++){
   const sq=files[c]+(8-r);
   const piece=board[r][c];
   const btn=document.createElement("button");

   btn.className=`square ${(r+c)%2===0?"light":"dark"}`;

   if(selected===sq)btn.classList.add("selected");
   if(lastMove&&(lastMove.from===sq||lastMove.to===sq))btn.classList.add("last");
   if(legalTargets.includes(sq))btn.classList.add(piece?"capture":"legal");

   if(piece&&piece.type==="k"&&piece.color===game.turn()&&game.isCheck()){
    btn.classList.add("check");
   }

   btn.setAttribute("aria-label",sq);
   if(piece)btn.textContent=glyph[piece.color+piece.type];

   if(c===0){
    const coord=document.createElement("span");
    coord.className="coord";
    coord.textContent=8-r;
    btn.append(coord);
   }

   btn.disabled=aiThinking||game.isGameOver()||!gameStarted||
    (gameMode==="computer"&&!playerTurn());

   btn.addEventListener("click",()=>tapSquare(sq));
   boardEl.append(btn);
  }
 }

 turnEl.textContent=game.turn()==="w"?"Білі":"Чорні";

 const history=game.history({verbose:true});
 movesEl.innerHTML="";

 if(!history.length){
  movesEl.innerHTML='<li class="empty">Поки ходів немає</li>';
 }

 for(let i=0;i<history.length;i+=2){
  const li=document.createElement("li");
  li.textContent=`${Math.floor(i/2)+1}. ${history[i].san}${history[i+1]?"   "+history[i+1].san:""}`;
  movesEl.append(li);
 }

 movesEl.scrollTop=movesEl.scrollHeight;
 renderClocks();
 updateStatus();
}

function saveGameIfNeeded(){
 if(!recordToggle.checked||!game.history().length)return;

 const entries=JSON.parse(localStorage.getItem("royalChessGames")||"[]");
 const pgn=game.pgn();

 if(entries.some(x=>x.pgn===pgn))return;

 entries.unshift({
  date:new Date().toLocaleString("uk-UA"),
  pgn,
  result:game.isCheckmate()
   ?(game.turn()==="w"?"0-1":"1-0")
   :game.isDraw()?"½-½":"Збережено"
 });

 localStorage.setItem("royalChessGames",JSON.stringify(entries.slice(0,50)));
 renderSavedGames();
}

function renderSavedGames(){
 const el=$("saved-games");
 if(!el)return;

 const entries=JSON.parse(localStorage.getItem("royalChessGames")||"[]");
 el.innerHTML="";

 if(!entries.length){
  el.innerHTML='<li class="empty">Поки записів немає</li>';
  return;
 }

 entries.forEach(item=>{
  const li=document.createElement("li");
  const label=document.createElement("span");
  label.textContent=`${item.date} · ${item.result}`;

  const btn=document.createElement("button");
  btn.className="small-btn";
  btn.textContent="Переглянути";

  btn.addEventListener("click",()=>{
   try{
    searchToken++;
    aiThinking=false;
    game.loadPgn(item.pgn);
    gameStarted=false;
    stopClock();
    selected=null;
    lastMove=null;
    render();
    showPage("game");
    statusEl.textContent="Перегляд збереженої партії. Натисни «Нова партія», щоб грати.";
   }catch{
    statusEl.textContent="Не вдалося відкрити запис.";
   }
  });

  li.append(label,btn);
  el.append(li);
 });
}

function finishMove(move){
 lastMove={from:move.from,to:move.to};
 selected=null;
 legalTargets=[];

 playSound(move.captured?"capture":game.isCheck()?"check":"move");

 if(game.isGameOver()){
  gameStarted=false;
  stopClock();
  saveGameIfNeeded();
 }else{
  startClock(game.turn());
 }

 render();

 if(!game.isGameOver()&&gameMode==="computer"&&game.turn()===aiColor){
  scheduleAI();
 }else if(!game.isGameOver()&&gameMode==="computer"&&game.turn()===playerColor){
  playSound("your-turn");
 }
}

// ВИБІР ФІГУРИ ПРИ ПЕРЕТВОРЕННІ ПІШАКА

function closePromotion(){
 promotionDialog.classList.add("hidden");
 pendingPromotion=null;
}

function showPromotion(from,to){
 pendingPromotion={from,to};
 const buttons=promotionDialog.querySelectorAll("[data-promotion]");

 buttons.forEach(btn=>{
  const type=btn.dataset.promotion;
  btn.textContent=glyph[playerColor+type];
 });

 promotionDialog.classList.remove("hidden");
}

promotionDialog.querySelectorAll("[data-promotion]").forEach(btn=>{
 btn.addEventListener("click",()=>{
  if(!pendingPromotion)return;

  const {from,to}=pendingPromotion;
  const promotion=btn.dataset.promotion;

  closePromotion();

  try{
   const move=game.move({from,to,promotion});
   if(move)finishMove(move);
  }catch(error){
   console.error(error);
   render();
  }
 });
});

function tapSquare(sq){
 if(!gameStarted||game.isGameOver()||aiThinking||
  (gameMode==="computer"&&!playerTurn()))return;

 const piece=game.get(sq);

 if(selected&&legalTargets.includes(sq)){
  const movingPiece=game.get(selected);
  const promotionRank=movingPiece.color==="w"?"8":"1";

  if(movingPiece.type==="p"&&sq[1]===promotionRank){
   showPromotion(selected,sq);
   return;
  }

  try{
   const move=game.move({from:selected,to:sq});
   if(move)finishMove(move);
  }catch(error){
   console.error(error);
  }
  return;
 }

 if(piece&&piece.color===game.turn()){
  selected=sq;
  legalTargets=game.moves({square:sq,verbose:true}).map(m=>m.to);
 }else{
  selected=null;
  legalTargets=[];
 }

 render();
}

function evaluate(color){
 if(game.isCheckmate())return game.turn()===color?-100000:100000;
 if(game.isDraw())return 0;

 let score=0;
 const b=game.board();

 for(let r=0;r<8;r++){
  for(let c=0;c<8;c++){
   const p=b[r][c];
   if(!p)continue;

   const sign=p.color===color?1:-1;
   let pos=0;
   const center=7-(Math.abs(3.5-r)+Math.abs(3.5-c));

   if(p.type==="n"||p.type==="b")pos=center*5;
   if(p.type==="p")pos=(p.color==="w"?(6-r):(r-1))*5+center*2;
   if(p.type==="k"&&game.history().length>20)pos=center*2;

   score+=sign*(values[p.type]+pos);
  }
 }

 return score;
}

function orderedMoves(){
 return game.moves({verbose:true}).sort((a,b)=>{
  const va=(a.captured?values[a.captured]:0)+(a.promotion?values[a.promotion]:0);
  const vb=(b.captured?values[b.captured]:0)+(b.promotion?values[b.promotion]:0);
  return vb-va;
 });
}

function minimax(depth,alpha,beta,maximizing){
 if(depth===0||game.isGameOver())return evaluate(aiColor);

 const moves=orderedMoves();
 if(!moves.length)return evaluate(aiColor);

 if(maximizing){
  let best=-Infinity;

  for(const m of moves){
   game.move(m);
   const score=minimax(depth-1,alpha,beta,false);
   game.undo();

   best=Math.max(best,score);
   alpha=Math.max(alpha,best);
   if(beta<=alpha)break;
  }

  return best;
 }

 let best=Infinity;

 for(const m of moves){
  game.move(m);
  const score=minimax(depth-1,alpha,beta,true);
  game.undo();

  best=Math.min(best,score);
  beta=Math.min(beta,best);
  if(beta<=alpha)break;
 }

 return best;
}

function chooseAIMove(){
 const level=Number(difficultyEl.value);
 const depth=level===1?1:level===2?2:level===3?3:4;
 const moves=orderedMoves();

 let best=-Infinity,choices=[];

 for(const m of moves){
  game.move(m);
  const score=minimax(depth-1,-Infinity,Infinity,false);
  game.undo();

  if(score>best){
   best=score;
   choices=[m];
  }else if(score===best){
   choices.push(m);
  }
 }

 return choices[Math.floor(Math.random()*choices.length)]||moves[0];
}

function scheduleAI(){
 if(gameMode!=="computer"||game.turn()!==aiColor||game.isGameOver())return;

 aiThinking=true;
 searchToken++;
 const token=searchToken;

 render();

 window.setTimeout(()=>{
  if(token!==searchToken||game.isGameOver())return;

  const move=chooseAIMove();
  aiThinking=false;

  if(move){
   const made=game.move({
    from:move.from,
    to:move.to,
    promotion:"q"
   });
   finishMove(made);
  }else{
   render();
  }
 },180);
}

function startGame(){
 closePromotion();
 audio();

 searchToken++;
 aiThinking=false;

 game.reset();
 selected=null;
 legalTargets=[];
 lastMove=null;

 gameMode=modeEl.value;
 playerColor=colorEl.value;
 aiColor=playerColor==="w"?"b":"w";

 initialSeconds=Number(timeEl.value)*60||0;
 clocks={w:initialSeconds,b:initialSeconds};

 gameStarted=true;

 difficultyEl.disabled=gameMode==="local";
 colorEl.disabled=gameMode==="local";

 stopClock();
 render();

 if(gameMode==="computer"&&aiColor==="w"){
  startClock("w");
  scheduleAI();
 }else{
  startClock("w");
  if(gameMode==="computer")playSound("your-turn");
 }
}

function undoMove(){
 audio();
 closePromotion();

 if(!game.history().length)return;

 if(aiThinking){
  searchToken++;
  aiThinking=false;
 }

 stopClock();

 if(gameMode==="computer"){
  game.undo();

  if(game.history().length&&game.turn()===aiColor){
   game.undo();
  }
 }else{
  game.undo();
 }

 const side=game.turn();

 lastMove=null;
 selected=null;
 legalTargets=[];
 gameStarted=true;

 startClock(side);
 render();
}

function showPage(name){
 document.querySelectorAll(".page").forEach(p=>p.classList.add("hidden"));
 $("page-"+name).classList.remove("hidden");

 document.querySelectorAll(".nav-btn").forEach(b=>{
  b.classList.toggle("active",b.dataset.page===name);
 });

 if(name==="hall")renderSavedGames();
}

document.querySelectorAll(".nav-btn").forEach(b=>{
 b.addEventListener("click",()=>showPage(b.dataset.page));
});

$("new-game").addEventListener("click",startGame);
$("undo").addEventListener("click",undoMove);

modeEl.addEventListener("change",startGame);
difficultyEl.addEventListener("change",()=>{
 if(gameMode==="computer")statusEl.textContent="Рівень складності змінено.";
});

colorEl.addEventListener("change",startGame);
timeEl.addEventListener("change",startGame);

soundToggle.addEventListener("change",()=>{
 if(soundToggle.checked){
  audio();
  playSound("your-turn");
 }
});

recordToggle.checked=localStorage.getItem("royalChessRecord")==="true";

recordToggle.addEventListener("change",()=>{
 localStorage.setItem("royalChessRecord",String(recordToggle.checked));
});

$("clear-records").addEventListener("click",()=>{
 if(confirm("Видалити всі збережені партії?")){
  localStorage.removeItem("royalChessGames");
  renderSavedGames();
 }
});

render();
renderSavedGames();

if("serviceWorker"in navigator){
 window.addEventListener("load",()=>{
  navigator.serviceWorker.register("./sw.js").catch(()=>{});
 });
}
 
