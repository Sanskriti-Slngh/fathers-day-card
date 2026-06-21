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
   A sunrise arc, a glowing bassinet, a heartbeat line that draws in,
   then settles into a gentle breathing glow.
   ========================================================= */
document.getElementById('svg-baby').innerHTML = `
<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="babyGlow" cx="50%" cy="55%" r="55%">
      <stop offset="0%" stop-color="#fde68a" stop-opacity="0.9"/>
      <stop offset="60%" stop-color="#fbbf24" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#fbbf24" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="skyArc" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#2563eb"/>
      <stop offset="100%" stop-color="#0a0e17"/>
    </linearGradient>
  </defs>

  <!-- horizon arc -->
  <path d="M 20 230 A 180 180 0 0 1 380 230" fill="none" stroke="url(#skyArc)" stroke-width="2" opacity="0.5"/>

  <!-- glow halo -->
  <circle id="babyHalo" cx="200" cy="170" r="10" fill="url(#babyGlow)"/>

  <!-- bassinet -->
  <path d="M 140 210 Q 200 250 260 210 L 250 200 Q 200 230 150 200 Z" fill="#121826" stroke="#3b82f6" stroke-width="1.5"/>
  <line x1="150" y1="200" x2="150" y2="180" stroke="#3b82f6" stroke-width="1.5"/>
  <line x1="250" y1="200" x2="250" y2="180" stroke="#3b82f6" stroke-width="1.5"/>
  <path d="M 150 180 Q 200 150 250 180" fill="none" stroke="#3b82f6" stroke-width="1.5"/>

  <!-- swaddle bundle -->
  <ellipse id="babyBundle" cx="200" cy="192" rx="34" ry="20" fill="#ffffff"/>
  <circle id="babyHead" cx="200" cy="178" r="14" fill="#fde68a"/>

  <!-- heartbeat line -->
  <path id="heartbeat" d="M 60 270 L 130 270 L 145 240 L 160 290 L 175 270 L 190 270 L 200 255 L 210 270 L 340 270"
        fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"
        stroke-dasharray="600" stroke-dashoffset="600"/>

  <!-- stars -->
  <g id="babyStars" opacity="0">
    <circle cx="70" cy="60" r="1.6" fill="#fff"/>
    <circle cx="120" cy="40" r="1.2" fill="#fff"/>
    <circle cx="320" cy="55" r="1.6" fill="#fff"/>
    <circle cx="280" cy="90" r="1" fill="#fff"/>
    <circle cx="350" cy="120" r="1.4" fill="#fff"/>
  </g>
</svg>`;

sceneAnimators['scene-1'] = function(){
  const heartbeat = document.getElementById('heartbeat');
  const halo = document.getElementById('babyHalo');
  const stars = document.getElementById('babyStars');
  if (!heartbeat) return;

  heartbeat.animate(
    [{ strokeDashoffset: 600 }, { strokeDashoffset: 0 }],
    { duration: 1800, easing: 'ease-out', fill: 'forwards' }
  );
  stars.animate([{opacity:0},{opacity:1}], {duration:1200, delay:300, fill:'forwards'});

  halo.animate(
    [{ r: 10, opacity:0.4 }, { r: 70, opacity:0.9 }],
    { duration: 1600, easing: 'cubic-bezier(.2,.8,.2,1)', fill:'forwards', delay:200 }
  );

  // gentle ongoing breathing loop
  setTimeout(() => {
    halo.animate(
      [{ r: 70 }, { r: 78 }, { r: 70 }],
      { duration: 3200, iterations: Infinity, easing:'ease-in-out' }
    );
  }, 1900);
};

/* =========================================================
   SCENE 2 — LEARNING TO CODE TOGETHER
   Two "chairs" represented as a split-terminal: dad's lines type out,
   then tiya's lines type out below, cursor blinking.
   ========================================================= */
document.getElementById('svg-code').innerHTML = `
<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
  <rect x="20" y="20" width="360" height="260" rx="14" fill="#0d1320" stroke="#1f2937" stroke-width="1.5"/>
  <!-- title bar -->
  <rect x="20" y="20" width="360" height="30" rx="14" fill="#121826"/>
  <circle cx="38" cy="35" r="5" fill="#fbbf24"/>
  <circle cx="56" cy="35" r="5" fill="#3b82f6"/>
  <circle cx="74" cy="35" r="5" fill="#ffffff" opacity="0.5"/>
  <text x="200" y="40" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="#6b7280">dad_and_tiya.py</text>

  <text id="codeLine1" font-family="JetBrains Mono, monospace" font-size="13" fill="#60a5fa" x="40" y="85" opacity="0"></text>
  <text id="codeLine2" font-family="JetBrains Mono, monospace" font-size="13" fill="#e5e7eb" x="40" y="110" opacity="0"></text>
  <text id="codeLine3" font-family="JetBrains Mono, monospace" font-size="13" fill="#fbbf24" x="40" y="135" opacity="0"></text>
  <text id="codeLine4" font-family="JetBrains Mono, monospace" font-size="13" fill="#e5e7eb" x="40" y="160" opacity="0"></text>
  <text id="codeLine5" font-family="JetBrains Mono, monospace" font-size="13" fill="#60a5fa" x="40" y="185" opacity="0"></text>
  <text id="codeLine6" font-family="JetBrains Mono, monospace" font-size="13" fill="#34d399" x="40" y="225" opacity="0"></text>

  <rect id="cursor" x="40" y="240" width="9" height="16" fill="#fbbf24"/>
</svg>`;

sceneAnimators['scene-2'] = function(){
  const lines = [
    { id:'codeLine1', text:'def teach(dad, tiya):' },
    { id:'codeLine2', text:'    patience = infinite' },
    { id:'codeLine3', text:'    while tiya.confused:' },
    { id:'codeLine4', text:'        dad.explain_again()' },
    { id:'codeLine5', text:'    return tiya.confidence + 1' },
    { id:'codeLine6', text:'# output: a coder is born' }
  ];

  function typeLine(el, text, speed){
    return new Promise(resolve => {
      el.style.opacity = 1;
      let i = 0;
      const timer = setInterval(() => {
        el.textContent = text.slice(0, i+1);
        i++;
        if (i >= text.length){ clearInterval(timer); resolve(); }
      }, speed);
    });
  }

  (async () => {
    for (const line of lines){
      const el = document.getElementById(line.id);
      await typeLine(el, line.text, 28);
      await new Promise(r => setTimeout(r, 180));
    }
    const cursor = document.getElementById('cursor');
    cursor.animate([{opacity:1},{opacity:0}], {duration:800, iterations:Infinity, direction:'alternate'});
  })();
};

/* =========================================================
   SCENE 3 — BUILDING TECH TOGETHER
   A blueprint grid where circuit/board lines draw themselves in,
   then little component "chips" pop into place.
   ========================================================= */
document.getElementById('svg-build').innerHTML = `
<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <pattern id="gridPattern" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1f2937" stroke-width="1"/>
    </pattern>
  </defs>
  <rect x="20" y="20" width="360" height="260" fill="url(#gridPattern)" stroke="#3b82f6" stroke-width="1" opacity="0.9"/>

  <!-- circuit traces -->
  <g id="traceGroup" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round">
    <path id="trace1" d="M 60 60 L 60 140 L 140 140" stroke-dasharray="300" stroke-dashoffset="300"/>
    <path id="trace2" d="M 340 60 L 340 100 L 260 100 L 260 160" stroke-dasharray="300" stroke-dashoffset="300"/>
    <path id="trace3" d="M 140 140 L 140 220 L 260 220 L 260 160" stroke-dasharray="300" stroke-dashoffset="300"/>
    <path id="trace4" d="M 200 220 L 200 260" stroke-dasharray="100" stroke-dashoffset="100"/>
  </g>

  <!-- nodes -->
  <g id="nodeGroup">
    <circle class="node" cx="60" cy="60" r="6" fill="#fbbf24" opacity="0"/>
    <circle class="node" cx="340" cy="60" r="6" fill="#fbbf24" opacity="0"/>
    <rect class="node" x="118" y="118" width="44" height="44" rx="6" fill="#0d1320" stroke="#60a5fa" stroke-width="2" opacity="0"/>
    <rect class="node" x="238" y="138" width="44" height="44" rx="6" fill="#0d1320" stroke="#60a5fa" stroke-width="2" opacity="0"/>
    <circle class="node" cx="200" cy="240" r="22" fill="#fbbf24" opacity="0"/>
    <text class="node" x="200" y="245" text-anchor="middle" font-family="Space Grotesk" font-weight="700" font-size="14" fill="#0a0e17" opacity="0">+</text>
  </g>
</svg>`;

sceneAnimators['scene-3'] = function(){
  ['trace1','trace2','trace3'].forEach((id, i) => {
    const el = document.getElementById(id);
    el.animate([{strokeDashoffset:300},{strokeDashoffset:0}], {duration:900, delay:i*250, easing:'ease-out', fill:'forwards'});
  });
  document.getElementById('trace4').animate(
    [{strokeDashoffset:100},{strokeDashoffset:0}],
    {duration:500, delay:900, easing:'ease-out', fill:'forwards'}
  );

  document.querySelectorAll('#nodeGroup .node').forEach((n, i) => {
    n.animate(
      [{opacity:0, transform:'scale(0.4)'},{opacity:1, transform:'scale(1)'}],
      {duration:500, delay:600 + i*180, easing:'cubic-bezier(.2,1.4,.4,1)', fill:'forwards'}
    );
  });

  // gentle pulsing glow loop on the "+" build node
  setTimeout(() => {
    const plusNode = document.querySelectorAll('#nodeGroup .node')[4];
    if (plusNode) plusNode.animate(
      [{filter:'drop-shadow(0 0 0px #fbbf24)'},{filter:'drop-shadow(0 0 10px #fbbf24)'},{filter:'drop-shadow(0 0 0px #fbbf24)'}],
      {duration:2400, iterations:Infinity}
    );
  }, 1800);
};

/* =========================================================
   SCENE 4 — FACE DETECTION PROJECT
   Two simple illustrated faces (dad + tiya). A scanning line sweeps,
   bounding boxes snap onto each face, labels type in.
   ========================================================= */
document.getElementById('svg-facescan').innerHTML = `
<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
  <rect x="10" y="10" width="380" height="280" rx="10" fill="#0d1320" stroke="#1f2937" stroke-width="1.5"/>

  <!-- DAD face (left) -->
  <g id="dadFace">
    <circle cx="140" cy="140" r="48" fill="#1a2236"/>
    <circle cx="124" cy="130" r="5" fill="#e5e7eb"/>
    <circle cx="156" cy="130" r="5" fill="#e5e7eb"/>
    <path d="M 122 158 Q 140 170 158 158" stroke="#e5e7eb" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M 96 118 Q 140 88 184 118" stroke="#3b82f6" stroke-width="6" fill="none" stroke-linecap="round"/>
  </g>

  <!-- TIYA face (right) -->
  <g id="tiyaFace">
    <circle cx="260" cy="150" r="44" fill="#1a2236"/>
    <circle cx="246" cy="142" r="4.5" fill="#e5e7eb"/>
    <circle cx="276" cy="142" r="4.5" fill="#e5e7eb"/>
    <path d="M 246 168 Q 261 178 277 166" stroke="#e5e7eb" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M 218 122 Q 245 96 296 116 Q 300 140 290 150" stroke="#fbbf24" stroke-width="6" fill="none" stroke-linecap="round"/>
  </g>

  <!-- scan line -->
  <line id="scanLine" x1="20" y1="20" x2="380" y2="20" stroke="#34d399" stroke-width="2" opacity="0"/>

  <!-- bounding boxes -->
  <rect id="boxDad" x="84" y="84" width="112" height="112" fill="none" stroke="#3b82f6" stroke-width="2" opacity="0"/>
  <rect id="boxTiya" x="208" y="98" width="104" height="104" fill="none" stroke="#fbbf24" stroke-width="2" opacity="0"/>

  <!-- corner ticks for dad box -->
  <g id="ticksDad" opacity="0" stroke="#3b82f6" stroke-width="3" stroke-linecap="round">
    <path d="M 84 96 L 84 84 L 96 84"/><path d="M 184 84 L 196 84 L 196 96"/>
    <path d="M 196 184 L 196 196 L 184 196"/><path d="M 96 196 L 84 196 L 84 184"/>
  </g>
  <g id="ticksTiya" opacity="0" stroke="#fbbf24" stroke-width="3" stroke-linecap="round">
    <path d="M 208 110 L 208 98 L 220 98"/><path d="M 300 98 L 312 98 L 312 110"/>
    <path d="M 312 190 L 312 202 L 300 202"/><path d="M 220 202 L 208 202 L 208 190"/>
  </g>

  <text id="labelDad" x="140" y="216" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" fill="#60a5fa" opacity="0">happy dad</text>
  <text id="labelTiya" x="260" y="220" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" fill="#fbbf24" opacity="0">happy tiya</text>
</svg>`;

sceneAnimators['scene-4'] = function(){
  const scan = document.getElementById('scanLine');
  scan.style.opacity = 1;
  scan.animate(
    [{ transform:'translateY(0px)' }, { transform:'translateY(260px)' }],
    { duration: 1300, easing:'ease-in-out', fill:'forwards' }
  ).onfinish = () => {
    scan.style.opacity = 0;

    ['boxDad','ticksDad'].forEach(id => {
      document.getElementById(id).animate(
        [{opacity:0},{opacity:1}], {duration:300, fill:'forwards'}
      );
    });
    ['boxTiya','ticksTiya'].forEach(id => {
      document.getElementById(id).animate(
        [{opacity:0},{opacity:1}], {duration:300, delay:200, fill:'forwards'}
      );
    });

    setTimeout(() => {
      document.getElementById('labelDad').animate([{opacity:0},{opacity:1}], {duration:400, fill:'forwards'});
    }, 500);
    setTimeout(() => {
      document.getElementById('labelTiya').animate([{opacity:0},{opacity:1}], {duration:400, fill:'forwards'});
    }, 750);

    // subtle ongoing box pulse like a live tracker
    setTimeout(() => {
      ['boxDad','boxTiya'].forEach(id => {
        document.getElementById(id).animate(
          [{opacity:1},{opacity:0.55},{opacity:1}],
          {duration:2000, iterations:Infinity}
        );
      });
    }, 1200);
  };
};

/* =========================================================
   SCENE 6 — IN-N-OUT
   A simple illustrated cup + burger wrapper with a steam/sparkle loop,
   and a palm-tree skyline nod (no real logos/IP used).
   ========================================================= */
document.getElementById('svg-innout').innerHTML = `
<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
  <!-- sky -->
  <rect x="10" y="10" width="380" height="280" rx="10" fill="#0d1320" stroke="#1f2937" stroke-width="1.5"/>
  <!-- palm trees silhouette -->
  <g id="palms" opacity="0" fill="#1f2937">
    <rect x="56" y="120" width="6" height="60"/>
    <path d="M 59 120 Q 30 105 20 115 Q 40 122 59 126 Z"/>
    <path d="M 59 120 Q 88 105 98 118 Q 75 122 59 127 Z"/>
    <path d="M 59 118 Q 50 95 40 92 Q 48 110 59 122 Z"/>
    <rect x="330" y="110" width="6" height="70"/>
    <path d="M 333 110 Q 304 95 294 105 Q 314 112 333 116 Z"/>
    <path d="M 333 110 Q 362 95 372 108 Q 349 112 333 117 Z"/>
  </g>

  <!-- tray -->
  <rect x="60" y="220" width="280" height="14" rx="4" fill="#1a2236" stroke="#3b82f6" stroke-width="1"/>

  <!-- cup -->
  <g id="cupGroup">
    <path d="M 120 150 L 132 220 L 168 220 L 180 150 Z" fill="#ffffff"/>
    <rect x="118" y="142" width="64" height="10" rx="3" fill="#fbbf24"/>
    <text x="150" y="190" text-anchor="middle" font-family="Space Grotesk" font-weight="700" font-size="11" fill="#2563eb">TIYA</text>
    <path id="straw" d="M 165 142 L 172 110" stroke="#3b82f6" stroke-width="5" stroke-linecap="round"/>
  </g>

  <!-- burger wrapper -->
  <g id="burgerGroup" transform="translate(220,160)">
    <path d="M 0 50 L 90 50 L 78 60 L 12 60 Z" fill="#fbbf24"/>
    <ellipse cx="45" cy="32" rx="42" ry="14" fill="#d97706"/>
    <ellipse cx="45" cy="22" rx="38" ry="10" fill="#84cc16" opacity="0.85"/>
    <ellipse cx="45" cy="12" rx="40" ry="13" fill="#e8a23a"/>
    <text x="45" y="-8" text-anchor="middle" font-family="JetBrains Mono" font-size="10" fill="#fbbf24" opacity="0" id="animalTag">animal style</text>
  </g>

  <!-- steam -->
  <g id="steam" opacity="0" stroke="#60a5fa" stroke-width="2" fill="none" stroke-linecap="round">
    <path d="M 240 100 Q 235 85 245 75 Q 255 65 248 50"/>
    <path d="M 265 100 Q 260 85 270 75 Q 280 65 273 50"/>
  </g>

  <!-- sparkle -->
  <g id="sparkles" opacity="0" fill="#fbbf24">
    <circle cx="100" cy="90" r="2"/>
    <circle cx="310" cy="100" r="2.4"/>
    <circle cx="200" cy="60" r="1.8"/>
  </g>
</svg>`;

sceneAnimators['scene-6'] = function(){
  document.getElementById('palms').animate([{opacity:0},{opacity:0.8}], {duration:800, fill:'forwards'});

  document.getElementById('cupGroup').animate(
    [{transform:'translateY(40px) scale(0.7)', opacity:0},{transform:'translateY(0px) scale(1)', opacity:1}],
    {duration:700, delay:200, easing:'cubic-bezier(.2,1.2,.4,1)', fill:'forwards'}
  );
  document.getElementById('burgerGroup').animate(
    [{transform:'translate(220px,200px) scale(0.7)', opacity:0},{transform:'translate(220px,160px) scale(1)', opacity:1}],
    {duration:700, delay:400, easing:'cubic-bezier(.2,1.2,.4,1)', fill:'forwards'}
  );

  setTimeout(() => {
    document.getElementById('animalTag').animate([{opacity:0},{opacity:1}], {duration:400, fill:'forwards'});
    const steam = document.getElementById('steam');
    steam.style.opacity = 1;
    steam.animate(
      [{transform:'translateY(0px)', opacity:0.6},{transform:'translateY(-10px)', opacity:0}],
      {duration:2000, iterations:Infinity, easing:'ease-out'}
    );
    document.getElementById('sparkles').animate([{opacity:0},{opacity:1},{opacity:0.4}], {duration:1500, iterations:Infinity});
  }, 1100);
};

/* =========================================================
   SCENE 7 — XBOX / TOMB RAIDER NIGHT
   A TV glow turns on, two controller icons light up, a tiny
   "explorer" silhouette runs across a jungle-ish ruin backdrop.
   (Generic console + adventure-game homage, no copyrighted logos/art)
   ========================================================= */
document.getElementById('svg-xbox').innerHTML = `
<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
  <rect x="10" y="10" width="380" height="280" rx="10" fill="#05070d" stroke="#1f2937" stroke-width="1.5"/>

  <!-- TV frame -->
  <rect x="60" y="50" width="280" height="160" rx="8" fill="#0d1320" stroke="#3b82f6" stroke-width="2"/>
  <rect id="tvScreen" x="72" y="62" width="256" height="136" rx="3" fill="#020308"/>

  <!-- in-screen ruins scene, clipped -->
  <clipPath id="screenClip"><rect x="72" y="62" width="256" height="136" rx="3"/></clipPath>
  <g clip-path="url(#screenClip)">
    <rect x="72" y="62" width="256" height="136" fill="#0a1626"/>
    <!-- ruin pillars -->
    <rect x="100" y="120" width="14" height="78" fill="#1f2937"/>
    <rect x="260" y="100" width="16" height="98" fill="#1f2937"/>
    <polygon points="60,198 140,150 220,198" fill="#172033"/>
    <circle cx="300" cy="80" r="16" fill="#fbbf24" opacity="0.85"/>
    <!-- explorer silhouette running -->
    <g id="explorer" transform="translate(90,160)">
      <circle cx="0" cy="-22" r="5" fill="#e5e7eb"/>
      <rect x="-4" y="-16" width="8" height="14" fill="#3b82f6"/>
      <line x1="0" y1="-2" x2="-6" y2="10" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/>
      <line x1="0" y1="-2" x2="6" y2="10" stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"/>
    </g>
  </g>

  <!-- TV glow -->
  <rect id="tvGlow" x="60" y="50" width="280" height="160" rx="8" fill="#3b82f6" opacity="0"/>

  <!-- couch / controllers row -->
  <g transform="translate(0,230)">
    <rect x="120" y="0" width="34" height="20" rx="8" fill="#121826" stroke="#60a5fa" stroke-width="1.5"/>
    <circle cx="128" cy="10" r="2.4" fill="#60a5fa"/>
    <circle cx="146" cy="10" r="2.4" fill="#60a5fa"/>

    <rect x="246" y="0" width="34" height="20" rx="8" fill="#121826" stroke="#fbbf24" stroke-width="1.5"/>
    <circle cx="254" cy="10" r="2.4" fill="#fbbf24"/>
    <circle cx="272" cy="10" r="2.4" fill="#fbbf24"/>
  </g>
  <text x="200" y="276" text-anchor="middle" font-family="JetBrains Mono" font-size="10" fill="#6b7280">P1: dad · P2: tiya</text>
</svg>`;

sceneAnimators['scene-7'] = function(){
  const glow = document.getElementById('tvGlow');
  glow.animate(
    [{opacity:0},{opacity:0.35},{opacity:0.12}],
    {duration:900, easing:'ease-out', fill:'forwards'}
  );

  const explorer = document.getElementById('explorer');
  explorer.animate(
    [{ transform:'translate(90px,160px)' }, { transform:'translate(230px,160px)' }],
    { duration: 2600, delay:600, easing:'linear', iterations: Infinity, direction:'alternate' }
  );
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
    const text = 'tiya — class of 2026';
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
