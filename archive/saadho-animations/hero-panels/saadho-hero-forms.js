/*!
 * What the hero's two panels ask, and what happens with the answers. How they move is
 * saadho-hero-panels.js. Saadho. Vanilla JS, no dependencies.
 *
 *   Join on Sunday   name, email, WhatsApp, city, country → the link to the WhatsApp group.
 *                    Opened again after that, it shows the link straight away.
 *   Ask Gurudev      the question first, on its own. Then it folds to a line or two, with the
 *                    same details below it; Edit opens it again.
 *
 * Details given in one panel are already filled in in the other.
 */
(function () {
  'use strict';

  /* Prototype: replace these two when the panels go live.
     GROUP_LINK  the invite link of the Saadho Satsang WhatsApp group
     send()      posts the answers; here it only waits a moment, and nothing leaves the page */
  const GROUP_LINK = 'https://chat.whatsapp.com/group-invite-goes-here';
  const send = (kind, answers) => new Promise((done) => setTimeout(done, 1500, { kind, answers }));

  /* ------------------------------------------------------------------ countries */

  const DIAL = Object.fromEntries(
    (
      'AF93 AL355 DZ213 AD376 AO244 AG1 AR54 AM374 AU61 AT43 AZ994 BS1 BH973 BD880 BB1 BY375 BE32 BZ501 BJ229 BT975 ' +
      'BO591 BA387 BW267 BR55 BN673 BG359 BF226 BI257 KH855 CM237 CA1 CV238 CF236 TD235 CL56 CN86 CO57 KM269 CG242 CD243 ' +
      'CR506 CI225 HR385 CU53 CY357 CZ420 DK45 DJ253 DM1 DO1 EC593 EG20 SV503 GQ240 ER291 EE372 SZ268 ET251 FJ679 FI358 ' +
      'FR33 GA241 GM220 GE995 DE49 GH233 GR30 GD1 GT502 GN224 GW245 GY592 HT509 HN504 HK852 HU36 IS354 IN91 ID62 IR98 ' +
      'IQ964 IE353 IL972 IT39 JM1 JP81 JO962 KZ7 KE254 KI686 KW965 KG996 LA856 LV371 LB961 LS266 LR231 LY218 LI423 LT370 ' +
      'LU352 MO853 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MR222 MU230 MX52 FM691 MD373 MC377 MN976 ME382 MA212 MZ258 ' +
      'MM95 NA264 NR674 NP977 NL31 NZ64 NI505 NE227 NG234 KP850 MK389 NO47 OM968 PK92 PW680 PS970 PA507 PG675 PY595 PE51 ' +
      'PH63 PL48 PT351 PR1 QA974 RE262 RO40 RU7 RW250 KN1 LC1 VC1 WS685 SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 ' +
      'SK421 SI386 SB677 SO252 ZA27 KR82 SS211 ES34 LK94 SD249 SR597 SE46 CH41 SY963 TW886 TJ992 TZ255 TH66 TL670 TG228 ' +
      'TO676 TT1 TN216 TR90 TM993 TV688 UG256 UA380 AE971 GB44 US1 UY598 UZ998 VU678 VA379 VE58 VN84 YE967 ZM260 ZW263'
    )
      .split(' ')
      .map((c) => [c.slice(0, 2), c.slice(2)]),
  );
  const names = new Intl.DisplayNames(['en'], { type: 'region' });
  const COUNTRIES = Object.keys(DIAL)
    .map((iso) => ({ iso, name: names.of(iso), dial: DIAL[iso] }))
    .sort((a, b) => a.name.localeCompare(b.name));
  // Several countries share a code; a typed +1 or +7 means the larger one
  const MAIN = { 1: 'US', 7: 'RU' };

  /** Where someone most likely is: India by its clock, otherwise by the browser's language. */
  function likelyCountry() {
    try {
      if (/^Asia\/(Kolkata|Calcutta)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) return 'IN';
      const { region } = new Intl.Locale(navigator.language);
      if (DIAL[region]) return region;
    } catch {
      /* then they choose */
    }
    return '';
  }

  /* ------------------------------------------------------------------ the next Satsang
     Sundays, 8:00 to 9:00 AM IST; Hindi on the 1st and 3rd, English on the 2nd and 4th
     (the app: src/lib/satsang.js) */

  function nextSatsang(now = new Date()) {
    const IST = 330 * 60e3;
    const d = new Date(now.getTime() + IST);
    let day = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + ((7 - d.getUTCDay()) % 7));
    if (now.getTime() >= day + 9 * 3600e3 - IST) day += 7 * 864e5;
    const week = Math.ceil(new Date(day).getUTCDate() / 7);
    return {
      day: new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' }).format(day),
      language: { 1: 'Hindi', 2: 'English', 3: 'Hindi', 4: 'English' }[week],
    };
  }

  /* ------------------------------------------------------------------ the details */

  const line = document.getElementById('ink-line').innerHTML;
  const chevron = '<svg class="hp-field__chevron" viewBox="0 0 11 7" aria-hidden="true"><path d="M1 1.2Q3.4 3.4 5.5 5.4Q7.8 3 10 1.2"/></svg>';

  const field = (id, key, label, control, half) => `
    <div class="hp-field${half ? ' hp-field--half' : ''}" data-field="${key}" data-rise>
      <div class="hp-field__top">
        <label for="${id}-${key}">${label}</label>
        <span class="hp-field__error" id="${id}-${key}-error" aria-live="polite"></span>
      </div>
      <div class="hp-field__row">${control}${line}</div>
    </div>`;

  const details = (id) => {
    const first = id === 'join' ? ' data-first' : ''; // where writing begins
    const input = (key, attrs) =>
      `<input id="${id}-${key}" name="${key}"${key === 'name' ? first : ''} aria-describedby="${id}-${key}-error" aria-required="true" ${attrs}>`;
    return (
      field(id, 'name', 'Name', input('name', 'autocomplete="name" autocapitalize="words" enterkeyhint="next"')) +
      field(id, 'email', 'Email', input('email', 'type="email" inputmode="email" autocomplete="email" enterkeyhint="next"')) +
      field(
        id,
        'phone',
        'WhatsApp number',
        `<span class="hp-dial"><span data-dial aria-hidden="true">+</span>${chevron}
          <select name="dial" aria-label="Country code">${COUNTRIES.map((c) => `<option value="${c.iso}">${c.name} +${c.dial}</option>`).join('')}</select>
        </span>` + input('phone', 'type="tel" inputmode="tel" autocomplete="tel-national" enterkeyhint="next"'),
      ) +
      field(id, 'city', 'City', input('city', 'autocomplete="address-level2" autocapitalize="words" enterkeyhint="done"'), true) +
      field(
        id,
        'country',
        'Country',
        `<select id="${id}-country" name="country" autocomplete="country" aria-describedby="${id}-country-error" aria-required="true">
          <option value="" hidden></option>${COUNTRIES.map((c) => `<option value="${c.iso}">${c.name}</option>`).join('')}
        </select>${chevron}`,
        true,
      )
    );
  };

  /** What is still missing, in a few kind words; nothing when it's fine. */
  const CHECKS = {
    name: (v) => (v.trim() ? '' : 'Please add your name'),
    email: (v) => (!v.trim() ? 'Please add your email' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please check your email'),
    phone(v, form) {
      const n = v.replace(/\D/g, '');
      if (!n) return 'Please add your number';
      const fits = form.dial.value === 'IN' ? /^[6-9]\d{9}$/.test(n) : n.length >= 6 && n.length <= 13;
      return fits ? '' : 'Please check your number';
    },
    city: (v) => (v.trim() ? '' : 'Please add'),
    country: (v) => (v ? '' : 'Please choose'),
  };

  // Shared by both panels while the page is open; never stored
  const given = { country: likelyCountry() };
  given.dial = given.country || 'IN';

  function detailsOf(form) {
    const wrap = (key) => form.querySelector(`[data-field="${key}"]`);
    let ownDial = false; // chosen by hand, so the country no longer sets it

    const showDial = () => (form.querySelector('[data-dial]').textContent = `+${DIAL[form.dial.value]}`);
    const check = (key) => {
      const says = CHECKS[key](form[key].value, form);
      const el = wrap(key);
      // The last words stay while they fade
      if (says) el.querySelector('.hp-field__error').textContent = says;
      el.classList.toggle('is-wrong', Boolean(says));
      form[key].setAttribute('aria-invalid', String(Boolean(says)));
      return !says;
    };

    /** "+44 7700 900123", "0091 98…" or an Indian 098…: the code goes where codes go. */
    const tidyPhone = () => {
      let v = form.phone.value.trim().replace(/^00/, '+');
      if (v.startsWith('+')) {
        const n = v.slice(1).replace(/\D/g, '');
        const code = [3, 2, 1].map((k) => n.slice(0, k)).find((c) => Object.values(DIAL).includes(c));
        if (code) {
          if (DIAL[form.dial.value] !== code) form.dial.value = MAIN[code] ?? COUNTRIES.find((c) => c.dial === code).iso;
          ownDial = true;
          // Take the code's digits off the front, and keep the rest as it was typed
          v = v.replace(new RegExp(`^\\+${[...code].join('\\D*')}\\D*`), '');
          showDial();
        }
      }
      if (form.dial.value === 'IN') {
        v = v.replace(/\D/g, '').replace(/^0(?=\d{10}$)/, '');
        if (v.length === 12 && v.startsWith('91')) v = v.slice(2);
        if (v.length === 10) v = `${v.slice(0, 5)} ${v.slice(5)}`;
      }
      form.phone.value = v;
    };

    form.addEventListener('input', (e) => {
      const key = e.target.name;
      if (key === 'country' && !ownDial) form.dial.value = form.country.value;
      if (key === 'dial') ownDial = true;
      showDial();
      if (key in CHECKS) given[key] = e.target.value;
      given.dial = form.dial.value;
      // Once something has been pointed out, it clears the moment it's right
      const at = key === 'dial' ? 'phone' : key;
      if (wrap(at)?.classList.contains('is-wrong')) check(at);
    });
    form.phone.addEventListener('blur', () => {
      tidyPhone();
      given.phone = form.phone.value;
      given.dial = form.dial.value;
    });

    return {
      fill() {
        for (const key of ['dial', ...Object.keys(CHECKS)]) if (given[key]) form[key].value = given[key];
        showDial();
      },
      /** Points out everything missing and goes to the first; true when all is well. */
      check() {
        tidyPhone();
        const wrong = Object.keys(CHECKS).filter((key) => !check(key));
        if (wrong.length) form[wrong[0]].focus();
        return !wrong.length;
      },
      answers: () => ({
        ...Object.fromEntries(Object.keys(CHECKS).map((key) => [key, form[key].value.trim()])),
        phone: `+${DIAL[form.dial.value]} ${form.phone.value}`,
      }),
    };
  }

  /** Turns the pill to one of its faces. */
  function face(pill, name) {
    pill.querySelectorAll('.hp-face').forEach((f) => f.classList.toggle('is-on', f.dataset.face === name));
  }

  async function sending(pill, kind, answers) {
    const was = pill.querySelector('.hp-face.is-on').dataset.face;
    face(pill, 'wave');
    pill.setAttribute('aria-disabled', 'true');
    pill.setAttribute('aria-label', 'Sending');
    try {
      return await send(kind, answers);
    } catch (err) {
      face(pill, was);
      throw err;
    } finally {
      pill.removeAttribute('aria-disabled');
      pill.removeAttribute('aria-label');
    }
  }

  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rect = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  };
  const common = { column: document.querySelector('.hero__copy'), header: document.querySelector('.site-header') };

  /* ------------------------------------------------------------------ Join on Sunday */

  function joinPanel() {
    const dialog = document.getElementById('join-panel');
    const opener = document.getElementById('join-button');
    const $ = (s) => dialog.querySelector(s);
    const form = $('form');
    form.querySelector('[data-details]').innerHTML = details('join');
    const person = detailsOf(form);
    const pill = $('button.hp-pill');
    const link = $('a.hp-pill');

    const next = nextSatsang();
    const when = `${next.day}, 8:00 AM IST${next.language ? ` · ${next.language}` : ''}`;
    dialog.querySelectorAll('[data-when]').forEach((el) => (el.textContent = when));
    link.href = GROUP_LINK;
    $('.hp-link span').textContent = GROUP_LINK.replace('https://', '');

    const panel = new HeroPanel(dialog, {
      ...common,
      opener,
      travel: [{ el: () => (link.hidden ? pill : link), from: () => rect(opener), as: 'widen' }],
      onOpen: person.fill,
    });

    const done = () => {
      dialog.querySelectorAll('[data-asking]').forEach((el) => (el.hidden = true));
      $('.hp-done').hidden = false;
      pill.hidden = true;
      link.hidden = false;
      dialog.setAttribute('aria-labelledby', 'join-done');
      $('.emblem').classList.add('is-drawn');
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (pill.getAttribute('aria-disabled') || !person.check()) return;
      form.inert = true; // the answers rest while they are sent
      try {
        await sending(pill, 'join', person.answers());
      } finally {
        form.inert = false;
      }
      await panel.change(done, { leaving: panel.lines });
      // The same pill, with its last words: the way into the group
      face(link, 'group');
      $('#join-done').focus({ preventScroll: true });
    });

    const copy = $('.hp-link button');
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(GROUP_LINK);
        copy.textContent = 'Copied';
      } catch {
        // Not allowed here: select it instead, ready to copy
        getSelection().selectAllChildren($('.hp-link span'));
      }
      setTimeout(() => (copy.textContent = 'Copy link'), 2400);
    });
    return { panel, form, person, done: () => (done(), face(link, 'group')) };
  }

  /* ------------------------------------------------------------------ Ask Gurudev */

  function askPanel() {
    const dialog = document.getElementById('ask-panel');
    const opener = document.getElementById('ask-button');
    const $ = (s) => dialog.querySelector(s);
    const form = $('form');
    const more = form.querySelector('[data-details]');
    more.innerHTML = details('ask');
    const person = detailsOf(form);
    const pill = $('.hp-pill');
    const write = $('.hp-write');
    const text = form.question;
    const asked = $('.hp-asked'); // the question, folded
    const quote = $('.hp-asked__text');
    const FIRST_ROWS = 4; // an open page to begin with…
    const MOST_ROWS = 7; // …and how far it grows
    let step = 'question'; // question | details | done

    const panel = new HeroPanel(dialog, {
      ...common,
      opener,
      bare: true,
      travel: [
        { el: () => (step === 'done' ? null : $('.hp__title')), from: () => rect(opener.querySelector('.btn__label')), as: 'move' },
        { el: () => (step === 'done' ? null : write.querySelector('.hp-line')), from: () => rect(opener.querySelector('.ink-line')), as: 'stretch' },
      ],
      onOpen: person.fill,
      onWidth: () => step !== 'done' && fit(),
      onClosed() {
        if (step !== 'done') return; // a question half written waits for you
        form.reset();
        show('question');
      },
    });

    const rowsNow = () => Number(write.style.getPropertyValue('--rows'));

    /** How many lines the question needs. */
    function rowsNeeded() {
      const row = parseFloat(getComputedStyle(write).getPropertyValue('--row'));
      const now = rowsNow();
      write.style.setProperty('--rows', 0);
      const taken = Math.round(text.scrollHeight / row);
      write.style.setProperty('--rows', now);
      text.classList.toggle('is-long', taken > MOST_ROWS);
      return Math.min(MOST_ROWS, Math.max(FIRST_ROWS, taken));
    }

    /** Makes room for n lines, with the rules to write them on (the first is the line itself). */
    function setRows(n) {
      write.style.setProperty('--rows', n);
      const rules = [...write.querySelectorAll('.hp-rule')];
      rules.slice(n - 1).forEach((r) => r.remove());
      for (let i = rules.length + 1; i < n; i++) {
        const rule = document.createElement('i');
        rule.className = 'hp-rule';
        rule.dataset.rise = '';
        rule.style.setProperty('--i', i);
        write.append(rule);
      }
    }

    /** The question in two lines at most: blank lines closed up, cut after a whole word. */
    function fold() {
      const all = text.value.trim().replace(/\s+/g, ' ');
      const most = 2 * parseFloat(getComputedStyle(write).getPropertyValue('--row-asked'));
      const fits = (words, cut) => {
        quote.textContent = words;
        quote.classList.toggle('is-cut', cut);
        return quote.scrollHeight <= most + 1;
      };
      if (fits(all, false)) return;
      let lo = 0;
      let hi = all.length;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (fits(all.slice(0, mid), true)) lo = mid;
        else hi = mid;
      }
      const whole = all[lo] === ' ' ? lo : all.lastIndexOf(' ', lo);
      fits(all.slice(0, whole > 0 ? whole : lo).replace(/[\s,.;:–—-]+$/, ''), true);
    }

    /** Both of the question's shapes, for the width there is now. */
    function fit() {
      setRows(rowsNeeded());
      fold();
      edges();
    }

    /** Where a long question goes on, above or below what is seen of it. */
    function edges() {
      const below = text.scrollHeight - text.clientHeight - text.scrollTop;
      text.style.setProperty('--above', text.scrollTop > 2 ? '26px' : '0px');
      text.style.setProperty('--below', below > 2 ? '26px' : '0px');
    }

    /** Each word's place, measured from the question's corner. */
    function places(el) {
      const home = write.getBoundingClientRect();
      const range = document.createRange();
      return [...el.textContent.matchAll(/\S+/g)].map(({ 0: word, index }) => {
        range.setStart(el.firstChild, index);
        range.setEnd(el.firstChild, index + word.length);
        // Safari also counts an empty place at the end of the line before
        const [r, ...rest] = [...range.getClientRects()].filter((q) => q.width > 0);
        return { word, x: r.left - home.left, y: r.top - home.top, h: r.height, broken: rest.some((q) => q.top > r.top + r.height / 2) };
      });
    }

    /** The same on the ruled page (a textarea won't say, so a copy of it does); null: scrolled out of sight. */
    function placesOnPage() {
      const mirror = document.createElement('div');
      mirror.className = 'hp-write__mirror';
      mirror.textContent = text.value;
      mirror.style.top = `${-text.scrollTop}px`;
      write.append(mirror);
      const all = places(mirror);
      mirror.remove();
      return all.map((p) => (p.y + p.h / 2 > 0 && p.y + p.h / 2 < text.offsetHeight ? p : null));
    }

    let flight = null;

    /**
     * The question between its page and its fold: the words that keep their place in a line
     * travel, the others fade (a word crossing to another line would run over its neighbours).
     * Returns what leaves first, and go() for when the sheet has changed.
     */
    function fly(folding) {
      flight?.land();
      const line = write.querySelector('.hp-line');
      // On a second line of words the ink line would be drawn through them: it goes, and is drawn anew
      const redrawn = quote.offsetHeight > 1.5 * parseFloat(getComputedStyle(write).getPropertyValue('--row-asked'));
      const [goes, comes] = folding ? [text, asked] : [asked, text];
      const shapes = [placesOnPage(), places(quote)];
      const [from, to] = folding ? shapes : shapes.reverse();
      const layer = document.createElement('div');
      layer.className = 'hp-write__words';
      layer.dataset.rise = ''; // it leaves with the other lines, should the panel close
      layer.setAttribute('aria-hidden', 'true');
      const word = (p) => {
        const el = document.createElement('span');
        el.textContent = p.word;
        el.style.cssText = `left:${p.x}px;top:${p.y}px;line-height:${p.h}px`;
        layer.append(el);
        return el;
      };
      const travelling = [];
      const leaving = [];
      const arriving = [];
      // A word too long for a line can't travel in one piece: then the two only take turns
      const calm = still() || shapes.flat().some((p) => p?.broken);
      if (!calm) {
        const NEAR = 96; // px sideways: about the longest word that moved up or down a line
        for (let i = 0; i < Math.max(from.length, to.length); i++) {
          const [p, q] = [from[i], to[i]];
          if (p && q && Math.abs(q.x - p.x) < NEAR) travelling.push({ el: word({ ...p, word: q.word }), by: [q.x - p.x, q.y - p.y] });
          else {
            if (p) leaving.push(word(p));
            if (q) arriving.push(word(q));
          }
        }
      }
      const playing = [comes, ...arriving].map((el) => el.animate({ opacity: [0, 0] }, { duration: 1, fill: 'both' }));
      write.append(layer);
      write.classList.add('is-turning');
      write.classList.toggle('is-flying', !calm);

      const now = {
        leaving: [goes, ...leaving, ...(redrawn ? [line] : [])],
        go() {
          write.classList.remove('is-turning');
          leaving.forEach((el) => el.remove());
          if (flight !== now) return;
          const { ms, css } = panel.pace('glide');
          const play = (el, frames, timing) =>
            playing.push(el.animate(frames, { duration: ms, easing: css, fill: 'both', ...timing }));
          for (const { el, by } of travelling) play(el, { transform: ['none', `translate(${by[0]}px, ${by[1]}px)`] });
          for (const el of [comes, ...arriving]) play(el, { opacity: [0, 1] }, { delay: 180, duration: ms - 180, easing: 'ease' });
          if (redrawn) play(line, still() ? { opacity: [0, 1] } : { clipPath: ['inset(-12px 100% -12px 0)', 'inset(-12px 0 -12px 0)'] }, { delay: 120 });
          Promise.allSettled(playing.map((a) => a.finished)).then(() => flight === now && now.land());
        },
        land() {
          flight = null;
          layer.remove();
          write.classList.remove('is-turning', 'is-flying');
          playing.forEach((a) => a.cancel());
        },
      };
      return (flight = now);
    }

    let turning = false;

    /** From the question to the details, or back to it. */
    async function turn(next) {
      if (turning) return;
      turning = true;
      const folding = next === 'details';
      fit();
      if (!folding) {
        // Now, within the press itself: later, a phone would not bring its keyboard
        write.classList.add('is-turning');
        text.focus({ preventScroll: true });
        text.setSelectionRange(text.value.length, text.value.length);
        text.scrollTop = text.scrollHeight;
      }
      const words = fly(folding);
      const others = folding ? write.querySelectorAll('.hp-rule') : more.querySelectorAll('[data-rise]');
      await panel.change(
        () => {
          show(next);
          words.go();
        },
        { leaving: [...words.leaving, ...others] },
      );
      turning = false;
    }

    function show(next) {
      step = next;
      write.hidden = next === 'done';
      write.classList.toggle('is-folded', next === 'details');
      more.hidden = next !== 'details';
      $('.hp-done').hidden = next !== 'done';
      $('.hp__head .hp__title').hidden = next === 'done';
      $('.emblem').classList.toggle('is-drawn', next === 'done');
      dialog.setAttribute('aria-labelledby', next === 'done' ? 'ask-done' : 'ask-title');
      face(pill, { question: 'next', details: 'send', done: 'close' }[next]);
      if (next !== 'done') fit();
    }

    asked.addEventListener('click', () => turn('question'));
    text.addEventListener('scroll', edges);
    text.addEventListener('input', () => {
      flight?.land(); // already writing: the words are where they belong
      if (text.value.trim()) write.classList.remove('is-wrong');
      if (step !== 'question') return;
      // The paper makes room as a new line begins
      const n = rowsNeeded();
      if (n !== rowsNow()) panel.change(() => setRows(n), { pace: 'nudge' });
      edges();
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (pill.getAttribute('aria-disabled')) return;
      if (step === 'done') return panel.close();
      const written = Boolean(text.value.trim());
      write.classList.toggle('is-wrong', !written);
      text.setAttribute('aria-invalid', String(!written));
      if (!written) return text.focus();
      if (step === 'question') {
        text.blur();
        await turn('details');
        if (matchMedia('(pointer: fine)').matches) form.name.focus({ preventScroll: true });
        return;
      }
      if (!person.check()) return;
      form.inert = true;
      try {
        await sending(pill, 'ask', { question: text.value.trim(), ...person.answers() });
      } finally {
        form.inert = false;
      }
      // The question rises off the page, like the drop from the open heart
      const lifting = asked.animate(
        [{}, { opacity: 0, filter: 'blur(6px)', translate: `0 ${still() ? 0 : -18}px` }],
        { duration: 620, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' },
      );
      await lifting.finished;
      await panel.change(() => show('done'), {
        leaving: [...new Set([...panel.lines, $('.hp__title'), write])].filter((el) => el !== asked),
      });
      lifting.cancel();
      $('#ask-done').focus({ preventScroll: true });
    });

    show('question');
    return { panel, form, person, show };
  }

  window.heroForms = { join: joinPanel(), ask: askPanel() };
})();
