import { symbiote } from "./symbiote.js";
import { initPortfolioAnimations } from "./animations.js";

const FLAG_SVGS = {
  US: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 18" width="18" height="13" class="flag-svg" aria-hidden="true"><rect width="24" height="18" fill="#b22234"/><path d="M0 2.7h24M0 5.5h24M0 8.3h24M0 11.1h24M0 13.9h24M0 16.7h24" stroke="#fff" stroke-width="1.4"/><rect width="10.5" height="9.7" fill="#3c3b6e"/></svg>`,
  PK: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 18" width="18" height="13" class="flag-svg" aria-hidden="true"><rect width="24" height="18" fill="#01411c"/><rect width="6" height="18" fill="#fff"/><circle cx="15.5" cy="9" r="4.2" fill="#fff"/><circle cx="16.8" cy="8.2" r="3.6" fill="#01411c"/></svg>`,
  IN: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 18" width="18" height="13" class="flag-svg" aria-hidden="true"><rect width="24" height="6" fill="#ff9933"/><rect y="6" width="24" height="6" fill="#fff"/><rect y="12" width="24" height="6" fill="#138808"/><circle cx="12" cy="9" r="2" fill="#000080"/></svg>`,
  ID: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 18" width="18" height="13" class="flag-svg" aria-hidden="true"><rect width="24" height="9" fill="#ce1126"/><rect y="9" width="24" height="9" fill="#fff"/></svg>`,
  BR: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 18" width="18" height="13" class="flag-svg" aria-hidden="true"><rect width="24" height="18" fill="#009c3b"/><polygon points="12,2.5 21,9 12,15.5 3,9" fill="#ffdf00"/><circle cx="12" cy="9" r="3.2" fill="#002776"/></svg>`,
  OTHER: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 18" width="18" height="13" class="flag-svg" aria-hidden="true"><rect width="24" height="18" fill="#334155"/><circle cx="12" cy="9" r="5" fill="none" stroke="#94a3b8" stroke-width="1.3"/><path d="M7 9h10M12 4v10" stroke="#94a3b8" stroke-width="1.1"/></svg>`
};

const COUNTRIES = [
  { code: "US", name: "United States", pct: 42.5 },
  { code: "PK", name: "Pakistan", pct: 8.4 },
  { code: "IN", name: "India", pct: 6.2 },
  { code: "ID", name: "Indonesia", pct: 4.1 },
  { code: "BR", name: "Brazil", pct: 3.8 },
  { code: "OTHER", name: "Other countries", pct: 35.0 }
];

const AGES = [
  { label: "13–17", pct: 3.0 },
  { label: "18–24", pct: 25.6 },
  { label: "25–34", pct: 47.0, core: true },
  { label: "35–44", pct: 15.4 },
  { label: "45–54", pct: 5.2 },
  { label: "55–64", pct: 1.9 },
  { label: "65+", pct: 1.9 }
];

function makeInitialLogo(brand) {
  const letter = (brand || "?").trim().charAt(0).toUpperCase();
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" rx="16" fill="#0f172a"/><text x="40" y="51" font-family="Arial,sans-serif" font-size="36" font-weight="700" fill="#34d399" text-anchor="middle">${letter}</text></svg>`
    )
  );
}

const COLLABS = [
  {
    brand: "Entelligence AI",
    month: "Dec",
    date: "Dec 30, 2026",
    format: "Quote",
    views: "12K Views",
    logo: "https://pbs.twimg.com/profile_images/2015743359210708992/1uArYrNh_200x200.png",
    copy: "Entelligence v4 Colossus ($5/review, 86.2 F1) — half the price of Greptile Apex across Cipher, Enigma & Colossus tiers with double free trial credits.",
    url: "https://x.com/NINJA____1/status/2138308738549416359"
  },
  {
    brand: "LIFE",
    month: "Dec",
    date: "Dec 11, 2026",
    format: "Showcase",
    views: "10.2K Views",
    logo: "https://pbs.twimg.com/profile_images/1598067257686589461/AD42H4RC_200x200.jpg",
    copy: "The Merge — sponsored campaign spotlight on @NINJA____1.",
    url: "https://x.com/NINJA____1/status/2131344146476441852"
  },
  {
    brand: "Google Labs",
    month: "Dec",
    date: "Dec 4, 2026",
    format: "Ad",
    views: "3.6K Views",
    logo: "https://pbs.twimg.com/profile_images/1792661411102863360/fzzB7K-f_200x200.png",
    copy: "Pillowfort #ad — featured Google Labs AI product partnership.",
    url: "https://x.com/NINJA____1/status/2128704424973349030"
  },
  {
    brand: "Lutheos",
    month: "Dec",
    date: "Dec 27, 2026",
    format: "Quote",
    views: "2.3K Views",
    logo: "https://pbs.twimg.com/profile_images/2132630370235691008/8PUqyBKc_200x200.png",
    copy: "GLM-5.4 Abliterated & Fast (150+ tok/s) on @uselutheos — weight-level abliterated, 1M context, native images, tool calling & zero data retention.",
    url: "https://x.com/NINJA____1/status/2137226626685600139"
  },
  {
    brand: "Hydra Labs",
    month: "Dec",
    date: "Dec 14, 2026",
    format: "Quote",
    views: "1.8K Views",
    logo: "https://pbs.twimg.com/profile_images/2098766677601325056/MScIuKIo_200x200.jpg",
    copy: "HydraLabs Free Week — 30+ models with zero data retention & abliterated inference.",
    url: "https://x.com/NINJA____1/status/2132517362557649054"
  },
  {
    brand: "Hydra Labs",
    month: "Dec",
    date: "Dec 28, 2026",
    format: "Quote",
    views: "1.5K Views",
    logo: "https://pbs.twimg.com/profile_images/2098766677601325056/MScIuKIo_200x200.jpg",
    copy: "HydraLabs holiday offer — free API credits & 45% off every model for one week on hydralabs.ai.",
    url: "https://x.com/NINJA____1/status/2137298543148941457"
  },
  {
    brand: "ROS",
    month: "Dec",
    date: "Dec 8, 2026",
    format: "Launch",
    views: "1.2K Views",
    logo: "https://pbs.twimg.com/profile_images/2122692899963797505/9oq3GmWe_200x200.jpg",
    copy: "Always-on operating system built from the ground up for AI agents.",
    url: "https://x.com/NINJA____1/status/2130302410283536611"
  },
  {
    brand: "UncensoredTokens",
    month: "Dec",
    date: "Dec 10, 2026",
    format: "Quote",
    views: "1.2K Views",
    logo: "https://pbs.twimg.com/profile_images/2132202358008401920/tSpWgwoo_200x200.jpg",
    copy: "Private zero-retention TEE API for 227 open-weight & uncensored models.",
    url: "https://x.com/NINJA____1/status/2131085909244444700"
  },
  {
    brand: "Lutheos",
    month: "Dec",
    date: "Dec 19, 2026",
    format: "Showcase",
    views: "1.1K Views",
    logo: "https://pbs.twimg.com/profile_images/2132630370235691008/8PUqyBKc_200x200.png",
    copy: "Uncensored DeepSeek V4.1 Flash 1214 ($0.10/1M), Qwen4 35B & GLM 5.3 via @uselutheos — 1M context & zero data retention.",
    url: "https://x.com/NINJA____1/status/2134300791846707256"
  },
  {
    brand: "UncensoredLabs",
    month: "Dec",
    date: "Dec 23, 2026",
    format: "Quote",
    views: "1K Views",
    logo: "https://pbs.twimg.com/profile_images/2135153314132115456/nVEKCNF7_200x200.jpg",
    copy: "Mistral 5 Nano Abliterated free tier ($0 balance) — 0% refusal weights, 1M context, 131K output & zero prompt logs.",
    url: "https://x.com/NINJA____1/status/2135728260143296895"
  },
  {
    brand: "AlphaX",
    month: "Dec",
    date: "Dec 10, 2026",
    format: "Partner",
    views: "937 Views",
    logo: "https://pbs.twimg.com/profile_images/2134858201770442752/t2PdACVc_200x200.png",
    copy: "Decentralized on-chain execution partner campaign (@AlphaX_DEX).",
    url: "https://x.com/NINJA____1/status/2130913957506609263"
  },
  {
    brand: "UncensoredLabs",
    month: "Dec",
    date: "Dec 30, 2026",
    format: "Quote",
    views: "863 Views",
    logo: "https://pbs.twimg.com/profile_images/2135153314132115456/nVEKCNF7_200x200.jpg",
    copy: "Muse Glimmer 1.5 Abliterated free to try on UncensoredLabs — 262K context, vision, tool calling, configurable reasoning & zero data retention.",
    url: "https://x.com/NINJA____1/status/2138203137068638598"
  },
  {
    brand: "Lutheos",
    month: "Nov",
    date: "Nov 26, 2026",
    format: "Launch",
    views: "855 Views",
    logo: "https://pbs.twimg.com/profile_images/2132630370235691008/8PUqyBKc_200x200.png",
    copy: "Sponsored launch feature for @uselutheos on @NINJA____1.",
    url: "https://x.com/NINJA____1/status/2126036900066820396"
  },
  {
    brand: "UncensoredTokens",
    month: "Dec",
    date: "Dec 30, 2026",
    format: "Quote",
    views: "831 Views",
    logo: "https://pbs.twimg.com/profile_images/2132202358008401920/tSpWgwoo_200x200.jpg",
    copy: "UncensoredCode — open-source (Apache-2.0) free coding agent with GUI & TUI, live multi-file diffs, parallel swarm & zero telemetry.",
    url: "https://x.com/NINJA____1/status/2137987671293325738"
  },
  {
    brand: "Scrok Road",
    month: "Dec",
    date: "Dec 26, 2026",
    format: "Quote",
    views: "829 Views",
    logo: "https://pbs.twimg.com/profile_images/2130402713494052864/QtjUUyFu_200x200.jpg",
    copy: "Uncensored GLM-5.4 API for smart contract audits — find, validate & fix vulnerabilities for under $0.02.",
    url: "https://x.com/NINJA____1/status/2136825533560398258"
  },
  {
    brand: "AnonRouter",
    month: "Dec",
    date: "Dec 16, 2026",
    format: "Quote",
    views: "716 Views",
    logo: "https://pbs.twimg.com/profile_images/2085459840747323392/ceeTJiQ0_200x200.jpg",
    copy: "Private, uncensored AI API with hardware-protected routing & zero email/phone required.",
    url: "https://x.com/NINJA____1/status/2133235634659848308"
  },
  {
    brand: "OpenKodo",
    month: "Dec",
    date: "Dec 21, 2026",
    format: "Quote",
    views: "485 Views",
    logo: "https://pbs.twimg.com/profile_images/2122644436786327552/UV3GwRNm_200x200.jpg",
    copy: "OpenKodo Team Plan — per-member API keys, custom budgets, schedules & model limits in one workspace.",
    url: "https://x.com/NINJA____1/status/2135097300607553759"
  },
  {
    brand: "Hydra Labs",
    month: "Jan",
    date: "Jan 2, 2027",
    format: "Quote",
    views: "157 Views",
    logo: "https://pbs.twimg.com/profile_images/2098766677601325056/MScIuKIo_200x200.jpg",
    copy: "HydraLabs permanent 65% off — $22 gives $28.60 in API credits & up to 1B tokens for $21.29 across 100+ models (GPT-6.3 Astra, Claude Opus 5.6, DeepSeek V4.1 Flash 1214).",
    url: "https://x.com/NINJA____1/status/2139394553400705033"
  }
];

function createSvgNode(svgString) {
  const doc = new DOMParser().parseFromString(svgString, "image/svg+xml");
  return document.importNode(doc.documentElement, true);
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("is-visible");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

function renderCountries() {
  const usSlot = document.getElementById("us-flag-slot");
  if (usSlot && !usSlot.hasChildNodes()) {
    usSlot.appendChild(createSvgNode(FLAG_SVGS.US));
  }

  const el = document.getElementById("country-list");
  if (!el) return;
  el.replaceChildren();

  COUNTRIES.forEach((c) => {
    const row = document.createElement("div");
    const top = document.createElement("div");
    top.className = "c-row-top";

    const nameWrap = document.createElement("span");
    nameWrap.className = "c-name-wrap";
    nameWrap.appendChild(createSvgNode(FLAG_SVGS[c.code] || FLAG_SVGS.OTHER));
    const nameText = document.createElement("span");
    nameText.textContent = c.name;
    nameWrap.appendChild(nameText);

    const pct = document.createElement("span");
    pct.className = "mono";
    pct.textContent = `${c.pct}%`;
    top.append(nameWrap, pct);

    const track = document.createElement("div");
    track.className = "c-track";
    const fill = document.createElement("div");
    fill.className = "c-fill";
    fill.style.width = `${Math.min(c.pct * 1.8, 100)}%`;
    track.appendChild(fill);

    row.append(top, track);
    el.appendChild(row);
  });
}

function renderAges() {
  const el = document.getElementById("age-vchart");
  if (!el) return;
  el.replaceChildren();
  AGES.forEach((a) => {
    const col = document.createElement("div");
    col.className = "age-col";
    const val = document.createElement("span");
    val.textContent = `${a.pct}%`;

    const bar = document.createElement("div");
    bar.className = `age-bar ${a.core ? "is-core" : ""}`;
    bar.style.height = `${Math.max(a.pct * 2.1, 8)}%`;

    const lbl = document.createElement("span");
    lbl.textContent = a.label;

    col.append(val, bar, lbl);
    el.appendChild(col);
  });
}

function renderCollabs(month = "all", q = "") {
  const grid = document.getElementById("work-carousel");
  if (!grid) return;
  grid.replaceChildren();
  const query = q.trim().toLowerCase();
  const list = COLLABS.filter((item) => {
    if (month !== "all" && item.month !== month) return false;
    if (query && !`${item.brand} ${item.copy} ${item.format}`.toLowerCase().includes(query)) return false;
    return true;
  });

  if (list.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No sponsored posts matched your filter. Try clearing the search or switching months.";
    grid.appendChild(empty);
    return;
  }

  list.forEach((item) => {
    const card = document.createElement("article");
    card.className = "work-post-card";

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
    grid.appendChild(card);
  });
}

function initBriefBuilder() {
  const cards = document.querySelectorAll(".price-card");
  const bundleCheck = document.getElementById("bundle-checkbox");
  const titleEl = document.getElementById("brief-title");
  const previewEl = document.getElementById("brief-preview");
  const copyBtn = document.getElementById("copy-brief-btn");
  const tgLink = document.getElementById("brief-tg-link");
  if (!cards.length || !titleEl || !previewEl) return;

  let selectedTier = "Single post";
  let selectedPrice = 50;

  function updateBrief() {
    const isBundle = Boolean(bundleCheck && bundleCheck.checked);
    const total = isBundle ? Math.round(selectedPrice * 2 * 0.9) : selectedPrice;
    const label = isBundle ? `2x ${selectedTier} Bundle (-10%)` : selectedTier;
    const briefText = `Hey Ninja, we'd like to book a ${label} ($${total}) on @NINJA____1. Product link: [URL] | Target date: [Date]`;

    titleEl.textContent = `${label} · $${total}`;
    previewEl.textContent = briefText;
    if (tgLink) {
      tgLink.href = `https://t.me/ninjaInTech?text=${encodeURIComponent(briefText)}`;
    }
  }

  cards.forEach((card) => {
    const selectCard = () => {
      cards.forEach((c) => {
        c.classList.remove("is-selected");
        c.setAttribute("aria-pressed", "false");
        const cta = c.querySelector(".tier-select-cta");
        if (cta) cta.textContent = "Select package →";
      });
      card.classList.add("is-selected");
      card.setAttribute("aria-pressed", "true");
      const cta = card.querySelector(".tier-select-cta");
      if (cta) cta.textContent = "Selected ✓";

      selectedTier = card.dataset.tier || "Single post";
      selectedPrice = Number(card.dataset.price || 50);
      updateBrief();
    };

    card.addEventListener("click", selectCard);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectCard();
      }
    });
  });

  if (bundleCheck) {
    bundleCheck.addEventListener("change", updateBrief);
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      navigator.clipboard?.writeText(previewEl.textContent || "").then(() => {
        showToast("Brief copied to clipboard");
      }).catch(() => {
        showToast("Ready — copy brief above");
      });
    });
  }

  updateBrief();
}

function initThemeToggle() {
  const btn = document.getElementById("theme-toggle");
  if (!btn) return null;
  return symbiote(btn, { storageKey: "ninja_theme", respectReducedMotion: false });
}

function initCopyButtons() {
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.dataset.copy;
      if (!value) return;
      navigator.clipboard?.writeText(value).then(() => {
        showToast(`Copied ${value}`);
      }).catch(() => {
        showToast(value);
      });
    });
  });
}

function initScrollEffects() {
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach((el) => revealObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  const navLinks = document.querySelectorAll(".nav-link");
  const sections = [...navLinks]
    .map((l) => document.querySelector(l.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          navLinks.forEach((l) => {
            l.classList.toggle("is-active", l.getAttribute("href") === `#${entry.target.id}`);
          });
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach((s) => spy.observe(s));
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const themeController = initThemeToggle();
  renderCountries();
  renderAges();
  renderCollabs();
  initBriefBuilder();
  initCopyButtons();
  initScrollEffects();
  initPortfolioAnimations({ collabs: COLLABS, themeController });

  let activeMonth = "all";
  const search = document.getElementById("work-search");
  document.querySelectorAll(".filter-pills .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".filter-pills .chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      activeMonth = chip.dataset.month || "all";
      renderCollabs(activeMonth, search ? search.value : "");
    });
  });

  if (search) {
    search.addEventListener("input", () => renderCollabs(activeMonth, search.value));
  }

  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("nav-links");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }
});
