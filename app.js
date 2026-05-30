/* =============================================
   MUNDO FELIZ — app.js
   Navegación + 7 minijuegos completos
   ============================================= */

/* ────────────────────────────────────────────
   ESTADO GLOBAL
──────────────────────────────────────────── */
const STATE = {
  modo: 'solo',          // 'solo' | 'multi'
  jugadores: [],         // [{nombre, emoji, color}]
  turnoIdx: 0,
  puntos: {},            // {nombre: número}
  juegoActual: null,
};

const PLAYER_EMOJIS  = ['🐸','🦋','🐥','🦄'];
const PLAYER_COLORS  = ['#FF85A1','#5BB8F5','#7CC44E','#FFB830'];
const PLAYER_BORDERS = ['#FFD6E7','#D6F0FF','#E8F5D6','#FFF3D6'];

/* ────────────────────────────────────────────
   NAVEGACIÓN ENTRE PANTALLAS
──────────────────────────────────────────── */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.toggle('active', s.id === id);
  });
}

function elegirModo(modo) {
  STATE.modo = modo;
  document.querySelectorAll('.mode-card').forEach(c => c.classList.remove('selected'));
  document.getElementById('btn-' + (modo === 'solo' ? 'solo' : 'multi')).classList.add('selected');

  if (modo === 'solo') {
    STATE.jugadores = [{ nombre: '¡Tú!', emoji: '🌟', color: PLAYER_COLORS[0] }];
    STATE.puntos = { '¡Tú!': 0 };
    STATE.turnoIdx = 0;
    mostrarGaleria();
  } else {
    showScreen('screen-players');
    elegirCantidad(2);
  }
}

function elegirCantidad(n) {
  document.querySelectorAll('.count-btn').forEach(b => {
    b.classList.toggle('active', parseInt(b.dataset.count) === n);
  });
  const wrap = document.getElementById('player-inputs');
  wrap.innerHTML = '';
  for (let i = 0; i < n; i++) {
    const row = document.createElement('div');
    row.className = 'player-input-row';
    row.innerHTML = `<span>${PLAYER_EMOJIS[i]}</span>
      <input type="text" id="pname-${i}" placeholder="Jugador ${i+1}" maxlength="12" value="" />`;
    wrap.appendChild(row);
  }
}

function confirmarJugadores() {
  const inputs = document.querySelectorAll('#player-inputs input');
  STATE.jugadores = [];
  STATE.puntos = {};
  inputs.forEach((inp, i) => {
    const nombre = inp.value.trim() || `Jugador ${i+1}`;
    STATE.jugadores.push({ nombre, emoji: PLAYER_EMOJIS[i], color: PLAYER_COLORS[i] });
    STATE.puntos[nombre] = 0;
  });
  STATE.turnoIdx = 0;
  mostrarGaleria();
}

function mostrarGaleria() {
  const banner = document.getElementById('players-banner');
  banner.innerHTML = STATE.jugadores.map((j, i) =>
    `<div class="player-chip" style="border-color:${PLAYER_COLORS[i]};color:${PLAYER_COLORS[i]}">
       ${j.emoji} ${j.nombre}
     </div>`
  ).join('');
  showScreen('screen-gallery');
}

function volver(screenId) { showScreen(screenId); }

function volverAlInicio() {
  STATE.turnoIdx = 0;
  showScreen('screen-welcome');
}

function volverGaleria() {
  if (STATE.modo === 'multi') avanzarTurno();
  showScreen('screen-gallery');
}

function avanzarTurno() {
  STATE.turnoIdx = (STATE.turnoIdx + 1) % STATE.jugadores.length;
}

function jugadorActual() {
  return STATE.jugadores[STATE.turnoIdx];
}

/* ────────────────────────────────────────────
   LANZAR JUEGO
──────────────────────────────────────────── */
function abrirJuego(tipo) {
  STATE.juegoActual = tipo;
  const gc = document.getElementById('game-container');
  gc.innerHTML = '';
  showScreen('screen-game');

  const builders = {
    puzzle:     buildPuzzle,
    paint:      buildPaint,
    wordsearch: buildWordSearch,
    tictactoe:  buildTicTacToe,
    solitaire:  buildSolitaire,
    soup:       buildSoupLetras,
    memory:     buildMemory,
  };
  if (builders[tipo]) builders[tipo](gc);
}

/* ────────────────────────────────────────────
   HELPERS UI
──────────────────────────────────────────── */
function makeHeader(title, icon) {
  const j = jugadorActual();
  const turnoHtml = STATE.modo === 'multi'
    ? `<div class="turn-indicator">${j.emoji} Turno de ${j.nombre}</div>` : '';
  const scoreHtml = STATE.modo === 'multi'
    ? `<div class="score-bar">
        ${STATE.jugadores.map((jj,i) =>
          `<div class="score-chip" style="border-color:${PLAYER_COLORS[i]};color:${PLAYER_COLORS[i]}">
            ${jj.emoji} ${jj.nombre}: ${STATE.puntos[jj.nombre]||0}
           </div>`
        ).join('')}
       </div>` : '';
  return `<div class="game-header">
    <button class="back-btn" onclick="volverGaleria()">← Juegos</button>
    <div class="game-title">${icon} ${title}</div>
    ${turnoHtml}
  </div>
  <div style="margin-bottom:10px">${scoreHtml}</div>`;
}

function showModal({ emoji, title, sub, btns }) {
  const ov = document.createElement('div');
  ov.className = 'modal-overlay';
  ov.innerHTML = `<div class="modal-box">
    <span class="modal-emoji">${emoji}</span>
    <div class="modal-title">${title}</div>
    <div class="modal-sub">${sub}</div>
    <div class="modal-btns">
      ${btns.map(b => `<button class="modal-btn ${b.cls||''}" onclick="${b.fn}">${b.label}</button>`).join('')}
    </div>
  </div>`;
  document.body.appendChild(ov);
  window._currentModal = ov;
}

function closeModal() {
  if (window._currentModal) { window._currentModal.remove(); window._currentModal = null; }
}

function sumarPunto(nombre) {
  STATE.puntos[nombre] = (STATE.puntos[nombre] || 0) + 1;
}

function lanzarConfeti() {
  const colors = ['#FF85A1','#5BB8F5','#7CC44E','#FFB830','#C07BF5','#FF8C5A','#3ECFA0'];
  const cont = document.getElementById('confetti-container');
  for (let i = 0; i < 70; i++) {
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    p.style.left = Math.random()*100 + 'vw';
    p.style.background = colors[Math.floor(Math.random()*colors.length)];
    p.style.width = (8+Math.random()*8) + 'px';
    p.style.height = (8+Math.random()*8) + 'px';
    p.style.animationDuration = (1.5+Math.random()*2) + 's';
    p.style.animationDelay = Math.random()*1 + 's';
    cont.appendChild(p);
    setTimeout(() => p.remove(), 4000);
  }
}

/* ════════════════════════════════════════════
   1. ROMPECABEZAS
   ════════════════════════════════════════════ */
function buildPuzzle(gc) {
  const EMOJIS = ['🐸','🐬','🦋','🐥','🌸','🦄','🌈','🐙','🦊'];
  let pieces = [...EMOJIS]; // 9 piezas = 3x3
  let correctOrder = [...EMOJIS];
  // mezclar
  for (let i = pieces.length-1; i > 0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [pieces[i],pieces[j]] = [pieces[j],pieces[i]];
  }
  let selected = null;

  function render() {
    gc.innerHTML = makeHeader('Rompecabezas','🧩') +
      `<div class="puzzle-wrap">
        <p style="color:var(--text-soft);font-weight:700;text-align:center">
          ¡Mueve las piezas para ordenarlas!</p>
        <div class="puzzle-board" style="grid-template-columns:repeat(3,1fr)" id="pb"></div>
        <div style="color:var(--text-soft);font-size:.9rem;text-align:center">
          Orden correcto: ${correctOrder.join(' ')}
        </div>
      </div>`;
    const pb = document.getElementById('pb');
    pieces.forEach((em, i) => {
      const cell = document.createElement('div');
      cell.className = 'puzzle-piece' + (selected===i ? ' selected' : '');
      cell.textContent = em;
      cell.onclick = () => clickPiece(i);
      pb.appendChild(cell);
    });
  }

  function clickPiece(i) {
    if (selected === null) { selected = i; render(); return; }
    if (selected === i)    { selected = null; render(); return; }
    [pieces[selected], pieces[i]] = [pieces[i], pieces[selected]];
    selected = null;
    render();
    checkWin();
  }

  function checkWin() {
    if (pieces.every((p,i) => p === correctOrder[i])) {
      // marcar correctas
      document.querySelectorAll('.puzzle-piece').forEach(c => c.classList.add('correct'));
      const j = jugadorActual();
      sumarPunto(j.nombre);
      lanzarConfeti();
      setTimeout(() => {
        showModal({
          emoji:'🎉', title:'¡Completaste el rompecabezas!',
          sub: STATE.modo==='multi' ? `+1 punto para ${j.emoji} ${j.nombre}!` : '¡Muy bien hecho!',
          btns:[
            {label:'Jugar de nuevo', cls:'primary', fn:'closeModal();abrirJuego("puzzle")'},
            {label:'Otros juegos',   cls:'secondary', fn:'closeModal();volverGaleria()'},
          ]
        });
      }, 600);
    }
  }
  render();
}

/* ════════════════════════════════════════════
   2. DIBUJO Y PINTURA
   ════════════════════════════════════════════ */
function buildPaint(gc) {
  const COLORS = ['#FF85A1','#5BB8F5','#7CC44E','#FFB830','#C07BF5','#FF8C5A',
                  '#3ECFA0','#F06292','#37474F','#FFFFFF','#000000'];
  const BRUSHES = [{label:'Fino', size:4},{label:'Medio', size:10},{label:'Grueso',size:20},{label:'Borrar',size:30}];
  let curColor = COLORS[0], curSize = 10, erasing = false, drawing = false;
  let lastX=0, lastY=0;

  gc.innerHTML = makeHeader('Dibujo y Pintura','🎨') +
    `<div class="paint-wrap">
      <div class="paint-toolbar" id="ptb"></div>
      <canvas id="paint-canvas" width="600" height="400"></canvas>
      <div class="paint-actions">
        <button class="action-btn" onclick="paintClear()">🗑️ Limpiar</button>
        <button class="action-btn" onclick="paintSave()">💾 Guardar</button>
      </div>
    </div>`;

  const tb = document.getElementById('ptb');
  COLORS.forEach(c => {
    const sw = document.createElement('div');
    sw.className = 'color-swatch' + (c===curColor?' active':'');
    sw.style.background = c;
    sw.style.border = c==='#FFFFFF' ? '3px solid #ccc' : '3px solid transparent';
    sw.onclick = () => {
      curColor = c; erasing = false;
      document.querySelectorAll('.color-swatch').forEach(s=>s.classList.remove('active'));
      sw.classList.add('active');
      document.querySelectorAll('.brush-btn').forEach(b=>b.classList.remove('active'));
    };
    tb.appendChild(sw);
  });
  tb.appendChild(document.createElement('span')).textContent = '|';
  BRUSHES.forEach(br => {
    const btn = document.createElement('button');
    btn.className = 'brush-btn' + (br.size===10?' active':'');
    btn.textContent = br.label;
    btn.onclick = () => {
      curSize = br.size; erasing = br.label==='Borrar';
      document.querySelectorAll('.brush-btn').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
    };
    tb.appendChild(btn);
  });

  const canvas = document.getElementById('paint-canvas');
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  function getPos(e) {
    const r = canvas.getBoundingClientRect();
    const scaleX = canvas.width / r.width;
    const scaleY = canvas.height / r.height;
    if (e.touches) {
      return [(e.touches[0].clientX-r.left)*scaleX, (e.touches[0].clientY-r.top)*scaleY];
    }
    return [(e.clientX-r.left)*scaleX, (e.clientY-r.top)*scaleY];
  }

  function startDraw(e) {
    drawing=true; [lastX,lastY]=getPos(e);
    e.preventDefault();
  }
  function draw(e) {
    if (!drawing) return;
    e.preventDefault();
    const [x,y] = getPos(e);
    ctx.beginPath();
    ctx.strokeStyle = erasing ? '#FFFFFF' : curColor;
    ctx.lineWidth = erasing ? 30 : curSize;
    ctx.moveTo(lastX,lastY); ctx.lineTo(x,y); ctx.stroke();
    [lastX,lastY]=[x,y];
  }
  function stopDraw() { drawing=false; }

  canvas.addEventListener('mousedown', startDraw);
  canvas.addEventListener('mousemove', draw);
  canvas.addEventListener('mouseup', stopDraw);
  canvas.addEventListener('mouseleave', stopDraw);
  canvas.addEventListener('touchstart', startDraw, {passive:false});
  canvas.addEventListener('touchmove', draw, {passive:false});
  canvas.addEventListener('touchend', stopDraw);

  window.paintClear = () => { ctx.fillStyle='#FFFFFF'; ctx.fillRect(0,0,canvas.width,canvas.height); };
  window.paintSave  = () => {
    const a = document.createElement('a');
    a.href = canvas.toDataURL();
    a.download = 'mi-dibujo.png';
    a.click();
  };
}

/* ════════════════════════════════════════════
   3. PUPILETRAS (Letras en Tablero a buscar en cualquier dirección)
   ════════════════════════════════════════════ */
function buildWordSearch(gc) {
  const WORDLIST = ['GATO','PERRO','SOL','LUNA','PATO','OSO','PEZ','LEON'];
  const SIZE = 8;
  const words = WORDLIST.slice(0,6);
  const grid = Array.from({length:SIZE},()=>Array(SIZE).fill(''));
  const placed = []; // {word,cells:[{r,c}]}

  function placeWord(word) {
    const dirs = [[0,1],[1,0],[1,1],[0,-1]];
    for (let t=0;t<200;t++) {
      const dir = dirs[Math.floor(Math.random()*dirs.length)];
      const r = Math.floor(Math.random()*SIZE);
      const c = Math.floor(Math.random()*SIZE);
      const cells = [];
      let ok = true;
      for (let i=0;i<word.length;i++) {
        const nr=r+dir[0]*i, nc=c+dir[1]*i;
        if (nr<0||nr>=SIZE||nc<0||nc>=SIZE) {ok=false;break;}
        if (grid[nr][nc] && grid[nr][nc]!==word[i]) {ok=false;break;}
        cells.push({r:nr,c:nc});
      }
      if (ok) { cells.forEach((cl,i)=>grid[cl.r][cl.c]=word[i]); placed.push({word,cells}); return true; }
    }
    return false;
  }

  words.forEach(w=>placeWord(w));
  const alpha='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for(let r=0;r<SIZE;r++) for(let c=0;c<SIZE;c++)
    if(!grid[r][c]) grid[r][c]=alpha[Math.floor(Math.random()*26)];

  const foundWords = new Set();
  let selecting = [], selStart = null;

  function render() {
    gc.innerHTML = makeHeader('Pupiletras','🔤') +
      `<div class="wp-wrap">
        <div class="wp-grid" id="wg" style="grid-template-columns:repeat(${SIZE},1fr)"></div>
        <div class="wp-words" id="ww"></div>
      </div>`;
    const wg = document.getElementById('wg');
    for(let r=0;r<SIZE;r++) for(let c=0;c<SIZE;c++) {
      const cell = document.createElement('div');
      cell.className = 'wp-cell';
      cell.textContent = grid[r][c];
      cell.dataset.r = r; cell.dataset.c = c;
      const isFound = placed.some(p=>p.cells.some(cl=>cl.r===r&&cl.c===c)&&foundWords.has(p.word));
      const isSel   = selecting.some(s=>s.r===r&&s.c===c);
      if (isFound) cell.classList.add('found');
      if (isSel)   cell.classList.add('sel');
      cell.addEventListener('mousedown', ()=>startSel(r,c));
      cell.addEventListener('mouseenter',()=>extendSel(r,c));
      cell.addEventListener('touchstart',()=>startSel(r,c),{passive:true});
      cell.addEventListener('touchmove', e=>{
        const t=e.touches[0], el=document.elementFromPoint(t.clientX,t.clientY);
        if(el&&el.dataset.r!==undefined) extendSel(+el.dataset.r,+el.dataset.c);
      },{passive:true});
      wg.appendChild(cell);
    }
    document.addEventListener('mouseup', ()=>endSel(), {once:true});
    document.addEventListener('touchend',()=>endSel(), {once:true});

    const ww = document.getElementById('ww');
    words.forEach(w=>{
      const d = document.createElement('div');
      d.className='wp-word'+(foundWords.has(w)?' found':'');
      d.textContent=w; ww.appendChild(d);
    });
  }

  function startSel(r,c) { selecting=[{r,c}]; selStart={r,c}; render(); }
  function extendSel(r,c) {
    if(!selStart) return;
    const dr=r-selStart.r, dc=c-selStart.c;
    const len=Math.max(Math.abs(dr),Math.abs(dc));
    if(len===0){selecting=[selStart];render();return;}
    const stepR=dr===0?0:(dr>0?1:-1), stepC=dc===0?0:(dc>0?1:-1);
    if(Math.abs(dr)!==Math.abs(dc)&&dr!==0&&dc!==0){return;}
    const cells=[];
    for(let i=0;i<=len;i++) cells.push({r:selStart.r+stepR*i,c:selStart.c+stepC*i});
    selecting=cells; render();
  }
  function endSel() {
    if(!selecting.length){return;}
    const word=selecting.map(s=>grid[s.r][s.c]).join('');
    const wordRev=word.split('').reverse().join('');
    const match=placed.find(p=>p.word===word||p.word===wordRev);
    if(match&&!foundWords.has(match.word)) {
      foundWords.add(match.word);
      if(STATE.modo==='multi'){sumarPunto(jugadorActual().nombre);}
      lanzarConfeti();
    }
    selecting=[]; selStart=null; render();
    if(foundWords.size===words.length) {
      const j=jugadorActual();
      setTimeout(()=>showModal({
        emoji:'🏆',title:'¡Encontraste todas las palabras!',
        sub:STATE.modo==='multi'?`${j.emoji} ${j.nombre} ganó esta ronda!`:'¡Eres increíble!',
        btns:[
          {label:'Otra vez',cls:'primary',fn:'closeModal();abrirJuego("wordsearch")'},
          {label:'Otros juegos',cls:'secondary',fn:'closeModal();volverGaleria()'},
        ]
      }),400);
    }
  }
  render();
}

/* ════════════════════════════════════════════
   4. TRES EN RAYA
   ════════════════════════════════════════════ */
function buildTicTacToe(gc) {
  const players = STATE.jugadores.slice(0,2);
  const syms = ['⭕','❌'];
  let board = Array(9).fill(null);
  let current = 0; // índice en players
  const scores = {};
  players.forEach(p=>scores[p.nombre]=0);
  const WINS = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

  function checkWin(b) {
    for(const [a,bb,c] of WINS) if(b[a]&&b[a]===b[bb]&&b[a]===b[c]) return [a,bb,c];
    return null;
  }

  function render(winLine=null) {
    const p = players[current % players.length];
    gc.innerHTML = makeHeader('Tres en Raya','⭕') +
      `<div class="ttt-wrap">
        <div class="ttt-scores">
          ${players.map((pl,i)=>`
            <div class="ttt-score">
              <span>${syms[i]}</span>
              <strong style="font-size:1.3rem">${scores[pl.nombre]}</strong>
              <label>${pl.emoji} ${pl.nombre}</label>
            </div>`).join('')}
        </div>
        <div class="ttt-status">Turno: ${p.emoji} ${p.nombre} (${syms[current%2]})</div>
        <div class="ttt-board" id="ttb"></div>
      </div>`;
    const ttb = document.getElementById('ttb');
    board.forEach((v,i)=>{
      const cell=document.createElement('div');
      cell.className='ttt-cell'+(v==='⭕'?' o-mark':v==='❌'?' x-mark':'');
      if(winLine&&winLine.includes(i)) cell.classList.add('win-cell');
      cell.textContent=v||'';
      if(!v&&!winLine) cell.onclick=()=>playTTT(i);
      ttb.appendChild(cell);
    });
  }

  function playTTT(i) {
    if(board[i]) return;
    board[i] = syms[current%2];
    const win = checkWin(board);
    if(win) {
      render(win);
      const winner = players[current%players.length];
      scores[winner.nombre]++;
      sumarPunto(winner.nombre);
      lanzarConfeti();
      setTimeout(()=>showModal({
        emoji:'🎉',title:`¡${winner.emoji} ${winner.nombre} ganó!`,
        sub:'¡Tres en raya!',
        btns:[
          {label:'Otra partida',cls:'primary',fn:'closeModal();tttReset()'},
          {label:'Otros juegos',cls:'secondary',fn:'closeModal();volverGaleria()'},
        ]
      }),400);
      return;
    }
    if(board.every(Boolean)){
      render();
      setTimeout(()=>showModal({
        emoji:'🤝',title:'¡Empate!',sub:'¡Los dos jugaron muy bien!',
        btns:[
          {label:'Otra partida',cls:'primary',fn:'closeModal();tttReset()'},
          {label:'Otros juegos',cls:'secondary',fn:'closeModal();volverGaleria()'},
        ]
      }),300);
      return;
    }
    current++;
    render();
  }

  window.tttReset = () => { board=Array(9).fill(null); current=0; render(); };
  render();
}

/* ════════════════════════════════════════════
   5. SOLITARIO (simplificado / educativo)
   Objetivo: ordenar 4 pilas por palo del As al Rey
   ════════════════════════════════════════════ */
function buildSolitaire(gc) {
  const SUITS = ['♥','♦','♣','♠'];
  const VALS  = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const COLORS = {'♥':'red','♦':'red','♣':'black','♠':'black'};
  const ORDER = Object.fromEntries(VALS.map((v,i)=>[v,i]));

  // deck completo mezclado
  let deck = [];
  SUITS.forEach(s=>VALS.forEach(v=>deck.push({s,v,face:false})));
  for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}

  // 7 columnas
  const cols = Array.from({length:7},(_,i)=>[]);
  let di=0;
  for(let c=0;c<7;c++) for(let r=0;r<=c;r++){
    const card={...deck[di++]};
    card.face = r===c;
    cols[c].push(card);
  }
  const stockPile  = deck.slice(di).map(c=>({...c,face:false}));
  const wastePile  = [];
  const foundations= SUITS.map(s=>({s,cards:[]})); // por palo
  let selected = null; // {source:'col'|'waste', colIdx, cardIdx}
  let moves = 0;

  function canPlaceOnCol(card, topCard) {
    if(!topCard) return card.v==='K';
    return COLORS[card.s]!==COLORS[topCard.s] && ORDER[card.v]===ORDER[topCard.v]-1;
  }
  function canPlaceOnFound(card, found) {
    if(found.cards.length===0) return card.v==='A'&&card.s===found.s;
    const top=found.cards[found.cards.length-1];
    return card.s===found.s && ORDER[card.v]===ORDER[top.v]+1;
  }

  function render() {
    gc.innerHTML = makeHeader('Solitario','🃏') +
      `<div class="sol-wrap">
        <div class="sol-top" id="sol-top"></div>
        <div class="sol-info">Movimientos: <strong>${moves}</strong> — Arrastra o haz clic para seleccionar y colocar</div>
        <div class="sol-columns" id="sol-cols"></div>
      </div>`;

    const top = document.getElementById('sol-top');
    // Stock
    const deckArea = document.createElement('div');
    deckArea.className='sol-deck-area';
    const deckCard=document.createElement('div');
    deckCard.className='sol-card face-down';
    deckCard.style.background='linear-gradient(135deg,var(--purple) 0%,var(--blue) 100%)';
    deckCard.title='Robar carta';
    if(stockPile.length===0){
      deckCard.innerHTML='🔄'; deckCard.style.fontSize='1.8rem';
      deckCard.style.background='rgba(200,180,240,.3)';
      deckCard.style.border='2px dashed var(--purple-d)';
    }
    deckCard.onclick=()=>drawFromStock();
    deckArea.appendChild(deckCard);
    // Waste
    const wasteCard=document.createElement('div');
    if(wastePile.length){
      const wc=wastePile[wastePile.length-1];
      wasteCard.className=`sol-card ${COLORS[wc.s]}`;
      wasteCard.innerHTML=`<div class="sol-suit">${wc.s}</div><div class="sol-val">${wc.v}</div>`;
      wasteCard.onclick=()=>selectCard('waste',0,wastePile.length-1);
      if(selected?.source==='waste') wasteCard.classList.add('selected');
    } else {
      wasteCard.className='sol-card empty-slot'; wasteCard.textContent='🂠';
    }
    deckArea.appendChild(wasteCard);
    top.appendChild(deckArea);

    // Foundations
    const foundDiv=document.createElement('div');
    foundDiv.className='sol-foundations';
    foundations.forEach((f,fi)=>{
      const fd=document.createElement('div');
      if(f.cards.length){
        const fc=f.cards[f.cards.length-1];
        fd.className=`sol-card ${COLORS[fc.s]}`;
        fd.innerHTML=`<div class="sol-suit">${fc.s}</div><div class="sol-val">${fc.v}</div>`;
      } else {
        fd.className='sol-card empty-slot';
        fd.innerHTML=`<div style="font-size:1.5rem;opacity:.5">${f.s}</div>`;
      }
      fd.onclick=()=>placeOnFoundation(fi);
      foundDiv.appendChild(fd);
    });
    top.appendChild(foundDiv);

    // Columns
    const colsDiv=document.getElementById('sol-cols');
    cols.forEach((col,ci)=>{
      const colDiv=document.createElement('div');
      colDiv.className='sol-col';
      if(!col.length){
        const empty=document.createElement('div');
        empty.className='sol-card empty-slot'; empty.style.opacity='.4';
        empty.onclick=()=>placeOnCol(ci);
        colDiv.appendChild(empty);
      }
      col.forEach((card,cdi)=>{
        const cd=document.createElement('div');
        if(card.face){
          cd.className=`sol-card ${COLORS[card.s]}`;
          cd.innerHTML=`<div class="sol-suit">${card.s}</div><div class="sol-val">${card.v}</div>`;
          if(selected?.source==='col'&&selected.colIdx===ci&&selected.cardIdx===cdi)
            cd.classList.add('selected');
          cd.onclick=()=>selectCard('col',ci,cdi);
        } else {
          cd.className='sol-card face-down';
        }
        colDiv.appendChild(cd);
      });
      colDiv.onclick=e=>{
        if(e.target===colDiv) placeOnCol(ci);
      };
      colsDiv.appendChild(colDiv);
    });

    // check win
    if(foundations.every(f=>f.cards.length===13)){
      const j=jugadorActual();
      sumarPunto(j.nombre);
      lanzarConfeti();
      setTimeout(()=>showModal({
        emoji:'👑',title:'¡Solitario Completado!',
        sub:`¡Lo lograste en ${moves} movimientos!`,
        btns:[
          {label:'Jugar de nuevo',cls:'primary',fn:'closeModal();abrirJuego("solitaire")'},
          {label:'Otros juegos',cls:'secondary',fn:'closeModal();volverGaleria()'},
        ]
      }),500);
    }
  }

  function drawFromStock() {
    if(stockPile.length===0){
      wastePile.reverse().forEach(c=>{c.face=false;stockPile.push(c);}); wastePile.length=0;
    } else {
      const c=stockPile.pop(); c.face=true; wastePile.push(c);
    }
    moves++; selected=null; render();
  }

  function selectCard(src,ci,cdi) {
    if(selected){
      // intentar colocar
      let placed=false;
      if(src==='col') placed=tryPlaceToCol(ci,cdi);
      if(!placed){selected={source:src,colIdx:ci,cardIdx:cdi};}
    } else {
      selected={source:src,colIdx:ci,cardIdx:cdi};
    }
    render();
  }

  function getSelectedCard() {
    if(!selected) return null;
    if(selected.source==='waste') return wastePile[selected.cardIdx];
    return cols[selected.colIdx][selected.cardIdx];
  }

  function tryPlaceToCol(targetCol, _) {
    const card=getSelectedCard();
    if(!card) return false;
    const col=cols[targetCol];
    const top=col.length?col[col.length-1]:null;
    if(top&&!top.face) return false;
    if(!canPlaceOnCol(card,top||null)) return false;
    // move
    if(selected.source==='waste'){
      wastePile.pop(); col.push({...card,face:true});
    } else {
      const srcCol=cols[selected.colIdx];
      const moved=srcCol.splice(selected.cardIdx);
      moved.forEach(c=>{c.face=true;col.push(c);});
      if(srcCol.length&&!srcCol[srcCol.length-1].face) srcCol[srcCol.length-1].face=true;
    }
    moves++; selected=null; return true;
  }

  function placeOnCol(targetCol) {
    if(!selected) return;
    const card=getSelectedCard();
    if(!card) return;
    const col=cols[targetCol];
    const top=col.length?col[col.length-1]:null;
    if(top&&!top.face) return;
    if(!canPlaceOnCol(card,top||null)) return;
    if(selected.source==='waste'){
      wastePile.pop(); col.push({...card,face:true});
    } else {
      const srcCol=cols[selected.colIdx];
      const moved=srcCol.splice(selected.cardIdx);
      moved.forEach(c=>{c.face=true;col.push(c);});
      if(srcCol.length&&!srcCol[srcCol.length-1].face) srcCol[srcCol.length-1].face=true;
    }
    moves++; selected=null; render();
  }

  function placeOnFoundation(fi) {
    const card=getSelectedCard();
    if(!card) return;
    if(!canPlaceOnFound(card,foundations[fi])) return;
    if(selected.source==='waste'){
      wastePile.pop();
    } else {
      const srcCol=cols[selected.colIdx];
      srcCol.splice(selected.cardIdx);
      if(srcCol.length&&!srcCol[srcCol.length-1].face) srcCol[srcCol.length-1].face=true;
    }
    foundations[fi].cards.push({...card});
    moves++; selected=null; render();
  }

  render();
}

/* ════════════════════════════════════════════
   6. SOPA DE LETRAS (animales y colores)
   ════════════════════════════════════════════ */
function buildSoupLetras(gc) {
  const WORDLIST = ['ROJO','AZUL','VERDE','ROSA','GATO','PATO','PERRO','SOL'];
  const SIZE = 9;
  const words = WORDLIST.slice(0,7);
  const grid = Array.from({length:SIZE},()=>Array(SIZE).fill(''));
  const placed = [];
  const foundWords = new Set();

  function placeWord(word) {
    const dirs = [[0,1],[1,0],[1,1],[-1,1]];
    for(let t=0;t<300;t++){
      const dir=dirs[Math.floor(Math.random()*dirs.length)];
      const r=Math.floor(Math.random()*SIZE), c=Math.floor(Math.random()*SIZE);
      const cells=[]; let ok=true;
      for(let i=0;i<word.length;i++){
        const nr=r+dir[0]*i, nc=c+dir[1]*i;
        if(nr<0||nr>=SIZE||nc<0||nc>=SIZE){ok=false;break;}
        if(grid[nr][nc]&&grid[nr][nc]!==word[i]){ok=false;break;}
        cells.push({r:nr,c:nc});
      }
      if(ok){cells.forEach((cl,i)=>grid[cl.r][cl.c]=word[i]);placed.push({word,cells});return true;}
    }
    return false;
  }
  words.forEach(w=>placeWord(w));
  const alpha='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for(let r=0;r<SIZE;r++) for(let c=0;c<SIZE;c++)
    if(!grid[r][c]) grid[r][c]=alpha[Math.floor(Math.random()*26)];

  let selecting=[], selStart=null;

  function render(){
    gc.innerHTML = makeHeader('Sopa de Letras','📝') +
      `<div class="soup-wrap">
        <div class="soup-grid" id="sg" style="grid-template-columns:repeat(${SIZE},1fr)"></div>
        <div class="wp-words" id="sw"></div>
      </div>`;
    const sg=document.getElementById('sg');
    for(let r=0;r<SIZE;r++) for(let c=0;c<SIZE;c++){
      const cell=document.createElement('div');
      cell.className='soup-cell';
      cell.textContent=grid[r][c];
      cell.dataset.r=r; cell.dataset.c=c;
      const isFnd=placed.some(p=>p.cells.some(cl=>cl.r===r&&cl.c===c)&&foundWords.has(p.word));
      const isSel=selecting.some(s=>s.r===r&&s.c===c);
      if(isFnd) cell.classList.add('found');
      if(isSel) cell.classList.add('sel');
      cell.addEventListener('mousedown',()=>startS(r,c));
      cell.addEventListener('mouseenter',()=>extS(r,c));
      cell.addEventListener('touchstart',()=>startS(r,c),{passive:true});
      cell.addEventListener('touchmove',e=>{
        const t=e.touches[0],el=document.elementFromPoint(t.clientX,t.clientY);
        if(el&&el.dataset.r!==undefined) extS(+el.dataset.r,+el.dataset.c);
      },{passive:true});
      sg.appendChild(cell);
    }
    document.addEventListener('mouseup',()=>endS(),{once:true});
    document.addEventListener('touchend',()=>endS(),{once:true});

    const sw=document.getElementById('sw');
    words.forEach(w=>{
      const d=document.createElement('div');
      d.className='wp-word'+(foundWords.has(w)?' found':'');
      d.textContent=w; sw.appendChild(d);
    });
  }

  function startS(r,c){selecting=[{r,c}];selStart={r,c};render();}
  function extS(r,c){
    if(!selStart) return;
    const dr=r-selStart.r,dc=c-selStart.c;
    const len=Math.max(Math.abs(dr),Math.abs(dc));
    if(len===0){selecting=[selStart];render();return;}
    const stepR=dr===0?0:(dr>0?1:-1),stepC=dc===0?0:(dc>0?1:-1);
    if(Math.abs(dr)!==Math.abs(dc)&&dr!==0&&dc!==0) return;
    const cells=[];
    for(let i=0;i<=len;i++) cells.push({r:selStart.r+stepR*i,c:selStart.c+stepC*i});
    selecting=cells; render();
  }
  function endS(){
    if(!selecting.length) return;
    const word=selecting.map(s=>grid[s.r][s.c]).join('');
    const wordRev=word.split('').reverse().join('');
    const match=placed.find(p=>p.word===word||p.word===wordRev);
    if(match&&!foundWords.has(match.word)){
      foundWords.add(match.word);
      sumarPunto(jugadorActual().nombre);
      lanzarConfeti();
    }
    selecting=[];selStart=null;render();
    if(foundWords.size===words.length){
      const j=jugadorActual();
      setTimeout(()=>showModal({
        emoji:'🌟',title:'¡Sopa completada!',
        sub:STATE.modo==='multi'?`${j.emoji} ${j.nombre} encontró más palabras!`:'¡Encontraste todo!',
        btns:[
          {label:'Otra sopa',cls:'primary',fn:'closeModal();abrirJuego("soup")'},
          {label:'Otros juegos',cls:'secondary',fn:'closeModal();volverGaleria()'},
        ]
      }),400);
    }
  }
  render();
}

/* ════════════════════════════════════════════
   7. ENCONTRAR PARES (Memoria)
   ════════════════════════════════════════════ */
function buildMemory(gc) {
  const POOL = ['🐸','🦋','🐥','🦄','🌸','🐬','🐙','🦊','🌈','🐻','🦁','🐧'];
  const count = STATE.modo==='multi'&&STATE.jugadores.length>2 ? 8 : 6;
  const emojis = POOL.slice(0,count);
  let cards = [...emojis,...emojis]
    .map((em,i)=>({id:i,em,flipped:false,matched:false}));
  for(let i=cards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]];}

  const playerTurns = STATE.jugadores.map(p=>({nombre:p.nombre, pairs:0}));
  let curPlayer=0, flippedCards=[], locked=false, moves=0;
  const cols = count<=6?4:4;

  function render(){
    const pTurn=STATE.jugadores[curPlayer%STATE.jugadores.length];
    gc.innerHTML = makeHeader('Encontrar Pares','🔍') +
      `<div class="mem-wrap">
        <div class="mem-turns">Movimientos: ${moves}</div>
        <div class="mem-board" id="mb" style="grid-template-columns:repeat(${cols},1fr)"></div>
        ${STATE.modo==='multi'?`<div class="score-bar">
          ${playerTurns.map((pt,i)=>`<div class="score-chip" style="border-color:${PLAYER_COLORS[i]};color:${PLAYER_COLORS[i]}">
            ${STATE.jugadores[i].emoji} ${pt.nombre}: ${pt.pairs} pares
          </div>`).join('')}
        </div>`:''}
        ${STATE.modo==='multi'?`<div class="turn-indicator">${pTurn.emoji} Turno: ${pTurn.nombre}</div>`:''}
      </div>`;
    const mb=document.getElementById('mb');
    cards.forEach(card=>{
      const cd=document.createElement('div');
      if(card.matched){
        cd.className='mem-card matched'; cd.textContent=card.em;
      } else if(card.flipped){
        cd.className='mem-card flipped'; cd.textContent=card.em;
      } else {
        cd.className='mem-card face-down';
      }
      if(!card.matched&&!card.flipped&&!locked) cd.onclick=()=>flipCard(card.id);
      mb.appendChild(cd);
    });
  }

  function flipCard(id){
    if(locked) return;
    const card=cards.find(c=>c.id===id);
    if(!card||card.matched||card.flipped) return;
    card.flipped=true; flippedCards.push(card); moves++;
    if(flippedCards.length===2){
      locked=true;
      if(flippedCards[0].em===flippedCards[1].em){
        flippedCards[0].matched=flippedCards[1].matched=true;
        playerTurns[curPlayer%STATE.jugadores.length].pairs++;
        sumarPunto(STATE.jugadores[curPlayer%STATE.jugadores.length].nombre);
        flippedCards=[]; locked=false;
        lanzarConfeti();
        render();
        if(cards.every(c=>c.matched)){
          const winner=playerTurns.reduce((a,b)=>b.pairs>a.pairs?b:a);
          setTimeout(()=>showModal({
            emoji:'🎊',title:'¡Encontraste todos los pares!',
            sub:STATE.modo==='multi'?`Ganó ${winner.nombre} con ${winner.pairs} pares!`:`¡Lo hiciste en ${moves} movimientos!`,
            btns:[
              {label:'Otra vez',cls:'primary',fn:'closeModal();abrirJuego("memory")'},
              {label:'Otros juegos',cls:'secondary',fn:'closeModal();volverGaleria()'},
            ]
          }),400);
        }
      } else {
        render();
        setTimeout(()=>{
          flippedCards.forEach(c=>{c.flipped=false;});
          flippedCards=[]; locked=false;
          curPlayer++;
          render();
        },1000);
      }
    } else { render(); }
  }
  render();
}
