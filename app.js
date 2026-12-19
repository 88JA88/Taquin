const boardEl = document.querySelector('#board');
const rowsInput = document.querySelector('#rows');
const colsInput = document.querySelector('#cols');
const movesEl = document.querySelector('#moves');
const pluralEl = document.querySelector('#plural');
const sizeEl = document.querySelector('#boardSize');
const summaryEl = document.querySelector('#gridSummary');
const hintEl = document.querySelector('#hint');
let rows = 4, cols = 4, values = [], moves = 0, dragIndex = null;

function bounded(input) { return Math.max(2, Math.min(10, Number.parseInt(input.value, 10) || 2)); }
function shuffled(size) { const a = Array.from({length:size - 1}, (_,i) => i + 1); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } const empty = Math.floor(Math.random()*size); a.splice(empty,0,null); return a; }
function movable(index) { const empty = values.indexOf(null); return index !== empty && (Math.floor(index / cols) === Math.floor(empty / cols) || index % cols === empty % cols); }
function updateText() { sizeEl.textContent = `${rows} × ${cols}`; summaryEl.textContent = `${rows} × ${cols} · ${rows * cols - 1} nombres à placer`; movesEl.textContent=moves; pluralEl.textContent=moves === 1 ? '' : 's'; }
function setHint(text, error=false) { hintEl.textContent=text; hintEl.classList.toggle('is-error',error); }
function render() { boardEl.style.setProperty('--columns', cols); boardEl.style.aspectRatio = `${cols} / ${rows}`; boardEl.setAttribute('aria-rowcount',rows);boardEl.setAttribute('aria-colcount',cols);boardEl.innerHTML=''; const empty=values.indexOf(null); values.forEach((value,index)=>{const cell=document.createElement(value===null?'div':'button');cell.className=value===null?'empty':'tile';cell.dataset.index=index;cell.style.gridColumn=(index%cols)+1;cell.style.gridRow=Math.floor(index/cols)+1;if(value===null){cell.setAttribute('aria-label','Case vide');}else{cell.textContent=value;cell.type='button';cell.draggable=true;cell.setAttribute('role','gridcell');cell.setAttribute('aria-label',`Nombre ${value}${movable(index)?', déplaçable vers la case vide':''}`);if(movable(index))cell.classList.add('is-movable');}boardEl.append(cell);}); updateText(); }
function newGame(){ rows=bounded(rowsInput);cols=bounded(colsInput);rowsInput.value=rows;colsInput.value=cols;values=shuffled(rows*cols);moves=0;render();setHint('Poussez un nombre vers la case vide : toute la rangée avance.'); }
function shiftPushedTiles(board, selectedIndex, emptyIndex){
  const shifted=[...board];
  const sameRow=Math.floor(selectedIndex/cols)===Math.floor(emptyIndex/cols);
  const step=(sameRow ? 1 : cols)*Math.sign(emptyIndex-selectedIndex);
  // Chaque nombre rejoint la case immédiatement devant lui, vers la case vide.
  for(let source=selectedIndex;source!==emptyIndex;source+=step){
    shifted[source+step]=board[source];
  }
  shifted[selectedIndex]=null;
  return shifted;
}
function pushToEmpty(selectedIndex){
  if(!movable(selectedIndex)){setHint('Ce nombre doit être sur la même ligne ou colonne que la case vide.',true);return false;}
  const emptyIndex=values.indexOf(null);
  values=shiftPushedTiles(values,selectedIndex,emptyIndex);
  moves++;render();setHint('La poussée est faite : chaque nombre a avancé d’une case.');return true;
}
document.querySelectorAll('.new-game').forEach(btn=>btn.addEventListener('click',newGame));
document.querySelectorAll('.step').forEach(btn=>btn.addEventListener('click',()=>{const input=document.querySelector(`#${btn.dataset.target}`);input.value=Math.max(2,Math.min(10,bounded(input)+Number(btn.dataset.delta)));}));
[rowsInput,colsInput].forEach(i=>i.addEventListener('change',()=>{i.value=bounded(i);}));
boardEl.addEventListener('dragstart',e=>{const tile=e.target.closest('.tile');if(!tile)return;dragIndex=Number(tile.dataset.index);tile.classList.add('is-dragging');e.dataTransfer.effectAllowed='move';});
boardEl.addEventListener('dragend',e=>{e.target.closest('.tile')?.classList.remove('is-dragging');dragIndex=null;});
boardEl.addEventListener('dragover',e=>{if(dragIndex!==null)e.preventDefault();});
boardEl.addEventListener('drop',e=>{e.preventDefault();if(dragIndex!==null)pushToEmpty(dragIndex);});
boardEl.addEventListener('click',e=>{const tile=e.target.closest('.tile');if(tile)pushToEmpty(Number(tile.dataset.index));});
let pointerStart=null;
boardEl.addEventListener('pointerdown',e=>{const tile=e.target.closest('.tile');if(!tile)return;pointerStart={index:Number(tile.dataset.index),x:e.clientX,y:e.clientY};tile.setPointerCapture?.(e.pointerId);});
boardEl.addEventListener('pointerup',e=>{if(!pointerStart)return; const dx=e.clientX-pointerStart.x,dy=e.clientY-pointerStart.y; if(Math.hypot(dx,dy)>16)pushToEmpty(pointerStart.index); pointerStart=null;});
newGame();
