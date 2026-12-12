import { Chess } from "https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm";

const game = new Chess();
const boardEl = document.querySelector("#board");
const statusEl = document.querySelector("#status");
const turnEl = document.querySelector("#turn");
const movesEl = document.querySelector("#moves");
let selected = null;
let legalTargets = [];
let lastMove = null;

const glyph = {
  wk:"♔", wq:"♕", wr:"♖", wb:"♗", wn:"♘", wp:"♙",
  bk:"♚", bq:"♛", br:"♜", bb:"♝", bn:"♞", bp:"♟"
};
const files = "abcdefgh";

function render(){
  boardEl.innerHTML = "";
  const board = game.board();
  for(let r=0;r<8;r++){
    for(let c=0;c<8;c++){
      const squareName = files[c] + (8-r);
      const piece = board[r][c];
      const btn = document.createElement("button");
      btn.className = `square ${(r+c)%2===0?"light":"dark"}`;
      if(selected===squareName) btn.classList.add("selected");
      if(lastMove && (lastMove.from===squareName || lastMove.to===squareName)) btn.classList.add("last");
      if(legalTargets.includes(squareName)) btn.classList.add(piece?"capture":"legal");
      btn.setAttribute("aria-label", squareName);
      if(piece) btn.textContent = glyph[piece.color+piece.type];
      if(c===0){const coord=document.createElement("span");coord.className="coord";coord.textContent=8-r;btn.append(coord)}
      btn.addEventListener("click",()=>tapSquare(squareName));
      boardEl.append(btn);
    }
  }
  turnEl.textContent = game.turn()==="w"?"Білі":"Чорні";
  document.querySelector("#white-captured").textContent = "";
  document.querySelector("#black-captured").textContent = "";
  const history=game.history({verbose:true});
  movesEl.innerHTML="";
  if(!history.length){movesEl.innerHTML='<li class="empty">Поки ходів немає</li>';}
  for(let i=0;i<history.length;i+=2){
    const li=document.createElement("li");
    li.textContent=`${Math.floor(i/2)+1}. ${history[i].san}${history[i+1]?"   "+history[i+1].san:""}`;
    movesEl.append(li);
  }
  movesEl.scrollTop=movesEl.scrollHeight;
  if(game.isCheckmate()) statusEl.textContent=`Мат! Перемогли ${game.turn()==="w"?"чорні":"білі"}.`;
  else if(game.isDraw()) statusEl.textContent="Нічия. Партія завершена.";
  else if(game.isCheck()) statusEl.textContent=`Шах! Хід ${game.turn()==="w"?"білих":"чорних"}.`;
  else statusEl.textContent=`Хід ${game.turn()==="w"?"білих":"чорних"}.`;
}
function tapSquare(sq){
  if(game.isGameOver()) return;
  const piece=game.get(sq);
  if(selected && legalTargets.includes(sq)){
    const from=selected;
    try{
      const move=game.move({from,to:sq,promotion:"q"});
      lastMove={from:move.from,to:move.to};
    }catch(e){}
    selected=null;legalTargets=[];render();return;
  }
  if(piece && piece.color===game.turn()){
    selected=sq;
    legalTargets=game.moves({square:sq,verbose:true}).map(m=>m.to);
  }else{selected=null;legalTargets=[];}
  render();
}
document.querySelector("#new-game").addEventListener("click",()=>{game.reset();selected=null;legalTargets=[];lastMove=null;render();});
document.querySelector("#undo").addEventListener("click",()=>{const m=game.undo();if(m)lastMove=null;selected=null;legalTargets=[];render();});
render();
if("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
