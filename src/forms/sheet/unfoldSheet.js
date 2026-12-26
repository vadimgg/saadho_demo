import { STACKED } from '#lib/breakpoints.js';
import { afterAnimations, afterTransitions, prefersReducedMotion as still } from '#lib/motion.js';
import { paceOf } from '#lib/pace.js';

// The sheet stays full-screen behind a moving outline. Its travellers share the outline's
// timeline, so the motion can reverse from any frame without a change in position.
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const rectOf = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
};

// How far a drag has to go, or how fast (px/ms), to mean "close"
const PULL_FAR = 96;
const PULL_FAST = 0.55;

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

/**
 * parts: the sheet's elements (UnfoldSheet.jsx).
 * open(anchor): where it unfolds from:
 *   button        what was pressed: the paper comes from its shape and goes back to it, and so does focus
 *   column?       on a wide screen, the words it stands over, from their left edge; else it stands
 *                 centred on the button
 *   label?, line? the words and the line of a text button, for a panel whose `travel` takes them along
 *   touch?        pressed with a finger, so no field is focused and no keyboard comes up unasked
 */
export class UnfoldMotion {
  constructor(parts, { travel, bare, wide, onStateChange, onWidth, onClosed, swapWords }) {
    Object.assign(this, parts, { travel, bare, wide, onStateChange, onWidth, onClosed, swapWords });
    this.state = 'closed';
    this.playing = [];
    this.run = 0;
    this.pulled = 0;
    this.stacked = matchMedia(STACKED);
    this.listeners = new AbortController();

    this.listen(this.air, 'click', () => this.close());
    // A closing sheet can still cover its launch point. The dialog receives the press
    // because the launcher behind it is inert until the sheet has returned.
    this.listen(this.dialog, 'click', (e) => {
      if (this.state !== 'closing') return;
      e.preventDefault();
      e.stopPropagation();
      const { x, y, w, h } = this.origin;
      if (e.detail && e.clientX >= x && e.clientX <= x + w && e.clientY >= y && e.clientY <= y + h) this.open();
    }, { capture: true });
    this.listen(this.dialog, 'keydown', (e) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      this.close();
    });
    // Android's back button can cancel a dialog without dispatching Escape.
    this.listen(this.dialog, 'cancel', (e) => {
      e.preventDefault();
      this.close();
    });
    this.listen(this.dialog, 'close', () => {
      if (this.state !== 'closed' && !this.dialog.open) this.closed();
    });

    const refit = () => this.refit();
    this.listen(window, 'resize', refit);
    this.listen(window.visualViewport, 'resize', refit);
    this.listen(window.visualViewport, 'scroll', refit);
    this.listen(this.scroll, 'scroll', () => this.set({ scrolled: this.scroll.scrollTop }), { passive: true });
    // What is on it grew or shrank by itself, not through change()
    this.growth = new ResizeObserver(() => {
      if (this.sheet && Math.abs(this.card.offsetHeight - this.sheet.h) >= 1) this.refit(true);
    });
    this.growth.observe(this.card);
    this.pulling();
  }

  listen(target, type, listener, options) {
    target?.addEventListener(type, listener, { ...options, signal: this.listeners.signal });
  }

  setState(state) {
    this.state = state;
    this.dialog.classList.toggle('is-on', state === 'opening' || state === 'open');
    this.onStateChange(state);
  }

  destroy() {
    this.listeners.abort();
    this.growth.disconnect();
    if (this.dialog.open) this.dialog.close();
    this.cancelDeparture();
    this.settle();
    this.lift.getAnimations().forEach((animation) => animation.cancel());
    const opener = this.anchor?.button;
    if (opener) {
      delete opener.dataset.hpFrom;
      opener.classList.remove('hp-landed');
    }
    this.dialog.classList.remove('is-on');
  }

  pace(name) {
    return paceOf(this.dialog, `--hp-${name}`);
  }

  get radius() {
    return parseFloat(getComputedStyle(this.shadow).borderTopLeftRadius);
  }

  /* ---------------------------------------------- where the sheet rests */

  /** steady: it only grew or shrank, so it stays where it is as far as there is room, wherever its button is by now. */
  place(steady = false) {
    const vv = window.visualViewport;
    const css = getComputedStyle(this.dialog);
    const edge = (side) => parseFloat(css[`padding${side}`]);
    const screenW = document.documentElement.clientWidth;
    // What the keyboard leaves free (pinched in, the whole screen still counts)
    const free = !vv || vv.scale > 1.01 ? { y: 0, h: window.innerHeight } : { y: vv.offsetTop, h: vv.height };
    const typing = window.innerHeight - free.h > 120;
    const top = typing ? 8 : edge('Top');
    const bottom = typing ? 8 : edge('Bottom');
    const w = Math.min(
      parseFloat(css.getPropertyValue('--hp-width')),
      screenW * parseFloat(css.getPropertyValue('--hp-width-fraction')),
      screenW - edge('Left') - edge('Right'),
    );

    this.set({ w, 'max-h': free.h - top - bottom });
    if (w !== this.sheet?.w) this.onWidth?.();
    const h = this.card.offsetHeight;
    let x = (screenW - w) / 2;
    let y = free.y + free.h - bottom - h;
    if (steady && !this.stacked.matches) {
      x = this.sheet.x;
      y = Math.min(this.sheet.y, Math.max(free.y + top, y));
    } else if (this.wide && !this.stacked.matches) {
      // Right under the header, or as much higher as it needs
      y = clamp(y, free.y + top, free.y + parseFloat(css.getPropertyValue('--nav-h')) + 8);
    } else if (!this.stacked.matches) {
      // Over the words the button closes, its own button as near as it can be to the one you pressed
      const { button, column } = this.anchor;
      const from = rectOf(button);
      x = clamp(column ? rectOf(column).x : from.x + (from.w - w) / 2, edge('Left'), screenW - w - edge('Right'));
      const under = parseFloat(css.getPropertyValue('--nav-h')) + 8;
      const roof = free.y + (!typing && h <= free.h - under - bottom ? under : top);
      const footing = this.foot.offsetTop + 30;
      y = clamp(from.y + from.h / 2 - footing, roof, Math.max(roof, free.y + free.h - bottom - h));
    }
    x = Math.round(x);
    y = Math.round(y);
    this.set({ x, y, h });
    this.sheet = { x, y, w, h, r: this.radius };
    this.window.style.clipPath = outline(this.sheet);
  }

  set(values) {
    for (const [k, v] of Object.entries(values)) this.dialog.style.setProperty(`--hp-${k}`, `${v}px`);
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
    const animations = this.playing.map((a) => a.finished);
    if (this.state === 'closing') {
      animations.push(afterTransitions(this.air, (a) => a.transitionProperty === 'opacity'));
    }
    Promise.all(animations).then(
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
    return this.travel(this.anchor).flatMap(({ el: find, from, as }) => {
      const el = find();
      const a = from();
      if (!el || !a) return [];
      const b = rectOf(el);
      if (!b.w || !b.h) return [];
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
    const going = new Set(this.travel(this.anchor).map((t) => t.el()));
    return [...this.dialog.querySelectorAll('[data-rise]')].filter(
      (el) => el.offsetParent && getComputedStyle(el).visibility !== 'hidden' && !going.has(el),
    );
  }

  rising(lines, at) {
    const pace = this.pace('rise');
    const gap = this.pace('rise-gap').ms;
    return lines.flatMap((el, i) => {
      const from = at + i * gap;
      const drawn = [...el.querySelectorAll('.l-base'), ...(el.matches('[data-sheet-rule]') ? [el] : [])];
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

  /** Whether there is more on the sheet than its scroller shows. */
  get overfull() {
    return this.scroll.scrollHeight > this.scroll.clientHeight + 1;
  }

  /* While it moves, the scroller lets its travellers out, so it can't hold the scroll itself: what is
     scrolled out of sight is kept there. When none of them is in it, more than fits is simply left in
     the scroller, or it would lie under the foot */
  moving(on) {
    if (on === this.dialog.classList.contains('is-moving')) return;
    if (on && this.overfull && !this.travel(this.anchor).some((t) => this.scroll.contains(t.el()))) return;
    if (on) this.scrolled = this.scroll.scrollTop;
    this.dialog.classList.toggle('is-moving', on);
    this.bodyContent.style.translate = on && this.scrolled ? `0 ${-this.scrolled}px` : '';
    if (on) return;
    if (this.dialog.open) this.scroll.scrollTop = this.scrolled;
    this.scrolled = 0;
  }

  /* ---------------------------------------------- opening and closing */

  /** The button's own shape, where the paper comes from and goes back to. */
  get origin() {
    const r = rectOf(this.anchor.button);
    return { ...r, r: this.bare ? 4 : r.h / 2 };
  }

  open(anchor) {
    if (this.state === 'closing') return this.turn('opening');
    if (this.state !== 'closed' || !anchor) return;
    this.anchor = anchor;
    const { button, column, touch } = anchor;
    this.dialog.classList.toggle('hp--centred', !column);
    button.classList.remove('hp-landed');
    const byKeys = button.matches(':focus-visible');
    this.dialog.showModal();
    this.sheet = null;
    this.place();
    this.showChosen();

    // On touch the close control has focus until the visitor taps a field.
    const first = [...this.dialog.querySelectorAll('[data-first]')].find((el) => el.offsetParent && getComputedStyle(el).visibility === 'visible');
    if (first && !touch && matchMedia('(pointer: fine)').matches) first.focus({ preventScroll: true });
    else if (!byKeys) {
      // The dialog gave it the focus itself, and Safari rings it even after a mouse: given anew, without
      this.closeButton.blur();
      this.closeButton.focus({ preventScroll: true, focusVisible: false });
    }
    this.dialog.getBoundingClientRect(); // get the mist's closed style before transitioning
    this.setState('opening');

    if (still()) {
      const { ms, css } = this.pace('fade-in');
      this.play([{ el: this.lift, frames: [{ opacity: 0 }, { opacity: 1 }], ms, ease: css }], this.opened);
      return;
    }
    const pace = this.pace('open');
    const at = this.pace('rise-at').ms;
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
    button.dataset.hpFrom = '';
    this.play(parts, this.opened);
  }

  close() {
    if (this.state === 'opening') return this.turn('closing');
    if (this.state !== 'open') return;
    this.cancelDeparture();
    this.setState('closing');
    const focused = this.dialog.ownerDocument.activeElement;
    if (focused?.matches('input, textarea, select')) this.closeButton.focus({ preventScroll: true });

    if (still()) {
      this.clear();
      const { ms, css } = this.pace('fade-out');
      this.play([{ el: this.lift, frames: [{ opacity: 1 }, { opacity: 0 }], ms, ease: css }], this.closed);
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
    const faces = this.swapWords();
    if (!faces?.from || !faces.to) return [];
    const { from, to } = faces;
    const there = [{ opacity: 1 }, { opacity: 0, offset: 0.4 }, { opacity: 0 }];
    const here = [{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }];
    return [
      { el: from, frames: (home ? here : there).map((frame) => ({
        ...frame, visibility: 'visible', transform: 'none',
      })), at, ms: pace.ms },
      { el: to, frames: home ? there : here, at, ms: pace.ms },
    ];
  }

  /** Changed your mind halfway: the same movement, played back. */
  turn(state) {
    this.setState(state);
    this.playing.forEach((a) => a.reverse());
    this.then(state === 'opening' ? this.opened : this.closed);
  }

  opened() {
    this.settle();
    this.setState('open');
    this.refit();
  }

  closed() {
    // Dismiss the finished sheet before clearing the effects that hold its last frame.
    if (this.dialog.open) this.dialog.close();
    this.cancelDeparture();
    this.settle();
    const { button } = this.anchor;
    delete button.dataset.hpFrom;
    button.focus({ preventScroll: true });
    if (!still()) {
      button.classList.add('hp-landed');
      afterAnimations(button, (a) => a.animationName.startsWith('unfold-land')).then(() => {
        button.classList.remove('hp-landed');
      });
    }
    this.setState('closed');
    this.onClosed();
  }

  settle() {
    this.clear();
    this.moving(false);
    this.pulled = 0;
    this.lift.style.transform = '';
  }

  cancelDeparture() {
    this.departing?.forEach((a) => a.cancel());
    this.departing = null;
  }

  /* ---------------------------------------------- changing what is on the sheet */

  /**
   * Edits the contents and glides the paper to fit them. What stays (data-stay) travels with
   * it; lines that weren't there before rise in.
   * leaving: elements to fade out first. pace: 'glide' | 'nudge'.
   */
  async change(edit, { leaving = [], pace = 'glide' } = {}) {
    this.cancelDeparture();
    if (this.state === 'open' && leaving.length) {
      const faded = this.fading(leaving).map((p) =>
        p.el.animate(p.frames, { duration: p.ms, easing: p.ease, fill: 'forwards' }),
      );
      this.departing = faded;
      await Promise.allSettled(faded.map((a) => a.finished));
      if (this.departing !== faded) return false;
    }
    const before = this.state === 'open' && this.look();
    edit();
    this.cancelDeparture();
    if (before && this.state === 'open') {
      this.place();
      this.glide(before, pace);
    }
    return true;
  }

  /** The space for the sheet changed (the keyboard, the window), or its height: move to where it rests now. */
  refit(steady) {
    if (this.state !== 'open' || this.pulled) return;
    const was = this.sheet;
    const before = this.look();
    this.place(steady);
    const now = this.sheet;
    if (Math.abs(was.x - now.x) + Math.abs(was.y - now.y) + Math.abs(was.w - now.w) + Math.abs(was.h - now.h) < 1) return;
    this.glide(before, 'nudge');
    const field = document.activeElement?.closest?.('[data-sheet-field]');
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
    this.dialog.classList.toggle('is-gliding', !this.overfull);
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

  /** The scroller begins at its top, or, when what is chosen (data-in-sight) is further down, with that about a
      third down, beginning with a whole row. */
  showChosen() {
    this.scroll.scrollTop = 0; // not where it was left last time
    this.set({ scrolled: 0 });
    const chosen = this.scroll.querySelector('[data-in-sight]');
    if (!chosen) return;
    const a = rectOf(chosen);
    const b = rectOf(this.scroll);
    const css = getComputedStyle(this.scroll);
    const foot = b.y + b.h - parseFloat(css.paddingBottom);
    if (a.y + a.h <= foot) return;
    const to = Math.min(a.y - b.y - b.h / 3, this.scroll.scrollHeight - this.scroll.clientHeight);
    const above = b.y + parseFloat(css.scrollPaddingTop);
    const row = [...chosen.closest('ul').children].map((el) => rectOf(el).y - above).findLast((y) => y <= to);
    // …unless that would push the chosen one, near the list's end, under the foot
    this.scroll.scrollTop = row > 0 && a.y + a.h - row <= foot ? row : to;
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
    this.listen(head, 'pointerdown', (e) => {
      if (still() || e.pointerType === 'mouse' || !this.stacked.matches || this.state !== 'open' || e.target.closest('button, textarea, input, a')) return;
      start = { id: e.pointerId, y: e.clientY, t: e.timeStamp };
      head.setPointerCapture(e.pointerId);
    });
    this.listen(head, 'pointermove', (e) => {
      if (start?.id !== e.pointerId) return;
      const d = e.clientY - start.y;
      this.pulled = d > 0 ? d : d * 0.12; // upwards it only gives a little
      this.speed = (e.clientY - (this.lastY ?? start.y)) / Math.max(1, e.timeStamp - (this.lastT ?? start.t));
      this.lastY = e.clientY;
      this.lastT = e.timeStamp;
      lift.style.transform = `translateY(${this.pulled}px)`;
    });
    const letGo = (e) => {
      if (start?.id !== e.pointerId) return;
      start = null;
      this.lastY = this.lastT = undefined;
      if (e.type === 'pointerup' && (this.pulled > PULL_FAR || (this.pulled > 12 && this.speed > PULL_FAST))) return this.close();
      const pace = this.pace('nudge');
      lift.animate([{ transform: `translateY(${this.pulled}px)` }, { transform: 'none' }], {
        duration: still() ? 0 : pace.ms,
        easing: pace.css,
      });
      lift.style.transform = '';
      this.pulled = 0;
    };
    this.listen(head, 'pointerup', letGo);
    this.listen(head, 'pointercancel', letGo);
  }
}
