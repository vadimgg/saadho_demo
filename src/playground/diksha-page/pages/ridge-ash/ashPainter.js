/*
  Ash on stone, drawn: a full moon rubbed on, three fingers that go through it once, and what they leave. One sum says at every moment how much ash lies at every place
  (`ashAt`), and one way of looking turns that into powder on this stone (`powder`): so the moon, what is pushed along and the lines are one matter.

  What is known beforehand comes from paint/ash.py: how much ash lies where before and after (one picture, the moon over the lines), and hand.json: each finger's way. Lengths are in widths of the moon; the moon stands in 0..1, 0..1.
*/

/** How many seconds the hand takes, from the moment it is laid on until the last finger has lifted; what falls needs a little longer. */
export const HAND_TAKES = 6.2;
export const ALL_OVER = HAND_TAKES + 2.6;

/** How far the hand has come at each tenth of its time: gently on, slow and heavy through the moon, then freer, and out. */
const GOES = [0, 0.05, 0.15, 0.25, 0.33, 0.408, 0.49, 0.59, 0.73, 0.89, 1];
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
uniform vec2 bend;        // the one arc of their ways: how deep, and half how wide
uniform float when[${STEPS + 1}];
uniform float takes;
uniform vec3 lag;

// The middle of a finger's way, how much it has on it there, and half its breadth (paint/ash.py has the same lines)
float way(int k, float x) {
  vec4 f = finger[k];
  float n = (x - .5) / bend.y;
  return f.z + bend.x * n * n + .006 * sin(4.1 * (x - f.x) / (f.y - f.x) + 2.1 * float(k)) + .0022 * sin(13. * x + 4. * float(k));
}
float fullness(int k, float x) {
  vec4 f = finger[k];
  return pow(smoothstep(f.x - .04, .40, x), .62) * pow(1. - smoothstep(.52, f.y + .03, x), .72);
}
float broad(int k, float x) {
  return finger[k].w * (.40 + .60 * smoothstep(.1, 1., fullness(k, x)));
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
uniform sampler2D ash, wall;
uniform vec2 size;       // the canvas, css px
uniform float sharp;     // its points to a css px
uniform vec3 moon;       // where the moon's box begins on it, and how wide the moon is, css px
uniform vec4 box;        // what the picture of the ash shows, in moons
uniform vec3 stone;      // where the canvas begins on the stone (from its middle, from its top), and how wide the stone is, css px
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

// How far what lay so far from a finger's way has been drawn in to it, 0 to 1, so long after it went by
float drawnIn(float since, float from) {
  float t = max(0., since - 1.1 * from) / .62;
  return 1. - exp(-t * t);
}
// How much ash lies here now. px: css px, for what is as small as grains
float ashAt(vec2 p, vec2 px) {
  float was = picture(p, 0.);
  if (time < 0.) return was;
  float stays = picture(p, 1.);
  float lumps = soft(px / 5.) * .6 + soft(px / 2.2) * .4;
  // Which finger comes nearest, and how far from its middle this is
  int k = 0;
  float away = 99., all = 0., moment = 0.;
  for (int n = 0; n < 3; n++) {
    float d = p.y - way(n, p.x);
    if (abs(d) < abs(away)) { away = d; k = n; }
    // Between two of them it goes over from the one's time to the other's
    float its = exp(-34. * abs(d)) + 1e-9;
    all += its;
    moment += its * momentAt(n, p.x);
  }
  float v = away / broad(k, p.x);
  float since = time - moment / all;

  // Where no finger goes, the moon's ash is drawn together after them, the farther out the later. What is here now lay farther out: that is from, found by halving, as nothing overtakes
  float far = abs(away), near = far, outer = .8;
  if (since > 0.) for (int i = 0; i < 9; i++) {
    float mid = (near + outer) * .5;
    if (mid * (1. - drawnIn(since, mid)) < far) near = mid; else outer = mid;
  }
  float from = near, s = since > 0. ? drawnIn(since, near) : 0., open = 1. - s;
  float side = away < 0. ? -1. : 1.;
  vec2 lay = vec2(p.x - .13 * s * s, way(k, p.x) + side * from);
  // Each finger has what lies nearest to it
  float ours = 1.;
  if (k > 0 && side < 0.) ours = smoothstep(.52, .44, from / (way(k, p.x) - way(k - 1, p.x)));
  if (k < 2 && side > 0.) ours = smoothstep(.52, .44, from / (way(k + 1, p.x) - way(k, p.x)));
  ours = mix(1., ours, smoothstep(0., .3, s));
  // It comes in streams, and thins: here sooner, there later. Under the last finger most of it isn't lifted but lets go
  float loose = soft(vec2(lay.x * 26., from * 60.)) * .5 + soft(vec2(lay.x * 9. + 4., from * 17.)) * .3 + soft(vec2(lay.x * 90., from * 110.)) * .2;
  float heavy = k == 2 && side > 0. ? smoothstep(.06, .2, from) : 0.;
  float gone = smoothstep(0., .5, mix(s * 1.2, 1.2 * smoothstep(0., 1.25, since - .3 * from), heavy) - .08 - .66 * loose);
  float gathers = s > .001 ? picture(lay, 0.) * ours * (1. - gone) * min(1.25, pow(max(open, .05), -.25)) : was;

  // A fingertip's front is round; behind it lies what it leaves, and what is drawn in comes to that
  float tip = front[k] - .030 * min(v * v, 2.) + (lumps - .5) * .012;
  float ahead = p.x - tip;
  float under = smoothstep(1.5, .95, abs(v) + (lumps - .5) * .2);
  float passed = smoothstep(.004, -.02, ahead);
  float line = stays * mix(.72 + .25 * lumps, 1., smoothstep(0., .9, since));
  float amount = mix(gathers, max(line, gathers * .5), passed * under);
  amount = max(amount, stays * smoothstep(.1, 1.1, since - abs(away) * 2.));

  // What it can't hold lets go and runs down in threads: what was higher up comes by here
  float column = .6 * soft(vec2(px.x / 5.5 + .7 * soft(px / 11.), px.y / 60.)) + .4 * soft(vec2(px.x / 2.1 + soft(px / 7.), px.y / 30.));
  float down = max(0., since - .30 - .45 * column);
  if (down > 0. && down < 2.6 && p.x > -.05 && p.x < 1.05) {
    float fell = .07 * down + .36 * down * down, run = 0.;
    for (int n = 0; n < 6; n++) {
      float higher = p.y - fell * (float(n) + lot(floor(px * 1.5) + 31.)) / 6.;
      float beside = 9.;
      for (int f = 0; f < 3; f++) beside = min(beside, abs(higher - way(f, p.x)) / broad(f, p.x));
      // From over the first finger it is drawn in, and hardly falls
      run += picture(vec2(p.x, higher), 0.) * smoothstep(1., 1.6, beside) * (higher < way(0, p.x) ? .12 : 1.);
    }
    run *= smoothstep(${LEDGE.toFixed(2)}, ${(LEDGE - 0.14).toFixed(2)}, p.y) * smoothstep(.30, .9, column) * (.15 + 1.1 * lumps * soft(px / 1.3 + 40.)) * smoothstep(0., .3, down) * exp(-down * 1.6) * .27;
    amount = max(amount, run + amount * .6);
  }

  // What a finger pushes before it: a low bank round its tip, that rolls as it goes, and is let go little by little
  float across = smoothstep(1.7, .7, abs(v));
  float deep = .012 + .026 * load[k];
  float rolls = soft(vec2((p.x - front[k] * .45) * moon.z / 4.6, px.y / 4.2)) * .55 + soft(vec2((p.x - front[k] * .2) * moon.z / 2., px.y / 1.9)) * .45;
  float bank = across * press[k] * smoothstep(0., .14, load[k]);
  float heap = smoothstep(-.03, 0., ahead) * exp(-pow(max(ahead, 0.) / deep, 1.5));
  amount = max(amount, amount * (1. - bank * heap * .3) + bank * heap * (.30 + .8 * load[k]) * (.5 + .7 * rolls));
  // Loose crumbs just before that
  amount += bank * step(.80 + .12 * (1. - load[k]), rolls) * exp(-max(ahead, 0.) / (deep * 2.2)) * smoothstep(0., .01, ahead) * .5;
  return min(amount, 1.05);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, size.y * sharp - gl_FragCoord.y) / sharp;
  vec2 p = (px - moon.xy) / moon.z;
  float amount = ashAt(p, px);
  if (amount < .004) { colour = vec4(0.); return; }
  // The wall as it is painted: here, round here, and the light that falls on this whole part of it
  vec2 at = vec2((stone.x + px.x) / stone.z + .5, (stone.y + px.y) / stone.z * ${(1920 / 1240).toFixed(5)});
  vec3 here = texture(wall, at).rgb, round = textureLod(wall, at, 3.5).rgb, falls = textureLod(wall, at, 6.).rgb;
  float form = clamp((here.r + here.g) / (round.r + round.g + .02) - 1., -.4, .4);
  // Powder: finer than one sees, with a little of it in lumps; it holds on the high grain of the stone and misses its hollows
  float fine = lot(floor(px * sharp) + 3.);
  float dusty = soft(px / .8 + 11.) * .55 + soft(px / 1.9 + 5.) * .45;
  float lumps = soft(px / 6. + 2.) * .6 + soft(px / 15. + 9.) * .4;
  float high = .5 + form * 1.5 + (dusty - .5) * .62 + (fine - .5) * .26 + (lumps - .5) * .25;
  // Where there is little it lies as a breath with single grains in it; where there is much it closes over the stone, softly
  float veil = amount * amount * .55 + amount * .30;
  float holds = smoothstep(.98 - high, 1.52 - high, amount * 1.55 + .18) * smoothstep(0., .25, amount);
  float solid = clamp(mix(veil, 1., holds * (.55 + .42 * amount)), 0., .97);
  // It has no shine: lighter where it lies thick, and where it turns to the lamp
  vec2 lean = vec2(dFdx(amount + form * .25 + dusty * .05), dFdy(amount + form * .25 + dusty * .05)) * sharp;
  float relief = clamp(-lean.x * 1.1 - lean.y * .25, -.16, .16);
  float bright = clamp(.30 + .62 * amount + form * .55 + (dusty - .5) * .16 + (lumps - .5) * .12 + relief, 0., 1.);
  // What light there is: the night's, cool, and the lamp's, which is gold
  float lamp = smoothstep(-.02, .20, falls.r - falls.b), lit = smoothstep(.10, .36, dot(falls, vec3(.4, .5, .1)));
  vec3 dim = mix(vec3(.40, .42, .435), vec3(.50, .395, .29), lamp), full = mix(vec3(.885, .875, .845), vec3(1., .895, .715), lamp);
  vec3 tone = mix(dim, full, bright) * (.80 + .22 * lit);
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
  there = since > 0. && at < 1. ? smoothstep(0., .08, at) * (1. - smoothstep(.62, 1., at)) * mix(.85, .34, dust) * (.5 + .5 * b) : 0.;
  there *= smoothstep(${LEDGE.toFixed(2)}, ${(LEDGE - 0.12).toFixed(2)}, seed.y + drop);
  gl_Position = there > 0. ? vec4(p.x / size.x * 2. - 1., 1. - p.y / size.y * 2., 0., 1.) : vec4(2., 2., 0., 1.);
  gl_PointSize = max(1., mix(.7 + .7 * b * b * b, .85, dust) * sharp);
}`;
const GRAIN = `#version 300 es
precision mediump float;
in float there;
out vec4 colour;
void main() {
  float round = smoothstep(.56, .30, length(gl_PointCoord - .5));
  float a = there * round;
  colour = vec4(vec3(.86, .80, .68) * a, a);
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
function seeds({ fingers }, wayOf) {
  const lot = lots(5);
  const all = [];
  while (all.length < GRAINS_IN_ALL * 4) {
    const k = Math.floor(lot() * 3);
    const [from, to, , half] = fingers[k];
    if (lot() < 0.6) {
      const x = lot();
      const y = k === 2 ? wayOf(2, x) + half + (1 - wayOf(2, x)) * lot() ** 1.4 : wayOf(k, x) + half * (1 + 2.4 * lot());
      if (Math.hypot(x - 0.5, y - 0.5) < 0.49) all.push(x, y, k, lot());
    } else {
      const m = lot();
      if (lot() < loadAt(fingers[k], from + (to - from) * m) * 0.9) all.push(from + (to - from) * m, wayOf(k, from + (to - from) * m) + half * 0.85 * (0.5 + 0.55 * lot()), k, lot());
    }
  }
  return new Float32Array(all);
}

const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** How much a finger has before it at x: it gathers through the moon, and then it goes. */
const loadAt = ([, to], x) => smooth(0, 0.75, x) * (1 - smooth(0.8, to, x));

/**
 * Makes ready to draw on a canvas.
 *
 *   const painter = await ashPainter(canvas, { ash, wall, hand });   // null where the browser can't: the still picture stays
 *   painter.fit({ moon: { x, y, width }, stone: { x, y, width } });   // css px; the canvas has another size, or the moon another place: draw again after it
 *   painter.draw(time);                                                      // s since the hand was laid on: below 0 the moon is whole, from ALL_OVER on nothing moves
 *
 * hand: one of hand.json;  ash: its picture;  wall: the stone, as the page lays it
 */
export async function ashPainter(canvas, { ash, wall, hand }) {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  const pictures = await Promise.all([ash, wall].map(pictureOf));
  if (gl.isContextLost()) return null;
  const powder = program(gl, SHEET, POWDER);
  const grains = program(gl, GRAINS, GRAIN);

  pictures.forEach((picture, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });

  const { fingers, box, arch } = hand;
  const half = fingers[1][1] - 0.5;
  const wayOf = (k, x) => {
    const [from, to, y] = fingers[k];
    return y + arch * ((x - 0.5) / half) ** 2 + 0.006 * Math.sin((4.1 * (x - from)) / (to - from) + 2.1 * k) + 0.0022 * Math.sin(13 * x + 4 * k);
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
    gl.uniform2f(place('bend'), arch, half);
    gl.uniform1fv(place('when'), WHEN);
    gl.uniform1f(place('takes'), HAND_TAKES - Math.max(...LAGS));
    gl.uniform3fv(place('lag'), LAGS);
  }
  gl.useProgram(powder.made);
  ['ash', 'wall'].forEach((name, i) => gl.uniform1i(powder.place(name), i));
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
    gl.uniform3f(powder.place('stone'), stone.x, stone.y, stone.width);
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
    gl.uniform3fv(powder.place('load'), gone.map((m, k) => loadAt(fingers[k], fingers[k][0] + (fingers[k][1] - fingers[k][0]) * m)));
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
