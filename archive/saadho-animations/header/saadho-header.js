/* Saadho header, laptop: opening and closing the sheet. Pairs with saadho-header.css.
   Every hover effect is CSS; this only decides when a sheet is open (as the app's
   Navbar.jsx does): it waits a moment before opening, so passing over opens nothing,
   and gives a short grace after leaving, so a curved path down to the sheet keeps it.

   const header = SaadhoHeader(document.querySelector(".hdr"), { onPhoto: true });
   Markup: each link's item is .hdr-item[data-key] holding .hdr-link and its .hdr-panel
   (data-h on the item: the panel's height). Donate's item is .hdr-item[data-key="donate"].
   An item with data-card (You) holds a small card instead: it opens on its own, under
   its button, and leaves the bar as it is.

   Classes it sets on .hdr: hdr--panel (a sheet is open), hdr--switching (moving straight
   between sheets), hdr--ripple (Donate's sheet opened from closed: it spreads from the
   pill), hdr--folding then hdr--clearing (letting go), hdr--light (over a photo, at rest).
   On the open item: is-open. header.open(key | null), header.hold(key, ms) shows the
   opening held at that moment, header.setOnPhoto(bool). */
(function () {
  const OPEN_AFTER = 140;   // ms of hovering before a sheet opens
  const CLOSE_AFTER = 240;  // grace after leaving
  const FOLD = 480;         // the sheet folding up into the bar…
  const DRAIN = 860;        // …or Donate's ripple draining back into the pill
  const CLEAR = 420;        // then the bar clearing

  function SaadhoHeader(hdr, opts = {}) {
    const root = document.documentElement;
    const items = [...hdr.querySelectorAll(".hdr-item[data-key]")];
    const slow = () => parseFloat(getComputedStyle(hdr).getPropertyValue("--s")) || 1;
    let onPhoto = !!opts.onPhoto;
    let open = null, openTimer = 0, closeTimer = 0, foldTimer = 0, holding = false;
    const item = key => items.find(i => i.dataset.key === key);
    const sheet = key => !!key && !item(key).hasAttribute("data-card");   // opens the sheet

    // Over a photo the bar is clear with cream text, unless a sheet is open or folding.
    function light() {
      hdr.classList.toggle("hdr--light", onPhoto && !sheet(open) && !hdr.classList.contains("hdr--folding"));
    }

    function setOpen(key) {
      clearTimeout(openTimer);
      clearTimeout(closeTimer);
      if (key === open) return;
      const prev = open;
      open = key;
      hdr.classList.toggle("hdr--switching", sheet(prev) && sheet(key));
      // Donate's sheet spreads from the pill when it opens from closed (not when you move
      // over from another sheet: that sheet is already there)
      if (key === "donate" && !sheet(prev)) hdr.classList.add("hdr--ripple");
      else if (sheet(key)) hdr.classList.remove("hdr--ripple");
      for (const i of items) {
        const on = i.dataset.key === key;
        i.classList.toggle("is-open", on);
        const t = i.querySelector("[aria-expanded]");
        if (t) t.setAttribute("aria-expanded", String(on));
      }
      hdr.classList.toggle("hdr--panel", sheet(key));
      if (sheet(key)) {
        clearTimeout(foldTimer);
        hdr.classList.remove("hdr--folding", "hdr--clearing");
        hdr.style.setProperty("--panel-h", (item(key).dataset.h || 280) + "px");
      } else if (sheet(prev)) {
        clearTimeout(foldTimer);
        // The sheet folds up (or drains back into Donate) while the bar keeps its paper;
        // then the bar clears, text and paper together, so cream text never sits on cream.
        hdr.classList.add("hdr--folding");
        const ripple = hdr.classList.contains("hdr--ripple");
        foldTimer = setTimeout(() => {
          hdr.classList.remove("hdr--folding", "hdr--ripple");
          hdr.classList.add("hdr--clearing");
          light();
          foldTimer = setTimeout(() => hdr.classList.remove("hdr--clearing"), CLEAR * slow());
        }, (ripple ? DRAIN : FOLD) * slow());
      }
      light();
    }

    function hover(key) {
      resume();
      clearTimeout(closeTimer);
      clearTimeout(openTimer);
      if (open !== key) openTimer = setTimeout(() => setOpen(key), open ? 0 : OPEN_AFTER * slow());
    }
    function leave() {
      clearTimeout(openTimer);
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => setOpen(null), CLOSE_AFTER * slow());
    }
    for (const i of items) {
      const key = i.dataset.key;
      i.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") hover(key); });
      i.addEventListener("pointerleave", e => { if (e.pointerType !== "touch") leave(); });
      // Keyboard: Tab onto a link opens its sheet, and Tab moves on into its pages
      i.addEventListener("focusin", () => { if (!i.matches(":hover")) setOpen(key); });
      i.addEventListener("focusout", e => {
        if (i.contains(e.relatedTarget)) return;
        const next = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".hdr-item[data-key]");
        if (!next && open === key) setOpen(null);
      });
    }
    hdr.addEventListener("keydown", e => {
      if (e.key !== "Escape" || !open) return;
      const back = item(open).querySelector(".hdr-link, [aria-expanded]");
      setOpen(null);
      if (back) back.focus();
    });

    // ── Holding a moment, for review ──
    function hold(key, ms) {
      holding = true;
      [openTimer, closeTimer, foldTimer].forEach(clearTimeout);
      root.classList.add("hdr-still");
      setOpen(null);
      clearTimeout(foldTimer);
      hdr.classList.remove("hdr--folding", "hdr--clearing", "hdr--ripple");
      light();
      void hdr.offsetWidth;
      root.classList.remove("hdr-still");
      void hdr.offsetWidth;
      setOpen(key);
      hdr.getAnimations({ subtree: true }).forEach(a => { a.pause(); a.currentTime = ms * slow(); });
    }
    // Anything held starts moving again once you hover
    function resume() {
      if (!holding) return;
      holding = false;
      hdr.getAnimations({ subtree: true }).forEach(a => { if (a.playState === "paused") a.play(); });
    }
    hdr.addEventListener("pointerenter", resume);

    // The first state is set without motion
    root.classList.add("hdr-still");
    light();
    void hdr.offsetWidth;
    root.classList.remove("hdr-still");

    return {
      open: setOpen,
      hold,
      setOnPhoto(v) {
        onPhoto = !!v;
        root.classList.add("hdr-still");
        light();
        void hdr.offsetWidth;
        root.classList.remove("hdr-still");
      },
    };
  }

  window.SaadhoHeader = SaadhoHeader;
})();
