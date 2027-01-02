/*
  Ash on stone, drawn: a full moon rubbed on, three fingers that go through it once, and what they leave. One sum says at every moment how much ash lies at every place
  (`ashAt`), and one way of looking turns that into powder on this stone (`powder`): so the moon, what is pushed along and the lines are one matter.

  What is known beforehand comes from paint/ash.py: how much ash lies where before and after (one picture, the moon over the lines), and hand.json: each finger's way and how much it
  has before it at every place. Lengths are in widths of the moon; the moon stands in 0..1, 0..1.
*/

/** How many seconds the hand takes, from the moment it is laid on until the last finger has lifted; what falls needs a little longer. */
export const HAND_TAKES = 6.2;
export const ALL_OVER = HAND_TAKES + 2.6;

/** How far the hand has come at each tenth of its time: gently on, slow and heavy through the moon, then freer, and out. */
const GOES = [0, 0.028, 0.092, 0.18, 0.278, 0.39, 0.52, 0.665, 0.81, 0.93, 1];
/** Each finger is a little behind or before the others, s. */
const LAGS = [0.1, 0, 0.17];
const STEPS = 32;
/** What falls has come to rest by here, in moons from the moon's top: the words begin below it. */
const LEDGE = 1.2;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** A smooth line through GOES (Catmull-Rom). */
function goneAt(share) {
  const x = clamp(share) * (GOES.length - 1);
  const i = Math.min(GOES.length - 2, Math.floor(x));
  const f = x - i;
  const [a, b, c, d] = [GOES[i - 1] ?? -GOES[1], GOES[i], GOES[i + 1], GOES[i + 2] ?? 1];
  return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
}
/** …and when it was at a share of its way, in shares of its time. */
const WHEN = Array.from({ length: STEPS + 1 }, (_, i) => {
  let [lo, hi] = [0, 1];
  for (let n = 0; n < 20; n++) {
    const mid = (lo + hi) / 2;
    if (goneAt(mid) < i / STEPS) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
});

const NOISE = `
float lot(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float soft(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(lot(i), lot(i + vec2(1., 0.)), f.x), mix(lot(i + vec2(0., 1.)), lot(i + 1.), f.x), f.y);
}`;

const HAND = `
uniform vec4 finger[3];   // from, to, the height of its way, half its breadth
uniform vec2 bend;        // the arch of its way, and how it rises
uniform float when[${STEPS + 1}];
uniform float takes;
uniform vec3 lag;

// The middle of a finger's way (paint/ash.py has the same line)
float way(int k, float x) {
  vec4 f = finger[k];
  float m = (x - f.x) / (f.y - f.x), n = 2. * m - 1.;
  return f.z + bend.y * (x - .5) - bend.x * (1. + .35 * (float(k) - 1.)) * (1. - n * n) + .012 * sin(5.1 * m + 2.1 * float(k));
}
// Half its breadth there
float broad(int k, float x) {
  float m = clamp((x - finger[k].x) / (finger[k].y - finger[k].x), 0., 1.);
  return finger[k].w * (.86 + .14 * smoothstep(0., .22, m)) * (1. - .34 * smoothstep(.42, 1., m));
}
// The moment at which a finger is at x
float momentAt(int k, float x) {
  float s = clamp((x - finger[k].x) / (finger[k].y - finger[k].x), 0., 1.) * ${STEPS}.;
  int i = int(min(floor(s), ${STEPS - 1}.));
  return mix(when[i], when[i + 1], s - float(i)) * takes + lag[k];
}`;

const SHEET = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0., 1.); }`;

const POWDER = `#version 300 es
precision highp float;
precision highp int;
out vec4 colour;
uniform sampler2D ash, grain, wall;
uniform vec2 size;       // the canvas, css px
uniform float sharp;     // its points to a css px
uniform vec3 moon;       // where the moon's box begins on it, and how wide the moon is, css px
uniform vec4 box;        // what the picture of the ash shows, in moons
uniform vec4 stone;      // where the canvas begins on the stone (from its middle, from its top), the grain's tile, the wall's width, css px
uniform float time;      // s since the hand was laid on; below 0, before
uniform vec3 front;      // where each finger is
uniform vec3 load;       // how much it has before it
uniform vec3 press;      // and how hard it presses
uniform float light;
${NOISE}
${HAND}

float picture(vec2 p, float which) {
  vec2 u = (p - box.xy) / (box.zw - box.xy);
  if (u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1.) return 0.;
  return textureLod(ash, vec2(u.x, (clamp(u.y, .002, .998) + which) * .5), 0.).r;
}

// How much ash lies here now. px: css px, for what is as small as grains
float ashAt(vec2 p, vec2 px) {
  if (time < 0.) return picture(p, 0.);
  float was = picture(p, 0.), stays = picture(p, 1.);
  float lumps = soft(px / 5.) * .6 + soft(px / 2.2) * .4;
  float amount = was;
  // Which finger comes nearest, and how far from its middle this is
  int k = 0;
  float v = 99., all = 0., edge = 0., moment = 0.;
  for (int n = 0; n < 3; n++) {
    float w = (p.y - way(n, p.x)) / broad(n, p.x);
    if (abs(w) < abs(v)) { v = w; k = n; }
    // Between two of them it goes over from the one's time to the other's
    float its = exp(-7. * min(abs(w), 9.)) + 1e-9;
    all += its;
    edge += its * front[n];
    moment += its * momentAt(n, p.x);
  }
  // A fingertip's front is round
  float tip = edge / all - .055 * min(v * v, 1.6) + (lumps - .5) * .016;
  float ahead = p.x - tip;
  float under = smoothstep(1.16, .98, abs(v) + (lumps - .5) * .12);
  float since = time - moment / all - .05;
  // Behind it lies what it leaves: at once, a little thicker until it has settled
  float passed = smoothstep(.004, -.022, ahead);
  float fresh = stays * (1. + .22 * exp(-max(since, 0.) * 2.2) * (lumps + .4));
  // Between the fingers the ash is only pushed aside. It holds for a moment, then it goes, here sooner, there later, and runs down
  float column = .6 * soft(vec2(px.x / 5.5 + .7 * soft(px / 11.), px.y / 60.)) + .4 * soft(vec2(px.x / 2.1 + soft(px / 7.), px.y / 30.));
  float late = .04 + .34 * column + .5 * soft(px / 30. + 7.);
  float gone = smoothstep(0., .42, since - late);
  float down = max(0., since - .04 - .34 * column - .18);
  float between = mix(was * (1. - .2 * smoothstep(0., .2, since)), stays, gone);
  // In threads: what has let go higher up comes by here
  float run = 0.;
  if (down > 0. && down < 2.4 && p.x > -.05 && p.x < 1.05) {
    float fell = .08 * down + .42 * down * down;
    for (int n = 0; n < 6; n++) {
      float from = p.y - fell * (float(n) + lot(floor(px * 1.5) + 31.)) / 6.;
      float pushed = 9.;
      for (int f = 0; f < 3; f++) pushed = min(pushed, abs(from - way(f, p.x)) / broad(f, p.x));
      run += picture(vec2(p.x, from), 0.) * smoothstep(1., 1.15, pushed);
    }
    run *= smoothstep(${LEDGE.toFixed(2)}, ${(LEDGE - 0.14).toFixed(2)}, p.y);
    run *= smoothstep(.30, .85, column) * (.25 + .9 * lumps) * smoothstep(0., .25, down) * exp(-down * 1.7) * .30;
  }
  between = max(between, run);
  float after = mix(between, max(fresh, fresh * .7 + run * .5), under);
  amount = mix(was, after, passed);
  // What it pushes before it: a low bank round its tip, that rolls as it goes, and is let go little by little
  float across = smoothstep(1.28, .7, abs(v));
  float deep = .018 + .034 * load[k];
  float rolls = soft(vec2((p.x - front[k] * .45) * moon.z / 4.6, px.y / 4.2)) * .55 + soft(vec2((p.x - front[k] * .2) * moon.z / 2., px.y / 1.9)) * .45;
  float bank = across * press[k] * smoothstep(0., .18, load[k]) * smoothstep(0., .34, picture(p - vec2(.05, 0.), 1.) + .5 * load[k]);
  float heap = smoothstep(-.035, 0., ahead) * exp(-pow(max(ahead, 0.) / deep, 1.5));
  amount = max(amount, amount * (1. - bank * heap * .3) + bank * heap * (.34 + .9 * load[k]) * (.45 + .8 * rolls));
  // Loose crumbs just before that
  amount += bank * step(.80 + .12 * (1. - load[k]), rolls) * exp(-max(ahead, 0.) / (deep * 2.2)) * smoothstep(0., .01, ahead) * .5;
  return amount;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, size.y * sharp - gl_FragCoord.y) / sharp;
  vec2 p = (px - moon.xy) / moon.z;
  float amount = ashAt(p, px);
  if (amount < .004) { colour = vec4(0.); return; }
  vec2 on = stone.xy + px;
  float g = texture(grain, on / stone.z).r;
  // The wall as it is painted: here, round here, and how much light falls on this whole part of it
  vec2 at = vec2(on.x / stone.w + .5, on.y / stone.w * ${(1920 / 1240).toFixed(5)});
  float w = texture(wall, at).r, round = textureLod(wall, at, 4.).r, lit = textureLod(wall, at, 6.5).r;
  float form = clamp(w / (round + .02) - 1., -.5, .5);
  // How high the stone is here: ash holds on its high grain and misses its hollows
  float high = clamp(.5 + (g - .5) * 2.3 + form * .55, 0., 1.);
  float fine = lot(floor(px * sharp) + 3.);
  float dusty = soft(px / .9 + 11.);
  float rough = high * .70 + fine * .12 + dusty * .18;
  // It lies there as single grains where there is little, and closes over the stone where there is much; a breath of it is everywhere between
  float need = 1. - rough;
  float there = smoothstep(need - .34, need + .34, amount * 1.42 + .02) * smoothstep(0., .12, amount);
  float solid = clamp(max(there * (.46 + .50 * amount), amount * .50), 0., .97);
  // Powder has no shine: it is lighter where it lies thick and where it faces the light
  float thick = amount < .84 ? amount : .84 + .16 * (1. - exp(-(amount - .84) / .16));
  float body = thick * .62 + there * .24 + (high - .5) * .36 + (dusty - .5) * .16 + (fine - .5) * .10;
  vec2 lean = vec2(dFdx(body), dFdy(body)) * sharp;
  float relief = clamp((lean.y - lean.x) * .36, -.14, .14);
  float bright = .07 + .98 * body + relief + form * .30;
  // Never one flat white: the lightest still has its grain
  bright = clamp(bright < .8 ? bright : .8 + .2 * (1. - exp(-(bright - .8) / .2)), 0., 1.);
  vec3 tone = bright < .5 ? mix(vec3(.30, .305, .305), vec3(.60, .585, .55), bright * 2.) : mix(vec3(.60, .585, .55), vec3(.925, .885, .805), bright * 2. - 1.);
  // The one light that falls on the wall falls on it too
  tone *= .74 + .30 * smoothstep(.08, .24, lit);
  colour = vec4(tone * solid, solid) * light;
}`;

const GRAINS = `#version 300 es
precision highp float;
precision highp int;
in vec4 seed;            // where it lay, x and y, in moons; whose way it was on; a lot of its own
uniform vec2 size;
uniform float sharp, time;
uniform vec3 moon;
out float there;
${NOISE}
${HAND}
void main() {
  int k = int(seed.z);
  float a = seed.w, b = fract(seed.w * 7.31), c = fract(seed.w * 31.7);
  float since = time - momentAt(k, seed.x) - b * b * .9;
  // Most of it is heavy and soon down; some is only dust, and sinks
  float dust = step(.78, c);
  float lasts = mix(.45 + .75 * a, 1.1 + 1. * a, dust);
  float at = since / lasts;
  // Down over rough stone: it catches, and goes on
  float t = max(since, 0.);
  float drop = mix(1.35 * t * t + .05 * t, .10 * t, dust);
  drop = min(drop, mix(.16 + .44 * a * a, .2, dust));
  float side = .035 * (1. - exp(-t * 7.)) + .012 * sin(drop * 40. + a * 40.) * (1. - dust) + dust * .03 * t;
  vec2 p = vec2(seed.x + side, seed.y + drop) * moon.z + moon.xy;
  there = since > 0. && at < 1. ? smoothstep(0., .08, at) * (1. - smoothstep(.62, 1., at)) * mix(.72, .30, dust) * (.45 + .55 * b) : 0.;
  there *= smoothstep(${LEDGE.toFixed(2)}, ${(LEDGE - 0.12).toFixed(2)}, seed.y + drop);
  gl_Position = there > 0. ? vec4(p.x / size.x * 2. - 1., 1. - p.y / size.y * 2., 0., 1.) : vec4(2., 2., 0., 1.);
  gl_PointSize = max(1., mix(.65 + .85 * b * b * b, .8, dust) * sharp);
}`;
const GRAIN = `#version 300 es
precision mediump float;
in float there;
out vec4 colour;
void main() {
  float round = smoothstep(.56, .30, length(gl_PointCoord - .5));
  float a = there * round;
  colour = vec4(vec3(.80, .775, .73) * a, a);
}`;

/** As sharp as the screen, up to this. */
const SHARPEST = 2;
const MOST_POINTS = 5_000_000;
const GRAINS_IN_ALL = 2600;

function program(gl, vertex, fragment) {
  const made = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(made, shader);
  }
  gl.linkProgram(made);
  if (!gl.getProgramParameter(made, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(made));
  const at = new Map();
  const place = (name) => {
    if (!at.has(name)) at.set(name, gl.getUniformLocation(made, name));
    return at.get(name);
  };
  return { made, place };
}

async function pictureOf(url) {
  const picture = new Image();
  picture.src = url;
  await picture.decode();
  return picture;
}

/** The same lots each time. */
function lots(start) {
  let s = start;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Where the grains lie that will fall: between the fingers inside the moon, and under each finger for as long as it has something to lose. */
function seeds({ fingers, loads }, wayOf) {
  const lot = lots(5);
  const all = [];
  while (all.length < GRAINS_IN_ALL * 4) {
    const k = Math.floor(lot() * 3);
    const [from, to, , half] = fingers[k];
    if (lot() < 0.42) {
      const x = lot();
      const y = wayOf(k, x) + half * 0.95 * (1.05 + 0.5 * lot()) * (k === 0 && lot() < 0.25 ? -1 : 1);
      if (Math.hypot(x - 0.5, y - 0.5) < 0.5) all.push(x, y, k, lot());
    } else {
      const m = lot();
      if (lot() < loadAt(loads[k], m) * 0.9) all.push(from + (to - from) * m, wayOf(k, from + (to - from) * m) + half * 0.85 * (0.5 + 0.55 * lot()), k, lot());
    }
  }
  return new Float32Array(all);
}

const loadAt = (row, m) => {
  const x = clamp(m) * (row.length - 1);
  const i = Math.min(row.length - 2, Math.floor(x));
  return row[i] + (row[i + 1] - row[i]) * (x - i);
};

/**
 * Makes ready to draw on a canvas.
 *
 *   const painter = await ashPainter(canvas, { ash, grain, wall, hand });   // null where the browser can't: the still picture stays
 *   painter.fit({ moon: { x, y, width }, stone: { x, y, tile, width } });   // css px; the canvas has another size, or the moon another place: draw again after it
 *   painter.draw(time);                                                      // s since the hand was laid on: below 0 the moon is whole, from ALL_OVER on nothing moves
 *
 * hand: one of hand.json;  ash: its picture;  grain, wall: the stone's, as the page lays them
 */
export async function ashPainter(canvas, { ash, grain, wall, hand }) {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  const pictures = await Promise.all([ash, grain, wall].map(pictureOf));
  if (gl.isContextLost()) return null;
  const powder = program(gl, SHEET, POWDER);
  const grains = program(gl, GRAINS, GRAIN);

  pictures.forEach((picture, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const wrap = i === 1 ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  });

  const { fingers, loads, box, arch, rise } = hand;
  const wayOf = (k, x) => {
    const [from, to, y] = fingers[k];
    const m = (x - from) / (to - from);
    return y + rise * (x - 0.5) - arch * (1 + 0.35 * (k - 1)) * (1 - (2 * m - 1) ** 2) + 0.012 * Math.sin(5.1 * m + 2.1 * k);
  };
  const filled = (data, name, { made }, n) => {
    const array = gl.createVertexArray();
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const at = gl.getAttribLocation(made, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, n, gl.FLOAT, false, 0, 0);
    return array;
  };
  const sheet = filled(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 'corner', powder, 2);
  const falling = filled(seeds(hand, wayOf), 'seed', grains, 4);

  for (const { made, place } of [powder, grains]) {
    gl.useProgram(made);
    gl.uniform4fv(place('finger'), fingers.flat());
    gl.uniform2f(place('bend'), arch, rise);
    gl.uniform1fv(place('when'), WHEN);
    gl.uniform1f(place('takes'), HAND_TAKES - Math.max(...LAGS));
    gl.uniform3fv(place('lag'), LAGS);
  }
  gl.useProgram(powder.made);
  ['ash', 'grain', 'wall'].forEach((name, i) => gl.uniform1i(powder.place(name), i));
  gl.uniform4fv(powder.place('box'), box);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  function fit({ moon, stone }) {
    const { clientWidth: w, clientHeight: h } = canvas;
    const sharp = Math.min(SHARPEST, window.devicePixelRatio || 1, Math.sqrt(MOST_POINTS / (w * h)));
    canvas.width = Math.round(w * sharp);
    canvas.height = Math.round(h * sharp);
    gl.viewport(0, 0, canvas.width, canvas.height);
    for (const { made, place } of [powder, grains]) {
      gl.useProgram(made);
      gl.uniform2f(place('size'), w, h);
      gl.uniform1f(place('sharp'), sharp);
      gl.uniform3f(place('moon'), moon.x, moon.y, moon.width);
    }
    gl.useProgram(powder.made);
    gl.uniform4f(powder.place('stone'), stone.x, stone.y, stone.tile, stone.width);
  }

  function draw(time, light = 1) {
    const went = HAND_TAKES - Math.max(...LAGS);
    const shares = LAGS.map((lag) => clamp((time - lag) / went));
    const gone = shares.map(goneAt);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.BLEND);
    gl.useProgram(powder.made);
    gl.uniform1f(powder.place('time'), time);
    gl.uniform1f(powder.place('light'), light);
    // Once it has lifted, its front is out of the picture
    gl.uniform3fv(powder.place('front'), gone.map((m, k) => fingers[k][0] - 0.03 + (fingers[k][1] - fingers[k][0] + 0.03) * m + (m >= 1 ? 0.3 : 0)));
    gl.uniform3fv(powder.place('load'), gone.map((m, k) => loadAt(loads[k], m)));
    gl.uniform3fv(powder.place('press'), shares.map((m) => clamp(m * 14) * clamp((1 - m) * 6)));
    gl.bindVertexArray(sheet);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (time <= 0 || time >= ALL_OVER) return;
    gl.enable(gl.BLEND);
    gl.useProgram(grains.made);
    gl.uniform1f(grains.place('time'), time);
    gl.bindVertexArray(falling);
    gl.drawArrays(gl.POINTS, 0, GRAINS_IN_ALL);
  }

  return { fit, draw };
}
