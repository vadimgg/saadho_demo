/*!
 * Hero panels: "Join on Sunday" and "Ask Gurudev" open into a sheet of paper, and fold back.
 * Saadho. Vanilla JS, no dependencies. Looks and paces: saadho-hero-panels.css.
 *
 *   const panel = new HeroPanel(dialog, {
 *     opener,     the button it opens from, and folds back into
 *     column,     the hero's words: on wide screens the sheet stands where they were
 *     header,     the sheet stays below it when there is room
 *     travel,     what crosses from the button to the sheet: [{ el, from, as }]
 *                   el()    the element in the sheet
 *                   from()  its place on the button: { x, y, w, h }
 *                   as      'move' | 'widen' (a pill: its width) | 'stretch' (a line: scaled)
 *     bare,       the button has no body of its own (a text link): the paper fades in and out there
 *     onOpen, onClosed,
 *     onWidth     the sheet has another width: fit the contents to it, before its height is taken
 *   });
 *   panel.open(); panel.close();
 *   panel.change(() => { …edit the contents… });    the paper glides to fit them
 *
 * How it moves
 *   The paper is a full screen of paper seen through an outline (a clip-path in screen
 *   coordinates). Opening moves the outline from the button's shape to the sheet's, its edges
 *   bowing with their own speed, like a sheet catching air. The travellers use the same curve
 *   over the same time, so they are always on the paper.
 *   Every part of an opening or a closing shares one timeline, so pressing Close halfway
 *   through simply plays it back, and the reverse.
 */
(function () {
  'use strict';

  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const compact = matchMedia('(max-width: 860px)');
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const rectOf = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  };

  // How far a drag has to go, or how fast (px/ms), to mean "close"
  const PULL_FAR = 96;
  const PULL_FAST = 0.55;

  /* ------------------------------------------------------------------ paces */

  /** A pace written in the CSS ('780ms cubic-bezier(…)'): { ms, css, at(t) } */
  function readPace(value) {
    const ms = parseFloat(value.match(/([\d.]+)ms/)?.[1] ?? 0);
    const css = value.match(/cubic-bezier\([^)]+\)/)?.[0] ?? 'linear';
    const [x1, y1, x2, y2] = css === 'linear' ? [0, 0, 1, 1] : css.match(/-?[\d.]+/g).map(Number);
    const bez = (s, a, b) => 3 * (1 - s) ** 2 * s * a + 3 * (1 - s) * s ** 2 * b + s ** 3;
    const at = (t) => {
      if (t <= 0 || t >= 1) return clamp(t, 0, 1);
      let lo = 0;
      let hi = 1;
      for (let k = 0; k < 22; k++) {
        const mid = (lo + hi) / 2;
        if (bez(mid, x1, x2) < t) lo = mid;
        else hi = mid;
      }
      return bez((lo + hi) / 2, y1, y2);
    };
    return { ms, css, at };
  }

  /* ------------------------------------------------------------------ the paper's outline */

  const between = (a, b, t) => ({
    x: mix(a.x, b.x, t),
    y: mix(a.y, b.y, t),
    w: mix(a.w, b.w, t),
    h: mix(a.h, b.h, t),
    r: mix(a.r, b.r, t),
  });

  /** A rounded sheet whose edges bow outwards by [top, right, bottom, left] px. */
  function outline({ x, y, w, h, r }, [t, rt, b, l] = [0, 0, 0, 0]) {
    r = Math.min(r, w / 2, h / 2);
    const k = r * 0.4477; // a quarter circle's handles, measured from the corner
    const X = x + w;
    const Y = y + h;
    const n = (...v) => v.map((q) => q.toFixed(2)).join(' ');
    return (
      `path("M${n(x + r, y)}` +
      `Q${n(x + w / 2, y - 2 * t, X - r, y)}C${n(X - k, y, X, y + k, X, y + r)}` +
      `Q${n(X + 2 * rt, y + h / 2, X, Y - r)}C${n(X, Y - k, X - k, Y, X - r, Y)}` +
      `Q${n(x + w / 2, Y + 2 * b, x + r, Y)}C${n(x + k, Y, x, Y - k, x, Y - r)}` +
      `Q${n(x - 2 * l, y + h / 2, x, y + r)}C${n(x, y + k, x + k, y, x + r, y)}Z")`
    );
  }

  /** The outline moving from a to b, as keyframes. */
  function unfolding(a, b, pace, bow) {
    const steps = 40;
    // How far each edge travels outwards: the further it goes, the more it bows (inwards only a
    // little, or the shadow would show beyond it)
    const give = [a.y - b.y, b.x + b.w - a.x - a.w, b.y + b.h - a.y - a.h, a.x - b.x].map(
      (d) => clamp(d * 0.05, -5, 20) * bow,
    );
    const frames = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const speed = (pace.at(t + 0.02) - pace.at(t - 0.02)) / 0.04 / 2.6;
      // …and as it comes to rest it gives a little the other way, like water settling
      const rest = t > 0.58 ? -0.16 * Math.sin((Math.PI * (t - 0.58)) / 0.42) : 0;
      frames.push({ clipPath: outline(between(a, b, pace.at(t)), give.map((g) => g * (speed + rest))) });
    }
    return frames;
  }

  /* ------------------------------------------------------------------ the panel */

  class HeroPanel {
    constructor(dialog, { opener, column, header, travel = [], bare = false, onOpen, onClosed, onWidth }) {
      this.dialog = dialog;
      this.opener = opener;
      this.column = column;
      this.header = header;
      this.travel = travel;
      this.bare = bare;
      this.onOpen = onOpen;
      this.onClosed = onClosed;
      this.onWidth = onWidth;
      const $ = (s) => dialog.querySelector(s);
      this.air = $('.hp__air');
      this.lift = $('.hp__lift');
      this.shadow = $('.hp__shadow');
      this.window = $('.hp__window');
      this.card = $('.hp__card');
      this.head = $('.hp__head');
      this.scroll = $('.hp__scroll');
      this.state = 'closed'; // closed | opening | open | closing
      this.playing = [];
      this.run = 0;
      this.pulled = 0;

      this.opener.addEventListener('click', () => this.open());
      this.air.addEventListener('click', () => this.close());
      $('.hp__close').addEventListener('click', () => this.close());
      // Esc (and Android's back) fold it away rather than making it vanish
      dialog.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        e.preventDefault();
        this.close();
      });
      dialog.addEventListener('cancel', (e) => {
        e.preventDefault();
        this.close();
      });
      dialog.addEventListener('close', () => this.state !== 'closed' && this.closed());

      // The keyboard coming and going, the window changing
      const refit = () => this.refit();
      window.addEventListener('resize', refit);
      window.visualViewport?.addEventListener('resize', refit);
      window.visualViewport?.addEventListener('scroll', refit);
      this.pulling();
    }

    pace(name) {
      return readPace(getComputedStyle(this.dialog).getPropertyValue(`--hp-${name}`));
    }

    get radius() {
      return parseFloat(getComputedStyle(this.shadow).borderTopLeftRadius);
    }

    /* ---------------------------------------------- where the sheet rests */

    place() {
      const vv = window.visualViewport;
      const css = getComputedStyle(this.dialog);
      const edge = (side) => parseFloat(css[`padding${side}`]);
      const screenW = document.documentElement.clientWidth;
      this.laidOutFor = screenW;
      // What the keyboard leaves free (pinched in, the whole screen still counts)
      const free = !vv || vv.scale > 1.01 ? { y: 0, h: window.innerHeight } : { y: vv.offsetTop, h: vv.height };
      const typing = window.innerHeight - free.h > 120;
      const top = typing ? 8 : edge('Top');
      const bottom = typing ? 8 : edge('Bottom');
      const w = Math.min(parseFloat(css.getPropertyValue('--hp-width')), screenW - edge('Left') - edge('Right'));

      this.set({ w, 'max-h': free.h - top - bottom });
      if (w !== this.sheet?.w) this.onWidth?.();
      const h = this.card.offsetHeight;
      let x = (screenW - w) / 2;
      let y = free.y + free.h - bottom - h;
      if (!compact.matches) {
        // Over the hero's words, its button as near as it can be to the one you pressed
        x = clamp(this.column.getBoundingClientRect().left, edge('Left'), screenW - w - edge('Right'));
        const from = rectOf(this.opener);
        const under = this.header.getBoundingClientRect().bottom + 8;
        const roof = h <= free.h - under - bottom ? under : top;
        const footing = this.card.querySelector('.hp__foot').offsetTop + 30;
        y = clamp(from.y + from.h / 2 - footing, roof, Math.max(roof, free.h - bottom - h));
      }
      x = Math.round(x);
      y = Math.round(y);
      this.set({ x, y, h });
      this.sheet = { x, y, w, h, r: this.radius };
      this.window.style.clipPath = outline(this.sheet);
    }

    set(values) {
      for (const [k, v] of Object.entries(values)) this.dialog.style.setProperty(`--${k}`, `${v}px`);
    }

    /** The sheet as it is seen right now, even halfway through a glide. */
    get seen() {
      const m = this.gliding;
      const p = m?.animation.effect?.getComputedTiming().progress;
      return m && p != null ? between(m.from, m.to, m.pace.at(p)) : this.sheet;
    }

    /* ---------------------------------------------- playing */

    /** Plays the parts on one timeline (equal ends), so the whole of it can be played back. */
    play(parts, then) {
      const end = Math.max(...parts.map((p) => (p.at ?? 0) + p.ms));
      this.playing = parts.map((p) =>
        p.el.animate(p.frames, {
          delay: p.at ?? 0,
          duration: p.ms,
          endDelay: end - (p.at ?? 0) - p.ms,
          easing: p.ease ?? 'linear',
          fill: 'both',
        }),
      );
      this.then(then);
    }

    then(next) {
      const run = ++this.run;
      Promise.all(this.playing.map((a) => a.finished)).then(
        () => run === this.run && next.call(this),
        () => {},
      );
    }

    clear() {
      this.run++;
      this.playing.forEach((a) => a.cancel());
      this.playing = [];
      this.gliding = null;
      this.dialog.classList.remove('is-gliding');
    }

    /** The paper (its outline and its shadow) from one shape to another. */
    paper(from, to, pace, at = 0) {
      const bow = parseFloat(getComputedStyle(this.dialog).getPropertyValue('--hp-bow'));
      const here = this.sheet;
      const cast = (s) => `translate(${s.x - here.x}px, ${s.y - here.y}px) scale(${s.w / here.w}, ${s.h / here.h})`;
      return [
        { el: this.window, frames: unfolding(from, to, pace, bow), at, ms: pace.ms },
        { el: this.shadow, frames: [{ transform: cast(from) }, { transform: cast(to) }], at, ms: pace.ms, ease: pace.css },
      ];
    }

    /** The travellers, between their place on the button and their place on the sheet. */
    travellers(pace, at, home) {
      return this.travel.flatMap(({ el: find, from, as }) => {
        const el = find();
        if (!el) return [];
        const a = from();
        const b = rectOf(el);
        const shift = `translate(${a.x - b.x}px, ${a.y - b.y}px)`;
        const away = {
          move: { transform: shift },
          widen: { transform: shift, width: `${a.w}px`, height: `${a.h}px` },
          stretch: { transform: `${shift} scaleX(${a.w / b.w})`, transformOrigin: '0 0' },
        }[as];
        const rest = {
          move: { transform: 'none' },
          widen: { transform: 'none', width: `${b.w}px`, height: `${b.h}px` },
          stretch: { transform: 'none', transformOrigin: '0 0' },
        }[as];
        return [{ el, frames: home ? [rest, away] : [away, rest], at, ms: pace.ms, ease: pace.css }];
      });
    }

    /** The sheet's lines that don't travel, in reading order. */
    get lines() {
      const going = new Set(this.travel.map((t) => t.el()));
      return [...this.dialog.querySelectorAll('[data-rise]')].filter(
        (el) => el.offsetParent && getComputedStyle(el).visibility !== 'hidden' && !going.has(el),
      );
    }

    rising(lines, at) {
      const pace = this.pace('rise');
      const gap = parseFloat(getComputedStyle(this.dialog).getPropertyValue('--hp-rise-gap'));
      return lines.flatMap((el, i) => {
        const from = at + i * gap;
        const drawn = [...el.querySelectorAll('.l-base'), ...(el.matches('.hp-rule') ? [el] : [])];
        return [
          { el, frames: [{ opacity: 0, translate: '0 12px' }, { translate: '0 0' }], at: from, ms: pace.ms, ease: pace.css },
          // …its line drawn from the left as it comes
          ...drawn.map((line) => ({
            el: line,
            frames: [{ scale: '0.001 1', transformOrigin: '0 0' }, { scale: '1 1', transformOrigin: '0 0' }],
            at: from + 60,
            ms: pace.ms + 160,
            ease: pace.css,
          })),
        ];
      });
    }

    fading(els) {
      const pace = this.pace('leave');
      return els.map((el) => ({ el, frames: [{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], ms: pace.ms, ease: pace.css }));
    }

    /* While it moves, what is scrolled out of sight stays there (the scroller lets its
       travellers out, so it can't hold the scroll itself) */
    moving(on) {
      if (on) this.scrolled = this.scroll.scrollTop;
      this.dialog.classList.toggle('is-moving', on);
      this.scroll.firstElementChild.style.translate = on && this.scrolled ? `0 ${-this.scrolled}px` : '';
      if (on) return;
      this.scroll.scrollTop = this.scrolled ?? 0;
      this.scrolled = 0;
    }

    /* ---------------------------------------------- opening and closing */

    /** The button's own shape, where the paper comes from and goes back to. */
    get origin() {
      const r = rectOf(this.opener);
      return { ...r, r: this.bare ? 4 : r.h / 2 };
    }

    show(on) {
      const root = document.documentElement;
      this.dialog.classList.toggle('is-on', on);
      if (on) root.dataset.panel = this.dialog.id;
      else delete root.dataset.panel;
    }

    open() {
      if (this.state === 'closing') return this.turn('opening');
      if (this.state !== 'closed') return;
      this.state = 'opening';
      document.documentElement.style.overflow = 'hidden';
      this.dialog.showModal();
      this.onOpen?.();
      this.place();
      // With a keyboard at hand you can write at once. On a touch screen its keyboard would
      // cover the sheet just as it arrives, so there it waits for a tap.
      const first = [...this.dialog.querySelectorAll('[data-first]')].find((el) => el.offsetParent);
      if (first && matchMedia('(pointer: fine)').matches) first.focus({ preventScroll: true });
      this.dialog.getBoundingClientRect(); // closed, as it was: the mist starts from here
      this.show(true);

      if (still()) {
        this.play([{ el: this.lift, frames: [{ opacity: 0 }, { opacity: 1 }], ms: 260, ease: 'ease' }], this.opened);
        return;
      }
      const pace = this.pace('open');
      const at = parseFloat(getComputedStyle(this.dialog).getPropertyValue('--hp-rise-at'));
      this.moving(true);
      const parts = [
        ...this.paper(this.origin, this.sheet, pace),
        { el: this.shadow, frames: [{ opacity: 0 }, { opacity: 1 }], ms: pace.ms * 0.6, ease: 'ease-in' },
        ...this.travellers(pace, 0, false),
        ...this.rising(this.lines, at),
        ...this.words(pace, 0, false),
      ];
      if (this.bare) parts.push(this.body(0, 160, false));
      // The button's own pill (or words) is now the sheet's
      this.opener.parentElement.dataset.hpFrom = '';
      this.play(parts, this.opened);
    }

    close() {
      if (this.state === 'opening') return this.turn('closing');
      if (this.state !== 'open') return;
      this.state = 'closing';
      document.activeElement?.blur?.();

      if (still()) {
        this.clear();
        this.show(false);
        this.play([{ el: this.lift, frames: [{ opacity: 1 }, { opacity: 0 }], ms: 220, ease: 'ease' }], this.closed);
        return;
      }
      const from = this.seen;
      this.clear();
      this.moving(true);
      const pace = this.pace('close');
      const at = 70;
      const parts = [
        ...this.fading(this.lines),
        ...this.paper(from, this.origin, pace, at),
        { el: this.shadow, frames: [{ opacity: 1 }, { opacity: 0 }], at: at + pace.ms * 0.45, ms: pace.ms * 0.5, ease: 'ease-out' },
        ...this.travellers(pace, at, true),
        ...this.words(pace, at, true),
      ];
      if (this.bare) parts.push(this.body(at + pace.ms - 170, 170, true));
      if (this.pulled) {
        // Let go partway down: from there
        parts.push({
          el: this.lift,
          frames: [{ transform: `translateY(${this.pulled}px)` }, { transform: 'none' }],
          at,
          ms: pace.ms,
          ease: pace.css,
        });
        this.pulled = 0;
        this.lift.style.transform = '';
      }
      this.show(false);
      this.play(parts, this.closed);
    }

    /** A text link has no body: around it the paper is only just there. */
    body(at, ms, home) {
      const solid = getComputedStyle(this.window).backgroundColor;
      const frames = [{ backgroundColor: 'transparent' }, { backgroundColor: solid }];
      return { el: this.window, frames: home ? frames.reverse() : frames, at, ms, ease: 'ease' };
    }

    /** A pill that says something else by now takes its first words back on the way home. */
    words(pace, at, home) {
      const pill = this.travel.find((t) => t.as === 'widen')?.el();
      const face = pill?.querySelector('.hp-face.is-on');
      if (!face || face.textContent.trim() === this.opener.textContent.trim()) return [];
      const first = Object.assign(document.createElement('span'), { className: 'hp-face is-on' });
      first.setAttribute('aria-hidden', 'true');
      first.innerHTML = this.opener.innerHTML;
      pill.append(first);
      this.borrowed = first;
      const there = [{ opacity: 1 }, { opacity: 0, offset: 0.4 }, { opacity: 0 }];
      const here = [{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }];
      return [
        { el: first, frames: home ? here : there, at, ms: pace.ms },
        { el: face, frames: home ? there : here, at, ms: pace.ms },
      ];
    }

    /** Changed your mind halfway: the same movement, played back. */
    turn(state) {
      this.state = state;
      this.show(state === 'opening');
      this.playing.forEach((a) => a.reverse());
      this.then(state === 'opening' ? this.opened : this.closed);
    }

    opened() {
      this.settle();
      this.state = 'open';
      this.refit();
    }

    closed() {
      this.settle();
      this.state = 'closed';
      this.show(false);
      document.documentElement.style.overflow = '';
      delete this.opener.parentElement.dataset.hpFrom;
      if (this.dialog.open) this.dialog.close(); // gives focus back to the button
      this.opener.classList.add('hp-landed');
      this.opener.addEventListener('animationend', () => this.opener.classList.remove('hp-landed'), { once: true });
      this.onClosed?.();
    }

    settle() {
      this.clear();
      this.moving(false);
      this.borrowed?.remove();
      this.borrowed = null;
    }

    /* ---------------------------------------------- changing what is on the sheet */

    /**
     * Edits the contents and glides the paper to fit them. What stays (data-stay) travels with
     * it; lines that weren't there before rise in.
     * leaving: elements to fade out first. pace: 'glide' | 'nudge'.
     */
    async change(edit, { leaving = [], pace = 'glide' } = {}) {
      let faded = [];
      if (leaving.length) {
        faded = this.fading(leaving).map((p) => p.el.animate(p.frames, { duration: p.ms, easing: p.ease, fill: 'forwards' }));
        await Promise.all(faded.map((a) => a.finished));
      }
      const before = this.state === 'open' && this.look();
      edit();
      faded.forEach((a) => a.cancel());
      if (!before || this.state !== 'open') return;
      this.place();
      this.glide(before, pace);
    }

    /** The space for the sheet changed (the keyboard, the window): move to where it rests now. */
    refit() {
      if (this.state !== 'open' || this.pulled) return;
      const was = this.sheet;
      const width = this.laidOutFor;
      const before = this.look();
      this.place();
      const now = this.sheet;
      if (width !== this.laidOutFor) return this.clear(); // turned, or resized: simply there
      if (Math.abs(was.y - now.y) + Math.abs(was.h - now.h) < 1) return;
      this.glide(before, 'nudge');
      const field = document.activeElement?.closest?.('.hp-field, .hp-write');
      if (field) this.bring(field);
    }

    /** What is seen right now, to glide on from. */
    look() {
      const stay = [...this.dialog.querySelectorAll('[data-stay]')].filter((el) => el.offsetParent);
      return { sheet: this.seen, stay: stay.map((el) => [el, rectOf(el)]), lines: new Set(this.lines) };
    }

    glide(before, name) {
      this.clear();
      if (still()) return;
      // On its way from a taller sheet, what stays begins outside the scroller: let it be seen
      // (the paper's own outline still holds it), unless there is more than fits
      this.dialog.classList.toggle('is-gliding', this.scroll.scrollHeight <= this.scroll.clientHeight + 1);
      const pace = this.pace(name);
      const parts = this.paper(before.sheet, this.sheet, pace);
      for (const [el, was] of before.stay) {
        if (!el.offsetParent) continue;
        const now = rectOf(el);
        const dx = was.x - now.x;
        const dy = was.y - now.y;
        if (Math.abs(dx) + Math.abs(dy) < 0.5) continue;
        parts.push({ el, frames: [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], ms: pace.ms, ease: pace.css });
      }
      const fresh = this.lines.filter((el) => !before.lines.has(el));
      parts.push(...this.rising(fresh, name === 'glide' ? 160 : 0));
      this.play(parts, this.clear);
      this.gliding = { from: before.sheet, to: this.sheet, pace, animation: this.playing[0] };
    }

    /** Scrolls a field to the middle of the sheet (never the page behind it). */
    bring(field) {
      const a = field.getBoundingClientRect();
      const b = this.scroll.getBoundingClientRect();
      const by = a.top + a.height / 2 - b.top - b.height / 2;
      this.scroll.scrollBy({ top: by, behavior: still() ? 'auto' : 'smooth' });
    }

    /* ---------------------------------------------- pulling it down (phones) */

    pulling() {
      let start = null;
      const { head, lift } = this;
      head.addEventListener('pointerdown', (e) => {
        if (!compact.matches || this.state !== 'open' || e.target.closest('button, textarea, input, a')) return;
        start = { y: e.clientY, t: e.timeStamp };
        head.setPointerCapture(e.pointerId);
      });
      head.addEventListener('pointermove', (e) => {
        if (!start) return;
        const d = e.clientY - start.y;
        this.pulled = d > 0 ? d : d * 0.12; // upwards it only gives a little
        this.speed = (e.clientY - (this.lastY ?? start.y)) / Math.max(1, e.timeStamp - (this.lastT ?? start.t));
        this.lastY = e.clientY;
        this.lastT = e.timeStamp;
        lift.style.transform = `translateY(${this.pulled}px)`;
      });
      const let_go = () => {
        if (!start) return;
        start = null;
        this.lastY = this.lastT = undefined;
        if (this.pulled > PULL_FAR || (this.pulled > 12 && this.speed > PULL_FAST)) return this.close();
        const pace = this.pace('nudge');
        lift.animate([{ transform: `translateY(${this.pulled}px)` }, { transform: 'none' }], {
          duration: still() ? 0 : pace.ms,
          easing: pace.css,
        });
        lift.style.transform = '';
        this.pulled = 0;
      };
      head.addEventListener('pointerup', let_go);
      head.addEventListener('pointercancel', let_go);
    }
  }

  window.HeroPanel = HeroPanel;
})();
