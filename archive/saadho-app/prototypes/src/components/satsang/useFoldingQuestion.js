import { createRef, useLayoutEffect, useMemo, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/motion.js';

const FIRST_ROWS = 4;
const LAST_ROWS = 7;
const names = ['write', 'text', 'asked', 'quote', 'line', 'rules', 'mirror', 'words'];

/** Browser measurements keep the rules and travelling words aligned with the textarea. */
export function useFoldingQuestion(sheetRef) {
  const refs = useMemo(() => Object.fromEntries(names.map((name) => [name, createRef()])), []);
  const flight = useRef(null);
  const turning = useRef(false);
  const parts = () => Object.fromEntries(names.map((name) => [name, refs[name].current]));
  useLayoutEffect(() => () => flight.current?.land(), []);

  function fit() {
    resizeRows(parts(), rowsNeeded(parts()));
    foldQuote(parts());
    fadeEdges(parts());
  }

  function onInput() {
    if (turning.current) return;
    flight.current?.land();
    const dom = parts();
    const rows = rowsNeeded(dom);
    if (rows !== currentRows(dom.write)) {
      sheetRef.current.change(() => resizeRows(dom, rows), { pace: 'nudge' });
    }
    fadeEdges(dom);
  }

  async function turn(folding, commit, details) {
    if (turning.current) return false;
    turning.current = true;
    fit();
    flight.current?.land();
    const dom = parts();
    const textBefore = dom.text.value;
    // Focus before the first await so iOS treats it as part of the Edit press.
    if (!folding) {
      dom.write.classList.add('is-turning');
      dom.text.focus({ preventScroll: true });
      dom.text.setSelectionRange(dom.text.value.length, dom.text.value.length);
      dom.text.scrollTop = dom.text.scrollHeight;
    }
    const sheet = sheetRef.current;
    const motion = fly(dom, folding, sheet.pace('glide'), () => {
      if (flight.current === motion) flight.current = null;
    });
    flight.current = motion;
    const others = folding ? dom.rules.children : details.querySelectorAll('[data-rise]');
    try {
      const changed = await sheet.change(() => {
        commit();
        if (textBefore === dom.text.value) {
          motion.go();
          fadeEdges(dom);
        } else {
          motion.land();
          fit();
        }
      }, { leaving: [...motion.leaving, ...others] });
      if (!changed) motion.land();
      return changed;
    } finally {
      turning.current = false;
    }
  }

  return {
    refs, fit, onInput, turn, turning,
    onScroll: () => fadeEdges(parts()),
    settle: () => flight.current?.land(),
  };
}

const currentRows = (write) => Number(write.style.getPropertyValue('--rows')) || FIRST_ROWS;

function rowsNeeded({ write, text }) {
  const row = parseFloat(getComputedStyle(write).getPropertyValue('--row'));
  const before = currentRows(write);
  write.style.setProperty('--rows', 0);
  const taken = Math.round(text.scrollHeight / row);
  write.style.setProperty('--rows', before);
  text.classList.toggle('is-long', taken > LAST_ROWS);
  return Math.min(LAST_ROWS, Math.max(FIRST_ROWS, taken));
}

function resizeRows({ write, rules }, rows) {
  write.style.setProperty('--rows', rows);
  [...rules.children].slice(rows - 1).forEach((rule) => rule.remove());
  for (let i = rules.childElementCount + 1; i < rows; i++) {
    const rule = document.createElement('i');
    rule.className = 'hp-rule';
    rule.dataset.rise = '';
    rule.dataset.sheetRule = '';
    rule.style.setProperty('--i', i);
    rules.append(rule);
  }
}

function fadeEdges({ text }) {
  const below = text.scrollHeight - text.clientHeight - text.scrollTop;
  text.style.setProperty('--above', text.scrollTop > 2 ? '26px' : '0px');
  text.style.setProperty('--below', below > 2 ? '26px' : '0px');
}

function foldQuote({ write, text, quote }) {
  const all = text.value.trim().replace(/\s+/g, ' ');
  const most = 2 * parseFloat(getComputedStyle(write).getPropertyValue('--row-asked'));
  const fits = (words, cut) => {
    quote.textContent = words;
    quote.classList.toggle('is-cut', cut);
    return quote.scrollHeight <= most + 1;
  };
  if (fits(all, false)) return;
  // Work in characters first, then stop at the last whole word where possible.
  const characters = Array.from(all);
  let lo = 0;
  let hi = characters.length;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (fits(characters.slice(0, mid).join(''), true)) lo = mid;
    else hi = mid;
  }
  const prefix = characters.slice(0, lo).join('');
  const whole = characters[lo] === ' ' ? prefix.length : prefix.lastIndexOf(' ');
  fits((whole > 0 ? prefix.slice(0, whole) : prefix).replace(/[\s,.;:–—-]+$/, ''), true);
}

function places(el, home) {
  const range = document.createRange();
  return [...el.textContent.matchAll(/\S+/g)].map(({ 0: word, index }) => {
    range.setStart(el.firstChild, index);
    range.setEnd(el.firstChild, index + word.length);
    // Safari can report an empty rectangle at a line wrap.
    const [rect, ...rest] = [...range.getClientRects()].filter((r) => r.width > 0);
    if (!rect) return null;
    return {
      word, x: rect.left - home.left, y: rect.top - home.top, h: rect.height,
      broken: rest.some((r) => r.top > rect.top + rect.height / 2),
    };
  });
}

function pagePlaces({ mirror, text }, home) {
  mirror.textContent = text.value;
  mirror.style.top = `${-text.scrollTop}px`;
  return places(mirror, home).map((p) => {
    const middle = p && p.y + p.h / 2;
    return middle > 0 && middle < text.offsetHeight ? p : null;
  });
}

/** Words near their next position move with the paper. The rest take turns fading. */
function fly(dom, folding, pace, onLand) {
  const { write, text, asked, quote, line, words } = dom;
  const [goes, comes] = folding ? [text, asked] : [asked, text];
  const home = write.getBoundingClientRect();
  const shapes = [pagePlaces(dom, home), places(quote, home)];
  const [from, to] = folding ? shapes : shapes.reverse();
  const redrawn = quote.offsetHeight > 1.5 * parseFloat(getComputedStyle(write).getPropertyValue('--row-asked'));
  const moveWords = !prefersReducedMotion() && !shapes.flat().some((p) => p?.broken);
  const travelling = [];
  const leaving = [];
  const arriving = [];
  const word = (p) => {
    const el = document.createElement('span');
    el.textContent = p.word;
    el.style.cssText = `left:${p.x}px;top:${p.y}px;line-height:${p.h}px`;
    words.append(el);
    return el;
  };

  if (moveWords) {
    for (let i = 0; i < Math.max(from.length, to.length); i++) {
      const [a, b] = [from[i], to[i]];
      if (a && b && Math.abs(b.x - a.x) < 96) {
        travelling.push({ el: word({ ...a, word: b.word }), x: b.x - a.x, y: b.y - a.y });
      } else {
        if (a) leaving.push(word(a));
        if (b) arriving.push(word(b));
      }
    }
  }

  const playing = [comes, ...arriving].map((el) => el.animate({ opacity: [0, 0] }, { duration: 1, fill: 'both' }));
  words.dataset.rise = '';
  write.classList.add('is-turning');
  write.classList.toggle('is-flying', moveWords);
  let landed = false;

  function land() {
    if (landed) return;
    landed = true;
    delete words.dataset.rise;
    words.replaceChildren();
    write.classList.remove('is-turning', 'is-flying');
    playing.forEach((a) => a.cancel());
    onLand();
  }

  return {
    leaving: [goes, ...leaving, ...(redrawn ? [line] : [])],
    go() {
      if (landed) return;
      write.classList.remove('is-turning');
      leaving.forEach((el) => el.remove());
      const play = (el, frames, timing) => {
        playing.push(el.animate(frames, { duration: pace.ms, easing: pace.css, fill: 'both', ...timing }));
      };
      for (const { el, x, y } of travelling) play(el, { transform: ['none', `translate(${x}px, ${y}px)`] });
      for (const el of [comes, ...arriving]) play(el, { opacity: [0, 1] }, { delay: 180, duration: pace.ms - 180 });
      if (redrawn) {
        const frames = prefersReducedMotion()
          ? { opacity: [0, 1] }
          : { clipPath: ['inset(-12px 100% -12px 0)', 'inset(-12px 0 -12px 0)'] };
        play(line, frames, { delay: 120 });
      }
      Promise.allSettled(playing.map((a) => a.finished)).then(land);
    },
    land,
  };
}
