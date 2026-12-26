/*
  Saadho section panels
  ─────────────────────
  Each bottom-bar tab opens a panel about its section instead of jumping straight to it.
  Pressing a tab squashes its icon; on release the icon plays, a ring spreads from it and
  the panel rises out of the tab as a ripple, the way the menu ripples out of its button.
  The panel's own icon plays again as the ripple reaches the top. Tapping another tab
  slides the content across and reshapes the panel; the open tab's icon fills with ink.
  The same tab, the scrim, Escape, a link in the panel or a drag down closes it.

  Markup (see demo.html), after saadho-menu.css / .js:
    <nav class="tabbar" data-menu>
      <button class="tab" type="button" aria-controls="panel-satsang" aria-expanded="false">
        <svg class="tab-icon" …>…</svg><span>Satsang</span>
      </button>
      …
    </nav>
    <div class="tabsheet">
      <div class="tabsheet-scrim"></div>
      <div class="tabsheet-clip">
        <div class="tabsheet-bg"></div>
        <section class="tabpage" id="panel-satsang" aria-labelledby="…">
          <div class="tp-inner">
            <header class="tp-head tp-item"><span class="tp-icon" data-panel-icon></span>…</header>
            <div class="tp-item">…</div>          (each .tp-item rises in on its own)
          </div>
        </section>
        …
        <div class="tabsheet-grab" aria-hidden="true"></div>
      </div>
    </div>
  [data-panel-icon] gets a copy of the tab's icon. Elements marked [data-panel-inert] are made
  inert while a panel is open. Timing scales with --menu-slow, as in the menu.
*/
(function () {
  "use strict";

  const root = document.documentElement;
  const f = n => (Math.round(n * 100) / 100).toString();
  const R0 = 22;   // the ripple starts the size of the icon

  // Restart the CSS animations in an element and its pseudo-elements (icon play, press ring).
  function replay(el) {
    el.getAnimations({ subtree: true }).forEach(a => {
      if ("animationName" in a) { a.cancel(); a.play(); }
    });
  }

  function Panels(sheet) {
    const bar = document.querySelector(".tabbar");
    const clip = sheet.querySelector(".tabsheet-clip");
    const scrim = sheet.querySelector(".tabsheet-scrim");
    const tabs = [...bar.querySelectorAll(".tab[aria-controls]")]
      .map(t => [t, document.getElementById(t.getAttribute("aria-controls"))])
      .filter(([, p]) => p && sheet.contains(p));
    const pageOf = new Map(tabs);
    const order = tabs.map(([t]) => t);
    let current = null;   // the tab whose panel is open

    // Each panel's header gets a copy of its tab's icon; items are numbered for the stagger.
    for (const [tab, page] of tabs) {
      const slot = page.querySelector("[data-panel-icon]");
      if (slot && !slot.firstElementChild) {
        const icon = tab.querySelector(".tab-icon").cloneNode(true);
        icon.classList.remove("is-playing");
        slot.append(icon);
      }
      const items = page.querySelectorAll(".tp-item");
      page.style.setProperty("--n", items.length - 1);
      items.forEach((el, i) => el.style.setProperty("--i", i));
      page.querySelectorAll(".tp-days li").forEach((el, k) => el.style.setProperty("--k", k));
    }

    // Apply changes with no transitions, then let later changes animate from there.
    function instant(fn) {
      sheet.classList.add("panel-still");
      bar.classList.add("panel-still");
      fn();
      void document.body.offsetWidth;   // flush everything, not just one element
      sheet.classList.remove("panel-still");
      bar.classList.remove("panel-still");
    }

    function fit() { sheet.style.setProperty("--panel-bottom", bar.offsetHeight + "px"); }

    // Where things are for a tab: the icon's centre relative to the panel area and the bar,
    // the panel's height for its content, and ripple sizes that cover it.
    function geometry(tab) {
      const page = pageOf.get(tab);
      const c = clip.getBoundingClientRect();
      const icon = tab.querySelector(".tab-icon").getBoundingClientRect();
      const x = icon.left + icon.width / 2, y = icon.top + icon.height / 2;
      const inner = page.firstElementChild || page;
      const h = Math.min(inner.offsetHeight, c.height);
      const px = x - c.left, py = y - c.bottom;
      return {
        page, h, px, py,
        tight: Math.hypot(Math.max(px, c.width - px), h + py) + 8,   // just past this panel's far corner
        big: Math.hypot(c.width, c.height + py) + 8,                  // covers the whole area from any tab
      };
    }

    function place(g) {
      sheet.style.setProperty("--px", f(g.px) + "px");
      sheet.style.setProperty("--py", f(g.py) + "px");
      sheet.style.setProperty("--h", f(g.h) + "px");
    }
    const radius = r => sheet.style.setProperty("--pr", f(r) + "px");
    const rippling = () => clip.getAnimations().some(a => a.playState === "running" && a.transitionProperty === "clip-path");

    // Show a tab's page and play its icons. On open the content rises; on a switch it slides.
    function activate(tab) {
      for (const [t, p] of tabs) {
        t.setAttribute("aria-expanded", String(t === tab));
        p.classList.toggle("is-active", t === tab);
      }
      const icon = tab.querySelector(".tab-icon");
      const big = pageOf.get(tab).querySelector("[data-panel-icon] .tab-icon");
      tab.classList.remove("is-pressed");   // restart the ring
      void tab.offsetWidth;
      tab.classList.add("is-pressed");
      icon.classList.add("is-playing");
      if (big) big.classList.add("is-playing");
      replay(icon);
      if (big) replay(big);
    }

    function open(tab) {
      if (current === tab || !tab.getClientRects().length) return;   // no bar (the menu is in the header): no panels
      if (current) return switchTo(tab);
      SaadhoMenuClose();
      // Tapped again while its ripple is still draining: grow back from where it is.
      const resume = rippling() && sheet.dataset.tab === tab.getAttribute("aria-controls") && !sheet.classList.contains("is-sliding");
      let g;
      if (resume) g = geometry(tab);
      else {
        instant(() => {
          clip.style.transform = "";
          scrim.style.opacity = "";
          sheet.classList.remove("is-switching", "is-sliding");
          fit();
        });
        g = geometry(tab);
        instant(() => {
          g.page.style.removeProperty("--ex");
          g.page.style.removeProperty("--ey");
          place(g);
          radius(R0);
        });
      }
      current = tab;
      sheet.dataset.tab = tab.getAttribute("aria-controls");
      sheet.classList.add("is-open");
      bar.classList.add("is-panel-open");
      root.classList.add("panel-open");
      radius(g.tight);
      activate(tab);
      document.querySelectorAll("[data-panel-inert]").forEach(el => { el.inert = true; });
    }

    function switchTo(tab) {
      const from = current, dir = order.indexOf(tab) > order.indexOf(from) ? 1 : -1;
      const g = geometry(tab), old = pageOf.get(from);
      instant(() => {
        radius(g.big);   // covers the panel from any tab; nothing shows outside the surface, so this is invisible
        g.page.style.setProperty("--ex", dir * 30 + "px");
        g.page.style.setProperty("--ey", "0px");
      });
      old.style.setProperty("--ex", -dir * 22 + "px");
      old.style.setProperty("--ey", "0px");
      sheet.classList.add("is-switching");
      current = tab;
      sheet.dataset.tab = tab.getAttribute("aria-controls");
      place(g);
      activate(tab);
    }

    // Close: the content fades, then the ripple drains back into the tab.
    function close() {
      if (!current) return null;
      const tab = current, g = geometry(tab);
      if (!rippling()) instant(() => radius(g.tight));
      current = null;
      sheet.classList.remove("is-open");
      bar.classList.remove("is-panel-open");
      root.classList.remove("panel-open");
      for (const [t, p] of tabs) {
        t.setAttribute("aria-expanded", "false");
        p.classList.remove("is-active");
      }
      g.page.style.removeProperty("--ex");
      g.page.style.removeProperty("--ey");
      radius(R0);
      document.querySelectorAll("[data-panel-inert]").forEach(el => { el.inert = false; });
      return tab;
    }

    // Close by sliding the panel down, after a drag.
    function slideClose() {
      const h = parseFloat(sheet.style.getPropertyValue("--h")) || 400;
      close();
      sheet.classList.add("is-sliding");
      clip.style.transform = "translateY(" + f(h + 40) + "px)";
    }

    function SaadhoMenuClose() {
      if (window.SaadhoMenu) window.SaadhoMenu.menus.forEach(m => m.close());
    }

    // Freeze an opening `ms` after the tap: for design review and screenshots.
    function scrub(section, ms) {
      const tab = order.find(t => t.getAttribute("aria-controls") === "panel-" + section) || order[0];
      root.classList.add("menu-still");
      close();
      SaadhoMenuClose();
      getComputedStyle(sheet).visibility;
      root.classList.remove("menu-still");
      open(tab);
      document.getAnimations().forEach(a => { a.pause(); a.currentTime = ms; });
    }

    for (const tab of order) tab.addEventListener("click", () => (current === tab ? close() : open(tab)));
    scrim.addEventListener("click", () => close());
    document.addEventListener("click", e => {
      if (!current) return;
      if (e.target.closest(".tabsheet a, [data-menu-button]")) close();
    });
    document.addEventListener("keydown", e => {
      if (e.key !== "Escape" || !current) return;
      const tab = close();
      tab.focus({ preventScroll: true });
    });
    addEventListener("resize", () => {
      if (!current) return fit();
      instant(() => { fit(); const g = geometry(current); place(g); radius(g.big); });
    });

    // Drag the grip or the header down to close.
    let drag = null;
    sheet.addEventListener("pointerdown", e => {
      const handle = e.target.closest(".tabsheet-grab, .tp-head");
      if (!current || !handle || e.target.closest("a, button") || e.button > 0) return;
      drag = { id: e.pointerId, y0: e.clientY, y: e.clientY, t: e.timeStamp, v: 0, dy: 0, moved: false };
      handle.setPointerCapture(e.pointerId);
    });
    sheet.addEventListener("pointermove", e => {
      if (!drag || e.pointerId !== drag.id) return;
      const raw = e.clientY - drag.y0;
      if (!drag.moved && Math.abs(raw) < 6) return;
      if (!drag.moved) { drag.moved = true; sheet.classList.add("is-dragging"); }
      const dt = Math.max(1, e.timeStamp - drag.t);
      drag.v = 0.7 * ((e.clientY - drag.y) / dt) + 0.3 * drag.v;
      drag.y = e.clientY; drag.t = e.timeStamp;
      drag.dy = raw > 0 ? raw : raw / 6;   // a little give upwards
      const h = parseFloat(sheet.style.getPropertyValue("--h")) || 400;
      clip.style.transform = "translateY(" + f(drag.dy) + "px)";
      scrim.style.opacity = f(Math.max(0, 1 - Math.max(0, drag.dy) / (h * 1.1)));
    });
    const endDrag = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const { moved, dy, v } = drag;
      drag = null;
      if (!moved) return;
      sheet.classList.remove("is-dragging");
      getComputedStyle(clip).transform;
      if (dy > 90 || (v > 0.45 && dy > 16)) slideClose();
      else { clip.style.transform = ""; scrim.style.opacity = ""; }
    };
    sheet.addEventListener("pointerup", endDrag);
    sheet.addEventListener("pointercancel", endDrag);

    fit();
    const bySection = s => order.find(t => t.getAttribute("aria-controls") === "panel-" + s);
    return {
      open: s => { const t = bySection(s); if (t) open(t); },
      close, scrub,
      toggle: s => { const t = bySection(s); if (t) (current === t ? close() : open(t)); },
      get current() { return current && current.getAttribute("aria-controls").replace(/^panel-/, ""); },
    };
  }

  const panels = [...document.querySelectorAll(".tabsheet")].map(Panels);
  window.SaadhoPanels = { Panels, panels };
})();
