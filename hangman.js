/* =========================================================
   HANGMAN MINI-GAME — Chapter 2 phase 2
   Dad guesses letters to spell HERO. Keyboard + touch supported.
   ========================================================= */

(function(){
  const WORD = 'HERO';
  const MAX_WRONG = 6;

  const HANGMAN_PARTS = [
    '<line x1="40" y1="130" x2="40" y2="30" stroke="#60a5fa" stroke-width="2"/><line x1="40" y1="30" x2="80" y2="30" stroke="#60a5fa" stroke-width="2"/><line x1="80" y1="30" x2="80" y2="45" stroke="#60a5fa" stroke-width="2"/><line x1="20" y1="130" x2="60" y2="130" stroke="#60a5fa" stroke-width="2"/>',
    '<circle cx="80" cy="55" r="10" stroke="#e5e7eb" stroke-width="2" fill="none"/>',
    '<line x1="80" y1="65" x2="80" y2="95" stroke="#e5e7eb" stroke-width="2"/>',
    '<line x1="80" y1="75" x2="65" y2="88" stroke="#e5e7eb" stroke-width="2"/>',
    '<line x1="80" y1="75" x2="95" y2="88" stroke="#e5e7eb" stroke-width="2"/>',
    '<line x1="80" y1="95" x2="68" y2="118" stroke="#e5e7eb" stroke-width="2"/><line x1="80" y1="95" x2="92" y2="118" stroke="#e5e7eb" stroke-width="2"/>'
  ];

  let state = null;

  window.initHangmanGame = function(){
    const wrap = document.getElementById('hangman-wrap');
    if (!wrap) return;

    wrap.hidden = false;
    wrap.classList.add('visible');
    wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    wrap.innerHTML = `
      <style>
        #hmCard{
          background:#0d1320;
          border:1px solid #1f2937;
          border-radius:18px;
          padding:18px;
        }
        #hmStatusRow{
          display:flex;
          justify-content:space-between;
          align-items:center;
          font-family:'JetBrains Mono', monospace;
          font-size:12px;
          color:#aab2c5;
          margin-bottom:14px;
          padding:0 4px;
          flex-wrap:wrap;
          gap:8px;
        }
        #hmStatusRow .wrong{ color:#f87171; }
        #hmStatusRow .guesses{ color:#60a5fa; }
        #hmPlayArea{
          display:flex;
          gap:18px;
          align-items:center;
          justify-content:center;
          flex-wrap:wrap;
          margin-bottom:16px;
        }
        #hmFigure svg{ width:120px; height:140px; display:block; }
        #hmWord{
          font-family:'Space Grotesk', sans-serif;
          font-weight:700;
          font-size:clamp(28px,6vw,40px);
          letter-spacing:0.35em;
          color:#fbbf24;
          text-align:center;
          min-width:180px;
        }
        #hmLetters{
          display:flex;
          flex-wrap:wrap;
          gap:6px;
          justify-content:center;
          max-width:520px;
          margin:0 auto;
        }
        .hmLetter{
          font-family:'JetBrains Mono', monospace;
          font-size:13px;
          font-weight:600;
          width:34px;
          height:34px;
          border:1px solid #1f2937;
          border-radius:8px;
          background:#121826;
          color:#e5e7eb;
          cursor:pointer;
          transition:background .15s, border-color .15s, color .15s;
        }
        .hmLetter:hover:not(:disabled){
          border-color:#60a5fa;
          background:#1a2236;
        }
        .hmLetter:disabled{
          opacity:0.35;
          cursor:default;
        }
        .hmLetter.correct:disabled{
          opacity:1;
          color:#34d399;
          border-color:#34d399;
          background:#0d1f1a;
        }
        .hmLetter.wrong:disabled{
          opacity:1;
          color:#f87171;
          border-color:#7f1d1d;
          background:#1a0d0d;
        }
        #hmOverlay{
          position:absolute;
          inset:0;
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:center;
          gap:12px;
          background:rgba(10,14,23,0.82);
          backdrop-filter:blur(3px);
          border-radius:12px;
          text-align:center;
          padding:20px;
        }
        #hmOverlay.hidden{ display:none; }
        #hmOverlay h3{
          font-family:'Space Grotesk', sans-serif;
          font-size:20px;
          color:#fff;
        }
        #hmOverlay p{
          font-family:'Inter', sans-serif;
          font-size:13px;
          color:#aab2c5;
          max-width:280px;
        }
        .hmBtn{
          font-family:'Space Grotesk', sans-serif;
          font-weight:600;
          background:#fbbf24;
          color:#0a0e17;
          border:none;
          padding:11px 26px;
          border-radius:999px;
          cursor:pointer;
          font-size:14px;
        }
        .hmBtn:hover{ filter:brightness(1.08); }
        #hmCanvasWrap{
          position:relative;
          border-radius:12px;
          overflow:hidden;
          background:#0a0e17;
          border:1px solid #1f2937;
          padding:16px;
          min-height:180px;
        }
        #hmHint{
          margin-top:12px;
          text-align:center;
          font-family:'JetBrains Mono', monospace;
          font-size:11px;
          color:#5b6479;
          letter-spacing:0.04em;
        }
      </style>

      <div id="hmCard">
        <div id="hmStatusRow">
          <span class="wrong" id="hmWrong">WRONG: 0/6</span>
          <span id="hmLabel">GUESS A LETTER</span>
          <span class="guesses" id="hmGuesses">GUESSES: —</span>
        </div>
        <div id="hmCanvasWrap">
          <div id="hmPlayArea">
            <div id="hmFigure">
              <svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg" id="hmSvg"></svg>
            </div>
            <div id="hmWord"></div>
          </div>
          <div id="hmOverlay" class="hidden">
            <h3 id="hmOverlayTitle"></h3>
            <p id="hmOverlayMsg"></p>
            <button class="hmBtn" id="hmReplayBtn">Play again</button>
          </div>
        </div>
        <div id="hmLetters"></div>
        <div id="hmHint">click a letter or press A–Z on your keyboard</div>
      </div>
    `;

    state = {
      word: WORD,
      guessed: new Set(),
      wrong: 0,
      over: false
    };

    buildLetterGrid();
    render();
    document.getElementById('hmReplayBtn').addEventListener('click', resetGame);
    document.addEventListener('keydown', onKeyDown);
  };

  function buildLetterGrid(){
    const grid = document.getElementById('hmLetters');
    grid.innerHTML = '';
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(letter => {
      const btn = document.createElement('button');
      btn.className = 'hmLetter';
      btn.textContent = letter;
      btn.type = 'button';
      btn.addEventListener('click', () => guess(letter));
      grid.appendChild(btn);
    });
  }

  function onKeyDown(e){
    if (!state || state.over) return;
    const key = e.key.toUpperCase();
    if (key.length === 1 && key >= 'A' && key <= 'Z') guess(key);
  }

  function guess(letter){
    if (!state || state.over || state.guessed.has(letter)) return;
    state.guessed.add(letter);

    if (!state.word.includes(letter)){
      state.wrong++;
      if (state.wrong >= MAX_WRONG) state.over = true;
    } else if ([...state.word].every(ch => state.guessed.has(ch))){
      state.over = true;
    }

    render();
    if (state.over) showEndOverlay();
  }

  function render(){
    const svg = document.getElementById('hmSvg');
    const wordEl = document.getElementById('hmWord');
    const wrongEl = document.getElementById('hmWrong');
    const guessesEl = document.getElementById('hmGuesses');

    svg.innerHTML = HANGMAN_PARTS.slice(0, state.wrong).join('');

    wordEl.textContent = [...state.word]
      .map(ch => state.guessed.has(ch) ? ch : '_')
      .join(' ');

    wrongEl.textContent = `WRONG: ${state.wrong}/${MAX_WRONG}`;
    const list = [...state.guessed].sort().join(' ');
    guessesEl.textContent = `GUESSES: ${list || '—'}`;

    document.querySelectorAll('.hmLetter').forEach(btn => {
      const L = btn.textContent;
      btn.disabled = state.guessed.has(L);
      btn.classList.remove('correct', 'wrong');
      if (state.guessed.has(L)){
        btn.classList.add(state.word.includes(L) ? 'correct' : 'wrong');
      }
    });
  }

  function showEndOverlay(){
    const won = [...state.word].every(ch => state.guessed.has(ch));
    const overlay = document.getElementById('hmOverlay');
    const title = document.getElementById('hmOverlayTitle');
    const msg = document.getElementById('hmOverlayMsg');

    title.textContent = won ? 'You got it, Dad!' : 'So close!';
    msg.textContent = won
      ? '— Tiya'
      : `The word was ${WORD}. Love you anyway.`;
    overlay.classList.remove('hidden');
  }

  function resetGame(){
    state = {
      word: WORD,
      guessed: new Set(),
      wrong: 0,
      over: false
    };
    document.getElementById('hmOverlay').classList.add('hidden');
    document.querySelectorAll('.hmLetter').forEach(btn => {
      btn.disabled = false;
      btn.classList.remove('correct', 'wrong');
    });
    render();
  }
})();
