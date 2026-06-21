/* =========================================================
   FATHER'S DAY CARD — STORY ENGINE
   ========================================================= */

(function(){

  /* ---------- Scroll-reveal for every .scene ---------- */
  const scenes = Array.from(document.querySelectorAll('.scene'));
  const railEl = document.getElementById('rail');

  scenes.forEach((s, i) => {
    const dot = document.createElement('div');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => s.scrollIntoView({behavior:'smooth'}));
    railEl.appendChild(dot);
  });
  const dots = Array.from(railEl.children);

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const idx = scenes.indexOf(entry.target);
      if (entry.isIntersecting && entry.intersectionRatio > 0.35) {
        entry.target.classList.add('in-view');
        dots.forEach(d => d.classList.remove('active'));
        if (dots[idx]) dots[idx].classList.add('active');
        triggerSceneAnim(entry.target.id);
      }
    });
  }, { threshold: [0, 0.35, 0.6] });

  scenes.forEach(s => io.observe(s));

  document.getElementById('startBtn').addEventListener('click', () => {
    document.getElementById('scene-1').scrollIntoView({behavior:'smooth'});
  });

  /* ---------- Sound toggle (optional background music) ---------- */
  const audio = document.getElementById('bgMusic');
  const soundBtn = document.getElementById('soundToggle');
  let musicOn = false;
  let musicAvailable = true;

  audio.addEventListener('error', () => { musicAvailable = false; });

  soundBtn.addEventListener('click', () => {
    if (!musicAvailable) {
      soundBtn.textContent = '♪ ADD song.mp3';
      setTimeout(() => soundBtn.textContent = musicOn ? '♪ MUSIC: ON' : '♪ MUSIC: OFF', 1800);
      return;
    }
    musicOn = !musicOn;
    if (musicOn) {
      audio.volume = 0.35;
      audio.play().catch(()=>{ musicAvailable = false; });
      soundBtn.textContent = '♪ MUSIC: ON';
    } else {
      audio.pause();
      soundBtn.textContent = '♪ MUSIC: OFF';
    }
  });

  /* ---------- track which scene anims have already fired ---------- */
  const fired = new Set();
  function triggerSceneAnim(id){
    if (fired.has(id)) return;
    fired.add(id);
    if (sceneAnimators[id]) sceneAnimators[id]();
  }

  /* =========================================================
     COVER CANVAS — drifting particle "code rain" / stars mix
     ========================================================= */
  const coverCanvas = document.getElementById('cover-canvas');
  const cctx = coverCanvas.getContext('2d');
  let cw, ch, particles = [];

  function resizeCover(){
    cw = coverCanvas.width = coverCanvas.offsetWidth * devicePixelRatio;
    ch = coverCanvas.height = coverCanvas.offsetHeight * devicePixelRatio;
  }
  window.addEventListener('resize', resizeCover);
  resizeCover();

  const GLYPHS = '01{}<>/();+-=*tiya&dad'.split('');
  function initParticles(){
    particles = [];
    const count = Math.floor((cw*ch)/55000);
    for(let i=0;i<count;i++){
      particles.push({
        x: Math.random()*cw,
        y: Math.random()*ch,
        speed: 0.3 + Math.random()*1.1,
        size: 10 + Math.random()*10,
        glyph: GLYPHS[Math.floor(Math.random()*GLYPHS.length)],
        hueBlue: Math.random() > 0.25,
        alpha: 0.08 + Math.random()*0.22
      });
    }
  }
  initParticles();
  window.addEventListener('resize', initParticles);

  function drawCover(){
    cctx.clearRect(0,0,cw,ch);
    particles.forEach(p => {
      p.y += p.speed;
      if (p.y > ch + 20){ p.y = -20; p.x = Math.random()*cw; }
      cctx.font = `${p.size}px JetBrains Mono, monospace`;
      cctx.fillStyle = p.hueBlue
        ? `rgba(96,165,250,${p.alpha})`
        : `rgba(251,191,36,${p.alpha*0.8})`;
      cctx.fillText(p.glyph, p.x, p.y);
    });
    requestAnimationFrame(drawCover);
  }
  drawCover();

  /* =========================================================
     SCENE ANIMATORS — populated by other script blocks below
     ========================================================= */
  window.sceneAnimators = window.sceneAnimators || {};
  var sceneAnimators = window.sceneAnimators;

})();

/* =========================================================
   SCENE 1 — BABY BORN
   Dad meets a tiny glowing newborn — figures fade in, baby glow pulses.
   ========================================================= */
document.getElementById('svg-baby').innerHTML = `
<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="babyGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fde68a" stop-opacity="1"/>
      <stop offset="45%" stop-color="#fbbf24" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#fbbf24" stop-opacity="0"/>
    </radialGradient>
    <filter id="babyBloom" x="-80%" y="-80%" width="260%" height="260%">
      <feGaussianBlur stdDeviation="4" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <!-- floor — lower in frame so dad stands above it -->
  <line x1="40" y1="252" x2="360" y2="252" stroke="#1f2937" stroke-width="2"/>
  <rect x="40" y="252" width="320" height="48" fill="#0d1320" opacity="0.6"/>

  <!-- dad -->
  <g id="dadFigure" opacity="0" transform="translate(155,234)">
    <path d="M -14 -58 Q -18 -42 -12 -28 L -8 -2 L 8 -2 L 12 -28 Q 18 -42 14 -58 Z" fill="#3b82f6"/>
    <path d="M -12 -28 L -26 -14" stroke="#e5e7eb" stroke-width="5" stroke-linecap="round"/>
    <path d="M 12 -28 L 52 -56" stroke="#e5e7eb" stroke-width="5" stroke-linecap="round"/>
    <path d="M -8 -2 L -10 18" stroke="#1a2236" stroke-width="5" stroke-linecap="round"/>
    <path d="M 8 -2 L 10 18" stroke="#1a2236" stroke-width="5" stroke-linecap="round"/>
    <circle cx="0" cy="-72" r="14" fill="#e5e7eb"/>
    <!-- face on top of head + body -->
    <circle cx="-5" cy="-76" r="2" fill="#0a0e17" opacity="0.5"/>
    <circle cx="5" cy="-76" r="2" fill="#0a0e17" opacity="0.5"/>
    <path d="M -5 -72 Q 0 -67 5 -72" stroke="#0a0e17" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.55"/>
  </g>

  <!-- baby glow layers -->
  <circle id="babyHaloOuter" cx="207" cy="178" r="8" fill="url(#babyGlow)" opacity="0"/>
  <circle id="babyHalo" cx="207" cy="178" r="8" fill="url(#babyGlow)" opacity="0"/>

  <!-- tiny glowing baby cradled in dad's arms -->
  <g id="babyFigure" opacity="0" transform="translate(207,178)" filter="url(#babyBloom)">
    <circle cx="0" cy="0" r="10" fill="#fde68a"/>
    <circle cx="-3.5" cy="-3" r="1.6" fill="#0a0e17" opacity="0.35"/>
    <circle cx="3.5" cy="-3" r="1.6" fill="#0a0e17" opacity="0.35"/>
    <path d="M -2.5 1 Q 0 4 2.5 1" stroke="#0a0e17" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.45"/>
    <ellipse cx="0" cy="12" rx="12" ry="9" fill="#ffffff"/>
    <path d="M -5 7 Q 0 3 5 7" fill="none" stroke="#fde68a" stroke-width="2"/>
  </g>

  <!-- sparkles around baby -->
  <g id="babySparkles" opacity="0" fill="#fbbf24">
    <circle cx="175" cy="158" r="2"/>
    <circle cx="245" cy="152" r="1.6"/>
    <circle cx="238" cy="208" r="2.2"/>
    <circle cx="180" cy="202" r="1.4"/>
  </g>

  <text x="155" y="272" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="#60a5fa" opacity="0.7">dad</text>
  <text x="207" y="272" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="#fbbf24" opacity="0.7">tiya · 2006</text>
</svg>`;

sceneAnimators['scene-1'] = function(){
  const dad = document.getElementById('dadFigure');
  const baby = document.getElementById('babyFigure');
  const halo = document.getElementById('babyHalo');
  const haloOuter = document.getElementById('babyHaloOuter');
  const sparkles = document.getElementById('babySparkles');
  if (!dad || !baby) return;

  dad.animate(
    [{ opacity: 0, transform: 'translate(155px,244px)' }, { opacity: 1, transform: 'translate(155px,234px)' }],
    { duration: 900, easing: 'cubic-bezier(.16,.84,.3,1)', fill: 'forwards' }
  );

  baby.animate(
    [{ opacity: 0, transform: 'translate(207px,188px) scale(0.5)' }, { opacity: 1, transform: 'translate(207px,178px) scale(1)' }],
    { duration: 1100, delay: 400, easing: 'cubic-bezier(.2,1.2,.4,1)', fill: 'forwards' }
  );

  haloOuter.animate(
    [{ opacity: 0, r: 8 }, { opacity: 0.35, r: 52 }],
    { duration: 1400, delay: 700, easing: 'ease-out', fill: 'forwards' }
  );

  halo.animate(
    [{ opacity: 0, r: 8 }, { opacity: 0.85, r: 32 }],
    { duration: 1200, delay: 800, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }
  );

  sparkles.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 800, delay: 1200, fill: 'forwards' });

  setTimeout(() => {
    halo.animate(
      [{ r: 32, opacity: 0.85 }, { r: 38, opacity: 1 }, { r: 32, opacity: 0.85 }],
      { duration: 2800, iterations: Infinity, easing: 'ease-in-out' }
    );
    haloOuter.animate(
      [{ r: 52, opacity: 0.35 }, { r: 60, opacity: 0.5 }, { r: 52, opacity: 0.35 }],
      { duration: 2800, iterations: Infinity, easing: 'ease-in-out' }
    );
    baby.animate(
      [{ transform: 'translate(207px,178px) scale(1)' }, { transform: 'translate(207px,176px) scale(1.04)' }, { transform: 'translate(207px,178px) scale(1)' }],
      { duration: 2800, iterations: Infinity, easing: 'ease-in-out' }
    );
    sparkles.querySelectorAll('circle').forEach((c, i) => {
      c.animate(
        [{ opacity: 0.4, transform: 'translateY(0px)' }, { opacity: 1, transform: 'translateY(-6px)' }, { opacity: 0.4, transform: 'translateY(0px)' }],
        { duration: 2200 + i * 300, iterations: Infinity, delay: i * 200, easing: 'ease-in-out' }
      );
    });
  }, 2100);
};

/* =========================================================
   SCENE 2 — LEARNING TO CODE TOGETHER
   Phase 1: first lesson animation → Next button
   Phase 2: hangman build animation → playable game
   ========================================================= */
let scene2Phase = 'idle';

const SCENE2_PHASE1_SVG = `
<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="codeScreenClip">
      <rect x="118" y="40" width="164" height="96" rx="2"/>
    </clipPath>
  </defs>

  <rect x="10" y="10" width="380" height="280" rx="10" fill="#0d1320" stroke="#1f2937" stroke-width="1.5"/>
  <line x1="20" y1="268" x2="380" y2="268" stroke="#1f2937" stroke-width="2"/>
  <rect x="20" y="268" width="360" height="22" fill="#0a0e17" opacity="0.5"/>

  <g id="monitorGroup" opacity="0">
    <rect x="108" y="22" width="184" height="118" rx="6" fill="#121826" stroke="#3b82f6" stroke-width="2"/>
    <rect x="116" y="30" width="168" height="14" rx="2" fill="#1a2236"/>
    <circle cx="126" cy="37" r="3" fill="#fbbf24"/>
    <circle cx="136" cy="37" r="3" fill="#3b82f6"/>
    <circle cx="146" cy="37" r="3" fill="#ffffff" opacity="0.4"/>
    <text x="200" y="40" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7" fill="#6b7280">dad_and_tiya.py</text>
    <rect id="monitorScreen" x="118" y="40" width="164" height="96" rx="2" fill="#020308"/>
    <rect x="118" y="118" width="164" height="18" fill="#0a0e17"/>
    <line x1="118" y1="118" x2="282" y2="118" stroke="#1f2937" stroke-width="1"/>
    <rect x="188" y="138" width="24" height="10" rx="2" fill="#1a2236"/>
    <rect id="monitorGlow" x="108" y="22" width="184" height="118" rx="6" fill="#3b82f6" opacity="0"/>
  </g>

  <g clip-path="url(#codeScreenClip)">
    <g id="codeEditor" opacity="0">
      <text x="124" y="52" font-family="JetBrains Mono, monospace" font-size="6" fill="#374151">1</text>
      <text x="124" y="64" font-family="JetBrains Mono, monospace" font-size="6" fill="#374151">2</text>
      <text x="124" y="76" font-family="JetBrains Mono, monospace" font-size="6" fill="#374151">3</text>
      <text x="124" y="88" font-family="JetBrains Mono, monospace" font-size="6" fill="#374151">4</text>
      <line x1="132" y1="44" x2="132" y2="100" stroke="#1f2937" stroke-width="0.8"/>
      <text id="codeLine1" font-family="JetBrains Mono, monospace" font-size="8" fill="#6b7280" x="138" y="52" opacity="0"></text>
      <text id="codeLine2" font-family="JetBrains Mono, monospace" font-size="8" fill="#60a5fa" x="138" y="64" opacity="0"></text>
      <text id="codeLine3" font-family="JetBrains Mono, monospace" font-size="8" fill="#e5e7eb" x="138" y="76" opacity="0"></text>
      <text id="codeLine4" font-family="JetBrains Mono, monospace" font-size="8" fill="#fbbf24" x="138" y="88" opacity="0"></text>
      <rect id="codeCursor" x="138" y="80" width="5" height="9" fill="#fbbf24" opacity="0"/>
    </g>
  </g>

  <g id="outputPanel" opacity="0">
    <text id="outputLine1" font-family="JetBrains Mono, monospace" font-size="7" fill="#34d399" x="124" y="128" opacity="0"></text>
    <text id="outputLine2" font-family="JetBrains Mono, monospace" font-size="7" fill="#34d399" x="124" y="136" opacity="0"></text>
  </g>

  <g id="deskGroup" opacity="0">
    <rect x="48" y="148" width="304" height="10" rx="2" fill="#1a2236" stroke="#3b82f6" stroke-width="1"/>
    <rect x="48" y="158" width="8" height="52" fill="#121826"/>
    <rect x="344" y="158" width="8" height="52" fill="#121826"/>
    <rect id="keyboard" x="172" y="142" width="56" height="7" rx="2" fill="#0a0e17" stroke="#60a5fa" stroke-width="1"/>
    <rect x="176" y="144" width="4" height="3" rx="0.5" fill="#1f2937"/>
    <rect x="182" y="144" width="4" height="3" rx="0.5" fill="#1f2937"/>
    <rect x="188" y="144" width="4" height="3" rx="0.5" fill="#1f2937"/>
    <rect x="194" y="144" width="4" height="3" rx="0.5" fill="#1f2937"/>
    <rect x="200" y="144" width="4" height="3" rx="0.5" fill="#1f2937"/>
    <rect x="206" y="144" width="4" height="3" rx="0.5" fill="#1f2937"/>
    <rect x="212" y="144" width="4" height="3" rx="0.5" fill="#1f2937"/>
    <rect x="218" y="144" width="4" height="3" rx="0.5" fill="#1f2937"/>
  </g>

  <g id="chairLeft" opacity="0">
    <rect x="72" y="210" width="44" height="6" rx="2" fill="#1f2937"/>
    <rect x="78" y="190" width="32" height="22" rx="4" fill="#121826" stroke="#3b82f6" stroke-width="1.2"/>
    <rect x="82" y="216" width="6" height="28" fill="#1a2236"/>
    <rect x="100" y="216" width="6" height="28" fill="#1a2236"/>
  </g>
  <g id="chairRight" opacity="0">
    <rect x="284" y="214" width="40" height="5" rx="2" fill="#1f2937"/>
    <rect x="290" y="198" width="28" height="18" rx="4" fill="#121826" stroke="#fbbf24" stroke-width="1.2"/>
    <rect x="294" y="219" width="5" height="24" fill="#1a2236"/>
    <rect x="309" y="219" width="5" height="24" fill="#1a2236"/>
  </g>

  <g id="dadCodingFigure" opacity="0" transform="translate(98,198)">
    <rect x="-6" y="-8" width="12" height="14" rx="2" fill="#3b82f6"/>
    <circle cx="0" cy="-18" r="7" fill="#e5e7eb"/>
    <circle cx="-3" cy="-20" r="1.5" fill="#0a0e17" opacity="0.45"/>
    <circle cx="3" cy="-20" r="1.5" fill="#0a0e17" opacity="0.45"/>
    <path d="M -3 -16 Q 0 -13 3 -16" stroke="#0a0e17" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.4"/>
    <path d="M -6 6 L -8 22" stroke="#1a2236" stroke-width="4" stroke-linecap="round"/>
    <path d="M 6 6 L 8 22" stroke="#1a2236" stroke-width="4" stroke-linecap="round"/>
    <g id="dadArm" transform="translate(6,-4)">
      <path d="M 0 0 L 28 -38" stroke="#e5e7eb" stroke-width="4" stroke-linecap="round"/>
      <circle cx="28" cy="-38" r="3" fill="#e5e7eb"/>
    </g>
  </g>

  <g id="tiyaCodingFigure" opacity="0" transform="translate(304,206)">
    <rect x="-5" y="-6" width="10" height="11" rx="2" fill="#fbbf24"/>
    <circle cx="0" cy="-14" r="5.5" fill="#e5e7eb"/>
    <circle cx="-2.5" cy="-15.5" r="1.2" fill="#0a0e17" opacity="0.4"/>
    <circle cx="2.5" cy="-15.5" r="1.2" fill="#0a0e17" opacity="0.4"/>
    <path d="M -2 -12 Q 0 -10 2 -12" stroke="#0a0e17" stroke-width="1" fill="none" stroke-linecap="round" opacity="0.4"/>
    <path d="M -5 5 L -6 18" stroke="#1a2236" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M 5 5 L 6 18" stroke="#1a2236" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M 5 -2 L 14 -8" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/>
  </g>

  <text x="98" y="258" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#60a5fa" opacity="0.7">dad</text>
  <text x="304" y="258" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#fbbf24" opacity="0.7">tiya</text>
</svg>`;

const SCENE2_PHASE2_SVG = `
<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="hangScreenClip">
      <rect x="118" y="40" width="164" height="96" rx="2"/>
    </clipPath>
  </defs>

  <rect x="10" y="10" width="380" height="280" rx="10" fill="#0d1320" stroke="#1f2937" stroke-width="1.5"/>
  <line x1="20" y1="268" x2="380" y2="268" stroke="#1f2937" stroke-width="2"/>
  <rect x="20" y="268" width="360" height="22" fill="#0a0e17" opacity="0.5"/>

  <g id="monitorGroup">
    <rect x="108" y="22" width="184" height="118" rx="6" fill="#121826" stroke="#fbbf24" stroke-width="2"/>
    <rect x="116" y="30" width="168" height="14" rx="2" fill="#1a2236"/>
    <circle cx="126" cy="37" r="3" fill="#fbbf24"/>
    <circle cx="136" cy="37" r="3" fill="#3b82f6"/>
    <circle cx="146" cy="37" r="3" fill="#ffffff" opacity="0.4"/>
    <text x="200" y="40" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="6.5" fill="#6b7280">hangman_for_dad.py</text>
    <rect id="monitorScreen" x="118" y="40" width="164" height="96" rx="2" fill="#0a1626"/>
    <rect x="118" y="118" width="164" height="18" fill="#0a0e17"/>
    <line x1="118" y1="118" x2="282" y2="118" stroke="#1f2937" stroke-width="1"/>
    <rect x="188" y="138" width="24" height="10" rx="2" fill="#1a2236"/>
    <rect id="monitorGlow" x="108" y="22" width="184" height="118" rx="6" fill="#fbbf24" opacity="0.12"/>
  </g>

  <g clip-path="url(#hangScreenClip)">
    <g id="codeEditor">
      <line x1="168" y1="44" x2="168" y2="108" stroke="#1f2937" stroke-width="0.6"/>
      <text id="hmCodeLine1" font-family="JetBrains Mono, monospace" font-size="6.5" fill="#6b7280" x="122" y="50" opacity="0"></text>
      <text id="hmCodeLine2" font-family="JetBrains Mono, monospace" font-size="6.5" fill="#e5e7eb" x="122" y="60" opacity="0"></text>
      <text id="hmCodeLine3" font-family="JetBrains Mono, monospace" font-size="6.5" fill="#e5e7eb" x="122" y="70" opacity="0"></text>
      <text id="hmCodeLine4" font-family="JetBrains Mono, monospace" font-size="6.5" fill="#e5e7eb" x="122" y="80" opacity="0"></text>
      <text id="hmCodeLine5" font-family="JetBrains Mono, monospace" font-size="6.5" fill="#60a5fa" x="122" y="90" opacity="0"></text>
      <rect id="hmCodeCursor" x="122" y="82" width="4" height="7" fill="#fbbf24" opacity="0"/>
    </g>
    <g id="hangPreview" transform="translate(218,48)" opacity="0.9">
      <rect x="-2" y="-2" width="58" height="68" rx="3" fill="#020308" stroke="#1f2937" stroke-width="0.8"/>
      <g id="hangStage1" opacity="0" stroke="#60a5fa" stroke-width="1.2" fill="none" stroke-linecap="round">
        <line x1="10" y1="58" x2="50" y2="58"/><line x1="28" y1="58" x2="28" y2="10"/><line x1="28" y1="10" x2="46" y2="10"/><line x1="46" y1="10" x2="46" y2="18"/>
      </g>
      <g id="hangStage2" opacity="0"><circle cx="46" cy="26" r="6" stroke="#e5e7eb" stroke-width="1.2" fill="none"/></g>
      <g id="hangStage3" opacity="0"><line x1="46" y1="32" x2="46" y2="46" stroke="#e5e7eb" stroke-width="1.2"/></g>
      <g id="hangStage4" opacity="0"><line x1="46" y1="36" x2="36" y2="44" stroke="#e5e7eb" stroke-width="1.2"/></g>
      <g id="hangStage5" opacity="0"><line x1="46" y1="36" x2="56" y2="44" stroke="#e5e7eb" stroke-width="1.2"/></g>
      <g id="hangStage6" opacity="0" stroke="#e5e7eb" stroke-width="1.2">
        <line x1="46" y1="46" x2="38" y2="56"/><line x1="46" y1="46" x2="54" y2="56"/>
      </g>
      <text x="28" y="66" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="5" fill="#fbbf24" id="hangWordPreview" opacity="0">_ _ _ _</text>
    </g>
  </g>

  <g id="outputPanel" opacity="0">
    <text id="outputLine1" font-family="JetBrains Mono, monospace" font-size="7" fill="#34d399" x="124" y="128" opacity="0"></text>
    <text id="outputLine2" font-family="JetBrains Mono, monospace" font-size="7" fill="#34d399" x="124" y="136" opacity="0"></text>
  </g>

  <g id="deskGroup">
    <rect x="48" y="148" width="304" height="10" rx="2" fill="#1a2236" stroke="#3b82f6" stroke-width="1"/>
    <rect x="48" y="158" width="8" height="52" fill="#121826"/>
    <rect x="344" y="158" width="8" height="52" fill="#121826"/>
    <rect x="172" y="142" width="56" height="7" rx="2" fill="#0a0e17" stroke="#fbbf24" stroke-width="1"/>
  </g>

  <g id="chairLeft">
    <rect x="72" y="210" width="44" height="6" rx="2" fill="#1f2937"/>
    <rect x="78" y="190" width="32" height="22" rx="4" fill="#121826" stroke="#3b82f6" stroke-width="1.2"/>
    <rect x="82" y="216" width="6" height="28" fill="#1a2236"/>
    <rect x="100" y="216" width="6" height="28" fill="#1a2236"/>
  </g>
  <g id="chairRight">
    <rect x="284" y="214" width="40" height="5" rx="2" fill="#1f2937"/>
    <rect x="290" y="198" width="28" height="18" rx="4" fill="#121826" stroke="#fbbf24" stroke-width="1.2"/>
    <rect x="294" y="219" width="5" height="24" fill="#1a2236"/>
    <rect x="309" y="219" width="5" height="24" fill="#1a2236"/>
  </g>

  <g id="dadCodingFigure" transform="translate(98,198)">
    <rect x="-6" y="-8" width="12" height="14" rx="2" fill="#3b82f6"/>
    <circle cx="0" cy="-18" r="7" fill="#e5e7eb"/>
    <circle cx="-3" cy="-20" r="1.5" fill="#0a0e17" opacity="0.45"/>
    <circle cx="3" cy="-20" r="1.5" fill="#0a0e17" opacity="0.45"/>
    <path d="M -3 -14 Q 0 -11 3 -14" stroke="#0a0e17" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.4"/>
    <path d="M -6 6 L -8 22" stroke="#1a2236" stroke-width="4" stroke-linecap="round"/>
    <path d="M 6 6 L 8 22" stroke="#1a2236" stroke-width="4" stroke-linecap="round"/>
    <path d="M 6 -4 L 18 -18" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/>
  </g>

  <g id="tiyaCodingFigure" transform="translate(304,204)">
    <rect x="-5" y="-4" width="10" height="11" rx="2" fill="#fbbf24"/>
    <circle cx="0" cy="-14" r="5.5" fill="#e5e7eb"/>
    <circle cx="-2.5" cy="-15.5" r="1.2" fill="#0a0e17" opacity="0.4"/>
    <circle cx="2.5" cy="-15.5" r="1.2" fill="#0a0e17" opacity="0.4"/>
    <path d="M -2 -12 Q 0 -9 2 -12" stroke="#0a0e17" stroke-width="1" fill="none" stroke-linecap="round" opacity="0.4"/>
    <path d="M -5 7 L -6 20" stroke="#1a2236" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M 5 7 L 6 20" stroke="#1a2236" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M 5 0 L 20 -6 L 24 -14" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/>
  </g>

  <text x="98" y="258" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#60a5fa" opacity="0.7">dad</text>
  <text x="304" y="258" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#fbbf24" opacity="0.7">tiya</text>
</svg>`;

document.getElementById('svg-code').innerHTML = SCENE2_PHASE1_SVG;

function scene2TypeLine(el, text, speed){
  return new Promise(resolve => {
    el.style.opacity = 1;
    let i = 0;
    const timer = setInterval(() => {
      el.textContent = text.slice(0, i + 1);
      i++;
      if (i >= text.length){ clearInterval(timer); resolve(); }
    }, speed);
  });
}

function scene2AppendLine(el, suffix, speed){
  return new Promise(resolve => {
    const base = el.textContent;
    let i = 0;
    const timer = setInterval(() => {
      el.textContent = base + suffix.slice(0, i + 1);
      i++;
      if (i >= suffix.length){ clearInterval(timer); resolve(); }
    }, speed);
  });
}

function scene2BackspaceTo(el, targetLen, speed){
  return new Promise(resolve => {
    const timer = setInterval(() => {
      const current = el.textContent;
      if (current.length <= targetLen){
        clearInterval(timer);
        resolve();
        return;
      }
      el.textContent = current.slice(0, -1);
    }, speed);
  });
}

function scene2RevealOutput(el, text){
  return new Promise(resolve => {
    el.style.opacity = 1;
    el.textContent = text;
    el.animate(
      [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0px)' }],
      { duration: 400, easing: 'ease-out', fill: 'forwards' }
    ).onfinish = resolve;
  });
}

function showScene2NextButton(){
  if (scene2Phase !== 'phase1') return;
  scene2Phase = 'phase1done';

  const btn = document.getElementById('scene2NextBtn');
  if (!btn) return;

  btn.hidden = false;
  requestAnimationFrame(() => btn.classList.add('visible'));

  btn.addEventListener('click', function onNext(){
    btn.removeEventListener('click', onNext);
    btn.disabled = true;
    btn.classList.remove('visible');
    runScene2Phase2();
  });
}

function runScene2Phase2(){
  if (scene2Phase === 'phase2build' || scene2Phase === 'game') return;
  scene2Phase = 'phase2build';

  const headline = document.getElementById('scene2Headline');
  const lede = document.getElementById('scene2Lede');
  const svgWrap = document.getElementById('svg-code');

  if (headline) headline.innerHTML = 'So I built you a <span class="accent-yellow">hangman game.</span>';
  if (lede) lede.textContent = 'Every function, every bug — made for the best teacher I know.';

  svgWrap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }).onfinish = () => {
    svgWrap.innerHTML = SCENE2_PHASE2_SVG;
    svgWrap.style.opacity = 0;
    svgWrap.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, fill: 'forwards' });
    runScene2Phase2Anim();
  };
}

function runScene2Phase2Anim(){
  const glow = document.getElementById('monitorGlow');
  const tiya = document.getElementById('tiyaCodingFigure');
  const cursor = document.getElementById('hmCodeCursor');
  const outputPanel = document.getElementById('outputPanel');
  const hangPreview = document.getElementById('hangPreview');
  const wordPreview = document.getElementById('hangWordPreview');

  function revealHangStage(n){
    const stage = document.getElementById('hangStage' + n);
    if (stage){
      stage.style.opacity = 1;
      stage.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'forwards' });
    }
  }

  if (hangPreview){
    hangPreview.style.opacity = 0;
    hangPreview.animate([{ opacity: 0 }, { opacity: 0.9 }], { duration: 500, fill: 'forwards' });
  }

  if (tiya){
    tiya.animate(
      [{ transform: 'translate(304px,204px)' }, { transform: 'translate(304px,202px)' }, { transform: 'translate(304px,204px)' }],
      { duration: 2000, iterations: Infinity, easing: 'ease-in-out' }
    );
  }

  (async () => {
    const lines = [
      { id: 'hmCodeLine1', text: '# hangman_for_dad.py', stage: 1 },
      { id: 'hmCodeLine2', text: 'word = "HERO"', stage: 2 },
      { id: 'hmCodeLine3', text: 'guesses = []', stage: 3 },
      { id: 'hmCodeLine4', text: 'wrong = 0', stage: 4 },
      { id: 'hmCodeLine5', text: 'def check_guess(letter):', stage: 5 }
    ];

    await new Promise(r => setTimeout(r, 500));

    for (const line of lines){
      const el = document.getElementById(line.id);
      if (cursor){
        cursor.style.opacity = 1;
        const yMap = { hmCodeLine1: 42, hmCodeLine2: 52, hmCodeLine3: 62, hmCodeLine4: 72, hmCodeLine5: 82 };
        cursor.setAttribute('y', yMap[line.id] || 82);
        cursor.setAttribute('x', 122);
      }
      await scene2TypeLine(el, line.text, 28);
      revealHangStage(line.stage);
      if (line.id === 'hmCodeLine2' && wordPreview){
        wordPreview.style.opacity = 1;
      }
      await new Promise(r => setTimeout(r, 180));
    }

    revealHangStage(6);
    if (cursor) cursor.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, iterations: Infinity, direction: 'alternate' });

    if (outputPanel) outputPanel.style.opacity = 1;
    await scene2RevealOutput(document.getElementById('outputLine1'), '>>> Building game for Dad...');
    await new Promise(r => setTimeout(r, 400));
    await scene2RevealOutput(document.getElementById('outputLine2'), '>>> Ready! Guess a letter.');

    if (glow){
      glow.animate(
        [{ opacity: 0.12 }, { opacity: 0.28 }, { opacity: 0.12 }],
        { duration: 2800, iterations: Infinity, easing: 'ease-in-out' }
      );
    }

    scene2Phase = 'game';
    if (typeof window.initHangmanGame === 'function') window.initHangmanGame();
  })();
}

function runScene2Phase1(){
  scene2Phase = 'phase1';

  const desk = document.getElementById('deskGroup');
  const chairLeft = document.getElementById('chairLeft');
  const chairRight = document.getElementById('chairRight');
  const dad = document.getElementById('dadCodingFigure');
  const tiya = document.getElementById('tiyaCodingFigure');
  const monitor = document.getElementById('monitorGroup');
  const screen = document.getElementById('monitorScreen');
  const glow = document.getElementById('monitorGlow');
  const codeEditor = document.getElementById('codeEditor');
  const outputPanel = document.getElementById('outputPanel');
  const dadArm = document.getElementById('dadArm');
  const cursor = document.getElementById('codeCursor');
  if (!desk || !dad || !tiya) return;

  function moveCursorToLine(lineY, textLen, charWidth){
    cursor.style.opacity = 1;
    cursor.setAttribute('y', lineY - 8);
    cursor.setAttribute('x', 138 + textLen * charWidth);
  }

  desk.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, fill: 'forwards' });
  chairLeft.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 100, fill: 'forwards' });
  chairRight.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 150, fill: 'forwards' });

  dad.animate(
    [{ opacity: 0, transform: 'translate(98px,208px)' }, { opacity: 1, transform: 'translate(98px,198px)' }],
    { duration: 900, easing: 'cubic-bezier(.16,.84,.3,1)', fill: 'forwards' }
  );
  tiya.animate(
    [{ opacity: 0, transform: 'translate(304px,216px)' }, { opacity: 1, transform: 'translate(304px,206px)' }],
    { duration: 900, delay: 200, easing: 'cubic-bezier(.16,.84,.3,1)', fill: 'forwards' }
  );

  monitor.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 400, fill: 'forwards' });

  setTimeout(() => {
    screen.animate(
      [{ fill: '#020308' }, { fill: '#0a1626' }],
      { duration: 700, easing: 'ease-out', fill: 'forwards' }
    );
    glow.animate(
      [{ opacity: 0 }, { opacity: 0.3 }, { opacity: 0.1 }],
      { duration: 900, easing: 'ease-out', fill: 'forwards' }
    );
    codeEditor.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'forwards' });
  }, 600);

  setTimeout(() => {
    if (dadArm){
      dadArm.animate(
        [{ transform: 'translate(6px,-4px) rotate(0deg)' }, { transform: 'translate(6px,-4px) rotate(-8deg)' }, { transform: 'translate(6px,-4px) rotate(0deg)' }],
        { duration: 900, easing: 'ease-in-out', fill: 'forwards' }
      );
    }
  }, 1000);

  (async () => {
    await new Promise(r => setTimeout(r, 1200));

    const line1 = document.getElementById('codeLine1');
    const line2 = document.getElementById('codeLine2');
    const line3 = document.getElementById('codeLine3');
    const line4 = document.getElementById('codeLine4');

    moveCursorToLine(52, 0, 4.8);
    await scene2TypeLine(line1, '# dad_and_tiya.py', 30);
    await new Promise(r => setTimeout(r, 200));

    moveCursorToLine(64, 0, 4.8);
    await scene2TypeLine(line2, 'print("Hello, Dad!")', 30);
    await new Promise(r => setTimeout(r, 200));

    moveCursorToLine(76, 0, 4.8);
    await scene2TypeLine(line3, 'name = "Tiya"', 30);
    await new Promise(r => setTimeout(r, 200));

    moveCursorToLine(88, 0, 4.8);
    const correctLine = 'print("Hi, I\'m " + name)';
    await scene2TypeLine(line4, 'prnt("Hi, I\'m Tiya!")', 30);
    await new Promise(r => setTimeout(r, 450));
    await scene2BackspaceTo(line4, 2, 45);
    await new Promise(r => setTimeout(r, 150));
    await scene2AppendLine(line4, 'int("Hi, I\'m " + name)', 30);
    await new Promise(r => setTimeout(r, 300));

    cursor.setAttribute('x', 138 + correctLine.length * 4.8);
    cursor.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, iterations: Infinity, direction: 'alternate' });

    outputPanel.style.opacity = 1;
    await scene2RevealOutput(document.getElementById('outputLine1'), '>>> Hello, Dad!');
    await new Promise(r => setTimeout(r, 350));
    await scene2RevealOutput(document.getElementById('outputLine2'), '>>> Hi, I\'m Tiya!');

    glow.animate(
      [{ opacity: 0.1 }, { opacity: 0.22 }, { opacity: 0.1 }],
      { duration: 2800, iterations: Infinity, easing: 'ease-in-out' }
    );
    tiya.animate(
      [{ transform: 'translate(304px,206px)' }, { transform: 'translate(304px,204px)' }, { transform: 'translate(304px,206px)' }],
      { duration: 2400, iterations: Infinity, easing: 'ease-in-out' }
    );

    showScene2NextButton();
  })();
}

sceneAnimators['scene-2'] = runScene2Phase1;

/* =========================================================
   SCENE 3 — SCIENCE FAIR PROJECTS
   Auto-cycling tri-fold board showcasing year-after-year projects.
   ========================================================= */
const SCIENCE_FAIR_PROJECTS = [
  {
    title: 'Grammar Checker',
    desc: 'We built our own grammar checker — typos didn\'t stand a chance.',
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="380" height="280" rx="10" fill="#0d1320" stroke="#1f2937" stroke-width="1.5"/>
      <rect x="40" y="50" width="320" height="200" rx="8" fill="#121826" stroke="#3b82f6" stroke-width="1.5"/>
      <text x="60" y="100" font-family="JetBrains Mono, monospace" font-size="14" fill="#6b7280" text-decoration="line-through" id="sfGrammarBad">Their going to the store.</text>
      <text x="60" y="140" font-family="JetBrains Mono, monospace" font-size="14" fill="#34d399" opacity="0" id="sfGrammarGood">They're going to the store.</text>
      <rect x="52" y="88" width="4" height="18" fill="#fbbf24" opacity="0" id="sfGrammarCursor"/>
      <circle cx="340" cy="90" r="16" fill="#1a2236" stroke="#34d399" stroke-width="2"/>
      <path d="M 332 90 L 337 95 L 348 84" stroke="#34d399" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0" id="sfGrammarCheck"/>
      <text x="200" y="220" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" fill="#60a5fa" opacity="0" id="sfGrammarLabel">grammar check: passed</text>
    </svg>`
  },
  {
    title: 'Face Detector',
    desc: 'A camera, some code, and two faces it learned to find every time.',
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="380" height="280" rx="10" fill="#0d1320" stroke="#1f2937" stroke-width="1.5"/>
      <circle cx="140" cy="140" r="48" fill="#1a2236"/>
      <circle cx="124" cy="130" r="5" fill="#e5e7eb"/>
      <circle cx="156" cy="130" r="5" fill="#e5e7eb"/>
      <path d="M 122 158 Q 140 170 158 158" stroke="#e5e7eb" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M 96 118 Q 140 88 184 118" stroke="#3b82f6" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="260" cy="150" r="44" fill="#1a2236"/>
      <circle cx="246" cy="142" r="4.5" fill="#e5e7eb"/>
      <circle cx="276" cy="142" r="4.5" fill="#e5e7eb"/>
      <path d="M 246 168 Q 261 178 277 166" stroke="#e5e7eb" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M 218 122 Q 245 96 296 116 Q 300 140 290 150" stroke="#fbbf24" stroke-width="6" fill="none" stroke-linecap="round"/>
      <line id="sfScanLine" x1="20" y1="20" x2="380" y2="20" stroke="#34d399" stroke-width="2" opacity="0"/>
      <rect id="sfBoxDad" x="84" y="84" width="112" height="112" fill="none" stroke="#3b82f6" stroke-width="2" opacity="0"/>
      <rect id="sfBoxTiya" x="208" y="98" width="104" height="104" fill="none" stroke="#fbbf24" stroke-width="2" opacity="0"/>
      <text id="sfLabelDad" x="140" y="216" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" fill="#60a5fa" opacity="0">happy dad</text>
      <text id="sfLabelTiya" x="260" y="220" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" fill="#fbbf24" opacity="0">happy tiya</text>
    </svg>`
  },
  {
    title: 'Pneumonia Detection',
    desc: 'Chest X-rays, a model, and a problem actually worth solving.',
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="380" height="280" rx="10" fill="#0d1320" stroke="#1f2937" stroke-width="1.5"/>
      <rect x="80" y="40" width="240" height="200" rx="6" fill="#1a2236" stroke="#374151" stroke-width="1.5"/>
      <ellipse cx="200" cy="140" rx="90" ry="70" fill="#0d1320" stroke="#4b5563" stroke-width="2"/>
      <path d="M 200 70 Q 130 100 120 150 Q 115 190 140 210" stroke="#6b7280" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M 200 70 Q 270 100 280 150 Q 285 190 260 210" stroke="#6b7280" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse id="sfPneumoHotspot" cx="155" cy="155" rx="28" ry="22" fill="#ef4444" opacity="0"/>
      <text x="200" y="265" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="12" fill="#f87171" opacity="0" id="sfPneumoLabel">pneumonia detected · 94%</text>
    </svg>`
  }
];

let sfCurrentIndex = 0;
let sfCycleTimer = null;
let sfTransitioning = false;

function sfUpdateDots(index){
  document.querySelectorAll('.sf-dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === index);
  });
}

function sfAnimateProject(index){
  if (index === 0) {
    const good = document.getElementById('sfGrammarGood');
    const check = document.getElementById('sfGrammarCheck');
    const cursor = document.getElementById('sfGrammarCursor');
    const label = document.getElementById('sfGrammarLabel');
    if (!good) return;
    setTimeout(() => {
      cursor.animate([{opacity:0},{opacity:1},{opacity:0}], {duration:800, fill:'forwards'});
    }, 400);
    setTimeout(() => {
      good.animate([{opacity:0},{opacity:1}], {duration:500, fill:'forwards'});
      check.animate([{opacity:0},{opacity:1}], {duration:400, fill:'forwards'});
      label.animate([{opacity:0},{opacity:1}], {duration:400, fill:'forwards'});
    }, 900);
  } else if (index === 1) {
    const scan = document.getElementById('sfScanLine');
    if (!scan) return;
    scan.style.opacity = 1;
    scan.animate(
      [{ transform:'translateY(0px)' }, { transform:'translateY(260px)' }],
      { duration: 1100, easing:'ease-in-out', fill:'forwards' }
    ).onfinish = () => {
      scan.style.opacity = 0;
      ['sfBoxDad','sfBoxTiya'].forEach((id, i) => {
        const el = document.getElementById(id);
        if (el) el.animate([{opacity:0},{opacity:1}], {duration:300, delay:i*150, fill:'forwards'});
      });
      setTimeout(() => {
        const dad = document.getElementById('sfLabelDad');
        const tiya = document.getElementById('sfLabelTiya');
        if (dad) dad.animate([{opacity:0},{opacity:1}], {duration:400, fill:'forwards'});
        if (tiya) tiya.animate([{opacity:0},{opacity:1}], {duration:400, delay:200, fill:'forwards'});
      }, 400);
    };
  } else if (index === 2) {
    const hotspot = document.getElementById('sfPneumoHotspot');
    const label = document.getElementById('sfPneumoLabel');
    if (!hotspot) return;
    setTimeout(() => {
      hotspot.animate([{opacity:0},{opacity:0.55},{opacity:0.4}], {duration:800, fill:'forwards'});
      if (label) label.animate([{opacity:0},{opacity:1}], {duration:500, fill:'forwards'});
    }, 500);
    setTimeout(() => {
      hotspot.animate(
        [{opacity:0.4},{opacity:0.65},{opacity:0.4}],
        {duration:2000, iterations:Infinity, easing:'ease-in-out'}
      );
    }, 1400);
  }
}

function sfShowProject(index, animate){
  const project = SCIENCE_FAIR_PROJECTS[index];
  const visual = document.getElementById('sfVisual');
  const title = document.getElementById('sfTitle');
  const desc = document.getElementById('sfDesc');

  visual.innerHTML = project.svg;
  title.textContent = project.title;
  desc.textContent = project.desc;
  sfCurrentIndex = index;
  sfUpdateDots(index);

  if (animate) {
    visual.classList.remove('sf-exit', 'sf-enter');
    void visual.offsetWidth;
    visual.classList.add('sf-enter');
    requestAnimationFrame(() => {
      visual.classList.remove('sf-enter');
    });
    sfAnimateProject(index);
  }
}

function sfGoToProject(index){
  if (sfTransitioning || index === sfCurrentIndex) return;
  sfTransitioning = true;

  const visual = document.getElementById('sfVisual');
  const title = document.getElementById('sfTitle');
  const desc = document.getElementById('sfDesc');

  visual.classList.add('sf-exit');
  title.classList.add('sf-exit');
  desc.classList.add('sf-exit');

  setTimeout(() => {
    sfShowProject(index, true);
    title.classList.remove('sf-exit');
    desc.classList.remove('sf-exit');
    sfTransitioning = false;
  }, 350);
}

function sfStartCycle(){
  if (sfCycleTimer) clearInterval(sfCycleTimer);
  sfCycleTimer = setInterval(() => {
    const next = (sfCurrentIndex + 1) % SCIENCE_FAIR_PROJECTS.length;
    sfGoToProject(next);
  }, 3500);
}

function sfResetCycle(){
  sfStartCycle();
}

sceneAnimators['scene-3'] = function(){
  const dotsEl = document.getElementById('sfDots');
  dotsEl.innerHTML = '';
  SCIENCE_FAIR_PROJECTS.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'sf-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Show project ${i + 1}`);
    dot.addEventListener('click', () => {
      sfGoToProject(i);
      sfResetCycle();
    });
    dotsEl.appendChild(dot);
  });

  sfShowProject(0, true);
  sfStartCycle();
};

/* =========================================================
   SCENE 6 — OUR TRADITIONS (carousel)
   In-N-Out, Spotify nights, dancing together, video games.
   ========================================================= */
const TRADITIONS = [
  {
    title: 'In-N-Out Run',
    desc: 'Animal style, every time. Our actual, official, non-negotiable post-everything meal.',
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="380" height="280" rx="10" fill="#0d1320" stroke="#1f2937" stroke-width="1.5"/>
      <g id="trad0-palms" opacity="0" fill="#1f2937">
        <rect x="56" y="120" width="6" height="60"/>
        <path d="M 59 120 Q 30 105 20 115 Q 40 122 59 126 Z"/>
        <path d="M 59 120 Q 88 105 98 118 Q 75 122 59 127 Z"/>
        <path d="M 59 118 Q 50 95 40 92 Q 48 110 59 122 Z"/>
        <rect x="330" y="110" width="6" height="70"/>
        <path d="M 333 110 Q 304 95 294 105 Q 314 112 333 116 Z"/>
        <path d="M 333 110 Q 362 95 372 108 Q 349 112 333 117 Z"/>
      </g>
      <rect x="60" y="220" width="280" height="14" rx="4" fill="#1a2236" stroke="#3b82f6" stroke-width="1"/>
      <g id="trad0-cupGroup">
        <path d="M 120 150 L 132 220 L 168 220 L 180 150 Z" fill="#ffffff"/>
        <rect x="118" y="142" width="64" height="10" rx="3" fill="#fbbf24"/>
        <text x="150" y="190" text-anchor="middle" font-family="Space Grotesk" font-weight="700" font-size="11" fill="#2563eb">TIYA</text>
        <path d="M 165 142 L 172 110" stroke="#3b82f6" stroke-width="5" stroke-linecap="round"/>
      </g>
      <g id="trad0-burgerGroup" transform="translate(220,160)">
        <path d="M 0 50 L 90 50 L 78 60 L 12 60 Z" fill="#fbbf24"/>
        <ellipse cx="45" cy="32" rx="42" ry="14" fill="#d97706"/>
        <ellipse cx="45" cy="22" rx="38" ry="10" fill="#84cc16" opacity="0.85"/>
        <ellipse cx="45" cy="12" rx="40" ry="13" fill="#e8a23a"/>
        <text x="45" y="-8" text-anchor="middle" font-family="JetBrains Mono" font-size="10" fill="#fbbf24" opacity="0" id="trad0-animalTag">animal style</text>
      </g>
      <g id="trad0-steam" opacity="0" stroke="#60a5fa" stroke-width="2" fill="none" stroke-linecap="round">
        <path d="M 240 100 Q 235 85 245 75 Q 255 65 248 50"/>
        <path d="M 265 100 Q 260 85 270 75 Q 280 65 273 50"/>
      </g>
      <g id="trad0-sparkles" opacity="0" fill="#fbbf24">
        <circle cx="100" cy="90" r="2"/>
        <circle cx="310" cy="100" r="2.4"/>
        <circle cx="200" cy="60" r="1.8"/>
      </g>
    </svg>`
  },
  {
    title: 'Spotify Nights',
    desc: 'Your playlists, my aux cord privileges, and both of us pretending we have good taste.',
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="380" height="280" rx="10" fill="#0d1320" stroke="#1f2937" stroke-width="1.5"/>
      <rect x="40" y="180" width="320" height="40" rx="10" fill="#121826" stroke="#374151" stroke-width="1.5"/>
      <circle cx="90" cy="155" r="18" fill="#1a2236" stroke="#3b82f6" stroke-width="2"/>
      <rect x="82" y="145" width="16" height="12" rx="2" fill="#3b82f6"/>
      <circle cx="310" cy="155" r="16" fill="#1a2236" stroke="#fbbf24" stroke-width="2"/>
      <rect x="303" y="148" width="14" height="10" rx="2" fill="#fbbf24"/>
      <rect x="130" y="60" width="140" height="200" rx="12" fill="#121826" stroke="#22c55e" stroke-width="2"/>
      <rect x="142" y="78" width="116" height="8" rx="4" fill="#22c55e" opacity="0.6"/>
      <text x="200" y="108" text-anchor="middle" font-family="JetBrains Mono" font-size="10" fill="#9ca3af">now playing</text>
      <text x="200" y="132" text-anchor="middle" font-family="Space Grotesk" font-weight="600" font-size="13" fill="#ffffff">dad's playlist</text>
      <g id="trad1-bars">
        <rect x="158" y="150" width="8" height="24" rx="2" fill="#22c55e"/>
        <rect x="174" y="142" width="8" height="32" rx="2" fill="#22c55e"/>
        <rect x="190" y="138" width="8" height="36" rx="2" fill="#22c55e"/>
        <rect x="206" y="145" width="8" height="29" rx="2" fill="#22c55e"/>
        <rect x="222" y="152" width="8" height="22" rx="2" fill="#22c55e"/>
        <rect x="238" y="140" width="8" height="34" rx="2" fill="#22c55e"/>
      </g>
      <circle cx="200" cy="210" r="14" fill="#22c55e" opacity="0.2"/>
      <polygon points="196,204 196,216 208,210" fill="#22c55e"/>
      <text x="200" y="268" text-anchor="middle" font-family="JetBrains Mono" font-size="10" fill="#6b7280">volume: loud enough for the neighbors</text>
    </svg>`
  },
  {
    title: 'Dancing Together',
    desc: 'Zero rhythm, maximum enthusiasm. You never once told me to sit down.',
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="380" height="280" rx="10" fill="#0d1320" stroke="#1f2937" stroke-width="1.5"/>
      <ellipse cx="200" cy="250" rx="120" ry="8" fill="#1a2236" opacity="0.6"/>
      <g id="trad2-dad" transform="translate(130,200)">
        <circle cx="0" cy="-28" r="7" fill="#e5e7eb"/>
        <rect x="-6" y="-20" width="12" height="18" fill="#3b82f6"/>
        <line id="trad2-dadArmL" x1="-6" y1="-12" x2="-18" y2="-28" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/>
        <line id="trad2-dadArmR" x1="6" y1="-12" x2="18" y2="-28" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/>
        <line id="trad2-dadLegL" x1="0" y1="-2" x2="-8" y2="18" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/>
        <line id="trad2-dadLegR" x1="0" y1="-2" x2="8" y2="18" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/>
      </g>
      <g id="trad2-tiya" transform="translate(270,200)">
        <circle cx="0" cy="-28" r="6" fill="#e5e7eb"/>
        <rect x="-5" y="-21" width="10" height="16" fill="#fbbf24"/>
        <line id="trad2-tiyaArmL" x1="-5" y1="-14" x2="-16" y2="-30" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/>
        <line id="trad2-tiyaArmR" x1="5" y1="-14" x2="16" y2="-30" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/>
        <line id="trad2-tiyaLegL" x1="0" y1="-5" x2="-7" y2="16" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/>
        <line id="trad2-tiyaLegR" x1="0" y1="-5" x2="7" y2="16" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/>
      </g>
      <g id="trad2-notes" opacity="0" fill="#fbbf24">
        <text x="80" y="80" font-size="18">♪</text>
        <text x="310" y="100" font-size="14">♫</text>
        <text x="200" y="55" font-size="16">♪</text>
      </g>
    </svg>`
  },
  {
    title: 'Video Game Nights',
    desc: 'Couch, two controllers, one save file. You let me pretend I was better at Tomb Raider than you.',
    svg: `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="380" height="280" rx="10" fill="#05070d" stroke="#1f2937" stroke-width="1.5"/>
      <rect x="60" y="50" width="280" height="160" rx="8" fill="#0d1320" stroke="#3b82f6" stroke-width="2"/>
      <rect x="72" y="62" width="256" height="136" rx="3" fill="#020308"/>
      <clipPath id="trad3-screenClip"><rect x="72" y="62" width="256" height="136" rx="3"/></clipPath>
      <g clip-path="url(#trad3-screenClip)">
        <rect x="72" y="62" width="256" height="136" fill="#0a1626"/>
        <rect x="100" y="120" width="14" height="78" fill="#1f2937"/>
        <rect x="260" y="100" width="16" height="98" fill="#1f2937"/>
        <polygon points="60,198 140,150 220,198" fill="#172033"/>
        <circle cx="300" cy="80" r="16" fill="#fbbf24" opacity="0.85"/>
        <g id="trad3-explorer" transform="translate(90,160)">
          <circle cx="0" cy="-22" r="5" fill="#e5e7eb"/>
          <rect x="-4" y="-16" width="8" height="14" fill="#3b82f6"/>
          <line x1="0" y1="-2" x2="-6" y2="10" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/>
          <line x1="0" y1="-2" x2="6" y2="10" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/>
        </g>
      </g>
      <rect id="trad3-tvGlow" x="60" y="50" width="280" height="160" rx="8" fill="#3b82f6" opacity="0"/>
      <g transform="translate(0,230)">
        <rect x="120" y="0" width="34" height="20" rx="8" fill="#121826" stroke="#60a5fa" stroke-width="1.5"/>
        <circle cx="128" cy="10" r="2.4" fill="#60a5fa"/>
        <circle cx="146" cy="10" r="2.4" fill="#60a5fa"/>
        <rect x="246" y="0" width="34" height="20" rx="8" fill="#121826" stroke="#fbbf24" stroke-width="1.5"/>
        <circle cx="254" cy="10" r="2.4" fill="#fbbf24"/>
        <circle cx="272" cy="10" r="2.4" fill="#fbbf24"/>
      </g>
      <text x="200" y="276" text-anchor="middle" font-family="JetBrains Mono" font-size="10" fill="#6b7280">P1: dad · P2: tiya</text>
    </svg>`
  }
];

let tradCurrentIndex = 0;
let tradCycleTimer = null;
let tradTransitioning = false;

function tradUpdateDots(index){
  document.querySelectorAll('.trad-dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === index);
  });
}

function tradAnimatePanel(index){
  if (index === 0) {
    const palms = document.getElementById('trad0-palms');
    const cup = document.getElementById('trad0-cupGroup');
    const burger = document.getElementById('trad0-burgerGroup');
    if (!palms || !cup || !burger) return;
    palms.animate([{opacity:0},{opacity:0.8}], {duration:800, fill:'forwards'});
    cup.animate(
      [{transform:'translateY(40px) scale(0.7)', opacity:0},{transform:'translateY(0px) scale(1)', opacity:1}],
      {duration:700, delay:200, easing:'cubic-bezier(.2,1.2,.4,1)', fill:'forwards'}
    );
    burger.animate(
      [{transform:'translate(220px,200px) scale(0.7)', opacity:0},{transform:'translate(220px,160px) scale(1)', opacity:1}],
      {duration:700, delay:400, easing:'cubic-bezier(.2,1.2,.4,1)', fill:'forwards'}
    );
    setTimeout(() => {
      const tag = document.getElementById('trad0-animalTag');
      if (tag) tag.animate([{opacity:0},{opacity:1}], {duration:400, fill:'forwards'});
      const steam = document.getElementById('trad0-steam');
      if (steam) {
        steam.style.opacity = 1;
        steam.animate(
          [{transform:'translateY(0px)', opacity:0.6},{transform:'translateY(-10px)', opacity:0}],
          {duration:2000, iterations:Infinity, easing:'ease-out'}
        );
      }
      const sparkles = document.getElementById('trad0-sparkles');
      if (sparkles) sparkles.animate([{opacity:0},{opacity:1},{opacity:0.4}], {duration:1500, iterations:Infinity});
    }, 1100);
  } else if (index === 1) {
    const bars = document.getElementById('trad1-bars');
    if (!bars) return;
    Array.from(bars.children).forEach((bar, i) => {
      bar.animate(
        [
          { transform:'scaleY(1)', transformOrigin:'bottom' },
          { transform:'scaleY(1.6)', transformOrigin:'bottom' },
          { transform:'scaleY(0.7)', transformOrigin:'bottom' },
          { transform:'scaleY(1)', transformOrigin:'bottom' }
        ],
        { duration:800 + i*80, delay:i*60, iterations:Infinity, easing:'ease-in-out' }
      );
    });
  } else if (index === 2) {
    const dad = document.getElementById('trad2-dad');
    const tiya = document.getElementById('trad2-tiya');
    const notes = document.getElementById('trad2-notes');
    if (!dad || !tiya) return;
    dad.animate(
      [{ transform:'translate(130px,200px)' }, { transform:'translate(130px,192px)' }, { transform:'translate(130px,200px)' }],
      { duration:600, iterations:Infinity, easing:'ease-in-out' }
    );
    tiya.animate(
      [{ transform:'translate(270px,200px)' }, { transform:'translate(270px,192px)' }, { transform:'translate(270px,200px)' }],
      { duration:600, delay:300, iterations:Infinity, easing:'ease-in-out' }
    );
    ['trad2-dadArmL','trad2-dadArmR','trad2-tiyaArmL','trad2-tiyaArmR'].forEach((id, i) => {
      const el = document.getElementById(id);
      if (el) el.animate(
        [{ transform:'rotate(0deg)', transformOrigin:'top center' }, { transform:'rotate(25deg)', transformOrigin:'top center' }, { transform:'rotate(-15deg)', transformOrigin:'top center' }, { transform:'rotate(0deg)', transformOrigin:'top center' }],
        { duration:900, delay:i*120, iterations:Infinity, easing:'ease-in-out' }
      );
    });
    if (notes) notes.animate([{opacity:0},{opacity:1},{opacity:0.5}], {duration:1200, iterations:Infinity});
  } else if (index === 3) {
    const glow = document.getElementById('trad3-tvGlow');
    const explorer = document.getElementById('trad3-explorer');
    if (!glow || !explorer) return;
    glow.animate(
      [{opacity:0},{opacity:0.35},{opacity:0.12}],
      {duration:900, easing:'ease-out', fill:'forwards'}
    );
    explorer.animate(
      [{ transform:'translate(90px,160px)' }, { transform:'translate(230px,160px)' }],
      { duration: 2600, delay:600, easing:'linear', iterations: Infinity, direction:'alternate' }
    );
  }
}

function tradShowPanel(index, animate){
  const panel = TRADITIONS[index];
  const visual = document.getElementById('tradVisual');
  const title = document.getElementById('tradTitle');
  const desc = document.getElementById('tradDesc');

  visual.innerHTML = panel.svg;
  title.textContent = panel.title;
  desc.textContent = panel.desc;
  tradCurrentIndex = index;
  tradUpdateDots(index);

  if (animate) {
    visual.classList.remove('trad-exit', 'trad-enter');
    void visual.offsetWidth;
    visual.classList.add('trad-enter');
    requestAnimationFrame(() => {
      visual.classList.remove('trad-enter');
    });
    tradAnimatePanel(index);
  }
}

function tradGoToPanel(index){
  if (tradTransitioning || index === tradCurrentIndex) return;
  tradTransitioning = true;

  const visual = document.getElementById('tradVisual');
  const title = document.getElementById('tradTitle');
  const desc = document.getElementById('tradDesc');

  visual.classList.add('trad-exit');
  title.classList.add('trad-exit');
  desc.classList.add('trad-exit');

  setTimeout(() => {
    tradShowPanel(index, true);
    title.classList.remove('trad-exit');
    desc.classList.remove('trad-exit');
    tradTransitioning = false;
  }, 350);
}

function tradStartCycle(){
  if (tradCycleTimer) clearInterval(tradCycleTimer);
  tradCycleTimer = setInterval(() => {
    const next = (tradCurrentIndex + 1) % TRADITIONS.length;
    tradGoToPanel(next);
  }, 3500);
}

function tradResetCycle(){
  tradStartCycle();
}

sceneAnimators['scene-6'] = function(){
  const dotsEl = document.getElementById('tradDots');
  dotsEl.innerHTML = '';
  TRADITIONS.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'trad-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Show tradition ${i + 1}`);
    dot.addEventListener('click', () => {
      tradGoToPanel(i);
      tradResetCycle();
    });
    dotsEl.appendChild(dot);
  });

  tradShowPanel(0, true);
  tradStartCycle();
};

/* =========================================================
   SCENE 8 — MIT
   A generic domed-building silhouette rises from the ground with
   light windows turning on one by one, dad + tiya figures standing
   together in front, "est." plaque types in.
   ========================================================= */
document.getElementById('svg-mit').innerHTML = `
<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
  <rect x="10" y="10" width="380" height="280" rx="10" fill="#0d1320" stroke="#1f2937" stroke-width="1.5"/>

  <!-- stars -->
  <g fill="#fff" opacity="0.6">
    <circle cx="60" cy="40" r="1.2"/><circle cx="320" cy="35" r="1"/>
    <circle cx="280" cy="55" r="1.4"/><circle cx="100" cy="30" r="1"/>
  </g>

  <!-- ground -->
  <line x1="20" y1="240" x2="380" y2="240" stroke="#1f2937" stroke-width="2"/>

  <!-- building, rises up -->
  <g id="mitBuilding" transform="translate(200,300)">
    <rect x="-90" y="-100" width="180" height="100" fill="#121826" stroke="#3b82f6" stroke-width="2"/>
    <path d="M -90 -100 Q 0 -160 90 -100 Z" fill="#1a2236" stroke="#3b82f6" stroke-width="2"/>
    <rect x="-12" y="-60" width="24" height="60" fill="#0a0e17" stroke="#3b82f6" stroke-width="1.5"/>
    <!-- windows -->
    <g id="mitWindows" fill="#1f2937">
      <rect x="-75" y="-85" width="12" height="14"/><rect x="-50" y="-85" width="12" height="14"/>
      <rect x="38" y="-85" width="12" height="14"/><rect x="63" y="-85" width="12" height="14"/>
      <rect x="-75" y="-58" width="12" height="14"/><rect x="-50" y="-58" width="12" height="14"/>
      <rect x="38" y="-58" width="12" height="14"/><rect x="63" y="-58" width="12" height="14"/>
      <rect x="-75" y="-31" width="12" height="14"/><rect x="-50" y="-31" width="12" height="14"/>
      <rect x="38" y="-31" width="12" height="14"/><rect x="63" y="-31" width="12" height="14"/>
    </g>
  </g>

  <!-- two figures -->
  <g id="mitFigures" opacity="0" transform="translate(160,225)">
    <circle cx="0" cy="-20" r="6" fill="#e5e7eb"/>
    <rect x="-5" y="-13" width="10" height="16" rx="2" fill="#3b82f6"/>
    <circle cx="22" cy="-16" r="5" fill="#e5e7eb"/>
    <rect x="18" y="-10" width="8" height="13" rx="2" fill="#fbbf24"/>
  </g>

  <text id="mitPlaque" x="200" y="262" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="12" fill="#60a5fa" opacity="0"></text>
</svg>`;

sceneAnimators['scene-8'] = function(){
  const building = document.getElementById('mitBuilding');
  building.animate(
    [{ transform:'translate(200px,300px)' }, { transform:'translate(200px,240px)' }],
    { duration: 1200, easing:'cubic-bezier(.16,.84,.3,1)', fill:'forwards' }
  );

  setTimeout(() => {
    document.querySelectorAll('#mitWindows rect').forEach((w, i) => {
      setTimeout(() => {
        w.setAttribute('fill', '#fbbf24');
        w.style.filter = 'drop-shadow(0 0 3px #fbbf24)';
      }, i * 90);
    });
  }, 900);

  setTimeout(() => {
    document.getElementById('mitFigures').animate([{opacity:0},{opacity:1}], {duration:500, fill:'forwards'});
  }, 1800);

  setTimeout(() => {
    const plaque = document.getElementById('mitPlaque');
    plaque.style.opacity = 1;
    const text = 'tiya — class of 2028';
    let i = 0;
    const timer = setInterval(() => {
      plaque.textContent = text.slice(0, i+1);
      i++;
      if (i >= text.length) clearInterval(timer);
    }, 35);
  }, 2200);
};

/* =========================================================
   SCENE 9 — FINALE
   A yellow sun/heart hybrid rises behind a simple two-figure
   silhouette holding hands, confetti-like particles drift up.
   ========================================================= */
document.getElementById('svg-finale').innerHTML = `
<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="sunGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fde68a"/>
      <stop offset="100%" stop-color="#fbbf24"/>
    </radialGradient>
  </defs>
  <circle id="finaleSun" cx="200" cy="320" r="70" fill="url(#sunGrad)"/>

  <!-- ground -->
  <line x1="20" y1="240" x2="380" y2="240" stroke="#1f2937" stroke-width="2"/>

  <!-- two figures holding hands -->
  <g id="finaleFigures" transform="translate(200,240)">
    <g transform="translate(-22,0)">
      <circle cx="0" cy="-46" r="9" fill="#0a0e17" stroke="#fff" stroke-width="1.5"/>
      <path d="M -10 -34 L -10 -2 L 10 -2 L 10 -34 Z" fill="#3b82f6" stroke="#0a0e17" stroke-width="1"/>
    </g>
    <g transform="translate(22,0)">
      <circle cx="0" cy="-40" r="8" fill="#0a0e17" stroke="#fff" stroke-width="1.5"/>
      <path d="M -8 -30 L -8 -2 L 8 -2 L 8 -30 Z" fill="#fbbf24" stroke="#0a0e17" stroke-width="1"/>
    </g>
    <line x1="-12" y1="-18" x2="12" y2="-14" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/>
  </g>

  <!-- floating particles -->
  <g id="confetti" opacity="0">
    <circle cx="100" cy="200" r="3" fill="#3b82f6"/>
    <circle cx="300" cy="180" r="3" fill="#fbbf24"/>
    <circle cx="150" cy="150" r="2" fill="#fff"/>
    <circle cx="260" cy="140" r="2.5" fill="#3b82f6"/>
    <circle cx="200" cy="100" r="2" fill="#fbbf24"/>
  </g>
</svg>`;

sceneAnimators['scene-9'] = function(){
  document.getElementById('finaleSun').animate(
    [{ transform:'translateY(0px)' }, { transform:'translateY(-110px)' }],
    { duration: 1800, easing:'cubic-bezier(.16,.84,.3,1)', fill:'forwards' }
  );
  document.getElementById('finaleFigures').animate(
    [{opacity:0, transform:'translate(200px,260px)'},{opacity:1, transform:'translate(200px,240px)'}],
    {duration:900, delay:300, fill:'forwards'}
  );
  const confetti = document.getElementById('confetti');
  setTimeout(() => {
    confetti.style.opacity = 1;
    confetti.querySelectorAll('circle').forEach((c, i) => {
      c.animate(
        [{ transform:'translateY(0px)', opacity:0.9 }, { transform:'translateY(-60px)', opacity:0 }],
        { duration: 2600 + i*200, iterations: Infinity, delay:i*300, easing:'ease-out' }
      );
    });
  }, 1200);
};
