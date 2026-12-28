// NINJA (@NINJA____1) Portfolio Animations Module
// Pure vanilla ES module — transform/opacity animations, full reduced-motion support.

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function parseDateValue(str) {
  const t = Date.parse(str);
  return Number.isNaN(t) ? 0 : t;
}

function makeInitialLogo(brand) {
  const letter = (brand || "?").trim().charAt(0).toUpperCase();
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" rx="16" fill="#0f172a"/><text x="40" y="51" font-family="Arial,sans-serif" font-size="36" font-weight="700" fill="#34d399" text-anchor="middle">${letter}</text></svg>`
    )
  );
}

/* ==========================================================================
   1. LOADING SCREEN (Real progress: fonts first, then images)
   ========================================================================== */
function initLoader(onComplete) {
  const loader = document.getElementById("ninja-loader");
  if (!loader) {
    document.body.classList.add("hero-entered");
    onComplete?.();
    return;
  }

  if (REDUCED_MOTION) {
    loader.remove();
    document.body.classList.remove("loader-active");
    document.body.classList.add("hero-entered");
    onComplete?.();
    return;
  }

  document.body.classList.add("loader-active");
  const bars = Array.from(loader.querySelectorAll(".loader-bar"));
  const pctEl = document.getElementById("loader-progress");
  let finished = false;
  let lastPct = 0;

  function setProgress(pct) {
    const clamped = Math.max(lastPct, Math.min(100, Math.round(pct)));
    lastPct = clamped;
    if (pctEl) pctEl.textContent = `${clamped}%`;
    const barsToShow = Math.ceil((clamped / 100) * bars.length);
    bars.forEach((bar, idx) => {
      if (idx < barsToShow) bar.classList.add("is-in");
    });
  }

  function finish() {
    if (finished) return;
    finished = true;
    setProgress(100);
    setTimeout(() => {
      loader.classList.add("is-leaving");
      document.body.classList.remove("loader-active");
      document.body.classList.add("hero-entered");
      onComplete?.();
      setTimeout(() => loader.remove(), 820);
    }, 240);
  }

  // Hard safety timeout (~8.5s) so page is never stuck
  const safety = setTimeout(finish, 8500);

  const imgs = Array.from(document.querySelectorAll("img"));
  const imgTotal = Math.max(imgs.length, 1);
  let loadedImgs = 0;

  const fontsPromise = document.fonts && document.fonts.ready
    ? document.fonts.ready.catch(() => {})
    : Promise.resolve();

  // Stage 1: fonts (0% -> 40%)
  setProgress(10);
  fontsPromise.then(() => {
    setProgress(40);

    // Stage 2: images (40% -> 100%)
    if (imgs.length === 0) {
      clearTimeout(safety);
      finish();
      return;
    }

    const markOne = () => {
      loadedImgs += 1;
      setProgress(40 + (loadedImgs / imgTotal) * 60);
      if (loadedImgs >= imgs.length) {
        clearTimeout(safety);
        finish();
      }
    };

    imgs.forEach((img) => {
      if (img.complete) {
        markOne();
      } else {
        img.addEventListener("load", markOne, { once: true });
        img.addEventListener("error", markOne, { once: true });
      }
    });
  });
}

/* ==========================================================================
   2. PULL CORD (Canvas braided rope -> toggles existing themeController)
   ========================================================================== */
function initPullCord(themeController) {
  const host = document.getElementById("pull-cord-host");
  const canvas = document.getElementById("pull-cord-canvas");
  const hit = document.getElementById("pull-cord-hit");
  if (!host || !canvas || !hit || !themeController) return null;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Hide legacy theme button visually now that cord is ready
  document.documentElement.classList.add("cord-ready");

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = 110;
  let height = 220;

  function resize() {
    const rect = host.getBoundingClientRect();
    width = rect.width || 110;
    height = rect.height || 220;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  const SEGMENTS = 10;
  const REST_LEN = 11.5;
  const PULL_THRESHOLD = 46;
  const anchorX = () => width / 2;
  const anchorY = 0;

  const pts = Array.from({ length: SEGMENTS + 1 }, (_, i) => ({
    x: anchorX(),
    y: anchorY + i * REST_LEN,
    ox: anchorX(),
    oy: anchorY + i * REST_LEN
  }));

  let dragging = false;
  let dragIndex = SEGMENTS;
  let dragX = anchorX();
  let dragY = 100;
  let toggledThisPull = false;
  let startPointerY = 0;
  let pointerMoved = false;

  function getPalette() {
    const dark = document.documentElement.dataset.theme === "dark";
    return dark
      ? { cordA: "#34d399", cordB: "#065f46", knob: "#34d399", knobRim: "#052e16" }
      : { cordA: "#059669", cordB: "#064e3b", knob: "#111315", knobRim: "#059669" };
  }

  function impulse(vx, vy = 0) {
    for (let i = 2; i <= SEGMENTS; i++) {
      const f = i / SEGMENTS;
      pts[i].ox -= vx * f;
      pts[i].oy -= vy * f;
    }
  }

  function quickTug() {
    impulse((Math.random() > 0.5 ? 1 : -1) * 4.5, 11);
    themeController.toggle();
  }

  function pointerPos(e) {
    const rect = host.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  hit.addEventListener("pointerdown", (e) => {
    const p = pointerPos(e);
    dragging = true;
    toggledThisPull = false;
    pointerMoved = false;
    startPointerY = p.y;
    dragX = p.x;
    dragY = p.y;

    let best = SEGMENTS;
    let bestD = Infinity;
    for (let i = 2; i <= SEGMENTS; i++) {
      const d = Math.hypot(pts[i].x - p.x, pts[i].y - p.y);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    dragIndex = best;
    hit.setPointerCapture?.(e.pointerId);
  });

  hit.addEventListener("pointermove", (e) => {
    const p = pointerPos(e);
    if (!dragging) {
      // Gentle brush nudge when cursor passes rope
      const knob = pts[SEGMENTS];
      if (Math.hypot(p.x - knob.x, p.y - knob.y) < 34) {
        impulse((p.x - knob.x) * -0.14, 0.25);
      }
      return;
    }
    dragX = Math.max(12, Math.min(width - 12, p.x));
    dragY = Math.max(24, Math.min(height - 20, p.y));
    if (Math.abs(p.y - startPointerY) > 6) pointerMoved = true;

    const stretch = pts[SEGMENTS].y - SEGMENTS * REST_LEN;
    if (stretch > PULL_THRESHOLD && !toggledThisPull) {
      toggledThisPull = true;
      themeController.toggle();
    }
  });

  function endDrag() {
    if (!dragging) return;
    if (!pointerMoved && !toggledThisPull) {
      quickTug();
    }
    dragging = false;
  }

  hit.addEventListener("pointerup", endDrag);
  hit.addEventListener("pointercancel", endDrag);
  hit.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      quickTug();
    }
  });

  function step() {
    const ax = anchorX();
    if (!REDUCED_MOTION) {
      for (let i = 1; i <= SEGMENTS; i++) {
        const p = pts[i];
        const vx = (p.x - p.ox) * 0.96;
        const vy = (p.y - p.oy) * 0.96;
        p.ox = p.x;
        p.oy = p.y;
        p.x += vx;
        p.y += vy + 0.52;
      }

      if (dragging) {
        pts[dragIndex].x = dragX;
        pts[dragIndex].y = dragY;
      }

      for (let iter = 0; iter < 6; iter++) {
        pts[0].x = ax;
        pts[0].y = anchorY;
        for (let i = 0; i < SEGMENTS; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.0001;
          const diff = (d - REST_LEN) / d;
          if (i === 0) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else if (dragging && i === dragIndex) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else if (dragging && i + 1 === dragIndex) {
            a.x += dx * diff;
            a.y += dy * diff;
          } else {
            a.x += dx * diff * 0.5;
            a.y += dy * diff * 0.5;
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          }
        }
      }
    } else {
      for (let i = 0; i <= SEGMENTS; i++) {
        pts[i].x = ax;
        pts[i].y = anchorY + i * REST_LEN;
      }
    }

    // Draw braided cord
    const pal = getPalette();
    ctx.clearRect(0, 0, width, height);

    ctx.lineCap = "round";
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = pal.cordB;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i <= SEGMENTS; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();

    ctx.lineWidth = 2.2;
    ctx.strokeStyle = pal.cordA;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i <= SEGMENTS; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw ceiling mount cap
    ctx.fillStyle = pal.cordB;
    ctx.beginPath();
    ctx.arc(ax, 2, 5, 0, Math.PI * 2);
    ctx.fill();

    // Draw weighted knob
    const k = pts[SEGMENTS];
    ctx.fillStyle = pal.knob;
    ctx.strokeStyle = pal.knobRim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(k.x, k.y + 4, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);

  return {
    dropIn() {
      host.classList.add("is-dropped");
      if (!REDUCED_MOTION) {
        setTimeout(() => impulse(6.2, 0), 260);
      }
    }
  };
}

/* ==========================================================================
   3. HERO FLIP CALENDAR
   ========================================================================== */
function initFlipCalendar() {
  const topEl = document.getElementById("flip-page-top");
  const underEl = document.getElementById("flip-page-under");
  if (!topEl || !underEl) return;

  const labels = [
    "AI & DevTools creator",
    "Sponsored posts",
    "Quote posts",
    "Launch threads"
  ];
  let idx = 0;

  topEl.textContent = labels[0];
  underEl.textContent = labels[1];

  if (REDUCED_MOTION) return;

  setInterval(() => {
    const nextIdx = (idx + 1) % labels.length;
    const afterIdx = (nextIdx + 1) % labels.length;
    underEl.textContent = labels[nextIdx];
    topEl.classList.remove("is-flipping");
    void topEl.offsetWidth;
    topEl.classList.add("is-flipping");

    setTimeout(() => {
      topEl.textContent = labels[nextIdx];
      topEl.classList.remove("is-flipping");
      underEl.textContent = labels[afterIdx];
      idx = nextIdx;
    }, 700);
  }, 2200);
}

/* ==========================================================================
   4 & 5. DOORS + INNER OVERLAY + STACKED SPONSORED CARDS
   ========================================================================== */
function initDoors(collabs) {
  const stage = document.getElementById("doors-stage");
  const slots = Array.from(document.querySelectorAll(".door-slot"));
  const reflects = Array.from(document.querySelectorAll(".floor-reflect"));
  const capTitle = document.getElementById("doors-caption-title");
  const capSub = document.getElementById("doors-caption-sub");
  const badge = document.getElementById("door-cursor-badge");

  const veil = document.getElementById("door-zoom-veil");
  const overlay = document.getElementById("door-overlay");
  const overlayInner = document.getElementById("door-overlay-inner");
  const backPill = document.getElementById("door-back-pill");
  if (!stage || !slots.length || !overlay || !overlayInner || !backPill) return;

  const defaultTitle = "Choose a door";
  const defaultSub = "Hover to peek inside · click to enter";

  const doorMeta = {
    stats: {
      title: "Results in numbers",
      sub: "Verified X Analytics delivered across @NINJA____1."
    },
    audience: {
      title: "Who you'll reach",
      sub: "A US-led global crowd, mostly aged 18–34 (72.6%), full of AI builders & early adopters."
    },
    brands: {
      title: "Brands I've worked with",
      sub: "Top-performing sponsored campaigns on @NINJA____1."
    },
    work: {
      title: "Sponsored work",
      sub: `All ${collabs.length}`
    }
  };

  let activeDoorId = null;

  function setHovered(id) {
    if (!id) {
      stage.classList.remove("has-hover");
      slots.forEach((s) => s.classList.remove("is-hovered"));
      reflects.forEach((r) => r.classList.remove("is-hovered"));
      if (capTitle) capTitle.textContent = defaultTitle;
      if (capSub) capSub.textContent = defaultSub;
      return;
    }
    stage.classList.add("has-hover");
    slots.forEach((s) => s.classList.toggle("is-hovered", s.dataset.door === id));
    reflects.forEach((r) => r.classList.toggle("is-hovered", r.dataset.door === id));
    const meta = doorMeta[id];
    if (meta && capTitle && capSub) {
      capTitle.textContent = meta.title;
      capSub.textContent = meta.sub;
    }
  }

  function renderStackedWork(container) {
    const months = collabs.reduce((acc, c) => {
      acc[c.month] = (acc[c.month] || 0) + 1;
      return acc;
    }, {});

    const controls = document.createElement("div");
    controls.className = "door-stack-controls";

    const search = document.createElement("input");
    search.type = "search";
    search.placeholder = "Search brands or format...";
    search.setAttribute("aria-label", "Search stacked sponsored posts");

    const pills = document.createElement("div");
    pills.className = "filter-pills";

    const filters = [
      { key: "all", label: `All ${collabs.length}` },
      ...Object.keys(months).map((m) => ({ key: m, label: `${m} ${months[m]}` }))
    ];

    let activeMonth = "all";
    const listWrap = document.createElement("div");
    listWrap.className = "door-stack-list";

    function updateStackScale() {
      if (REDUCED_MOTION) return;
      const cards = Array.from(listWrap.querySelectorAll(".stacked-work-card"));
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) {
          card.style.setProperty("--stack-scale", "1");
          card.style.setProperty("--stack-bright", "1");
          return;
        }
        const rect = card.getBoundingClientRect();
        const nextRect = next.getBoundingClientRect();
        const overlap = Math.max(0, Math.min(1, 1 - (nextRect.top - rect.top) / Math.max(rect.height, 1)));
        const scale = 1 - overlap * 0.06;
        const bright = 1 - overlap * 0.14;
        card.style.setProperty("--stack-scale", scale.toFixed(3));
        card.style.setProperty("--stack-bright", bright.toFixed(3));
      });
    }

    function buildStack() {
      listWrap.replaceChildren();
      const q = search.value.trim().toLowerCase();
      const items = collabs.filter((item) => {
        if (activeMonth !== "all" && item.month !== activeMonth) return false;
        if (q && !`${item.brand} ${item.copy} ${item.format}`.toLowerCase().includes(q)) return false;
        return true;
      });

      if (!items.length) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.textContent = "No sponsored posts matched your filter.";
        listWrap.appendChild(empty);
        return;
      }

      items.forEach((item, idx) => {
        const card = document.createElement("article");
        card.className = "stacked-work-card";
        card.style.setProperty("--stack-offset", `${Math.min(idx * 14, 70)}px`);

        const body = document.createElement("div");
        body.className = "work-post-body";

        const head = document.createElement("div");
        head.className = "work-post-head";
        const img = document.createElement("img");
        img.src = item.logo;
        img.alt = item.brand;
        img.loading = "lazy";
        img.referrerPolicy = "no-referrer";
        img.addEventListener("error", () => {
          if (img.dataset.fallbackApplied) return;
          img.dataset.fallbackApplied = "1";
          img.src = makeInitialLogo(item.brand);
        });

        const meta = document.createElement("div");
        const h3 = document.createElement("h3");
        h3.textContent = item.brand;
        const sm = document.createElement("small");
        sm.textContent = `Sponsored · ${item.date}`;
        meta.append(h3, sm);

        const fmt = document.createElement("span");
        fmt.className = "format-pill";
        fmt.textContent = item.format;

        head.append(img, meta, fmt);

        const p = document.createElement("p");
        p.textContent = item.copy;
        body.append(head, p);

        const foot = document.createElement("div");
        foot.className = "work-post-foot";
        const views = document.createElement("strong");
        views.textContent = item.views;
        const a = document.createElement("a");
        a.href = item.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = "𝕏 View post ↗";
        foot.append(views, a);

        card.append(body, foot);
        listWrap.appendChild(card);
      });

      requestAnimationFrame(updateStackScale);
    }

    filters.forEach((f) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `chip ${f.key === "all" ? "is-active" : ""}`;
      btn.textContent = f.label;
      btn.addEventListener("click", () => {
        pills.querySelectorAll(".chip").forEach((c) => c.classList.remove("is-active"));
        btn.classList.add("is-active");
        activeMonth = f.key;
        buildStack();
      });
      pills.appendChild(btn);
    });

    search.addEventListener("input", buildStack);
    controls.append(search, pills);
    container.append(controls, listWrap);
    overlay.onscroll = updateStackScale;
    buildStack();
  }

  function populateOverlay(id) {
    overlayInner.replaceChildren();
    overlay.onscroll = null;

    const meta = doorMeta[id];
    const head = document.createElement("div");
    head.className = "door-overlay-head";
    const kicker = document.createElement("span");
    kicker.className = "section-kicker";
    kicker.textContent = `— ${id.toUpperCase()}`;
    const h2 = document.createElement("h2");
    h2.textContent = meta.title;
    const p = document.createElement("p");
    p.textContent = meta.sub;
    head.append(kicker, h2, p);
    overlayInner.appendChild(head);

    if (id === "work") {
      renderStackedWork(overlayInner);
      return;
    }

    const source = document.getElementById(id);
    if (!source) return;
    const stageWrap = document.createElement("div");
    stageWrap.className = "door-clone-stage";
    Array.from(source.children).forEach((child) => {
      if (child.classList.contains("section-head") || child.classList.contains("section-head-row")) return;
      stageWrap.appendChild(child.cloneNode(true));
    });
    overlayInner.appendChild(stageWrap);
  }

  function openDoor(id, push = true) {
    const slot = slots.find((s) => s.dataset.door === id);
    if (!slot || activeDoorId) return;
    activeDoorId = id;
    if (badge) badge.classList.remove("is-visible");

    slot.classList.add("is-opening");
    populateOverlay(id);

    if (push) {
      history.pushState({ door: id }, "", `#door-${id}`);
    }

    if (REDUCED_MOTION) {
      overlay.scrollTop = 0;
      overlay.classList.add("is-open");
      backPill.classList.add("is-visible");
      document.body.style.overflow = "hidden";
      return;
    }

    setTimeout(() => veil?.classList.add("is-active"), 180);
    setTimeout(() => {
      overlay.scrollTop = 0;
      overlay.classList.add("is-open");
      backPill.classList.add("is-visible");
      document.body.style.overflow = "hidden";
      veil?.classList.remove("is-active");
    }, 460);
  }

  function closeDoor(fromPop = false) {
    if (!activeDoorId) return;
    const prevId = activeDoorId;
    activeDoorId = null;

    backPill.classList.remove("is-visible");
    overlay.classList.remove("is-open");
    document.body.style.overflow = "";

    const slot = slots.find((s) => s.dataset.door === prevId);
    if (REDUCED_MOTION) {
      slot?.classList.remove("is-opening");
    } else {
      veil?.classList.add("is-active");
      setTimeout(() => {
        veil?.classList.remove("is-active");
        slot?.classList.remove("is-opening");
      }, 360);
    }

    if (!fromPop && location.hash.startsWith("#door-")) {
      history.pushState(null, "", "#doors");
    }
  }

  slots.forEach((slot) => {
    const id = slot.dataset.door;
    const frame = slot.querySelector(".door-frame");
    if (!frame) return;

    slot.addEventListener("pointerenter", () => setHovered(id));
    slot.addEventListener("pointerleave", () => {
      setHovered(null);
      badge?.classList.remove("is-visible");
    });

    frame.addEventListener("pointermove", (e) => {
      if (!badge || e.pointerType === "touch") return;
      badge.style.left = `${e.clientX}px`;
      badge.style.top = `${e.clientY}px`;
      badge.classList.add("is-visible");
    });

    frame.addEventListener("click", () => openDoor(id, true));
    frame.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openDoor(id, true);
      }
    });
  });

  backPill.addEventListener("click", () => closeDoor(false));

  window.addEventListener("popstate", () => {
    if (activeDoorId && !location.hash.startsWith("#door-")) {
      closeDoor(true);
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeDoorId) {
      closeDoor(false);
    }
  });

  // Header links for the 4 door sections scroll to the doors wall, highlight, then open
  document.querySelectorAll('.nav-links a[href="#stats"], .nav-links a[href="#audience"], .nav-links a[href="#brands"], .nav-links a[href="#work"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetId = link.getAttribute("href").slice(1);
      const doorsSection = document.getElementById("doors");
      if (!doorsSection) return;
      e.preventDefault();
      doorsSection.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth", block: "center" });
      setHovered(targetId);
      setTimeout(() => openDoor(targetId, true), REDUCED_MOTION ? 60 : 520);
    });
  });
}

/* ==========================================================================
   6. TIMELINE (Built strictly from existing COLLABS dates, newest -> oldest)
   ========================================================================== */
function initTimeline(collabs) {
  const section = document.getElementById("timeline");
  const listEl = document.getElementById("timeline-list");
  const yearEl = document.getElementById("tl-year");
  const dateEl = document.getElementById("tl-active-date");
  const trackWrap = document.getElementById("timeline-track-wrap");
  if (!section || !listEl || !yearEl || !dateEl || !trackWrap) return;

  const sorted = collabs.slice().sort((a, b) => parseDateValue(b.date) - parseDateValue(a.date));
  listEl.replaceChildren();

  sorted.forEach((item) => {
    const a = document.createElement("a");
    a.className = "tl-item";
    a.href = item.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.dataset.date = item.date;

    const meta = document.createElement("div");
    meta.className = "tl-item-meta";
    const d = document.createElement("span");
    d.className = "tl-item-date";
    d.textContent = item.date;
    const b = document.createElement("span");
    b.className = "tl-item-brand";
    b.textContent = item.brand;
    const s = document.createElement("span");
    s.className = "tl-item-sub";
    s.textContent = `${item.format} · Sponsored on @NINJA____1`;
    meta.append(d, b, s);

    const v = document.createElement("span");
    v.className = "tl-item-views";
    v.textContent = item.views;

    a.append(meta, v);
    listEl.appendChild(a);
  });

  if (sorted[0]) {
    const y = new Date(parseDateValue(sorted[0].date)).getFullYear() || 2026;
    yearEl.textContent = String(y);
    dateEl.textContent = sorted[0].date;
  }

  const items = Array.from(listEl.querySelectorAll(".tl-item"));

  function updateTimeline() {
    const rect = trackWrap.getBoundingClientRect();
    const mid = window.innerHeight * 0.5;
    const pct = Math.max(0, Math.min(1, (mid - rect.top) / Math.max(rect.height, 1)));
    const dotY = pct * Math.max(rect.height - 22, 0);

    trackWrap.style.setProperty("--tl-dot-y", `${dotY.toFixed(1)}px`);
    section.style.setProperty("--tl-clock-rot", `${(pct * 160).toFixed(1)}deg`);
    section.style.setProperty("--tl-glow-y", `${(pct * 180).toFixed(1)}px`);

    let closest = items[0];
    let bestD = Infinity;
    items.forEach((it) => {
      const r = it.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bestD) {
        bestD = d;
        closest = it;
      }
    });

    items.forEach((it) => it.classList.toggle("is-active", it === closest));
    if (closest && closest.dataset.date) {
      dateEl.textContent = closest.dataset.date;
      const y = new Date(parseDateValue(closest.dataset.date)).getFullYear();
      if (y) yearEl.textContent = String(y);
    }
  }

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateTimeline();
      ticking = false;
    });
  }, { passive: true });
  updateTimeline();
}

/* ==========================================================================
   7. HEADER SCROLL BACKING + FLOATING BACK-TO-TOP WITH PROGRESS RING
   ========================================================================== */
function initScrollChrome() {
  const navWrap = document.querySelector(".nav-wrap");
  const btt = document.getElementById("back-to-top");
  const progress = document.getElementById("btt-progress");
  const footer = document.querySelector(".dark-footer");
  const circumference = 2 * Math.PI * 21;

  if (progress) {
    progress.style.strokeDasharray = `${circumference}`;
    progress.style.strokeDashoffset = `${circumference}`;
  }

  function update() {
    const y = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const pct = Math.max(0, Math.min(1, y / maxScroll));

    if (navWrap) navWrap.classList.toggle("is-scrolled", y > 24);
    if (btt) {
      btt.classList.toggle("is-visible", y > window.innerHeight * 0.72);
      if (footer) {
        const fRect = footer.getBoundingClientRect();
        btt.classList.toggle("on-dark", fRect.top < window.innerHeight - 40);
      }
    }
    if (progress) {
      progress.style.strokeDashoffset = `${circumference * (1 - pct)}`;
    }
  }

  window.addEventListener("scroll", update, { passive: true });
  btt?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? "auto" : "smooth" });
  });
  update();
}

/* ==========================================================================
   PUBLIC ENTRY
   ========================================================================== */
export function initPortfolioAnimations({ collabs = [], themeController } = {}) {
  const cord = initPullCord(themeController);
  initFlipCalendar();
  initDoors(collabs);
  initTimeline(collabs);
  initScrollChrome();
  initLoader(() => {
    cord?.dropIn();
  });
}
