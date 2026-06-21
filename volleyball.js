/* =========================================================
   VOLLEYBALL MINI-GAME — Chapter 4
   Side-view beach volleyball: move Tiya, HIT to serve/bump.
   First to 5. Keyboard, touch drag, and on-screen buttons.
   ========================================================= */

(function(){
  const wrap = document.getElementById('vb-wrap');
  if (!wrap) return;

  wrap.innerHTML = `
    <style>
      #vbCard{
        background:#0d1320;
        border:1px solid #1f2937;
        border-radius:18px;
        padding:18px;
        max-width:920px;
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
        gap:8px;
      }
      #vbScoreRow .you{ color:#fbbf24; }
      #vbScoreRow .cpu{ color:#60a5fa; }
      #vbSetLabel{
        text-align:center;
        flex:1;
        font-size:11px;
        letter-spacing:0.08em;
        color:#e5e7eb;
      }
      #vbCanvasWrap{
        position:relative;
        width:100%;
        aspect-ratio:4/3;
        min-height:280px;
        border-radius:12px;
        overflow:hidden;
        background:#87ceeb;
        touch-action:none;
      }
      #vbCanvas{ width:100%; height:100%; display:block; }
      #vbOverlay{
        position:absolute; inset:0;
        display:flex; flex-direction:column; align-items:center; justify-content:center;
        gap:14px;
        background:rgba(10,14,23,0.82);
        backdrop-filter:blur(3px);
        font-family:'Space Grotesk', sans-serif;
        color:#fff;
        text-align:center;
        padding:20px;
        z-index:2;
      }
      #vbOverlay.hidden{ display:none; }
      #vbOverlay h3{ font-size:20px; margin-bottom:2px; }
      #vbOverlay p{ font-family:'Inter',sans-serif; font-size:13px; color:#aab2c5; max-width:340px; line-height:1.55; }
      #vbOverlay ol{
        font-family:'Inter',sans-serif;
        font-size:13px;
        color:#c7cedb;
        text-align:left;
        max-width:300px;
        margin:0;
        padding-left:20px;
        line-height:1.7;
      }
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
      #vbTouchControls{
        display:flex;
        gap:10px;
        align-items:center;
        justify-content:center;
        margin-top:12px;
        flex-wrap:wrap;
      }
      #vbTouchControls.hidden{ display:none; }
      .vbTouchBtn{
        font-family:'Space Grotesk', sans-serif;
        font-weight:600;
        background:#121826;
        color:#e5e7eb;
        border:1px solid #1f2937;
        border-radius:12px;
        cursor:pointer;
        user-select:none;
        touch-action:manipulation;
        transition:background .12s, border-color .12s;
      }
      .vbTouchBtn:active, .vbTouchBtn.pressed{
        background:#1a2236;
        border-color:#60a5fa;
      }
      #vbBtnLeft, #vbBtnRight, #vbBtnUp, #vbBtnDown{
        width:56px;
        height:52px;
        font-size:22px;
      }
      #vbBtnHit{
        min-width:130px;
        height:52px;
        font-size:16px;
        background:#fbbf24;
        color:#0a0e17;
        border-color:#fbbf24;
      }
      #vbBtnHit:active, #vbBtnHit.pressed{
        background:#fde68a;
        border-color:#fde68a;
      }
      #vbBtnHit.ready{
        box-shadow:0 0 0 3px rgba(251,191,36,0.35);
        animation:vbPulse 1s ease infinite;
      }
      @keyframes vbPulse{
        0%,100%{ box-shadow:0 0 0 3px rgba(251,191,36,0.35); }
        50%{ box-shadow:0 0 0 6px rgba(251,191,36,0.15); }
      }
      #vbControlsHint{
        margin-top:10px;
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
          <h3>🏐 Beach volleyball — Tiya vs Dad</h3>
          <ol>
            <li>Move Tiya with ← → or drag on the court</li>
            <li>Aim with ↑ ↓, then press <b>HIT</b> (or Space) to serve and bump</li>
            <li>Land the ball on Dad's side to score — first to 5 wins</li>
          </ol>
          <button class="vbBtn" id="vbStartBtn">Start the set</button>
        </div>
      </div>
      <div id="vbTouchControls">
        <button class="vbTouchBtn" id="vbBtnLeft" type="button" aria-label="Move left">←</button>
        <button class="vbTouchBtn" id="vbBtnUp" type="button" aria-label="Aim higher">↑</button>
        <button class="vbTouchBtn" id="vbBtnHit" type="button">HIT</button>
        <button class="vbTouchBtn" id="vbBtnDown" type="button" aria-label="Aim lower">↓</button>
        <button class="vbTouchBtn" id="vbBtnRight" type="button" aria-label="Move right">→</button>
      </div>
      <div id="vbControlsHint">← → move · ↑ ↓ aim · HIT to serve/bump · land on Dad's side to score</div>
    </div>
  `;

  const canvas = document.getElementById('vbCanvas');
  const ctx = canvas.getContext('2d');
  const overlay = document.getElementById('vbOverlay');
  const startBtn = document.getElementById('vbStartBtn');
  const youScoreEl = document.getElementById('vbYouScore');
  const cpuScoreEl = document.getElementById('vbCpuScore');
  const setLabelEl = document.getElementById('vbSetLabel');
  const canvasWrap = document.getElementById('vbCanvasWrap');
  const btnLeft = document.getElementById('vbBtnLeft');
  const btnRight = document.getElementById('vbBtnRight');
  const btnUp = document.getElementById('vbBtnUp');
  const btnDown = document.getElementById('vbBtnDown');
  const btnHit = document.getElementById('vbBtnHit');
  const touchControls = document.getElementById('vbTouchControls');

  const GROUND_RATIO = 0.9;
  const NET_TOP_RATIO = 0.38;
  const SERVE_FLOAT_RATIO = 0.48;
  const PLAYER_MIN_X = 0.06;
  const PLAYER_MAX_X = 0.40;
  const CPU_MIN_X = 0.58;
  const CPU_MAX_X = 0.92;
  const HIT_COOLDOWN = 200;
  const POINT_PAUSE = 1200;
  const WIN_SCORE = 5;
  const GRAVITY = 0.0000004;
  const SERVE_POWER = 0.22;
  const HIT_POWER = 0.20;
  const AIM_MIN = -0.12;
  const AIM_MAX = -1.38;
  const AIM_STEP = 0.08;
  const HIT_RANGE_RATIO = 0.52;

  let scale = 1;
  let animId = null;
  let lastTime = null;

  function cw(){ return canvasWrap.getBoundingClientRect().width; }
  function ch(){ return canvasWrap.getBoundingClientRect().height; }

  function layout(){
    const w = cw(), h = ch();
    const groundY = h * GROUND_RATIO;
    const netX = w * 0.5;
    const netTop = groundY - h * NET_TOP_RATIO;
    const ballR = Math.max(13, h * 0.03);
    const bodyH = h * 0.26;
    const headR = h * 0.048;
    const hitRange = Math.max(h * HIT_RANGE_RATIO, w * 0.22);
    const topBound = h * 0.05;
    const serveFloat = h * SERVE_FLOAT_RATIO;
    const netHalfW = Math.max(30, w * 0.085);
    return {
      w, h, groundY, netX, netTop, ballR, bodyH, headR,
      hitRange, topBound, serveFloat, netHalfW
    };
  }

  function createInitialState(){
    return {
      phase: 'intro',
      youScore: 0,
      cpuScore: 0,
      serving: 'you',
      player: { x: 0.18 },
      cpu: { x: 0.78 },
      ball: { x: 0, y: 0, vx: 0, vy: 0, r: 13 },
      aimAngle: -0.55,
      keys: { left: false, right: false, up: false, down: false },
      touchLeft: false,
      touchRight: false,
      touchUp: false,
      touchDown: false,
      lastHitBy: null,
      hitCooldown: 0,
      cpuServeTimer: 0,
      pointFlash: null,
      pointFlashTimer: 0,
      pointPauseTimer: 0,
      trail: [],
      serveBounce: 0,
      playerHitting: false,
      playerHitAnim: 0,
      cpuHitting: false,
      cpuHitAnim: 0,
      rallyHits: 0,
      clearedNet: false
    };
  }

  let state = createInitialState();

  function resize(){
    const rect = canvasWrap.getBoundingClientRect();
    canvas.width = rect.width * devicePixelRatio;
    canvas.height = rect.height * devicePixelRatio;
    scale = devicePixelRatio;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    if (state.phase === 'intro') drawPreview();
    else draw();
  }

  window.addEventListener('resize', resize);
  if (typeof ResizeObserver !== 'undefined'){
    new ResizeObserver(resize).observe(canvasWrap);
  }
  resize();

  function setPhaseLabel(text){
    setLabelEl.textContent = text;
  }

  function updateScore(){
    youScoreEl.textContent = `TIYA: ${state.youScore}`;
    cpuScoreEl.textContent = `DAD: ${state.cpuScore}`;
  }

  function resetBallToServer(){
    const { w, groundY, serveFloat, ballR } = layout();
    const serverX = state.serving === 'you' ? state.player.x : state.cpu.x;
    state.ball.x = serverX * w;
    state.ball.y = groundY - serveFloat;
    state.ball.r = ballR;
    state.ball.vx = 0;
    state.ball.vy = 0;
    state.trail = [];
    state.serveBounce = 0;
    state.clearedNet = false;
  }

  function clampAim(){
    state.aimAngle = Math.min(AIM_MIN, Math.max(AIM_MAX, state.aimAngle));
  }

  function adjustAim(delta){
    if (!isActivePhase()) return;
    if (state.phase === 'serving' && state.serving !== 'you') return;
    state.aimAngle += delta;
    clampAim();
  }

  function playerCanAim(){
    if (state.phase === 'serving' && state.serving === 'you') return true;
    return state.phase === 'rally' && canPlayerHit();
  }

  function startGame(){
    state = createInitialState();
    state.phase = 'serving';
    state.serving = 'you';
    overlay.classList.add('hidden');
    touchControls.classList.remove('hidden');
    resetBallToServer();
    updateScore();
    setPhaseLabel('TIYA SERVES');
    lastTime = null;
    if (animId) cancelAnimationFrame(animId);
    animId = requestAnimationFrame(loop);
  }

  startBtn.addEventListener('click', startGame);

  function endSet(winnerIsYou){
    state.phase = 'gameOver';
    touchControls.classList.add('hidden');
    overlay.classList.remove('hidden');
    overlay.innerHTML = `
      <h3>${winnerIsYou ? '🏆 You win the set!' : '😤 Dad takes the set.'}</h3>
      <p>${winnerIsYou ? "Don't let it go to his head." : "Rematch? He'll never let you hear the end of it otherwise."}</p>
      <button class="vbBtn" id="vbStartBtn2">Play again</button>
    `;
    document.getElementById('vbStartBtn2').addEventListener('click', startGame);
    setPhaseLabel(winnerIsYou ? 'TIYA WINS' : 'DAD WINS');
  }

  function beginPointPause(byYou){
    const { groundY } = layout();
    state.phase = 'pointPause';
    state.pointPauseTimer = POINT_PAUSE;
    state.pointFlash = byYou ? 'you' : 'cpu';
    state.pointFlashTimer = POINT_PAUSE;
    state.ball.y = groundY - state.ball.r;
    state.ball.vx = 0;
    state.ball.vy = 0;
    setPhaseLabel(byYou ? 'POINT — TIYA' : 'POINT — DAD');
    state.trail = [];
  }

  function finishPointPause(){
    resetBallToServer();
    state.phase = 'serving';
    state.cpuServeTimer = 0;
    state.rallyHits = 0;
    setPhaseLabel(state.serving === 'you' ? 'TIYA SERVES' : 'DAD SERVES');
  }

  function pointScored(byYou){
    if (byYou){
      state.youScore++;
      state.serving = 'you';
    } else {
      state.cpuScore++;
      state.serving = 'cpu';
    }
    updateScore();
    if (state.youScore >= WIN_SCORE){ endSet(true); return; }
    if (state.cpuScore >= WIN_SCORE){ endSet(false); return; }
    beginPointPause(byYou);
  }

  /* ---------- input ---------- */
  function isActivePhase(){
    return state.phase === 'serving' || state.phase === 'rally';
  }

  window.addEventListener('keydown', (e) => {
    if (!isActivePhase()) return;
    if (e.code === 'ArrowLeft') state.keys.left = true;
    if (e.code === 'ArrowRight') state.keys.right = true;
    if (e.code === 'ArrowUp'){ e.preventDefault(); adjustAim(-AIM_STEP); }
    if (e.code === 'ArrowDown'){ e.preventDefault(); adjustAim(AIM_STEP); }
    if (e.code === 'Space'){ e.preventDefault(); handleHit(); }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft') state.keys.left = false;
    if (e.code === 'ArrowRight') state.keys.right = false;
  });

  let dragging = false;
  canvasWrap.addEventListener('pointerdown', (e) => {
    if (!isActivePhase()) return;
    dragging = true;
    movePlayerToPointer(e);
  });
  canvasWrap.addEventListener('pointermove', (e) => {
    if (!isActivePhase() || !dragging) return;
    movePlayerToPointer(e);
  });
  window.addEventListener('pointerup', () => { dragging = false; });

  function movePlayerToPointer(e){
    const rect = canvasWrap.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    state.player.x = Math.min(PLAYER_MAX_X, Math.max(PLAYER_MIN_X, relX));
  }

  function bindTouchBtn(btn, onDown, onUp){
    const down = (e) => { e.preventDefault(); onDown(); btn.classList.add('pressed'); };
    const up = () => { onUp(); btn.classList.remove('pressed'); };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointerleave', up);
    btn.addEventListener('pointercancel', up);
  }

  bindTouchBtn(btnLeft, () => { state.touchLeft = true; }, () => { state.touchLeft = false; });
  bindTouchBtn(btnRight, () => { state.touchRight = true; }, () => { state.touchRight = false; });
  bindTouchBtn(btnUp, () => { state.touchUp = true; }, () => { state.touchUp = false; });
  bindTouchBtn(btnDown, () => { state.touchDown = true; }, () => { state.touchDown = false; });
  btnHit.addEventListener('click', () => { if (isActivePhase()) handleHit(); });

  function canPlayerHit(){
    const { w, groundY, netX, hitRange } = layout();
    const px = state.player.x * w;
    const onYourSide = state.ball.x <= netX + state.ball.r;
    const inRange = Math.abs(state.ball.x - px) < hitRange;
    const aboveGround = state.ball.y < groundY - 10;
    return onYourSide && inRange && aboveGround;
  }

  function gravityFor(h){ return GRAVITY * h; }

  function velocityFromAngle(angle, power){
    return { vx: Math.cos(angle) * power, vy: Math.sin(angle) * power };
  }

  function computePlayerPower(serve){
    let power = serve ? SERVE_POWER : HIT_POWER;
    if (!serve){
      if (state.ball.vy > 0) power += Math.min(0.04, state.ball.vy * 0.3);
      if (state.ball.vx < 0) power += Math.min(0.025, -state.ball.vx * 0.15);
    }
    if (state.keys.right || state.touchRight) power += 0.015;
    if (state.keys.left || state.touchLeft) power -= 0.004;
    return Math.max(0.12, power);
  }

  function trajectoryClearsNet(L, x0, y0, vx, vy){
    if (vx <= 0.01) return false;
    const g = gravityFor(L.h);
    const tNet = (L.netX - x0) / vx;
    if (tNet <= 0 || tNet > 4000) return true;
    const yAtNet = y0 + vy * tNet + 0.5 * g * tNet * tNet;
    return yAtNet < L.netTop - 6;
  }

  function solveBallisticToTarget(x0, y0, targetX, groundY, h, flightMs){
    const g = gravityFor(h);
    const dx = targetX - x0;
    const dy = groundY - y0;
    const t = Math.max(900, flightMs);
    const vx = dx / t;
    const vy = (dy - 0.5 * g * t * t) / t;
    return { vx, vy };
  }

  function applyNetCollision(prevX, x, y, vx, vy, ctx){
    if (!ctx.clearedNet && prevX < ctx.netX && x >= ctx.netX && y < ctx.netTop - 8){
      ctx.clearedNet = true;
      return { vx, vy, x };
    }
    if (ctx.clearedNet) return { vx, vy, x };

    const nearNet = Math.abs(x - ctx.netX) < ctx.ballR + 8;
    const inNetZone = y > ctx.netTop + 2 && y < ctx.groundY - 10;
    const intoNet = (prevX <= ctx.netX && vx > 0) || (prevX >= ctx.netX && vx < 0);
    if (nearNet && inNetZone && intoNet){
      return {
        vx: vx * 0.18,
        vy: -Math.abs(vy) * 0.38,
        x: x + (vx > 0 ? 10 : -10)
      };
    }
    return { vx, vy, x };
  }

  function simulateBall(x0, y0, vx0, vy0, maxMs, L){
    const g = gravityFor(L.h);
    const margin = state.ball.r + 2;
    let x = x0, y = y0, vx = vx0, vy = vy0;
    const points = [{ x, y }];
    const netCtx = {
      clearedNet: false,
      netX: L.netX, netTop: L.netTop, groundY: L.groundY, ballR: state.ball.r
    };

    for (let t = 0; t < maxMs; t += 16){
      const prevX = x;
      vy += g * 16;
      x += vx * 16;
      y += vy * 16;

      if (y < L.topBound + margin){
        y = L.topBound + margin;
        vy = Math.abs(vy) * 0.3;
      }
      if (x < margin){ x = margin; vx = Math.abs(vx) * 0.4; }
      if (x > L.w - margin){ x = L.w - margin; vx = -Math.abs(vx) * 0.4; }

      const netHit = applyNetCollision(prevX, x, y, vx, vy, netCtx);
      vx = netHit.vx; vy = netHit.vy; x = netHit.x;

      if (y >= L.groundY - margin){
        points.push({ x, y: L.groundY - margin });
        return { points, landX: x };
      }
      if (t % 48 === 0) points.push({ x, y });
    }
    return { points, landX: x };
  }

  function predictBallLandX(){
    const L = layout();
    const { landX } = simulateBall(
      state.ball.x, state.ball.y, state.ball.vx, state.ball.vy, 3000, L
    );
    return landX / L.w;
  }

  function launchBallPlayer(serve){
    const L = layout();
    const power = computePlayerPower(serve);
    let { vx, vy } = velocityFromAngle(state.aimAngle, power);

    if (vx < 0.05){
      ({ vx, vy } = velocityFromAngle(Math.max(AIM_MAX, -0.22), power));
    }

    if (!trajectoryClearsNet(L, state.ball.x, state.ball.y, vx, vy)){
      const steeper = Math.max(AIM_MAX, state.aimAngle - 0.15);
      ({ vx, vy } = velocityFromAngle(steeper, power * 1.05));
    }

    if (!serve){
      vx *= 1.12;
    }

    state.ball.vx = vx;
    state.ball.vy = vy;
    state.lastHitBy = 'you';
    state.clearedNet = false;
  }

  function launchBallCpu(serve){
    const L = layout();
    const offset = (Math.random() - 0.5) * 0.12;
    let targetRelX;
    if (serve){
      targetRelX = state.player.x * 0.5 + 0.2 * 0.5 + offset;
      targetRelX = Math.max(PLAYER_MIN_X + 0.02, Math.min(PLAYER_MAX_X, targetRelX));
    } else {
      targetRelX = 0.12 + Math.random() * 0.14 + offset * 0.5;
      targetRelX = Math.max(PLAYER_MIN_X, Math.min(PLAYER_MAX_X - 0.02, targetRelX));
    }
    const targetX = targetRelX * L.w;
    const flightMs = serve
      ? 1750 + Math.random() * 400
      : 1500 + state.rallyHits * 50 + Math.random() * 250;

    let { vx, vy } = solveBallisticToTarget(
      state.ball.x, state.ball.y, targetX, L.groundY, L.h, flightMs
    );

    if (vx > -0.035){
      const t = flightMs * 1.1;
      vx = (targetX - state.ball.x) / t;
      vy = ((L.groundY - state.ball.y) - 0.5 * gravityFor(L.h) * t * t) / t;
    }

    state.ball.vx = vx;
    state.ball.vy = vy;
    state.lastHitBy = 'cpu';
    state.clearedNet = false;
  }

  function handleHit(){
    if (!isActivePhase() || state.hitCooldown > 0) return;

    if (state.phase === 'serving' && state.serving === 'you'){
      state.phase = 'rally';
      state.rallyHits = 0;
      launchBallPlayer(true);
      state.hitCooldown = HIT_COOLDOWN;
      state.playerHitting = true;
      state.playerHitAnim = 150;
      setPhaseLabel('RALLY!');
      return;
    }

    if (state.phase === 'rally' && canPlayerHit()){
      state.rallyHits++;
      launchBallPlayer(false);
      state.hitCooldown = HIT_COOLDOWN;
      state.playerHitting = true;
      state.playerHitAnim = 150;
    }
  }

  /* ---------- physics + cpu ---------- */
  function updateMovement(dt){
    const speed = 0.0014 * dt;
    if (state.keys.left || state.touchLeft) state.player.x -= speed;
    if (state.keys.right || state.touchRight) state.player.x += speed;
    state.player.x = Math.min(PLAYER_MAX_X, Math.max(PLAYER_MIN_X, state.player.x));
  }

  function updateServing(dt){
    const { w, groundY, serveFloat } = layout();
    updateMovement(dt);
    if (state.keys.up || state.touchUp) adjustAim(-AIM_STEP * 0.45);
    if (state.keys.down || state.touchDown) adjustAim(AIM_STEP * 0.45);

    if (state.serving === 'you'){
      state.ball.x = state.player.x * w;
      state.ball.y = groundY - serveFloat + Math.sin(state.serveBounce) * 5;
      state.serveBounce += dt * 0.006;
      moveCpuTowardCenter(dt);
      return;
    }

    state.cpuServeTimer += dt;
    state.ball.x = state.cpu.x * w;
    state.ball.y = groundY - serveFloat + Math.sin(state.serveBounce) * 5;
    state.serveBounce += dt * 0.006;
    moveCpuTowardCenter(dt);

    if (state.cpuServeTimer > 1100){
      state.phase = 'rally';
      state.cpuServeTimer = 0;
      state.rallyHits = 0;
      launchBallCpu(true);
      setPhaseLabel('RALLY!');
    }
  }

  function stepBallPhysics(dt, L){
    const g = gravityFor(L.h);
    const margin = state.ball.r + 2;
    const prevX = state.ball.x;

    state.ball.vy += g * dt;
    state.ball.x += state.ball.vx * dt;
    state.ball.y += state.ball.vy * dt;

    if (state.ball.x < margin){
      state.ball.x = margin;
      state.ball.vx = Math.abs(state.ball.vx) * 0.45;
    }
    if (state.ball.x > L.w - margin){
      state.ball.x = L.w - margin;
      state.ball.vx = -Math.abs(state.ball.vx) * 0.45;
    }

    if (state.ball.y < L.topBound + margin){
      state.ball.y = L.topBound + margin;
      state.ball.vy = Math.abs(state.ball.vy) * 0.35;
    }

    const netCtx = {
      clearedNet: state.clearedNet,
      netX: L.netX, netTop: L.netTop, groundY: L.groundY, ballR: state.ball.r
    };
    const netHit = applyNetCollision(
      prevX, state.ball.x, state.ball.y, state.ball.vx, state.ball.vy, netCtx
    );
    state.clearedNet = netCtx.clearedNet;
    state.ball.vx = netHit.vx;
    state.ball.vy = netHit.vy;
    state.ball.x = netHit.x;
  }

  function updateRally(dt){
    const L = layout();
    const { w, h, groundY, netX, netTop, hitRange } = L;
    updateMovement(dt);
    if (canPlayerHit()){
      if (state.keys.up || state.touchUp) adjustAim(-AIM_STEP * 0.45);
      if (state.keys.down || state.touchDown) adjustAim(AIM_STEP * 0.45);
    }

    if (state.hitCooldown > 0) state.hitCooldown -= dt;
    if (state.playerHitAnim > 0){
      state.playerHitAnim -= dt;
      if (state.playerHitAnim <= 0) state.playerHitting = false;
    }
    if (state.cpuHitAnim > 0){
      state.cpuHitAnim -= dt;
      if (state.cpuHitAnim <= 0) state.cpuHitting = false;
    }

    state.trail.push({ x: state.ball.x, y: state.ball.y });
    if (state.trail.length > 12) state.trail.shift();

    stepBallPhysics(dt, L);

    const ballComingToCpu = state.ball.vx > 0.015;
    let cpuTargetX = 0.78;

    if (ballComingToCpu || (state.ball.x > netX - w * 0.06 && state.ball.vx > 0)){
      cpuTargetX = predictBallLandX();
      cpuTargetX = cpuTargetX * 0.7 + (state.ball.x / w) * 0.3;
    } else if (state.ball.x > netX){
      cpuTargetX = state.ball.x / w;
    }

    const cpuLerp = Math.min(1, 0.0011 * dt);
    state.cpu.x += (Math.min(CPU_MAX_X, Math.max(CPU_MIN_X, cpuTargetX)) - state.cpu.x) * cpuLerp;

    const cx = state.cpu.x * w;
    const distToBall = Math.abs(state.ball.x - cx);
    const cpuReach = hitRange * Math.max(0.48, 0.72 - distToBall / w);
    const cpuInRange = state.ball.x > netX
      && distToBall < cpuReach
      && state.ball.y < groundY - 14
      && state.ball.y > netTop + 12;
    const cpuCanReach = state.ball.vy > -0.0015 * h || state.ball.y > groundY - h * 0.22;
    const cpuMisses = distToBall > hitRange * 0.35 && Math.random() < 0.18;
    if (cpuInRange && cpuCanReach && !cpuMisses && state.lastHitBy !== 'cpu'){
      state.rallyHits++;
      launchBallCpu(false);
      state.cpuHitting = true;
      state.cpuHitAnim = 150;
    }

    if (state.ball.y > groundY - state.ball.r){
      const byYou = state.ball.x > netX;
      pointScored(byYou);
    }
  }

  function moveCpuTowardCenter(dt){
    state.cpu.x += (0.78 - state.cpu.x) * Math.min(1, 0.0016 * dt);
  }

  function update(dt){
    if (state.phase === 'pointPause'){
      state.pointPauseTimer -= dt;
      state.pointFlashTimer -= dt;
      if (state.pointPauseTimer <= 0) finishPointPause();
      return;
    }
    if (state.phase === 'serving') updateServing(dt);
    else if (state.phase === 'rally') updateRally(dt);
  }

  /* ---------- render ---------- */
  function drawSkyAndSand(w, h, groundY){
    const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
    skyGrad.addColorStop(0, '#4a90c8');
    skyGrad.addColorStop(0.55, '#87ceeb');
    skyGrad.addColorStop(1, '#c4dce8');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, groundY);

    const sandGrad = ctx.createLinearGradient(0, groundY, 0, h);
    sandGrad.addColorStop(0, '#e8c872');
    sandGrad.addColorStop(0.4, '#d4a843');
    sandGrad.addColorStop(1, '#b8892e');
    ctx.fillStyle = sandGrad;
    ctx.fillRect(0, groundY, w, h - groundY);
  }

  function drawCourtLines(w, h, groundY, netX){
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    ctx.strokeRect(w * 0.04, groundY - h * 0.02, w * 0.92, h * 0.02);

    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.04, groundY);
    ctx.lineTo(w * 0.04, groundY - h * 0.35);
    ctx.moveTo(w * 0.96, groundY);
    ctx.lineTo(w * 0.96, groundY - h * 0.35);
    ctx.stroke();

    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(netX, groundY);
    ctx.lineTo(netX, groundY - h * 0.35);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawNet(w, groundY, netX, netTop, netHalfW){
    const postW = 6;
    ctx.fillStyle = '#8b7355';
    ctx.fillRect(netX - netHalfW - postW / 2, netTop - 4, postW, groundY - netTop + 4);
    ctx.fillRect(netX + netHalfW - postW / 2, netTop - 4, postW, groundY - netTop + 4);

    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(netX - netHalfW, netTop);
    ctx.lineTo(netX + netHalfW, netTop);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2.5;
    for (let y = netTop + 10; y < groundY; y += 12){
      ctx.beginPath();
      ctx.moveTo(netX - netHalfW + 4, y);
      ctx.lineTo(netX + netHalfW - 4, y);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(96,165,250,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(netX, netTop);
    ctx.lineTo(netX, groundY);
    ctx.stroke();
  }

  function drawPointFlash(w, h, groundY, netX){
    if (!state.pointFlash || state.pointFlashTimer <= 0) return;
    const alpha = Math.min(0.35, state.pointFlashTimer / POINT_PAUSE * 0.35);
    ctx.fillStyle = state.pointFlash === 'you'
      ? `rgba(251,191,36,${alpha})`
      : `rgba(96,165,250,${alpha})`;
    if (state.pointFlash === 'you'){
      ctx.fillRect(netX, 0, w - netX, h);
    } else {
      ctx.fillRect(0, 0, netX, h);
    }
  }

  function drawHitZone(px, groundY, hitRange){
    if (!canPlayerHit() || state.phase !== 'rally') return;
    const grad = ctx.createRadialGradient(px, groundY - 24, 6, px, groundY - 24, hitRange);
    grad.addColorStop(0, 'rgba(251,191,36,0.35)');
    grad.addColorStop(1, 'rgba(251,191,36,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(px, groundY - 22, hitRange * 0.7, 28, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawAimPreview(ballX, ballY){
    if (!playerCanAim()) return;
    const L = layout();
    const serve = state.phase === 'serving';
    const power = computePlayerPower(serve);
    let { vx, vy } = velocityFromAngle(state.aimAngle, power);
    if (vx < 0.04){
      ({ vx, vy } = velocityFromAngle(Math.max(AIM_MAX, -0.25), power));
    }

    const arrowLen = L.h * 0.18;
    const ex = ballX + Math.cos(state.aimAngle) * arrowLen;
    const ey = ballY + Math.sin(state.aimAngle) * arrowLen;

    ctx.strokeStyle = 'rgba(251,191,36,0.9)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(ballX, ballY);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    const head = 11;
    const a = state.aimAngle;
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex - Math.cos(a - 0.45) * head, ey - Math.sin(a - 0.45) * head);
    ctx.lineTo(ex - Math.cos(a + 0.45) * head, ey - Math.sin(a + 0.45) * head);
    ctx.closePath();
    ctx.fill();

    const { points } = simulateBall(ballX, ballY, vx, vy, 2800, L);
    ctx.fillStyle = 'rgba(251,191,36,0.5)';
    points.slice(1).forEach((pt, i) => {
      if (i % 2 !== 0) return;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });

    const land = points[points.length - 1];
    if (land){
      ctx.strokeStyle = 'rgba(251,191,36,0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(land.x, land.y);
      ctx.lineTo(land.x, L.groundY);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function drawServeHint(x, y){
    if (state.phase !== 'serving' || state.serving !== 'you') return;
    const { h } = layout();
    const bounce = Math.sin(state.serveBounce) * 6;
    const fontSize = Math.max(12, h * 0.045);
    ctx.font = `600 ${fontSize}px Space Grotesk, sans-serif`;
    ctx.fillStyle = '#0a0e17';
    ctx.textAlign = 'center';
    ctx.fillText('AIM ↑↓ · HIT', x, y - h * 0.1 + bounce);
  }

  function drawPlayer(x, groundY, color, name, hitting){
    const { bodyH, headR, h } = layout();
    const bodyW = h * 0.055;
    const labelSize = Math.max(12, h * 0.042);

    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath();
    ctx.ellipse(x, groundY + 3, headR * 1.8, headR * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, groundY - bodyH - headR * 0.6, headR, 0, Math.PI * 2);
    ctx.fill();

    const armY = groundY - bodyH + 8;
    const armW = bodyW * 0.55;
    if (hitting){
      ctx.fillRect(x - bodyW * 1.6, armY - bodyH * 0.28, armW, bodyH * 0.34);
      ctx.fillRect(x + bodyW * 1.05, armY - bodyH * 0.28, armW, bodyH * 0.34);
    } else {
      ctx.fillRect(x - bodyW * 1.3, armY, armW, bodyH * 0.26);
      ctx.fillRect(x + bodyW * 0.75, armY, armW, bodyH * 0.26);
    }

    ctx.fillRect(x - bodyW / 2, groundY - bodyH, bodyW, bodyH - 14);

    ctx.font = `600 ${labelSize}px Space Grotesk, sans-serif`;
    ctx.fillStyle = '#0a0e17';
    ctx.textAlign = 'center';
    ctx.fillText(name, x, groundY + labelSize * 1.2);
  }

  function drawBall(){
    const { groundY } = layout();
    const { x, y, r } = state.ball;

    if (state.phase === 'rally' && state.trail.length > 1){
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      state.trail.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
    }

    const shadowScale = Math.max(0.4, 1 - (groundY - y) / 120);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(x, groundY + 2, r * shadowScale, r * 0.35 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    const stripes = 6;
    ctx.beginPath();
    ctx.fillStyle = '#ffffff';
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(10,14,23,0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i < stripes; i++){
      const a = (i / stripes) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      ctx.stroke();
    }
  }

  function draw(){
    const L = layout();
    const { w, h, groundY, netX, netTop, hitRange, netHalfW, ballR } = L;
    ctx.clearRect(0, 0, w, h);
    state.ball.r = ballR;

    drawSkyAndSand(w, h, groundY);
    drawCourtLines(w, h, groundY, netX);
    drawNet(w, groundY, netX, netTop, netHalfW);
    drawPointFlash(w, h, groundY, netX);

    const px = state.player.x * w;
    const cx = state.cpu.x * w;

    drawHitZone(px, groundY, hitRange);
    drawPlayer(px, groundY, '#fbbf24', 'Tiya', state.playerHitting);
    drawPlayer(cx, groundY, '#60a5fa', 'Dad', state.cpuHitting);
    drawAimPreview(state.ball.x, state.ball.y);
    drawBall();
    drawServeHint(state.ball.x, state.ball.y);

    const hitReady = playerCanAim();
    btnHit.classList.toggle('ready', isActivePhase() && hitReady);
  }

  function drawPreview(){
    state.phase = 'intro';
    state.player.x = 0.18;
    state.cpu.x = 0.78;
    resetBallToServer();
    draw();
  }

  function loop(ts){
    if (state.phase === 'gameOver'){
      draw();
      return;
    }

    if (state.phase === 'intro'){
      if (lastTime === null) lastTime = ts;
      const dt = Math.min(32, ts - lastTime);
      lastTime = ts;
      state.serveBounce += dt * 0.006;
      draw();
      animId = requestAnimationFrame(loop);
      return;
    }

    if (lastTime === null) lastTime = ts;
    const dt = Math.min(32, ts - lastTime);
    lastTime = ts;

    update(dt);
    draw();
    animId = requestAnimationFrame(loop);
  }

  drawPreview();
  touchControls.classList.add('hidden');
  animId = requestAnimationFrame(loop);

})();
