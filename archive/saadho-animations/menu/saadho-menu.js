/*
  Saadho mobile menu
  ──────────────────
  The icon is drawn from the logo's mark: its two waves, the shorter one on top.
  Opening flattens them, stacks them and crosses them into a close mark. Closing
  lets them fall back into waves with a small bounce, like water settling.
  The sheet opens as a ripple from the button (the mark is a drop above ripples)
  and drains back into it on close.

  Markup (see demo.html):
    <header data-menu>
      …
      <button class="menu-btn" data-menu-button aria-controls="site-menu"
              aria-expanded="false" aria-label="Open menu">
        <svg class="menu-icon" viewBox="0 0 28 28" aria-hidden="true"><path/><path/></svg>
      </button>
    </header>
    <nav class="tabbar" data-menu>            (optional bottom bar)
      <a class="tab" …>…</a>
      <button class="tab" data-menu-button aria-controls="site-menu" aria-expanded="false">
        <svg class="tab-icon" viewBox="0 0 28 28" aria-hidden="true"><path/><path/></svg>
        <span data-menu-label>Menu</span>
      </button>
    </nav>
    <div class="menu-sheet" id="site-menu">
      <div class="menu-ripple" aria-hidden="true"></div>
      <div class="menu-body">…links…</div>
    </div>
  Elements marked [data-menu] get .is-menu-open while the menu is open; elements
  marked [data-menu-inert] are made inert. A button with a [data-menu-label] shows
  "Menu" / "Close"; one without gets the same as its aria-label.
  Timing scales with the CSS variable --menu-slow (1 = normal, 4 = four times slower).
*/
(function () {
  "use strict";

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const slow = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--menu-slow")) || 1;

  /* ── Icon geometry ─────────────────────────────────────────────────────────
     Poses in a 28 × 28 box. x, y: the middle of the stroke; len: end to end;
     sag: how far the middle dips below the ends; w: weight; rot: degrees. */
  const WAVES   = [{ x: 14, y: 10.2, len: 15.5, sag: 1.4, w: 2.15 },
                   { x: 14, y: 17.3, len: 22,   sag: 1.75, w: 2.35 }];
  const STACKED = [{ x: 14, y: 14,   len: 18, sag: 0,   w: 2.2 },
                   { x: 14, y: 14,   len: 18, sag: 0,   w: 2.2 }];
  const CROSSED = [{ len: 21, w: 2.15, rot: 45 },
                   { len: 21, w: 2.15, rot: -45 }];
  const SAMPLES = 28;

  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp01 = t => (t < 0 ? 0 : t > 1 ? 1 : t);
  const seg = (t, a, b) => clamp01((t - a) / (b - a));
  const inOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(2 - 2 * t, 3) / 2);
  const back = (t, s) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
  const f = n => (Math.round(n * 100) / 100).toString();

  // q1: 0 = waves, 1 = flat and stacked. q2: 0 = level, 1 = crossed. Values past 0…1 overshoot.
  function stroke(i, q1, q2) {
    const a = WAVES[i], b = STACKED[i], c = CROSSED[i];
    return {
      x: lerp(a.x, b.x, q1), y: lerp(a.y, b.y, q1), sag: lerp(a.sag, b.sag, q1),
      len: lerp(lerp(a.len, b.len, q1), c.len, q2),
      w: lerp(lerp(a.w, b.w, q1), c.w, q2),
      rot: c.rot * q2,
    };
  }

  // A brush stroke: the centre line dips like the logo's waves and flattens at the ends; the weight
  // swells in the middle and is a touch heavier where the brush lands (left), with round ends.
  function outline(s) {
    const r = s.rot * Math.PI / 180, cos = Math.cos(r), sin = Math.sin(r), h = s.len / 2;
    const top = [], bot = [];
    const half = (u, v) => s.w / 2 * (0.64 + 0.36 * Math.sqrt(v)) * (1 - 0.09 * u);
    for (let k = 0; k <= SAMPLES; k++) {
      const u = -1 + 2 * k / SAMPLES, v = 1 - u * u;
      const lx = u * h, ly = s.sag * (v * v - 0.5);
      const tx = h, ty = -4 * s.sag * u * v, tl = Math.hypot(tx, ty);
      const nx = -ty / tl, ny = tx / tl, hw = half(u, v);
      for (const [list, side] of [[top, -1], [bot, 1]]) {
        const px = lx + nx * hw * side, py = ly + ny * hw * side;
        list.push(f(s.x + px * cos - py * sin) + " " + f(s.y + px * sin + py * cos));
      }
    }
    const rR = f(half(1, 0)), rL = f(half(-1, 0));
    return "M" + top.join("L") +
           "A" + rR + " " + rR + " 0 0 1 " + bot[SAMPLES] +
           "L" + bot.slice(0, SAMPLES).reverse().join("L") +
           "A" + rL + " " + rL + " 0 0 1 " + top[0] + "Z";
  }

  /* ── Icon motion ───────────────────────────────────────────────────────────
     Open: flatten and meet in the middle, then turn into the cross with a small overshoot.
     Close: turn back level, then part into waves that bounce once and settle. */
  const OPEN_MS = 620, CLOSE_MS = 680;
  const openAt  = (t, a1, a2) => [lerp(a1, 1, inOut(seg(t, 0, 0.42))), lerp(a2, 1, back(seg(t, 0.3, 1), 1.35))];
  const closeAt = (t, a1, a2) => [lerp(a1, 0, back(seg(t, 0.26, 1), 1.7)), lerp(a2, 0, inOut(seg(t, 0, 0.4)))];

  function MenuIcon(svg) {
    const paths = svg.querySelectorAll("path");
    let q = [0, 0], raf = 0;
    const draw = () => paths.forEach((p, i) => p.setAttribute("d", outline(stroke(i, q[0], q[1]))));
    const stop = () => cancelAnimationFrame(raf);

    function to(open) {
      stop();
      const end = open ? 1 : 0;
      if (reduceMotion.matches) { q = [end, end]; return draw(); }
      const from = q.slice(), dur = (open ? OPEN_MS : CLOSE_MS) * slow(), at = open ? openAt : closeAt;
      let t0 = null;
      const step = now => {
        if (t0 === null) t0 = now;
        const t = Math.min(1, (now - t0) / dur);
        q = at(t, from[0], from[1]);
        draw();
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }
    // Pose at a moment of a full open (or close) run, for scrubbing and stills. t is 0…1.
    function at(open, t) {
      stop();
      q = open ? openAt(t, 0, 0) : closeAt(t, 1, 1);
      draw();
    }
    draw();
    return { to, at, draw };
  }

  /* ── Menu ──────────────────────────────────────────────────────────────────
     One sheet, opened by any number of buttons (header icon, bottom-bar tab).
     The ripple starts from whichever button was tapped. */
  function Menu(sheet) {
    const buttons = [...document.querySelectorAll('[data-menu-button][aria-controls="' + sheet.id + '"]')];
    const icons = new Map(buttons.map(b => [b, MenuIcon(b.querySelector("svg"))]));
    const ripple = sheet.querySelector(".menu-ripple");
    const root = document.documentElement;
    const shown = b => b.getClientRects().length > 0;
    let open = false, source = buttons.find(shown) || buttons[0];

    // The ripple is a circle centred on the button, big enough to pass the farthest corner.
    function placeRipple() {
      const b = source.getBoundingClientRect(), W = sheet.clientWidth, H = sheet.clientHeight;
      const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      const R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.04 + 24;
      sheet.style.setProperty("--rx", f(cx) + "px");
      sheet.style.setProperty("--ry", f(cy) + "px");
      sheet.style.setProperty("--rr", f(R) + "px");
      sheet.style.setProperty("--r0", f(Math.min(b.width, b.height) / 2 / R));
      root.dataset.menuFrom = cy > H / 2 ? "bottom" : "top";   // links appear in the ripple's order
    }

    function set(v, from) {
      if (v === open) return;
      open = v;
      if (v) {
        source = from && shown(from) ? from : buttons.find(shown) || buttons[0];
        placeRipple();
        getComputedStyle(ripple).transform;   // start from the button's size
      }
      root.classList.toggle("menu-open", v);
      document.querySelectorAll("[data-menu]").forEach(el => el.classList.toggle("is-menu-open", v));
      sheet.classList.toggle("is-open", v);
      for (const b of buttons) {
        b.setAttribute("aria-expanded", String(v));
        const label = b.querySelector("[data-menu-label]");
        if (label) label.textContent = v ? label.dataset.close || "Close" : label.dataset.open || "Menu";
        else b.setAttribute("aria-label", v ? "Close menu" : "Open menu");
        icons.get(b).to(v);
      }
      document.querySelectorAll("[data-menu-inert]").forEach(el => { el.inert = v; });
    }

    // Freeze the opening `ms` after the tap: for design review and screenshots.
    function scrub(ms) {
      root.classList.add("menu-still");
      set(false);
      getComputedStyle(sheet).visibility;
      root.classList.remove("menu-still");
      set(true);
      icons.get(source).at(true, ms / (OPEN_MS * slow()));
      document.getAnimations().forEach(a => { a.pause(); a.currentTime = ms; });
    }

    buttons.forEach(b => b.addEventListener("click", () => set(!open, b)));
    // Following any link in the sheet, the header or the bar closes the menu.
    document.addEventListener("click", e => {
      if (open && e.target.closest(".menu-sheet a, [data-menu] a")) set(false);
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && open) { set(false); source.focus({ preventScroll: true }); }
    });
    addEventListener("resize", () => { if (open) placeRipple(); });

    return { open: () => set(true), close: () => set(false), toggle: () => set(!open), scrub, icons };
  }

  const menus = [...document.querySelectorAll(".menu-sheet[id]")].map(Menu);
  window.SaadhoMenu = { Menu, MenuIcon, menus, OPEN_MS, CLOSE_MS };
})();
