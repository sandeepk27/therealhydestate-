/**
 * therealhydestate - 2027 Interactive 3D Canvas Engine
 * - True 3D perspective architectural skyline wireframe (mouse & scroll parallax)
 * - 5-second opening heart-shaped fireworks formed by the therealhydestate emblem
 * - Random crackers every 3-5 seconds afterward
 * - Continuous falling stars / meteor shower with twinkling 4-point heads
 * - Realistic Web Audio procedural firework & reveal sound engine
 */
(function () {
  const canvas = document.getElementById("cosmosCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const mouse = { x: 0.5, y: 0.45, tx: 0.5, ty: 0.45 };
  let scrollRatio = 0;

  const stars = [];
  const rockets = [];
  const sparks = [];
  const logoParticles = [];
  const meteors = [];
  const blockParticles = []; // Small, medium & large architectural block bursts (3-5s opening show)
  let buildShow = null;

  let nextMeteor = 850;
  let nextAutoRocket = 6500;

  /* ---------- Preload real therealhydestate Logo Sprites ---------- */
  const emblemLightImg = new Image();
  const emblemDarkImg = new Image();
  let emblemLightReady = false;
  let emblemDarkReady = false;

  emblemLightImg.onload = () => { emblemLightReady = true; };
  emblemDarkImg.onload = () => { emblemDarkReady = true; };
  emblemLightImg.src = "../assets/favicon.svg";
  emblemDarkImg.src = "../assets/therealhydestate-dp-light.png";

  /* ---------- Realistic Procedural Firework & Reveal Sound Engine ---------- */
  let audioCtx = null;
  let masterBus = null;
  let reverbNode = null;
  let noiseBuffer = null;
  let soundEnabled = true;

  function createNoiseBuffer(ac, seconds = 2.5) {
    const len = Math.floor(ac.sampleRate * seconds);
    const buf = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  function createSkyReverb(ac) {
    const len = Math.floor(ac.sampleRate * 2.2);
    const imp = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = imp.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4);
      }
    }
    const conv = ac.createConvolver();
    conv.buffer = imp;
    return conv;
  }

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      noiseBuffer = createNoiseBuffer(audioCtx, 2.5);
      reverbNode = createSkyReverb(audioCtx);

      const compressor = audioCtx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, audioCtx.currentTime);
      compressor.knee.setValueAtTime(16, audioCtx.currentTime);
      compressor.ratio.setValueAtTime(5, audioCtx.currentTime);
      compressor.attack.setValueAtTime(0.003, audioCtx.currentTime);
      compressor.release.setValueAtTime(0.22, audioCtx.currentTime);

      const masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(1.45, audioCtx.currentTime);

      const reverbGain = audioCtx.createGain();
      reverbGain.gain.setValueAtTime(0.42, audioCtx.currentTime);

      compressor.connect(masterGain);
      reverbNode.connect(reverbGain);
      reverbGain.connect(compressor);
      masterGain.connect(audioCtx.destination);

      masterBus = compressor;
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => { });
    }
    return audioCtx;
  }

  function playLaunchSound() {
    if (!soundEnabled || !audioCtx || audioCtx.state !== "running") return;
    const ac = audioCtx;
    const now = ac.currentTime;

    const thoomp = ac.createOscillator();
    const tGain = ac.createGain();
    thoomp.type = "sine";
    thoomp.frequency.setValueAtTime(108 + Math.random() * 18, now);
    thoomp.frequency.exponentialRampToValueAtTime(34, now + 0.16);
    tGain.gain.setValueAtTime(0.26, now);
    tGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    thoomp.connect(tGain);
    tGain.connect(masterBus);
    thoomp.start(now);
    thoomp.stop(now + 0.19);

    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    const bp = ac.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(620, now);
    bp.frequency.exponentialRampToValueAtTime(2400 + Math.random() * 550, now + 0.55);
    bp.Q.setValueAtTime(2.6, now);

    const nGain = ac.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.linearRampToValueAtTime(0.08, now + 0.06);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);

    src.connect(bp);
    bp.connect(nGain);
    nGain.connect(masterBus);
    src.start(now);
    src.stop(now + 0.6);
  }

  function playExplosionSound(intensity = 1) {
    if (!soundEnabled || !audioCtx || audioCtx.state !== "running") return;
    const ac = audioCtx;
    const now = ac.currentTime;

    const crack = ac.createBufferSource();
    crack.buffer = noiseBuffer;
    const crackFilter = ac.createBiquadFilter();
    crackFilter.type = "highpass";
    crackFilter.frequency.setValueAtTime(920 + Math.random() * 380, now);
    const crackGain = ac.createGain();
    crackGain.gain.setValueAtTime(0.52 * intensity, now);
    crackGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    crack.connect(crackFilter);
    crackFilter.connect(crackGain);
    crackGain.connect(masterBus);
    crackGain.connect(reverbNode);
    crack.start(now, Math.random() * 0.4, 0.12);

    const boom = ac.createBufferSource();
    boom.buffer = noiseBuffer;
    const boomLp = ac.createBiquadFilter();
    boomLp.type = "lowpass";
    boomLp.frequency.setValueAtTime(420 + Math.random() * 140, now);
    boomLp.frequency.exponentialRampToValueAtTime(80, now + 1.15);
    const boomGain = ac.createGain();
    boomGain.gain.setValueAtTime(0.75 * intensity, now);
    boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);
    boom.connect(boomLp);
    boomLp.connect(boomGain);
    boomGain.connect(masterBus);
    boomGain.connect(reverbNode);
    boom.start(now, Math.random() * 0.5, 1.3);

    const sub = ac.createOscillator();
    const subGain = ac.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(102 + Math.random() * 16, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.36);
    subGain.gain.setValueAtTime(0.42 * intensity, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
    sub.connect(subGain);
    subGain.connect(masterBus);
    sub.start(now);
    sub.stop(now + 0.42);

    const pops = 16 + Math.floor(Math.random() * 7);
    for (let i = 0; i < pops; i++) {
      const delay = 0.14 + Math.pow(Math.random(), 1.35) * 1.05;
      const pop = ac.createBufferSource();
      pop.buffer = noiseBuffer;
      const pf = ac.createBiquadFilter();
      pf.type = "bandpass";
      pf.frequency.setValueAtTime(2200 + Math.random() * 3200, now + delay);
      pf.Q.setValueAtTime(1.8 + Math.random() * 2, now + delay);
      const pg = ac.createGain();
      const vol = (0.08 + Math.random() * 0.13) * intensity * (1 - delay * 0.45);
      pg.gain.setValueAtTime(Math.max(0.015, vol), now + delay);
      pg.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.035 + Math.random() * 0.03);
      pop.connect(pf);
      pf.connect(pg);
      pg.connect(masterBus);
      pop.start(now + delay, Math.random() * 1.2, 0.08);
    }
  }

  window.playYearFlipSound = function () {
    if (!soundEnabled || !audioCtx || audioCtx.state !== "running") return;
    const ac = audioCtx;
    const now = ac.currentTime;
    [293.66, 440, 587.33, 880].forEach((f, idx) => {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(f, now + idx * 0.045);
      g.gain.setValueAtTime(0.0001, now + idx * 0.045);
      g.gain.linearRampToValueAtTime(0.055, now + idx * 0.045 + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.045 + 1.15);
      osc.connect(g);
      g.connect(masterBus);
      g.connect(reverbNode);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 1.2);
    });
  };

  window.playCurtainOpenSound = function () {
    if (!soundEnabled || !audioCtx || audioCtx.state !== "running") return;
    const ac = audioCtx;
    const now = ac.currentTime;
    const whoosh = ac.createBufferSource();
    whoosh.buffer = noiseBuffer;
    const f = ac.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(220, now);
    f.frequency.exponentialRampToValueAtTime(1550, now + 0.35);
    f.frequency.exponentialRampToValueAtTime(320, now + 0.9);
    f.Q.setValueAtTime(0.9, now);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
    whoosh.connect(f);
    f.connect(g);
    g.connect(masterBus);
    g.connect(reverbNode);
    whoosh.start(now, 0, 1.0);
  };

  ensureAudio();
  function unlockOnGesture() { if (soundEnabled) ensureAudio(); }
  window.addEventListener("pointerdown", unlockOnGesture, { once: true });
  window.addEventListener("keydown", unlockOnGesture, { once: true });

  window.setFireworkSound = function (enabled) {
    soundEnabled = Boolean(enabled);
    if (soundEnabled) ensureAudio();
    return soundEnabled;
  };
  window.isFireworkSoundOn = () => soundEnabled;

  /* ---------- Cinematic 3D High-Rise Drone-Shot Flyover ---------- */
  const towers = [
    { x: -290, z: -130, w: 46, d: 46, h: 145, floors: 10, crown: false },
    { x: -215, z: -40, w: 52, d: 48, h: 195, floors: 13, crown: false },
    { x: -135, z: -155, w: 58, d: 52, h: 255, floors: 17, crown: true },
    { x: -65, z: -65, w: 56, d: 50, h: 225, floors: 15, crown: false },
    { x: 0, z: -125, w: 72, d: 64, h: 330, floors: 22, crown: true }, // Flagship skyscraper
    { x: 78, z: -55, w: 58, d: 52, h: 245, floors: 16, crown: false },
    { x: 150, z: -150, w: 56, d: 50, h: 270, floors: 18, crown: true },
    { x: 225, z: -65, w: 50, d: 46, h: 185, floors: 12, crown: false },
    { x: 295, z: -140, w: 46, d: 44, h: 150, floors: 10, crown: false },
    { x: -105, z: 35, w: 44, d: 42, h: 120, floors: 8, crown: false },
    { x: 115, z: 40, w: 46, d: 42, h: 132, floors: 9, crown: false }
  ];

  function project3D(x, y, z, camX, camY, rotY, rotX, fov, cx, cy) {
    const px = x - camX;
    const py = y - camY;

    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const x1 = px * cosY - z * sinY;
    const z1 = px * sinY + z * cosY;

    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);
    const y1 = py * cosX - z1 * sinX;
    const z2 = py * sinX + z1 * cosX;

    const depth = fov + z2 + 440;
    const scale = fov / Math.max(120, depth);
    return {
      x: cx + x1 * scale,
      y: cy + y1 * scale,
      z: z2,
      scale
    };
  }

  function drawQuad(p1, p2, p3, p4, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.lineTo(p4.x, p4.y);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  }

  function draw3DSkyline(time, isLight) {
    if (prefersReduced) return;

    // 18s continuous cinematic drone camera choreography:
    // Sweeps left->right, rises to top-down aerial reveal, then dives to low hero angle
    const phase = (time * 0.00035) % (Math.PI * 2);
    const dronePanX = Math.sin(phase) * 145 + (mouse.x - 0.5) * 90;
    const droneRotY = -Math.sin(phase) * 0.42 + (mouse.x - 0.5) * 0.22;
    const aerialWave = 0.5 + 0.5 * Math.sin(phase * 1.5 - 0.6); // 0 = low hero, 1 = top-down drone
    const droneRotX = 0.14 + aerialWave * 0.62 + (mouse.y - 0.5) * 0.08 - scrollRatio * 0.16;
    const droneCamY = -aerialWave * 145;
    const fov = Math.min(width, 1280) * 0.72;
    const cx = width * 0.5;
    const cy = height * (0.86 - aerialWave * 0.26) - scrollRatio * 75;
    const s = width < 700 ? 0.56 : 1;

    ctx.save();
    ctx.lineWidth = 0.9;

    const strokeEdge = isLight ? "rgba(176, 125, 82, 0.22)" : "rgba(223, 190, 155, 0.18)";
    const gridStroke = isLight ? "rgba(23, 22, 20, 0.055)" : "rgba(223, 190, 155, 0.055)";
    const slabStroke = isLight ? "rgba(176, 125, 82, 0.13)" : "rgba(223, 190, 155, 0.11)";
    const faceFront = isLight ? "rgba(255, 253, 248, 0.55)" : "rgba(38, 34, 30, 0.58)";
    const faceSide = isLight ? "rgba(228, 217, 200, 0.48)" : "rgba(24, 21, 18, 0.62)";
    const faceRoof = isLight ? "rgba(176, 125, 82, 0.16)" : "rgba(223, 190, 155, 0.15)";
    const winLit = isLight ? "rgba(176, 125, 82, 0.34)" : "rgba(223, 190, 155, 0.36)";

    // Ground city avenues & perspective grid
    ctx.strokeStyle = gridStroke;
    for (let gx = -400; gx <= 400; gx += 80) {
      const a = project3D(gx * s, 0, -280 * s, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy);
      const b = project3D(gx * s, 0, 180 * s, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    for (let gz = -280; gz <= 180; gz += 70) {
      const a = project3D(-400 * s, 0, gz * s, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy);
      const b = project3D(400 * s, 0, gz * s, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }

    // Painter's algorithm: depth-sort towers back-to-front relative to drone camera
    const sorted = towers
      .map((t, idx) => {
        const cProj = project3D(t.x * s, -t.h * 0.5 * s, t.z * s, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy);
        return { t, idx, z: cProj.z };
      })
      .sort((a, b) => b.z - a.z);

    sorted.forEach(({ t, idx }) => {
      const hw = t.w * 0.5 * s;
      const hd = t.d * 0.5 * s;
      const tx = t.x * s;
      const tz = t.z * s;
      const th = t.h * s;

      const p = [
        project3D(tx - hw, 0, tz - hd, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy),
        project3D(tx + hw, 0, tz - hd, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy),
        project3D(tx + hw, 0, tz + hd, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy),
        project3D(tx - hw, 0, tz + hd, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy),
        project3D(tx - hw, -th, tz - hd, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy),
        project3D(tx + hw, -th, tz - hd, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy),
        project3D(tx + hw, -th, tz + hd, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy),
        project3D(tx - hw, -th, tz + hd, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy)
      ];

      // Side & front shaded 3D glass facades
      drawQuad(p[0], p[3], p[7], p[4], faceSide, strokeEdge);
      drawQuad(p[1], p[2], p[6], p[5], faceSide, strokeEdge);
      drawQuad(p[3], p[2], p[6], p[7], faceFront, strokeEdge);
      drawQuad(p[4], p[5], p[6], p[7], faceRoof, strokeEdge);

      // Floor slab bands along the front glass curtain wall
      ctx.strokeStyle = slabStroke;
      for (let f = 1; f < t.floors; f++) {
        const fy = -(th * f) / t.floors;
        const fl = project3D(tx - hw, fy, tz + hd, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy);
        const fr = project3D(tx + hw, fy, tz + hd, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy);
        ctx.beginPath(); ctx.moveTo(fl.x, fl.y); ctx.lineTo(fr.x, fr.y); ctx.stroke();

        // Subtle lit apartment / office window glints
        if ((f * 7 + idx * 3) % 3 === 0) {
          const glow = 0.55 + 0.45 * Math.sin(time * 0.002 + f + idx);
          ctx.fillStyle = winLit;
          ctx.globalAlpha = glow;
          ctx.fillRect(
            fl.x + (fr.x - fl.x) * (0.2 + ((f * 13) % 5) * 0.12),
            fl.y + 1,
            Math.max(3, (fr.x - fl.x) * 0.16),
            Math.max(1.8, (Math.abs(p[3].y - p[7].y) / t.floors) * 0.42)
          );
          ctx.globalAlpha = 1;
        }
      }

      // Luxury penthouse setback & pulsing aviation beacon on hero towers
      if (t.crown) {
        const cw = hw * 0.52;
        const cd = hd * 0.52;
        const ch = th + 22 * s;
        const cp = [
          project3D(tx - cw, -th, tz + cd, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy),
          project3D(tx + cw, -th, tz + cd, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy),
          project3D(tx + cw, -ch, tz + cd, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy),
          project3D(tx - cw, -ch, tz + cd, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy),
          project3D(tx - cw, -ch, tz - cd, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy),
          project3D(tx + cw, -ch, tz - cd, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy)
        ];
        drawQuad(cp[0], cp[1], cp[2], cp[3], faceFront, strokeEdge);
        drawQuad(cp[3], cp[2], cp[5], cp[4], faceRoof, strokeEdge);

        const tip = project3D(tx, -ch - 26 * s, tz, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy);
        const base = project3D(tx, -ch, tz, dronePanX * s, droneCamY * s, droneRotY, droneRotX, fov, cx, cy);
        ctx.strokeStyle = strokeEdge;
        ctx.beginPath(); ctx.moveTo(base.x, base.y); ctx.lineTo(tip.x, tip.y); ctx.stroke();

        const blink = 0.45 + 0.55 * Math.sin(time * 0.005 + idx * 1.9);
        ctx.fillStyle = isLight ? `rgba(176, 125, 82, ${blink.toFixed(2)})` : `rgba(223, 190, 155, ${blink.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(tip.x, tip.y, 2.8, 0, Math.PI * 2); ctx.fill();
      }
    });

    ctx.restore();
  }

  /* ---------- Canvas Resize & Background Stars ---------- */
  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initStars() {
    stars.length = 0;
    const count = Math.min(95, Math.max(40, Math.floor((width * height) / 18000)));
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.45 + 0.35,
        vx: (Math.random() - 0.5) * 0.14,
        vy: -Math.random() * 0.16 - 0.04,
        alpha: Math.random() * 0.52 + 0.16,
        phase: Math.random() * Math.PI * 2,
        warm: Math.random() > 0.3
      });
    }
  }

  /* ---------- Firework Bursts & Logo Heart Show ---------- */
  function burstAt(cx, cy, options = {}) {
    const sparkCount = options.sparks || 56;
    const logoCount = options.logos || 10;
    const intensity = options.intensity || 1;
    const isLight = !document.body.classList.contains("theme-dark");
    const palette = options.palette || (isLight
      ? ["#9A7B56", "#1C1917", "#B88E5B", "#D9A45B", "#C86D51"]
      : ["#f7f4ee", "#dcbc95", "#c8a372", "#ffe7c2", "#ffffff"]);

    playExplosionSound(intensity);

    for (let i = 0; i < sparkCount; i++) {
      const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.25;
      const speed = (Math.random() * 4.4 + 1.5) * intensity;
      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: Math.random() * 0.014 + 0.009,
        gravity: 0.052,
        drag: 0.982,
        r: Math.random() * 2.1 + 0.9,
        color: palette[Math.floor(Math.random() * palette.length)],
        trail: []
      });
    }

    if (emblemLightReady || emblemDarkReady) {
      for (let i = 0; i < logoCount; i++) {
        const angle = (Math.PI * 2 * i) / logoCount + (Math.random() - 0.5) * 0.38;
        const speed = (Math.random() * 3.0 + 1.1) * intensity;
        logoParticles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          life: 1,
          decay: Math.random() * 0.0065 + 0.005,
          gravity: 0.028,
          drag: 0.986,
          size: 20 + Math.random() * 8,
          rot: (Math.random() - 0.5) * 0.4,
          vrot: (Math.random() - 0.5) * 0.036,
          useLight: i % 2 === 0
        });
      }
    }
  }

  /**
   * Samples evenly spaced points along a polyline segment list
   * for crisp architectural building / skyline firework shapes.
   */
  function sampleSegment(x1, y1, x2, y2, count) {
    const pts = [];
    for (let i = 0; i <= count; i++) {
      const t = count === 0 ? 0 : i / count;
      pts.push({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t });
    }
    return pts;
  }

  function buildSkylinePoints() {
    // Normalized architectural silhouette matching the therealhydestate 3-tower emblem
    // Origin (0, 0) is roughly the center of the building cluster
    const pts = [
      // Left tower
      ...sampleSegment(-16, 12, -16, -6, 5),
      ...sampleSegment(-16, -6, -12, -11, 2),
      ...sampleSegment(-12, -11, -8, -6, 2),
      ...sampleSegment(-8, -6, -8, 12, 5),
      // Tall center signature tower
      ...sampleSegment(-5, 12, -5, -13, 7),
      ...sampleSegment(-5, -13, 0, -20, 3),
      ...sampleSegment(0, -20, 5, -13, 3),
      ...sampleSegment(5, -13, 5, 12, 7),
      // Right tower
      ...sampleSegment(8, 12, 8, -6, 5),
      ...sampleSegment(8, -6, 12, -11, 2),
      ...sampleSegment(12, -11, 16, -6, 2),
      ...sampleSegment(16, -6, 16, 12, 5),
      // Ground foundation line
      ...sampleSegment(-19, 12, 19, 12, 10)
    ];

    // Signature curved golden arch across the skyline
    const archPts = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      const ax = -14 + u * 28;
      const ay = 4 - Math.sin(u * Math.PI) * 11;
      archPts.push({ x: ax, y: ay });
    }

    // Center crown beacon dot
    const apexPt = { x: 0, y: -24 };
    return { pts, archPts, apexPt };
  }

  function buildingBurstAt(cx, cy, options = {}) {
    const scale = options.scale || 0.34;
    const intensity = options.intensity || 1.15;
    const isLight = !document.body.classList.contains("theme-dark");
    const towerPalette = isLight
      ? ["#1C1917", "#3A332D", "#9A7B56", "#7B5F3E"]
      : ["#F7F4EE", "#DCBC95", "#E8CFAF", "#FFFFFF"];
    const archColor = isLight ? "#9A7B56" : "#DCBC95";

    playExplosionSound(intensity);

    const { pts, archPts, apexPt } = buildSkylinePoints();

    // 1. Building outline formed by crisp sparks + alternating therealhydestate logos
    pts.forEach((p, i) => {
      sparks.push({
        x: cx,
        y: cy,
        vx: p.x * scale,
        vy: p.y * scale,
        life: 1,
        decay: 0.0033 + Math.random() * 0.0005, // ~5s hold
        gravity: 0.005,
        drag: 0.962,
        r: Math.random() * 1.1 + 1.4,
        color: towerPalette[i % towerPalette.length],
        trail: []
      });

      // Place real logo emblems evenly along the building silhouette
      if ((emblemLightReady || emblemDarkReady) && i % 3 === 0) {
        logoParticles.push({
          x: cx,
          y: cy,
          vx: p.x * scale,
          vy: p.y * scale,
          life: 1,
          decay: 0.0031 + Math.random() * 0.0004, // ~5 seconds hold at 60fps
          gravity: 0.005,
          drag: 0.962,
          holdAlpha: true,
          size: options.logoSize || 22,
          rot: (Math.random() - 0.5) * 0.14,
          vrot: (Math.random() - 0.5) * 0.008,
          useLight: i % 6 === 0
        });
      }
    });

    // 2. Signature golden sweeping arch across the towers
    archPts.forEach((p, i) => {
      sparks.push({
        x: cx,
        y: cy,
        vx: p.x * scale,
        vy: p.y * scale,
        life: 1,
        decay: 0.0032 + Math.random() * 0.0004,
        gravity: 0.005,
        drag: 0.962,
        r: 2.2,
        color: archColor,
        trail: []
      });
      if ((emblemLightReady || emblemDarkReady) && i % 4 === 0) {
        logoParticles.push({
          x: cx,
          y: cy,
          vx: p.x * scale,
          vy: p.y * scale,
          life: 1,
          decay: 0.0031,
          gravity: 0.005,
          drag: 0.962,
          holdAlpha: true,
          size: (options.logoSize || 22) * 0.92,
          rot: 0,
          vrot: 0.006,
          useLight: true
        });
      }
    });

    // 3. Bright crown spire pin beacon above the center tower
    for (let k = 0; k < 6; k++) {
      sparks.push({
        x: cx,
        y: cy,
        vx: apexPt.x * scale + (Math.random() - 0.5) * 0.25,
        vy: apexPt.y * scale + (Math.random() - 0.5) * 0.25,
        life: 1,
        decay: 0.003,
        gravity: 0.004,
        drag: 0.962,
        r: 2.8,
        color: archColor,
        trail: []
      });
    }
  }

  function launchRocket(targetX, targetY) {
    const startX = targetX + (Math.random() - 0.5) * 140;
    const startY = height + 16;
    const ty = targetY ?? height * (0.16 + Math.random() * 0.28);
    const flightFrames = 38 + Math.floor(Math.random() * 14);
    const palettes = [
      ["#f7f4ee", "#dcbc95", "#ffe4b5", "#9a7b56"],
      ["#dcbc95", "#fff2d6", "#ff8fa3", "#ffffff"],
      ["#f7f4ee", "#dcbc95", "#c8a372", "#ffffff"]
    ];
    const palette = palettes[Math.floor(Math.random() * palettes.length)];

    playLaunchSound();

    rockets.push({
      x: startX,
      y: startY,
      vx: (targetX - startX) / flightFrames,
      vy: (ty - startY) / flightFrames,
      targetY: ty,
      palette,
      trail: []
    });
  }

  function playBlockSnapSound(pitchIndex = 0) {
    if (!soundEnabled || !audioCtx || audioCtx.state !== "running") return;
    const ac = audioCtx;
    const now = ac.currentTime;
    const baseFreqs = [196, 220, 246.94, 261.63, 293.66, 329.63, 392, 440, 493.88, 523.25];
    const f = baseFreqs[pitchIndex % baseFreqs.length];
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(f * 0.78, now + 0.09);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(g);
    g.connect(masterBus);
    g.connect(reverbNode);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  function startBlockHouseConstruction() {
    // 14 architectural blocks assembling a modern luxury villa/tower (center-origin coordinates)
    const blocks = [
      // Foundation row
      { x: -110, y: 66, w: 72, h: 18, c: "bronze", delay: 0 },
      { x: -36, y: 66, w: 72, h: 18, c: "bronze", delay: 140 },
      { x: 38, y: 66, w: 72, h: 18, c: "bronze", delay: 280 },
      // Ground floor rooms
      { x: -102, y: 20, w: 60, h: 46, c: "ink", delay: 460 },
      { x: -34, y: 20, w: 68, h: 46, c: "glass", delay: 640 },
      { x: 42, y: 20, w: 60, h: 46, c: "ink", delay: 820 },
      // Cantilever slab
      { x: -116, y: 8, w: 232, h: 12, c: "sand", delay: 1020 },
      // Second level
      { x: -84, y: -36, w: 54, h: 44, c: "sage", delay: 1220 },
      { x: -24, y: -48, w: 60, h: 56, c: "ink", delay: 1400 },
      { x: 42, y: -36, w: 52, h: 44, c: "glass", delay: 1580 },
      // Upper roof beam & pitched crown
      { x: -92, y: -48, w: 192, h: 10, c: "bronze", delay: 1780 },
      { x: -26, y: -86, w: 64, h: 38, c: "sand", delay: 1980, roof: true },
      // Rooftop beacon emblem
      { x: 0, y: -108, w: 18, h: 18, c: "emblem", delay: 2200 }
    ].map((b, idx) => ({ ...b, idx, snapped: false }));

    buildShow = {
      start: performance.now(),
      duration: 5000, // Full 5 seconds construction + proud hold + gentle fade
      cx: width * 0.5,
      cy: height * (width < 700 ? 0.3 : 0.38),
      scale: width < 640 ? 0.72 : 1.08,
      blocks
    };
  }

  function drawBlockHouseConstruction(time, isLight) {
    if (!buildShow) return;
    const elapsed = time - buildShow.start;
    if (elapsed >= buildShow.duration) {
      buildShow = null;
      return;
    }

    const fadeOut = elapsed > 3800 ? 1 - (elapsed - 3800) / 1200 : 1;
    const { cx, cy, scale, blocks } = buildShow;

    const palette = isLight
      ? {
        bronze: "#B07D52",
        sand: "#DFBE9B",
        ink: "#171614",
        sage: "#5A6658",
        glass: "rgba(176, 125, 82, 0.28)"
      }
      : {
        bronze: "#DFBE9B",
        sand: "#B07D52",
        ink: "#2C2925",
        sage: "#8FA18C",
        glass: "rgba(223, 190, 155, 0.32)"
      };

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Subtle architectural guide lines behind the construction
    ctx.strokeStyle = isLight ? `rgba(176, 125, 82, ${(0.18 * fadeOut).toFixed(3)})` : `rgba(223, 190, 155, ${(0.18 * fadeOut).toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(-140, 84);
    ctx.lineTo(140, 84);
    ctx.moveTo(0, -130);
    ctx.lineTo(0, 84);
    ctx.stroke();
    ctx.setLineDash([]);

    blocks.forEach((b) => {
      const tLocal = (elapsed - b.delay) / 420;
      if (tLocal <= 0) return;
      const clamped = Math.min(1, tLocal);
      // Elastic ease-out drop so each block snaps into place satisfyingly
      const ease = 1 - Math.pow(1 - clamped, 3);
      const bounce = clamped < 1 ? Math.sin(clamped * Math.PI) * 5 * (1 - clamped) : 0;
      const dropOffset = (1 - ease) * -86 - bounce;

      if (clamped >= 1 && !b.snapped) {
        b.snapped = true;
        playBlockSnapSound(b.idx);
        // Tiny golden construction dust sparks on snap
        for (let s = 0; s < 7; s++) {
          sparks.push({
            x: cx + (b.x + (b.w || 0) * Math.random()) * scale,
            y: cy + (b.y + (b.h || 0)) * scale,
            vx: (Math.random() - 0.5) * 2.4,
            vy: -Math.random() * 1.6 - 0.4,
            life: 0.9,
            decay: 0.025 + Math.random() * 0.015,
            gravity: 0.04,
            drag: 0.96,
            r: Math.random() * 1.6 + 0.9,
            color: isLight ? "#B07D52" : "#DFBE9B",
            trail: []
          });
        }
      }

      ctx.save();
      ctx.globalAlpha = Math.min(1, clamped * 1.35) * fadeOut;
      const yPos = b.y + dropOffset;

      if (b.c === "emblem") {
        if (emblemLightReady) {
          ctx.drawImage(emblemLightImg, b.x - 14, yPos - 14, 28, 28);
        } else {
          ctx.fillStyle = palette.bronze;
          ctx.beginPath();
          ctx.arc(b.x, yPos, 8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (b.roof) {
        ctx.fillStyle = palette[b.c];
        ctx.beginPath();
        ctx.moveTo(b.x + b.w * 0.5, yPos);
        ctx.lineTo(b.x, yPos + b.h);
        ctx.lineTo(b.x + b.w, yPos + b.h);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = isLight ? "#171614" : "#F5F1E8";
        ctx.lineWidth = 1;
        ctx.stroke();
      } else {
        // Subtle 3D right/top isometric bevel edge
        ctx.fillStyle = palette[b.c];
        ctx.fillRect(b.x, yPos, b.w, b.h);

        ctx.fillStyle = "rgba(255,255,255,0.14)";
        ctx.fillRect(b.x, yPos, b.w, 4);

        ctx.strokeStyle = isLight ? "rgba(23,22,20,0.28)" : "rgba(245,241,232,0.25)";
        ctx.lineWidth = 1;
        ctx.strokeRect(b.x, yPos, b.w, b.h);
      }
      ctx.restore();
    });

    ctx.restore();
  }

  /**
   * Subtle, refined luxury home-construction sound:
   * warm stone/timber placement thud + crisp brass precision tick + calm pentatonic chime.
   */
  let blockSoundStep = 0;
  function playBlockPlaceSound(sizeTier = "medium") {
    if (!soundEnabled || !audioCtx || audioCtx.state !== "running") return;
    const ac = audioCtx;
    const now = ac.currentTime;

    // Gentle scale: large = deeper warm stone, small = higher delicate chime
    const pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
    const baseNote = pentatonic[blockSoundStep % pentatonic.length];
    blockSoundStep += 1;
    const octaveMul = sizeTier === "large" ? 0.5 : sizeTier === "small" ? 1.5 : 1;
    const gainScale = sizeTier === "large" ? 1.15 : sizeTier === "small" ? 0.65 : 0.9;

    // 1. Soft stone/timber "settle" thud (feels tactile, grounded, architectural)
    const thud = ac.createOscillator();
    const thudGain = ac.createGain();
    thud.type = "sine";
    const startHz = sizeTier === "large" ? 132 : sizeTier === "small" ? 210 : 168;
    thud.frequency.setValueAtTime(startHz, now);
    thud.frequency.exponentialRampToValueAtTime(startHz * 0.48, now + 0.11);
    thudGain.gain.setValueAtTime(0.0001, now);
    thudGain.gain.linearRampToValueAtTime(0.16 * gainScale, now + 0.008);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    thud.connect(thudGain);
    thudGain.connect(masterBus);
    thud.start(now);
    thud.stop(now + 0.16);

    // 2. Subtle crisp brass/trowel alignment tick
    const tick = ac.createBufferSource();
    tick.buffer = noiseBuffer;
    const tf = ac.createBiquadFilter();
    tf.type = "bandpass";
    tf.frequency.setValueAtTime(sizeTier === "small" ? 3600 : 2400, now);
    tf.Q.setValueAtTime(3.2, now);
    const tg = ac.createGain();
    tg.gain.setValueAtTime(0.055 * gainScale, now);
    tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    tick.connect(tf);
    tf.connect(tg);
    tg.connect(masterBus);
    tick.start(now, Math.random() * 0.5, 0.05);

    // 3. Calm resonant harmonic chime as the building locks into place
    const chime = ac.createOscillator();
    const cGain = ac.createGain();
    chime.type = "triangle";
    chime.frequency.setValueAtTime(baseNote * octaveMul, now + 0.012);
    cGain.gain.setValueAtTime(0.0001, now + 0.012);
    cGain.gain.linearRampToValueAtTime(0.05 * gainScale, now + 0.03);
    cGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
    chime.connect(cGain);
    cGain.connect(masterBus);
    cGain.connect(reverbNode);
    chime.start(now + 0.012);
    chime.stop(now + 0.7);
  }

  function spawnBuildingCluster(cx, cy, sizeTier = "medium", delayMs = 0) {
    // Size tiers: small, medium, large - pure monochrome architectural line-art animation (no color fills)
    const tierScale = sizeTier === "large" ? 1.18 : sizeTier === "small" ? 0.52 : 0.82;
    const isLight = !document.body.classList.contains("theme-dark");

    setTimeout(() => {
      playBlockPlaceSound(sizeTier);

      // Clean wireframe architectural block layout (foundation, rooms, tower, pitched roof)
      const layout = [
        { ox: -22, oy: 18, w: 18, h: 12 },
        { ox: 0, oy: 18, w: 20, h: 12 },
        { ox: 22, oy: 18, w: 18, h: 12 },
        { ox: -14, oy: 2, w: 18, h: 16 },
        { ox: 12, oy: 0, w: 20, h: 18 },
        { ox: -2, oy: -18, w: 22, h: 16 },
        { ox: -2, oy: -34, w: 12, h: 12, roof: true }
      ];

      layout.forEach((b) => {
        blockParticles.push({
          x: cx,
          y: cy,
          tx: cx + b.ox * tierScale,
          ty: cy + b.oy * tierScale,
          w: b.w * tierScale,
          h: b.h * tierScale,
          roof: Boolean(b.roof),
          age: 0,
          maxAge: 210 + Math.random() * 85, // ~3.5s to 4.9s at 60fps
          rot: (Math.random() - 0.5) * 0.2
        });
      });

      // Subtle monochrome sparks along the outline
      const sparkCount = sizeTier === "large" ? 10 : 6;
      for (let s = 0; s < sparkCount; s++) {
        const ang = (Math.PI * 2 * s) / sparkCount;
        const spd = (0.9 + Math.random() * 1.2) * tierScale;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.75,
          decay: 0.015 + Math.random() * 0.008,
          gravity: 0.016,
          drag: 0.97,
          r: 1.15,
          color: isLight ? "rgba(23, 22, 20, 0.55)" : "rgba(245, 241, 232, 0.65)",
          trail: []
        });
      }
    }, delayMs);
  }

  function drawBlockParticles() {
    const isLight = !document.body.classList.contains("theme-dark");
    const lineColor = isLight ? "23, 22, 20" : "245, 241, 232";

    for (let i = blockParticles.length - 1; i >= 0; i--) {
      const bp = blockParticles[i];
      bp.age += 1;
      if (bp.age >= bp.maxAge) {
        blockParticles.splice(i, 1);
        continue;
      }

      // Smooth architectural settle motion
      bp.x += (bp.tx - bp.x) * 0.13;
      bp.y += (bp.ty - bp.y) * 0.13;

      const progress = bp.age / bp.maxAge;
      const alpha = progress > 0.68 ? 1 - (progress - 0.68) / 0.32 : Math.min(1, bp.age / 14);
      const driftY = progress > 0.62 ? (progress - 0.62) * 16 : 0;

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha * 0.52);
      ctx.translate(bp.x, bp.y + driftY);
      ctx.rotate(bp.rot * (1 - Math.min(1, bp.age / 30)));

      // Pure stroke-only outline - no color fills
      ctx.strokeStyle = `rgb(${lineColor})`;
      ctx.lineWidth = 1.05;

      if (bp.roof) {
        ctx.beginPath();
        ctx.moveTo(0, -bp.h * 0.55);
        ctx.lineTo(-bp.w * 0.72, bp.h * 0.5);
        ctx.lineTo(bp.w * 0.72, bp.h * 0.5);
        ctx.closePath();
        ctx.stroke();
      } else {
        ctx.strokeRect(-bp.w * 0.5, -bp.h * 0.5, bp.w, bp.h);
      }
      ctx.restore();
    }
  }

  window.triggerOpeningBuildingShow = function () {
    buildShow = null;
    blockSoundStep = 0;
    nextAutoRocket = performance.now() + 5000;
    window.playCurtainOpenSound?.();

    // 14 minimal monochrome architectural block outlines (small, medium & large)
    // Shows smoothly for 3 to 5 seconds after load, then fades away completely
    const clusters = [
      { x: 0.50, y: 0.22, tier: "large", delay: 0 },
      { x: 0.18, y: 0.28, tier: "medium", delay: 180 },
      { x: 0.82, y: 0.24, tier: "medium", delay: 320 },
      { x: 0.34, y: 0.15, tier: "small", delay: 460 },
      { x: 0.66, y: 0.14, tier: "small", delay: 590 },
      { x: 0.10, y: 0.18, tier: "small", delay: 720 },
      { x: 0.90, y: 0.34, tier: "small", delay: 850 },
      { x: 0.28, y: 0.44, tier: "medium", delay: 980 },
      { x: 0.72, y: 0.42, tier: "medium", delay: 1100 },
      { x: 0.52, y: 0.38, tier: "large", delay: 1220 },
      { x: 0.42, y: 0.50, tier: "small", delay: 1340 },
      { x: 0.60, y: 0.48, tier: "small", delay: 1460 },
      { x: 0.16, y: 0.50, tier: "small", delay: 1580 },
      { x: 0.84, y: 0.14, tier: "medium", delay: 1700 }
    ];

    clusters.forEach((c) => {
      spawnBuildingCluster(
        Math.min(width - 60, Math.max(60, width * c.x)),
        Math.min(height * 0.58, Math.max(80, height * c.y)),
        c.tier,
        c.delay
      );
    });
  };
  window.triggerOpeningHeartShow = window.triggerOpeningBuildingShow;

  window.triggerCelebrationBurst = function (x, y, waves = 3) {
    const cx = typeof x === "number" ? x : width * 0.5;
    const cy = typeof y === "number" ? y : height * 0.3;
    burstAt(cx, cy, { sparks: 72, logos: 12, intensity: 1.15 });
    const offsets = [-0.26, 0.24, -0.1, 0.14];
    offsets.slice(0, waves).forEach((off, idx) => {
      setTimeout(() => {
        launchRocket(
          Math.min(width - 90, Math.max(90, width * (0.5 + off))),
          height * (0.16 + Math.random() * 0.24)
        );
      }, 220 + idx * 300);
    });
  };

  /* ---------- Render Loop ---------- */
  function frame(time) {
    ctx.clearRect(0, 0, width, height);
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;

    const isLight = !document.body.classList.contains("theme-dark");

    // 1. Subtle 3D architectural wireframe skyline
    draw3DSkyline(time, isLight);

    // 1b. Multi-size architectural building-block firework clusters (3-5s opening show)
    drawBlockParticles();

    // 2. Ambient stardust
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      if (!prefersReduced) {
        s.x += s.vx;
        s.y += s.vy;
        if (s.y < -10) { s.y = height + 10; s.x = Math.random() * width; }
        if (s.x < -10) s.x = width + 10;
        if (s.x > width + 10) s.x = -10;
      }
      const twinkle = 0.65 + 0.35 * Math.sin(time * 0.0016 + s.phase);
      const px = s.x + (mouse.x - 0.5) * (s.r * 16);
      const py = s.y + (mouse.y - 0.5) * (s.r * 12);
      ctx.beginPath();
      ctx.arc(px, py, s.r, 0, Math.PI * 2);
      ctx.fillStyle = isLight
        ? `rgba(154, 123, 86, ${(s.alpha * twinkle * 0.45).toFixed(3)})`
        : s.warm
          ? `rgba(220, 188, 149, ${(s.alpha * twinkle).toFixed(3)})`
          : `rgba(247, 244, 238, ${(s.alpha * twinkle * 0.72).toFixed(3)})`;
      ctx.fill();
    }

    // 3. Random crackers every 3-5 seconds after the 5-second opening heart show
    if (!prefersReduced && time > nextAutoRocket) {
      nextAutoRocket = time + 3000 + Math.random() * 2000;
      launchRocket(width * (0.14 + Math.random() * 0.72), height * (0.14 + Math.random() * 0.28));
    }

    // 4. Falling stars / meteor shower with twinkling 4-point heads
    if (!prefersReduced && time > nextMeteor) {
      nextMeteor = time + 1100 + Math.random() * 1450;
      const count = Math.random() < 0.3 ? 2 : 1;
      for (let k = 0; k < count; k++) {
        meteors.push({
          x: Math.random() * width * 0.9 + width * 0.08,
          y: -15 + Math.random() * height * 0.34,
          vx: -3.8 - Math.random() * 2.6,
          vy: 2.0 + Math.random() * 1.9,
          life: 1,
          decay: 0.011 + Math.random() * 0.008,
          len: 95 + Math.random() * 80,
          headSize: 2.4 + Math.random() * 1.6,
          warm: Math.random() > 0.25
        });
      }
    }

    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.x += m.vx;
      m.y += m.vy;
      m.life -= m.decay;
      if (m.life <= 0 || m.x < -120 || m.y > height + 120) {
        meteors.splice(i, 1);
        continue;
      }
      const tailX = m.x - m.vx * (m.len / 6);
      const tailY = m.y - m.vy * (m.len / 6);
      const headRgb = isLight ? "154, 123, 86" : (m.warm ? "255, 236, 198" : "247, 244, 238");
      const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
      grad.addColorStop(0, `rgba(${headRgb}, ${(m.life * 0.95).toFixed(3)})`);
      grad.addColorStop(0.35, `rgba(${headRgb}, ${(m.life * 0.42).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${headRgb}, 0)`);

      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = Math.max(1.2, m.headSize * 0.56);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      const hs = m.headSize * (0.85 + 0.35 * Math.sin(time * 0.02 + i));
      ctx.globalAlpha = Math.min(1, m.life * 1.15);
      ctx.fillStyle = isLight ? "#9a7b56" : "#fff7e8";
      ctx.beginPath();
      ctx.moveTo(m.x, m.y - hs * 2.1);
      ctx.lineTo(m.x + hs * 0.45, m.y - hs * 0.45);
      ctx.lineTo(m.x + hs * 2.1, m.y);
      ctx.lineTo(m.x + hs * 0.45, m.y + hs * 0.45);
      ctx.lineTo(m.x, m.y + hs * 2.1);
      ctx.lineTo(m.x - hs * 0.45, m.y + hs * 0.45);
      ctx.lineTo(m.x - hs * 2.1, m.y);
      ctx.lineTo(m.x - hs * 0.45, m.y - hs * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (Math.random() < 0.2 && sparks.length < 300) {
        sparks.push({
          x: m.x,
          y: m.y,
          vx: (Math.random() - 0.5) * 0.35,
          vy: 0.25 + Math.random() * 0.35,
          life: 0.7,
          decay: 0.025 + Math.random() * 0.015,
          gravity: 0.012,
          drag: 0.99,
          r: Math.random() * 1.1 + 0.5,
          color: "#dcbc95",
          trail: []
        });
      }
    }

    // 5. Rising rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 9) r.trail.shift();
      r.x += r.vx;
      r.y += r.vy;
      for (let t = 0; t < r.trail.length; t++) {
        const p = r.trail[t];
        ctx.fillStyle = `rgba(220, 188, 149, ${((t / r.trail.length) * 0.78).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.2 + (t / r.trail.length) * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (r.y <= r.targetY) {
        burstAt(r.x, r.y, { sparks: 56, logos: 8, intensity: 0.95, palette: r.palette });
        rockets.splice(i, 1);
      }
    }

    // 6. Spark particles
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 5) p.trail.shift();
      const d = p.drag ?? 0.982;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity ?? 0.052;
      p.vx *= d;
      p.vy *= d;
      p.life -= p.decay;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }

      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      if (p.trail.length > 1) {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(0.8, p.r * 0.68);
        ctx.globalAlpha = p.life * 0.42;
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let t = 1; t < p.trail.length; t++) ctx.lineTo(p.trail[t].x, p.trail[t].y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 7. Spinning therealhydestate logo particles
    for (let i = logoParticles.length - 1; i >= 0; i--) {
      const lp = logoParticles[i];
      const ld = lp.drag ?? 0.986;
      lp.x += lp.vx;
      lp.y += lp.vy;
      lp.vy += lp.gravity ?? 0.028;
      lp.vx *= ld;
      lp.vy *= ld;
      lp.rot += lp.vrot;
      lp.life -= lp.decay;
      if (lp.life <= 0) { logoParticles.splice(i, 1); continue; }

      ctx.save();
      ctx.globalAlpha = lp.holdAlpha ? Math.min(1, lp.life * 2.8) : Math.min(1, lp.life * 1.15);
      ctx.translate(lp.x, lp.y);
      ctx.rotate(lp.rot);
      const img = lp.useLight && emblemLightReady ? emblemLightImg : (emblemDarkReady ? emblemDarkImg : emblemLightImg);
      const s = lp.size * (0.78 + 0.22 * lp.life);
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.beginPath();
        ctx.arc(0, 0, s / 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, -s / 2, -s / 2, s, s);
      }
      ctx.restore();
    }

    requestAnimationFrame(frame);
  }

  document.addEventListener("pointerdown", (e) => {
    const interactive = e.target.closest("a, button, input, textarea, select, form, .card-3d, .cube-btn, .wish-card-3d");
    if (interactive) return;
    burstAt(e.clientX, e.clientY, { sparks: 52, logos: 8, intensity: 0.95 });
  });

  window.addEventListener("scroll", () => {
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollRatio = Math.min(1, window.scrollY / docH);
  }, { passive: true });

  window.addEventListener("resize", () => { resize(); initStars(); });
  window.addEventListener("pointermove", (e) => {
    mouse.tx = e.clientX / Math.max(width, 1);
    mouse.ty = e.clientY / Math.max(height, 1);
  });

  resize();
  initStars();
  requestAnimationFrame(frame);
})();
