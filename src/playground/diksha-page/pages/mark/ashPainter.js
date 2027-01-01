/*
  Draws the three strokes of ash, and the point of gold under them, as they are laid on: powder, in grains as fine as the screen is.
  How much ash lies where is a picture (ash/make.mjs). Here it is laid: a finger comes along, pushes a little before it, leaves the thickest just behind it,
  and what doesn't hold falls.
*/

/** One stroke's picture: its height to its width. */
const SHAPE = 300 / 1400;
/** From one stroke to the next, to the width. */
const PITCH = 0.176;
/** Where each stroke begins and ends, to the width (STROKES in ash/make.mjs). */
const RUNS = [[0.052, 0.945], [0.022, 0.985], [0.07, 0.915]];
/** The middle of the point, and its half size, to the width. It hangs under the bow's lowest place. */
const POINT = { x: 0.5, y: 2 * PITCH + 0.186, across: 0.0128, down: 0.0215 };

/**
 * The mark's own measures, for whoever places words beside it, as shares of its width. On a narrow screen the strokes are thicker for their length, as on a
 * forehead: every height is then so much more, and the canvas as much taller (--mark-thick); the painter reads that from the canvas.
 */
export const MEASURES = { pitch: PITCH, tall: 2 * PITCH + 0.272, runs: RUNS, point: POINT };

const VERTEX = `
attribute vec2 corner;
varying vec2 at;
void main() {
  at = vec2(corner.x * .5 + .5, .5 - corner.y * .5);
  gl_Position = vec4(corner, 0., 1.);
}`;

const FRAGMENT = `
precision highp float;
varying vec2 at;
uniform sampler2D field;
uniform vec2 size;    // the canvas, css px
uniform vec3 laid;    // how far each stroke is laid, 0 to 1
uniform vec3 press;   // how hard the finger presses on each just now
uniform vec3 light;   // and its light, where it isn't laid but comes up (reduced motion)
uniform float given;  // the point
uniform float time;   // s, for what falls
uniform float thick;  // how much thicker than they are drawn

const float SHAPE = ${SHAPE.toFixed(5)};
const float PITCH = ${PITCH.toFixed(5)};
const vec2 POINT = vec2(${POINT.x.toFixed(4)}, ${POINT.y.toFixed(4)});
const vec2 POINT_SIZE = vec2(${POINT.across.toFixed(4)}, ${POINT.down.toFixed(4)});

float lot(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float soft(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(lot(i), lot(i + vec2(1., 0.)), f.x), mix(lot(i + vec2(0., 1.)), lot(i + 1.), f.x), f.y);
}
// Round grains, each in a place of its own: how near the middle of the nearest one this is, and that one's lot
vec2 grains(vec2 p) {
  vec2 i = floor(p), f = fract(p), nearest = vec2(9., 0.);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 c = vec2(float(x), float(y));
    float d = length(c + vec2(lot(i + c), lot(i + c + 71.7)) - f);
    if (d < nearest.x) nearest = vec2(d, lot(i + c + 9.1));
  }
  return nearest;
}
vec2 runOf(float k) { return ${RUNS.map(([from, to], i) => `${i < 2 ? `k < ${i}.5 ? ` : ''}vec2(${from}, ${to})`).join(' : ')}; }
float of(vec3 three, float k) { return k < .5 ? three.x : k < 1.5 ? three.y : three.z; }

void main() {
  vec2 px = at * size;
  float y = px.y / size.x / thick;
  float amount = 0.;
  float falling = 0.;
  for (int n = 0; n < 3; n++) {
    float k = float(n);
    vec2 on = vec2(at.x, (y - k * PITCH) / SHAPE);
    float far = of(laid, k);
    if (far <= 0. || on.y < 0. || on.y > 1.) continue;
    float here = texture2D(field, vec2(on.x, (on.y + k) / 3.)).r * of(light, k);
    vec2 run = runOf(k);
    float hard = of(press, k) * smoothstep(run.x, run.x + .05, on.x) * smoothstep(run.y, run.y - .16, on.x);
    // Across the finger: -1 and 1 are the stroke's edges
    float c = 2. * on.x - 1.;
    float v = (on.y - .393 - .22 * (.45 - c * c)) / .22;
    // The finger's front is round, and no line
    float front = far * 1.14 - .02 - .03 * v * v + (soft(px / 7.) - .5) * .02 + (soft(px / 1.6) - .5) * .012;
    float behind = front - on.x;
    float below = max(0., v - .9);
    // What falls gets there later, the lower the later
    here *= smoothstep(0., .035, behind - below * .085);
    // What the finger pushes before it, and the thicker bed just behind
    float bank = exp(-pow(behind / .016, 2.)) * smoothstep(1.15, .5, abs(v));
    here += hard * bank * .32 * (.35 + .5 * soft(px / 6.) + .5 * soft(px / 2.)) * (1. - .5 * on.x);
    here *= 1. + hard * .45 * exp(-max(0., behind) / .07);
    // …and single grains on their way down, as long as it goes
    falling = max(falling, hard * step(.9, v) * exp(-below * 1.5) * smoothstep(.0, .02, behind) * exp(-max(0., behind) / .06) * (1. - .7 * on.x));
    amount = max(amount, here);
  }

  vec3 colour = vec3(0.);
  float solid = 0.;
  float fine = lot(floor(px * 2.));
  if (amount > .004) {
    // Where it lies thick no grain is seen by itself, only that it isn't smooth
    float rough = .12 * soft(px / 5.3) + .26 * soft(px / 2.1 + 17.) + .34 * soft(px / 1.05 + 5.) + .28 * fine;
    float bed = smoothstep(rough - .42, rough + .42, amount * 1.3 - .03);
    // Where it thins out, and where it fell, they are
    vec2 g = grains(px / 1.9 + .6 * soft(px / 9.));
    vec2 b = grains(px / 2.7 + 40.);
    float grain = step(g.y, amount * .8) * smoothstep(.5 * (.5 + g.y), .1, g.x);
    float coarse = step(b.y, amount * .12) * smoothstep(.34, .12, b.x);
    solid = clamp(amount * .22 + bed * (.17 + .68 * amount) + grain * (.44 - .24 * amount) + coarse * .18, 0., .93);
    float bright = clamp(.14 + amount * .66 + (rough - .5) * .5 + grain * .3 + coarse * .18, 0., 1.);
    colour = mix(vec3(.565, .500, .430), vec3(.905, .862, .795), bright) * solid;
  }
  if (falling > .01) {
    vec2 g = grains(vec2(px.x / 3.1, (px.y - time * 62.) / 3.6));
    float one = step(g.y, falling * .1) * smoothstep(.3, .1, g.x) * .5;
    colour = mix(colour, vec3(.80, .75, .68), one * (1. - solid));
    solid = max(solid, one);
  }

  if (given > 0.) {
    vec2 off = vec2(at.x, px.y / size.x) - POINT * vec2(1., thick);
    vec2 from = off / POINT_SIZE / mix(1., thick, .6);
    // Upright, and the least bit fuller below
    from.x *= 1. + .07 * smoothstep(.5, -1., from.y);
    float far = length(from) + (soft(px / 1.1) - .5) * .12;
    // Pressed on from its middle outward
    float there = smoothstep(1.06, .78, far) * smoothstep(0., .35, given * 1.45 - far);
    float rough = .5 * soft(px / 1.5 + 3.) + .5 * fine;
    float relief = clamp(.7 - .1 * from.y - .24 * far * far + (rough - .5) * .42, 0., 1.);
    vec3 gold = mix(vec3(.66, .38, .11), mix(vec3(.91, .64, .25), vec3(.99, .85, .54), smoothstep(.6, 1., relief)), smoothstep(.1, .62, relief));
    // Its warmth on what lies near it: not a lamp's, only the gold's
    float warmth = exp(-dot(off, off) / .0034) * smoothstep(.3, 1., given) * smoothstep(1., .9, at.y);
    colour *= mix(vec3(1.), vec3(1.10, .98, .80), warmth * .8);
    colour += vec3(.88, .56, .2) * warmth * .07 * (1. - solid) * (.9 + .2 * fine);
    solid = max(solid, warmth * .05);
    colour = mix(colour, gold, there * .97);
    solid = mix(solid, 1., there * .97);
  }
  gl_FragColor = vec4(colour, solid);
}`;

function shader(gl, type, source) {
  const made = gl.createShader(type);
  gl.shaderSource(made, source);
  gl.compileShader(made);
  return made;
}

/** As sharp as the screen, up to this: beyond it nobody sees a finer powder, and a phone would work for it. */
const SHARPEST = 2.5;

/**
 * Makes ready to draw the mark on a canvas. Its width is the mark's; its height is MEASURES.tall of it, or more where the strokes are to be thicker (the CSS sees to that).
 *
 *   const painter = await ashPainter(canvas, ashUrl);   // null where the browser can't: the plain strokes stay
 *   painter.draw({ laid: [1, 0.4, 0], press: [0, 1, 0], light: [1, 1, 1], given: 0, time: 1.2 });
 *   painter.fit();                                      // the canvas has another size: draw again after it
 */
export async function ashPainter(canvas, url) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, shader(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.bindAttribLocation(program, 0, 'corner');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

  const picture = new Image();
  picture.src = url;
  try {
    await picture.decode();
  } catch {
    return null;
  }
  if (gl.isContextLost()) return null;

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, picture);
  for (const name of ['TEXTURE_MIN_FILTER', 'TEXTURE_MAG_FILTER']) gl.texParameteri(gl.TEXTURE_2D, gl[name], gl.LINEAR);
  for (const name of ['TEXTURE_WRAP_S', 'TEXTURE_WRAP_T']) gl.texParameteri(gl.TEXTURE_2D, gl[name], gl.CLAMP_TO_EDGE);
  const at = Object.fromEntries(['size', 'thick', 'laid', 'press', 'light', 'given', 'time'].map((name) => [name, gl.getUniformLocation(program, name)]));

  function fit() {
    const { clientWidth, clientHeight } = canvas;
    const sharp = Math.min(SHARPEST, window.devicePixelRatio || 1);
    canvas.width = Math.round(clientWidth * sharp);
    canvas.height = Math.round(clientHeight * sharp);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(at.size, clientWidth, clientHeight);
    gl.uniform1f(at.thick, clientHeight / clientWidth / MEASURES.tall);
  }

  function draw({ laid, press, light, given, time }) {
    gl.uniform3fv(at.laid, laid);
    gl.uniform3fv(at.press, press);
    gl.uniform3fv(at.light, light);
    gl.uniform1f(at.given, given);
    gl.uniform1f(at.time, time);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  fit();
  return { fit, draw };
}
