(function () {
  "use strict";

  const root = document.documentElement;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const EMAIL = "ashekelahe.me@gmail.com";
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch (e) { /* storage blocked */ } };

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- App screens: one renderer for the hero phone and project cards ---------- */
  const icon = (name) => `<svg class="i"><use href="#i-${name}"/></svg>`;
  const tile = ([ic, name, sub]) => `<div class="tile">${icon(ic)}<div><b>${name}</b><small>${sub}</small></div></div>`;
  const product = ([ic, name, sub]) => `<div class="tile"><div class="pic">${icon(ic)}</div><div><b>${name}</b><small>${sub}</small></div></div>`;
  const row = ([ic, name, sub, end]) => `<div class="row"><span>${icon(ic)}</span><div><b>${name}</b><small>${sub}</small></div><em>${end}</em></div>`;
  const map = `<div class="s-map"><svg viewBox="0 0 190 96" fill="none" stroke="currentColor"><path d="M0 30h190M0 70h190M45 0v96M130 0v96" opacity=".25" stroke-width="6"/><path class="route" d="M22 82V70h23V30h85V16" stroke-width="3" stroke-dasharray="5 4"/><circle cx="22" cy="82" r="5" fill="currentColor"/><circle cx="130" cy="15" r="5" fill="currentColor"/></svg></div>`;

  const apps = {
    "6ammart": {
      name: "6amMart", chips: ["Parcel picked up", "4 modules, 1 app"], tag: "What do you need today?", search: "Search all stores", nav: ["Home", "Orders", "Cart"],
      two: true, title: "Choose a module",
      body: [["bag", "Grocery", "Daily needs"], ["bowl", "Food", "Hot meals"], ["box", "Parcel", "Send a package"], ["pill", "Pharmacy", "Medicine"]].map(tile).join("")
        + [["store", "Corner market", "Grocery", "Open"], ["bowl", "Noodle house", "Food", "Open"]].map(row).join("")
    },
    stackfood: {
      name: "StackFood", chips: ["Rider is nearby", "Order accepted"], tag: "Your order is on the way", search: "Search restaurants", nav: ["Home", "Track", "Orders"],
      title: "Live order",
      body: map + [["bowl", "Noodle house", "Asian", "12 min"], ["store", "Corner grill", "Burgers", "18 min"], ["bag", "Green bowl", "Salads", "25 min"]].map(row).join("")
    },
    "6valley": {
      name: "6valley", chips: ["New seller joined", "Added to cart"], tag: "Many sellers, one cart", search: "Search products", nav: ["Shop", "Sellers", "Cart"],
      two: true, title: "New arrivals",
      body: [["shirt", "T-shirt", "Fashion"], ["phone", "Phone", "Electronics"], ["lamp", "Desk lamp", "Home"], ["watch", "Watch", "Accessories"]].map(product).join("")
    },
    efood: {
      name: "eFood", chips: ["Table 4 ordered", "Takeaway is ready"], tag: "Kitchen display", search: "Search orders", nav: ["Kitchen", "Tables", "Done"],
      title: "Cooking now",
      body: [["table", "Table 4", "2 pasta, 1 soup", "Cook"], ["table", "Table 7", "3 pizza", "Cook"], ["box", "Delivery", "1 family box", "Pack"], ["bag", "Takeaway", "2 wraps", "Ready"]].map(row).join("")
    }
  };

  const renderScreen = (id) => {
    const a = apps[id];
    return `<div class="screen"><div class="s-top"><strong>${a.name}</strong>${a.tag}</div>
      <div class="s-search">${icon("search")}${a.search}</div>
      <div class="s-body${a.two ? " two" : ""}"><div class="s-title">${a.title}</div>${a.body}</div>
      <div class="s-nav">${a.nav.map((n) => `<span>${n}</span>`).join("")}</div></div>`;
  };

  $$("[data-screen]").forEach((el) => { el.innerHTML = `<div class="device">${renderScreen(el.dataset.screen)}</div>`; });

  /* ---------- Dot grid: glows near the pointer, ripples on every reload ---------- */
  const canvas = $("#dots"), ctx = canvas.getContext("2d");
  const GAP = 32;
  let ripples = [], mouse = { x: -999, y: -999 }, colours = [], frame = 0;

  const readColours = () => {
    const css = getComputedStyle(root);
    colours = ["--muted", "--accent", "--accent-2"].map((v) => css.getPropertyValue(v).trim());
    if (calm) paint(0);
  };
  const paint = (now) => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);
    ripples = ripples.filter((r) => now - r.t < 2200);
    for (let x = GAP / 2; x < w; x += GAP) {
      for (let y = GAP / 2; y < h; y += GAP) {
        const near = Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / 170);
        let wave = 0;
        for (const r of ripples) {
          const age = (now - r.t) / 2200;
          wave = Math.max(wave, (1 - Math.abs(Math.hypot(x - r.x, y - r.y) - age * 1300) / 110) * (1 - age));
        }
        const drift = calm ? 0 : Math.sin(x * .008 + y * .011 + now * .0009) * .5 + .5;
        const lift = Math.max(near, wave);
        ctx.globalAlpha = Math.min(1, .14 + drift * .16 + lift * .8);
        ctx.fillStyle = colours[wave > near && wave > .05 ? 2 : near > .05 ? 1 : 0];
        ctx.beginPath();
        ctx.arc(x, y, 1.3 + lift * 3, 0, 7);
        ctx.fill();
      }
    }
  };
  const loop = (now) => { paint(now); frame = requestAnimationFrame(loop); };
  const fit = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * d;
    canvas.height = canvas.clientHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    if (calm) paint(0);
  };
  const ripple = () => {
    if (calm) return;
    const p = $("#phone").getBoundingClientRect(), c = canvas.getBoundingClientRect();
    ripples.push({ x: p.left + p.width / 2 - c.left, y: p.top + p.height / 2 - c.top, t: performance.now() });
  };
  readColours();
  fit();
  addEventListener("resize", fit);
  if (!calm) {
    // Only runs while the hero is on screen
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) frame = requestAnimationFrame(loop);
    }).observe(canvas);
    addEventListener("pointermove", (e) => {
      const c = canvas.getBoundingClientRect();
      mouse = { x: e.clientX - c.left, y: e.clientY - c.top };
    }, { passive: true });
  }

  /* ---------- Hot reload hero ---------- */
  const phone = $("#phone"), out = $("#console");
  const cAccent = $("#c-accent"), cTheme = $("#c-theme"), cApp = $("#c-app");
  const themeBtn = $("[data-toggle-theme]");

  const reload = (message) => {
    phone.innerHTML = renderScreen(cApp.value);
    $$(".chip").forEach((chip, i) => {
      const next = chip.cloneNode(); // a fresh node replays its entrance
      next.textContent = apps[cApp.value].chips[i];
      chip.replaceWith(next);
    });
    ripple();
    phone.classList.remove("flash");
    void phone.offsetWidth; // restart the animation
    phone.classList.add("flash");
    if (message) out.textContent = "Reloaded. " + message;
  };

  const setTheme = (theme) => {
    root.dataset.theme = theme;
    cTheme.value = theme;
    themeBtn.textContent = theme === "dark" ? "Light mode" : "Dark mode";
    $('meta[name="theme-color"]').content = theme === "dark" ? "#081528" : "#f1f6ff";
  };
  const changeTheme = (theme, from) => {
    const apply = () => { setTheme(theme); readColours(); reload(`theme is now ${theme}`); };
    save("theme", theme);
    if (calm || !document.startViewTransition) return apply();
    const r = from.getBoundingClientRect();
    root.style.setProperty("--x", r.left + r.width / 2 + "px");
    root.style.setProperty("--y", r.top + r.height / 2 + "px");
    document.startViewTransition(apply);
  };
  const toggleTheme = () => changeTheme(root.dataset.theme === "dark" ? "light" : "dark", themeBtn);
  const showApp = () => reload(`app is now ${apps[cApp.value].name}`);

  cApp.value = "6ammart";
  cAccent.value = root.dataset.accent;
  setTheme(root.dataset.theme);
  reload();

  cAccent.addEventListener("change", () => {
    root.dataset.accent = cAccent.value;
    save("accent", cAccent.value);
    readColours();
    reload(`accent is now ${cAccent.value}`);
  });
  cTheme.addEventListener("change", () => changeTheme(cTheme.value, cTheme));
  cApp.addEventListener("change", showApp);
  $("#reload").addEventListener("click", () => {
    cApp.selectedIndex = (cApp.selectedIndex + 1) % cApp.options.length;
    showApp();
  });
  themeBtn.addEventListener("click", toggleTheme);

  // Tour the four apps once, unless the visitor takes over first
  if (!calm) {
    let left = cApp.options.length;
    const tour = setInterval(() => {
      cApp.selectedIndex = (cApp.selectedIndex + 1) % cApp.options.length;
      reload();
      if (--left === 0) clearInterval(tour);
    }, 3200);
    ["pointerdown", "keydown", "focusin", "change"].forEach((type) => $(".lab").addEventListener(type, () => clearInterval(tour), { once: true }));
  }

  /* ---------- Tilt towards the pointer ---------- */
  if (!calm && matchMedia("(hover: hover)").matches) {
    const tilt = (area, target, deg) => {
      area.addEventListener("pointermove", (e) => {
        const r = area.getBoundingClientRect();
        target.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * deg + "deg");
        target.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * deg + "deg");
      });
      area.addEventListener("pointerleave", () => ["--rx", "--ry"].forEach((v) => target.style.removeProperty(v)));
    };
    tilt($(".hero"), phone, 26);
    $$(".project").forEach((p) => tilt(p, p, 7));
  }

  /* ---------- Tech strip: enough copies for a seamless loop ---------- */
  const strip = $(".marquee ul");
  for (let i = 0; i < 2; i++) strip.after(strip.cloneNode(true));

  /* ---------- Navigation ---------- */
  const nav = $("#nav"), menuBtn = $(".menu-btn");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  };
  menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

  const links = $$("a", nav);
  const spy = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => links.forEach((a) => {
      if (a.hash === "#" + e.target.id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    }));
  }, { rootMargin: "-35% 0px -60%" });
  $$("main > section").forEach((s) => spy.observe(s));

  /* ---------- Project filters ---------- */
  const items = $$("[data-tags]"), filterBtns = $$("[data-filter]"), count = $("#filter-count");
  const filter = (tag, animate) => {
    let shown = 0;
    items.forEach((el) => {
      el.classList.remove("wait", "in", "refilter");
      const match = tag === "all" || el.dataset.tags.split(" ").includes(tag);
      el.hidden = !match;
      if (match) shown++;
      if (match && animate) { void el.offsetWidth; el.style.animationDelay = shown * .05 + "s"; el.classList.add("refilter"); }
    });
    filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === tag)));
    count.textContent = shown + (shown === 1 ? " project" : " projects");
  };
  filterBtns.forEach((b) => b.addEventListener("click", () => filter(b.dataset.filter, true)));
  filter("all");

  /* ---------- Copy email ---------- */
  const toast = $("#toast");
  let toastTimer;
  const say = (text) => {
    toast.textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.textContent = ""; }, 2500);
  };
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      say("Email copied");
    } catch (e) {
      say(EMAIL);
    }
  };
  $("[data-copy-email]").addEventListener("click", copyEmail);

  /* ---------- Command palette ---------- */
  const palette = $("#palette"), input = $("#palette-input"), list = $("#palette-list");
  const go = (id) => { $(id).scrollIntoView(); history.replaceState(null, "", id); };
  const commands = [
    ...links.map((a) => ({ name: a.textContent, kind: "Section", run: () => go(a.hash) })),
    ...$$(".project").map((p) => ({ name: $("h3", p).textContent, kind: "Project", run: () => { filter("all"); go("#" + p.id); } })),
    { name: "Copy email address", kind: "Action", run: copyEmail },
    { name: "Download CV", kind: "Action", run: () => window.open("AshekElaheCV.pdf", "_blank", "noopener") },
    { name: "Switch light or dark theme", kind: "Action", run: toggleTheme },
    { name: "Open GitHub", kind: "Link", run: () => window.open("https://github.com/ashek-elahe", "_blank", "noopener") },
    { name: "Open LinkedIn", kind: "Link", run: () => window.open("https://linkedin.com/in/ashek-elahe", "_blank", "noopener") }
  ];
  let results = [], active = 0;

  const select = (i) => {
    active = i;
    $$("[role=option]", list).forEach((li, n) => {
      li.setAttribute("aria-selected", String(n === i));
      if (n === i) li.scrollIntoView({ block: "nearest" });
    });
    if (results.length) input.setAttribute("aria-activedescendant", "cmd-" + i);
    else input.removeAttribute("aria-activedescendant");
  };
  const draw = () => {
    const q = input.value.trim().toLowerCase();
    results = commands.filter((c) => (c.name + " " + c.kind).toLowerCase().includes(q));
    list.innerHTML = results.length
      ? results.map((c, i) => `<li role="option" id="cmd-${i}">${c.name}<span>${c.kind}</span></li>`).join("")
      : '<li class="empty">Nothing matches. Try “projects” or “CV”.</li>';
    select(0);
  };
  const openPalette = () => {
    if (palette.open) return;
    input.value = "";
    palette.showModal();
    draw();
    input.focus();
  };
  const run = (i) => {
    if (!results[i]) return;
    palette.close();
    results[i].run();
  };

  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
  if (isMac) $(".tool kbd").textContent = "⌘ K";
  $("[data-open-palette]").addEventListener("click", openPalette);
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      palette.open ? palette.close() : openPalette();
    } else if (e.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  input.addEventListener("input", draw);
  input.addEventListener("keydown", (e) => {
    const n = results.length;
    if (e.key === "Enter") { e.preventDefault(); run(active); }
    if (n && e.key === "ArrowDown") { e.preventDefault(); select((active + 1) % n); }
    if (n && e.key === "ArrowUp") { e.preventDefault(); select((active - 1 + n) % n); }
  });
  list.addEventListener("click", (e) => {
    const li = e.target.closest("[role=option]");
    if (li) run(Number(li.id.slice(4)));
  });
  palette.addEventListener("click", (e) => { if (e.target === palette) palette.close(); });

  /* ---------- Contact form (plain POST still works without this) ---------- */
  const form = $("#contact-form"), status = $("#form-status");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("button", form);
    btn.disabled = true;
    status.textContent = "Sending…";
    try {
      const res = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = "Message sent. Thank you, I’ll reply by email.";
    } catch (err) {
      status.textContent = `Your message wasn’t sent. Please try again, or email ${EMAIL}.`;
    }
    btn.disabled = false;
  });

  /* ---------- Scroll effects ---------- */
  const bar = $(".progress"), work = $(".work"), steps = $$("li", work);
  let queued = false;
  const onScroll = () => {
    queued = false;
    bar.style.transform = `scaleX(${scrollY / Math.max(1, root.scrollHeight - innerHeight)})`;
    const r = work.getBoundingClientRect(), line = innerHeight * .65;
    work.style.setProperty("--p", Math.min(1, Math.max(0, (line - r.top) / r.height)));
    steps.forEach((li) => li.classList.toggle("lit", li.getBoundingClientRect().top < line));
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  if (!calm) {
    const countUp = (dd) => {
      const text = dd.textContent, end = parseInt(text.match(/\d+/)[0], 10), start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / 1400);
        dd.textContent = text.replace(/\d+/, Math.round(end * (1 - Math.pow(1 - t, 4))));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const reveal = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      reveal.unobserve(e.target);
      if (!e.target.classList.contains("wait")) return;
      e.target.classList.replace("wait", "in");
      const dd = $("dd", e.target);
      if (dd) countUp(dd);
    }), { rootMargin: "0px 0px -8%" });
    $$("h2, .about p, .facts div, .job-head, .work li, .project, .mini, .skill-row, .edu li, .extras div, .contact").forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      const siblings = el.matches(".facts div, .project, .mini, .extras div");
      if (siblings) el.style.setProperty("--d", ([...el.parentElement.children].indexOf(el) % 4) * .09 + "s");
      el.classList.add("wait");
      reveal.observe(el);
    });
    $$(".archive li").forEach((li, n) => { li.style.animationDelay = n * .04 + "s"; });
  }
})();
