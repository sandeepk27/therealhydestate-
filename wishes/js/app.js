/**
 * therealhydestate - 2027 Interactive 3D Experience Controller
 */
(function () {
  const cfg = window.SITE_CONFIG || {};
  const toastEl = document.getElementById("toast");
  let toastTimer;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  /* ---------- Theme Initialization (actual therealhydestate light theme default) ---------- */
  if (localStorage.getItem("trhe2027_theme") === "dark") {
    document.body.classList.add("theme-dark");
  }

  /* ---------- Block-by-Block House Construction Preloader ---------- */
  const preloader = document.getElementById("preloader");
  const kickerEl = document.getElementById("midnightKicker");
  const subEl = document.getElementById("midnightSub");
  const fillEl = document.getElementById("builderFill");

  const buildOrder = [
    { sel: ".b-foundation", kicker: "FOUNDATION", sub: "Laying strong ground" },
    { sel: ".b-wall-left", kicker: "STRUCTURE", sub: "Raising the wings" },
    { sel: ".b-wall-right", kicker: "BALANCE", sub: "Symmetric craft" },
    { sel: ".b-core", kicker: "ELEVATION", sub: "Rising toward 2027" },
    { sel: ".b-window", kicker: "LIGHT", sub: "Warmth & vision" },
    { sel: ".b-beam", kicker: "ALIGNMENT", sub: "Spanning horizons" },
    { sel: ".b-roof-left", kicker: "ARCHITECTURE", sub: "Refining every edge" },
    { sel: ".b-roof-right", kicker: "SIGNATURE", sub: "Timeless form" },
    { sel: ".b-tower-top", kicker: "LANDMARK", sub: "Built to endure" },
    { sel: ".b-pin", kicker: "WELCOME 2027", sub: "therealhydestate" }
  ];

  function runBlockBuild(i = 0) {
    if (i >= buildOrder.length) {
      window.playYearFlipSound?.();
      setTimeout(() => {
        preloader?.classList.add("done");
        window.playCurtainOpenSound?.();
        window.triggerOpeningBuildingShow?.();
        setTimeout(() => {
          if (preloader) preloader.style.display = "none";
        }, 980);
      }, 650);
      return;
    }

    const step = buildOrder[i];
    document.querySelector(step.sel)?.classList.add("in");
    if (kickerEl) kickerEl.textContent = step.kicker;
    if (subEl) subEl.textContent = step.sub;
    if (fillEl) fillEl.style.width = `${Math.round(((i + 1) / buildOrder.length) * 100)}%`;

    setTimeout(() => runBlockBuild(i + 1), 195);
  }

  if (preloader) setTimeout(() => runBlockBuild(0), 180);

  /* ---------- Copy, Drag & Right-Click Protection (keeps inputs usable) ---------- */
  function isEditable(el) {
    return Boolean(el && el.closest && el.closest("input, textarea, select, [contenteditable='true']"));
  }
  ["contextmenu", "copy", "cut", "dragstart"].forEach((evt) => {
    document.addEventListener(evt, (e) => {
      if (!isEditable(e.target)) e.preventDefault();
    });
  });
  document.addEventListener("keydown", (e) => {
    if (isEditable(e.target)) return;
    if ((e.ctrlKey || e.metaKey) && ["c", "x", "a", "s", "u", "p"].includes(e.key.toLowerCase())) {
      e.preventDefault();
    }
  });

  /* ---------- Scroll Progress & Header Glass ---------- */
  const progressBar = document.getElementById("scrollProgress");
  const header = document.getElementById("siteHeader");
  window.addEventListener("scroll", () => {
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) progressBar.style.width = `${((window.scrollY / docH) * 100).toFixed(1)}%`;
    if (header) header.classList.toggle("scrolled", window.scrollY > 36);
  }, { passive: true });

  /* ---------- Scroll Reveal Observer ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in-view"));
  }

  /* ---------- Theme Toggle & Sound Toggle ---------- */
  const themeBtn = document.getElementById("themeToggle");
  const soundBtn = document.getElementById("soundToggle");

  function syncThemeUI() {
    const isDark = document.body.classList.contains("theme-dark");
    themeBtn?.setAttribute("aria-pressed", String(isDark));
    themeBtn?.setAttribute("title", isDark ? "Switch to Light Travertine Theme" : "Switch to Dark Charcoal Theme");
  }
  syncThemeUI();

  themeBtn?.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("theme-dark");
    localStorage.setItem("trhe2027_theme", isDark ? "dark" : "light");
    syncThemeUI();
  });

  soundBtn?.addEventListener("click", () => {
    const next = !(window.isFireworkSoundOn?.() ?? true);
    window.setFireworkSound?.(next);
    soundBtn.classList.toggle("is-muted", !next);
    soundBtn.setAttribute("aria-pressed", String(next));
    showToast(next ? "Firework sound ON" : "Firework sound muted");
  });

  /* ---------- Celebrate Button ---------- */
  document.getElementById("celebrateBtn")?.addEventListener("click", () => {
    window.setFireworkSound?.(true);
    soundBtn?.classList.remove("is-muted");
    window.triggerCelebrationBurst?.(window.innerWidth * 0.5, window.innerHeight * 0.3, 4);
    showToast("Cheers to 2027!");
  });

  /* ---------- Live Countdown to 2027 ---------- */
  const cdDays = document.getElementById("cdDays");
  const cdHours = document.getElementById("cdHours");
  const cdMins = document.getElementById("cdMins");
  const cdSecs = document.getElementById("cdSecs");
  const cdStatus = document.getElementById("countdownStatus");
  const targetMs = new Date(cfg.targetDateISO || "2027-01-01T00:00:00+05:30").getTime();

  function pad(n) { return String(Math.max(0, n)).padStart(2, "0"); }
  function updateCountdown() {
    const diff = targetMs - Date.now();
    if (diff <= 0) {
      if (cdStatus) cdStatus.textContent = "Happy New Year 2027";
      if (cdDays) cdDays.textContent = "00";
      if (cdHours) cdHours.textContent = "00";
      if (cdMins) cdMins.textContent = "00";
      if (cdSecs) cdSecs.textContent = "00";
      return;
    }
    if (cdDays) cdDays.textContent = pad(Math.floor(diff / 86400000));
    if (cdHours) cdHours.textContent = pad(Math.floor((diff / 3600000) % 24));
    if (cdMins) cdMins.textContent = pad(Math.floor((diff / 60000) % 60));
    if (cdSecs) cdSecs.textContent = pad(Math.floor((diff / 1000) % 60));
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------- 3D Pointer-Reactive Tilt & Glare ---------- */
  document.querySelectorAll("[data-tilt]").forEach((card) => {
    const maxTilt = Number(card.dataset.tilt || 10);
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * maxTilt * 2;
      const ry = (px - 0.5) * maxTilt * 2;
      card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
      card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    });
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });

  /* ---------- True Interactive 3D Rotating Architectural Cube ---------- */
  const spaces = cfg.spaces || [];
  const deckStage = document.getElementById("deckStage");
  const deckDots = document.getElementById("deckDots");
  const deckInfoTag = document.getElementById("deckInfoTag");
  const deckInfoTitle = document.getElementById("deckInfoTitle");
  const deckInfoCorridor = document.getElementById("deckInfoCorridor");
  const deckInfoDesc = document.getElementById("deckInfoDesc");
  const deckWaLink = document.getElementById("deckWaLink");
  let activeIdx = 0;
  let cubeAngleY = 0;
  let cubeAngleX = -8;
  let isDraggingCube = false;
  let isHoveringCube = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartAngleY = 0;
  let dragStartAngleX = -8;

  function waUrl(text) {
    const wa = (cfg.contact?.whatsappNumber || "919000000000").replace(/\D/g, "");
    return `https://wa.me/${wa}?text=${encodeURIComponent(text)}`;
  }

  function updateInfoPanel() {
    const total = spaces.length;
    if (!total) return;
    const normalized = ((activeIdx % total) + total) % total;
    const cur = spaces[normalized];
    if (deckInfoTag) deckInfoTag.textContent = cur.tag;
    if (deckInfoTitle) deckInfoTitle.textContent = cur.title;
    if (deckInfoCorridor) deckInfoCorridor.textContent = cur.corridor;
    if (deckInfoDesc) deckInfoDesc.textContent = cur.desc;
    if (deckWaLink) {
      deckWaLink.href = waUrl(
        `Hi therealhydestate! Happy New Year 2027. I'd love more details on ${cur.title} (${cur.corridor}).`
      );
    }
    deckDots?.querySelectorAll(".deck-dot").forEach((d, i) => {
      d.classList.toggle("is-active", i === normalized);
    });
  }

  function applyCubeTransform(cubeEl) {
    if (!cubeEl) return;
    cubeEl.style.transform = `rotateX(${cubeAngleX.toFixed(2)}deg) rotateY(${cubeAngleY.toFixed(2)}deg)`;
  }

  function snapCubeToIndex(idx, cubeEl) {
    activeIdx = idx;
    cubeAngleY = -idx * 90;
    cubeAngleX = -8;
    deckStage?.classList.remove("is-orbiting");
    applyCubeTransform(cubeEl);
    updateInfoPanel();
  }

  if (deckStage && spaces.length) {
    const faces = spaces.slice(0, 4).map((s, i) => `
      <div class="cube-face" data-face="${i}">
        <img src="${s.image}" alt="${s.title} - ${s.corridor}" loading="lazy" />
        <div class="deck-card-overlay">
          <span class="deck-badge">${s.metric}</span>
          <h3>${s.title}</h3>
          <p>${s.corridor}</p>
        </div>
      </div>
    `).join("");

    deckStage.innerHTML = `
      <div class="cube-scene">
        <div class="cube-3d" id="cube3d">
          ${faces}
          <div class="cube-cap-top" aria-hidden="true"></div>
          <div class="cube-cap-bottom" aria-hidden="true"></div>
        </div>
      </div>
      <div class="cube-shadow" aria-hidden="true"></div>
      <div class="cube-hint">Drag to rotate 360° in 3D</div>
    `;

    const cubeEl = document.getElementById("cube3d");

    if (deckDots) {
      deckDots.innerHTML = spaces.slice(0, 4).map((s, i) =>
        `<button type="button" class="deck-dot" data-idx="${i}" aria-label="View ${s.title}"></button>`
      ).join("");
      deckDots.querySelectorAll(".deck-dot").forEach((dot) => {
        dot.addEventListener("click", () => snapCubeToIndex(Number(dot.dataset.idx), cubeEl));
      });
    }

    document.getElementById("deckPrev")?.addEventListener("click", () => {
      snapCubeToIndex(activeIdx - 1, cubeEl);
    });
    document.getElementById("deckNext")?.addEventListener("click", () => {
      snapCubeToIndex(activeIdx + 1, cubeEl);
    });

    // Free 360-degree mouse & touch drag orbit
    deckStage.addEventListener("pointerdown", (e) => {
      isDraggingCube = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartAngleY = cubeAngleY;
      dragStartAngleX = cubeAngleX;
      deckStage.classList.add("is-dragging");
      deckStage.setPointerCapture?.(e.pointerId);
    });

    deckStage.addEventListener("pointermove", (e) => {
      if (!isDraggingCube) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      cubeAngleY = dragStartAngleY + dx * 0.55;
      cubeAngleX = Math.max(-28, Math.min(18, dragStartAngleX - dy * 0.35));
      applyCubeTransform(cubeEl);
      const nearest = Math.round(-cubeAngleY / 90);
      if (nearest !== activeIdx) {
        activeIdx = nearest;
        updateInfoPanel();
      }
    });

    function endCubeDrag() {
      if (!isDraggingCube) return;
      isDraggingCube = false;
      deckStage.classList.remove("is-dragging");
    }
    deckStage.addEventListener("pointerup", endCubeDrag);
    deckStage.addEventListener("pointercancel", endCubeDrag);
    deckStage.addEventListener("pointerenter", () => { isHoveringCube = true; });
    deckStage.addEventListener("pointerleave", () => { isHoveringCube = false; });

    // Gentle continuous 3D showcase orbit when idle
    function autoOrbitCube() {
      if (!isDraggingCube && !isHoveringCube) {
        deckStage.classList.add("is-orbiting");
        cubeAngleY -= 0.16;
        applyCubeTransform(cubeEl);
        const nearest = Math.round(-cubeAngleY / 90);
        if (nearest !== activeIdx) {
          activeIdx = nearest;
          updateInfoPanel();
        }
      }
      requestAnimationFrame(autoOrbitCube);
    }

    updateInfoPanel();
    applyCubeTransform(cubeEl);
    requestAnimationFrame(autoOrbitCube);
  }

  /* ---------- Interactive Wishbook (localStorage) ---------- */
  const WISH_KEY = "trhe_2027_wishbook";
  const wishForm = document.getElementById("wishForm");
  const wishWall = document.getElementById("wishWall");

  function loadWishes() {
    try { return JSON.parse(localStorage.getItem(WISH_KEY) || "[]"); }
    catch { return []; }
  }

  function renderWishes() {
    if (!wishWall) return;
    const list = loadWishes();
    if (!list.length) {
      wishWall.innerHTML = `<p class="empty-wish">Be the first to pin a 2027 goal or dream home vision.</p>`;
      return;
    }
    wishWall.innerHTML = list.slice(0, 6).map((w) => `
      <div class="wish-note">
        <div class="wish-note-head">
          <strong>${w.name}</strong>
          <span>${w.tag}</span>
        </div>
        <p>${w.goal}</p>
      </div>
    `).join("");
  }
  renderWishes();

  wishForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("wishName").value.trim() || "Guest";
    const tag = document.getElementById("wishTag").value;
    const goal = document.getElementById("wishGoal").value.trim();
    if (!goal) return;
    const list = loadWishes();
    list.unshift({ name, tag, goal, ts: Date.now() });
    localStorage.setItem(WISH_KEY, JSON.stringify(list.slice(0, 20)));
    renderWishes();
    wishForm.reset();
    window.triggerCelebrationBurst?.(window.innerWidth * 0.65, window.innerHeight * 0.4, 2);
    showToast("Saved to your 2027 Wishbook!");
  });

  /* ---------- WhatsApp Inquiry Builder ---------- */
  const inquiryForm = document.getElementById("inquiryForm");
  inquiryForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("inqName").value.trim();
    const interest = document.getElementById("inqInterest").value;
    const corridor = document.getElementById("inqCorridor").value;
    const note = document.getElementById("inqNote").value.trim();

    const text =
      `Hi therealhydestate! Happy New Year 2027.\n\n` +
      `Name: ${name}\n` +
      `Interest: ${interest}\n` +
      `Preferred Corridor: ${corridor}\n` +
      (note ? `Details: ${note}\n` : "") +
      `\nLooking forward to connecting!`;

    window.open(waUrl(text), "_blank", "noopener,noreferrer");
    showToast("Opening WhatsApp...");
  });
})();
