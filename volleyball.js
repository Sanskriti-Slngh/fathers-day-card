/* =========================================================
   VOLLEYBALL MINI-GAME
   Simple arcade physics: player controls a paddle on the left,
   serves the ball, CPU paddle on the right reacts. First to 5 wins
   a set. Keyboard (arrows + space) and touch/click both supported.
   ========================================================= */

(function(){
  const wrap = document.getElementById('vb-wrap');

  wrap.innerHTML = `
    <style>
      #vbCard{
        background:#0d1320;
        border:1px solid #1f2937;
        border-radius:18px;
        padding:18px;
        max-width:680px;
        margin:0 auto;
      }
      #vbScoreRow{
        display:flex;
        justify-content:space-between;
        align-items:center;
        font-family:'JetBrains Mono', monospace;
        font-size:13px;
        color:#aab2c5;
        margin-bottom:10px;
        padding:0 6px;
      }
      #vbScoreRow .you{ color:#fbbf24; }
      #vbScoreRow .cpu{ color:#60a5fa; }
      #vbCanvasWrap{
        position:relative;
        width:100%;
        aspect-ratio:16/9;
        border-radius:12px;
        overflow:hidden;
        background:linear-gradient(180deg,#16213a 0%, #0d1320 65%, #1a2236 100%);
        touch-action:none;
        cursor:pointer;
      }
      #vbCanvas{ width:100%; height:100%; display:block; }
      #vbOverlay{
        position:absolute; inset:0;
        display:flex; flex-direction:column; align-items:center; justify-content:center;
        gap:14px;
        background:rgba(10,14,23,0.72);
        backdrop-filter:blur(2px);
        font-family:'Space Grotesk', sans-serif;
        color:#fff;
        text-align:center;
        padding:20px;
      }
      #vbOverlay.hidden{ display:none; }
      #vbOverlay h3{ font-size:20px; margin-bottom:2px; }
      #vbOverlay p{ font-family:'Inter',sans-serif; font-size:13px; color:#aab2c5; max-width:320px; }
      .vbBtn{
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
      .vbBtn:hover{ filter:brightness(1.08); }
      #vbControlsHint{
        margin-top:12px;
        text-align:center;
        font-family:'JetBrains Mono', monospace;
        font-size:11px;
        color:#5b6479;
        letter-spacing:0.04em;
      }
    </style>

    <div id="vbCard">
      <div id="vbScoreRow">
        <span class="you" id="vbYouScore">TIYA: 0</span>
        <span id="vbSetLabel">FIRST TO 5</span>
        <span class="cpu" id="vbCpuScore">DAD: 0</span>
      </div>
      <div id="vbCanvasWrap">
        <canvas id="vbCanvas"></canvas>
        <div id="vbOverlay">
          <h3>🏐 Beach rules, family stakes.</h3>
          <p>Move with ← → or drag/touch. Press <b>Space</b> or tap the court to serve and hit the ball.</p>
          <button class="vbBtn" id="vbStartBtn">Serve it up</button>
        </div>
      </div>
      <div id="vbControlsHint">← → move · SPACE / TAP to hit · first to 5 wins the set</div>
    </div>
  `;

  const canvas = document.getElementById('vbCanvas');
  const ctx = canvas.getContext('2d');
  const overlay = document.getElementById('vbOverlay');
  const startBtn = document.getElementById('vbStartBtn');
  const youScoreEl = document.getElementById('vbYouScore');
  const cpuScoreEl = document.getElementById('vbCpuScore');
  const canvasWrap = document.getElementById('vbCanvasWrap');

  let W, H, scale;
  function resize(){
    const rect = canvasWrap.getBoundingClientRect();
    W = canvas.width = rect.width * devicePixelRatio;
    H = canvas.height = rect.height * devicePixelRatio;
    scale = devicePixelRatio;
    ctx.setTransform(scale,0,0,scale,0,0);
  }
  window.addEventListener('resize', resize);
  resize();

  function cw(){ return canvasWrap.getBoundingClientRect().width; }
  function ch(){ return canvasWrap.getBoundingClientRect().height; }

  const NET_H_RATIO = 0.32;
  const GROUND_RATIO = 0.92;

  let state = {
    running:false,
    youScore:0,
    cpuScore:0,
    serving:'you', // who serves next point
    player:{ x:0.22, w:60, speed:0 },
    cpu:{ x:0.78, w:60 },
    ball:{ x:0.22, y:0.5, vx:0, vy:0, r:14, inPlay:false },
    keys:{ left:false, right:false, space:false },
    lastHitBy:null,
    message:null,
    messageTimer:0
  };

  function resetBallToServer(){
    const w = cw(), h = ch();
    const groundY = h*GROUND_RATIO;
    if (state.serving === 'you'){
      state.ball.x = state.player.x * w;
      state.ball.y = groundY - 60;
    } else {
      state.ball.x = state.cpu.x * w;
      state.ball.y = groundY - 60;
    }
    state.ball.vx = 0; state.ball.vy = 0;
    state.ball.inPlay = false;
  }

  function startGame(){
    state.running = true;
    state.youScore = 0; state.cpuScore = 0;
    state.serving = 'you';
    state.player.x = 0.22; state.cpu.x = 0.78;
    overlay.classList.add('hidden');
    resetBallToServer();
    updateScore();
    requestAnimationFrame(loop);
  }
  startBtn.addEventListener('click', startGame);

  function updateScore(){
    youScoreEl.textContent = `TIYA: ${state.youScore}`;
    cpuScoreEl.textContent = `DAD: ${state.cpuScore}`;
  }

  function showMessage(text, ms){
    state.message = text;
    state.messageTimer = ms;
  }

  function endSet(winnerIsYou){
    state.running = false;
    overlay.classList.remove('hidden');
    overlay.innerHTML = `
      <h3>${winnerIsYou ? '🏆 You win the set!' : '😤 Dad takes the set.'}</h3>
      <p>${winnerIsYou ? "Don't let it go to his head." : "Rematch? He'll never let you hear the end of it otherwise."}</p>
      <button class="vbBtn" id="vbStartBtn2">Play again</button>
    `;
    document.getElementById('vbStartBtn2').addEventListener('click', startGame);
  }

  function pointScored(byYou){
    if (byYou){ state.youScore++; state.serving='you'; } else { state.cpuScore++; state.serving='cpu'; }
    updateScore();
    if (state.youScore >= 5) { endSet(true); return; }
    if (state.cpuScore >= 5) { endSet(false); return; }
    showMessage(byYou ? 'POINT — TIYA' : 'POINT — DAD', 1000);
    resetBallToServer();
  }

  /* ---------- input ---------- */
  window.addEventListener('keydown', (e) => {
    if (!state.running) return;
    if (e.code === 'ArrowLeft') state.keys.left = true;
    if (e.code === 'ArrowRight') state.keys.right = true;
    if (e.code === 'Space'){ e.preventDefault(); handleAction(); }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft') state.keys.left = false;
    if (e.code === 'ArrowRight') state.keys.right = false;
  });

  let dragging = false;
  canvasWrap.addEventListener('pointerdown', (e) => {
    if (!state.running) return;
    dragging = true;
    movePlayerToPointer(e);
    handleAction();
  });
  canvasWrap.addEventListener('pointermove', (e) => {
    if (!state.running || !dragging) return;
    movePlayerToPointer(e);
  });
  window.addEventListener('pointerup', () => dragging = false);

  function movePlayerToPointer(e){
    const rect = canvasWrap.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    state.player.x = Math.min(0.46, Math.max(0.06, relX));
  }

  function handleAction(){
    const w = cw(), h = ch();
    const groundY = h*GROUND_RATIO;
    if (!state.ball.inPlay && state.serving === 'you'){
      // serve
      state.ball.inPlay = true;
      state.ball.vx = 0.0048 * w;
      state.ball.vy = -0.012 * h;
      state.lastHitBy = 'you';
      return;
    }
    // hit while in play if ball is near player paddle
    const px = state.player.x * w;
    const dist = Math.hypot(state.ball.x - px, state.ball.y - (groundY-50));
    if (state.ball.inPlay && dist < 70 && state.ball.vx <= 0.002*w){
      const dir = (state.ball.x - px) / 70; // -1..1 influences angle
      state.ball.vx = (0.0035 + Math.random()*0.0015) * w;
      state.ball.vy = -(0.011 + Math.random()*0.004) * h;
      state.lastHitBy = 'you';
    }
  }

  /* ---------- physics + cpu ---------- */
  function update(dt){
    const w = cw(), h = ch();
    const groundY = h*GROUND_RATIO;
    const netX = w*0.5;
    const netTopY = h*(1-NET_H_RATIO) - (h - groundY);
    const netHeight = groundY - netTopY;

    // player movement (keyboard)
    const speed = 0.55 * dt;
    if (state.keys.left) state.player.x -= speed;
    if (state.keys.right) state.player.x += speed;
    state.player.x = Math.min(0.46, Math.max(0.06, state.player.x));

    if (!state.ball.inPlay){
      if (state.serving === 'you'){
        state.ball.x = state.player.x * w;
        state.ball.y = groundY - 60;
      } else {
        // CPU serve after short delay
        state.cpuServeTimer = (state.cpuServeTimer||0) + dt;
        state.ball.x = state.cpu.x * w;
        state.ball.y = groundY - 60;
        if (state.cpuServeTimer > 0.9){
          state.cpuServeTimer = 0;
          state.ball.inPlay = true;
          state.ball.vx = -0.0045*w;
          state.ball.vy = -0.011*h;
          state.lastHitBy = 'cpu';
        }
      }
      moveCpuTowardCenter(dt);
      return;
    }

    // gravity
    state.ball.vy += 0.000022 * h * dt;
    state.ball.x += state.ball.vx * dt;
    state.ball.y += state.ball.vy * dt;

    // walls
    if (state.ball.x < state.ball.r){ state.ball.x = state.ball.r; state.ball.vx *= -1; }
    if (state.ball.x > w - state.ball.r){ state.ball.x = w - state.ball.r; state.ball.vx *= -1; }

    // net collision (simple)
    if (Math.abs(state.ball.x - netX) < 6 && state.ball.y > netTopY){
      state.ball.vx *= -0.6;
      state.ball.x += state.ball.vx > 0 ? 8 : -8;
    }

    // CPU AI: move toward predicted ball x when ball is on its side & descending
    const cpuTargetX = (state.ball.x > netX) ? (state.ball.x / w) : 0.78;
    const cpuLerp = Math.min(1, 0.0028*dt);
    state.cpu.x += (Math.min(0.94, Math.max(0.54, cpuTargetX)) - state.cpu.x) * cpuLerp;

    // CPU hit
    const cx = state.cpu.x * w;
    const cDist = Math.hypot(state.ball.x - cx, state.ball.y - (groundY-50));
    if (state.ball.x > netX && cDist < 62 && state.ball.vy > -0.001*h && state.lastHitBy !== 'cpu-recent'){
      state.ball.vx = -(0.0032 + Math.random()*0.002) * w;
      state.ball.vy = -(0.0095 + Math.random()*0.0035) * h;
      state.lastHitBy = 'cpu';
    }

    // ground collision = point
    if (state.ball.y > groundY){
      const byYou = state.ball.x > netX; // landed on cpu's side -> you scored
      pointScored(byYou);
    }
  }

  function moveCpuTowardCenter(dt){
    const target = 0.78;
    state.cpu.x += (target - state.cpu.x) * Math.min(1, 0.002*dt);
  }

  /* ---------- render ---------- */
  function draw(){
    const w = cw(), h = ch();
    ctx.clearRect(0,0,w,h);

    const groundY = h*GROUND_RATIO;

    // sand
    const sandGrad = ctx.createLinearGradient(0, groundY, 0, h);
    sandGrad.addColorStop(0, '#1a2236');
    sandGrad.addColorStop(1, '#0d1320');
    ctx.fillStyle = sandGrad;
    ctx.fillRect(0, groundY, w, h-groundY);

    // court line
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(w, groundY); ctx.stroke();

    // net
    const netX = w*0.5;
    const netTop = groundY - h*0.34;
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(netX, netTop); ctx.lineTo(netX, groundY); ctx.stroke();
    ctx.setLineDash([5,5]);
    ctx.strokeStyle = 'rgba(96,165,250,0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(netX-22, netTop+6); ctx.lineTo(netX+22, netTop+6); ctx.stroke();
    ctx.setLineDash([]);

    // player paddle (tiya - yellow)
    drawPlayer(state.player.x*w, groundY, '#fbbf24', 'T');
    // cpu paddle (dad - blue)
    drawPlayer(state.cpu.x*w, groundY, '#60a5fa', 'D');

    // ball
    ctx.beginPath();
    ctx.fillStyle = '#ffffff';
    ctx.arc(state.ball.x, state.ball.y, state.ball.r, 0, Math.PI*2);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // message
    if (state.message && state.messageTimer > 0){
      ctx.font = '700 18px Space Grotesk, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.globalAlpha = Math.min(1, state.messageTimer/300);
      ctx.fillText(state.message, w/2, h*0.28);
      ctx.globalAlpha = 1;
    }
  }

  function drawPlayer(x, groundY, color, label){
    const bodyH = 56, bodyW = 16;
    ctx.fillStyle = color;
    // head
    ctx.beginPath();
    ctx.arc(x, groundY - bodyH - 10, 9, 0, Math.PI*2);
    ctx.fill();
    // body
    ctx.fillRect(x-bodyW/2, groundY-bodyH, bodyW, bodyH-12);
    // label
    ctx.font = '700 10px JetBrains Mono, monospace';
    ctx.fillStyle = '#0a0e17';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, groundY - bodyH - 7);
  }

  let lastTime = null;
  function loop(ts){
    if (!state.running) return;
    if (lastTime === null) lastTime = ts;
    const dt = Math.min(32, ts - lastTime);
    lastTime = ts;

    if (state.messageTimer > 0) state.messageTimer -= dt;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  // initial draw (idle preview)
  function idleDraw(){
    resetBallToServer();
    draw();
  }
  setTimeout(idleDraw, 50);

})();
