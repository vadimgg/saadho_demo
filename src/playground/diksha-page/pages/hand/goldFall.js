/*
  The gold of one photograph, falling. Nothing is made up: what falls is the gold that the camera saw, taken out of the photograph (photograph less
  `before`, the same part of it without the gold), and at the end it hangs where it hung when the picture was taken.

  Each grain goes the way a grain goes. It leaves the fingers and falls ever faster, so that how far it has come goes with the square of its time, and how
  far it has drifted with its time alone: x = finger + drift · t, y = finger + DEEP · t². `t` is a grain's own time. The gold at one point is therefore seen
  a moment earlier further down the same way, and as that moment runs out, the grain goes down its way to where the photograph has it.
  One time is over all of it: it runs, slows down, and stands still. That is the camera's moment.
*/

/** The part of the photograph the gold falls through, px. of its 1707 × 2560 (before/make.mjs has the same). */
export const GOLD = { left: 720, top: 640, width: 700, height: 1180 };
// From the fingers down, in px. of the part: where the two streams begin, and how far a grain falls in one of its times
const FROM = 58;
const DEEP = 1000;
/** A grain's own time at `y`, px. of the part. */
const timeAt = (y) => Math.sqrt(Math.max(0, y - FROM) / DEEP);

// How fast the time runs, for each second; how long it runs so; and in what time it then comes to rest
const PACE = 0.38;
const RUNS = 2.6;
const RESTS = 3;
const WHOLE = PACE * (RUNS + RESTS / 3);
/** How much of its own time the gold has fallen, `s` seconds after it was let go. */
function fallen(s) {
  const run = PACE * Math.min(s, RUNS);
  if (s <= RUNS) return run;
  const left = 1 - Math.min(1, (s - RUNS) / RESTS);
  return run + (PACE * RESTS * (1 - left ** 3)) / 3;
}

const VERTEX = `#version 300 es
in vec2 at; out vec2 uv;
void main() { uv = vec2(at.x * .5 + .5, .5 - at.y * .5); gl_Position = vec4(at, 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform sampler2D gold, before;
uniform float front, left;
const vec2 SIZE = vec2(${GOLD.width}., ${GOLD.height}.);
const float FROM = ${FROM}., DEEP = ${DEEP}.;
// How far back in time a grain is looked for before another takes over, and how calm the light is that the grain is measured by
const float ROUND = .2, CALM = 4.6, LEAST = .03;

float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float noise(float x) { float i = floor(x), f = fract(x); return mix(hash(i), hash(i + 1.), f * f * (3. - 2. * f)); }

float noise(vec2 at) {
  float row = floor(at.y), f = fract(at.y);
  return mix(noise(at.x + row * 57.3), noise(at.x + row * 57.3 + 57.3), f * f * (3. - 2. * f));
}

vec3 calm(vec2 p) { return textureLod(gold, p / SIZE, CALM).rgb; }

// The grain alone, 1 where it is as bright as the gold round it, \`ago\` further down the way through p that begins at the finger
vec3 grain(vec2 p, float time, float finger, float ago) {
  float later = time + ago;
  vec2 q = vec2(finger + (p.x - finger) / max(time, .04) * later, FROM + DEEP * later * later);
  if (ago == 0.) q = p;
  vec3 round = calm(q);
  vec3 is = (textureLod(gold, q / SIZE, 0.).rgb + LEAST) / (round + LEAST);
  // Where there is no gold, or something bright behind it (the serpent, the marigold), nothing is learned of it
  float known = smoothstep(.012, .06, round.r) * smoothstep(.3, .65, textureLod(gold, q / SIZE, 3.4).r / (round.r + .004)) * (1. - smoothstep(.14, .24, textureLod(before, q / SIZE, 4.2).g - .16 * smoothstep(800., 1000., q.y))) * step(q.y, SIZE.y - 8.) * step(4., q.x) * step(q.x, SIZE.x - 4.);
  return ago == 0. ? is : mix(vec3(1.), is, known);
}

// …of either finger's stream, and between the two of both
vec3 grains(vec2 p, float time, float ago) {
  float side = smoothstep(338., 416., p.x);
  if (side <= 0.) return grain(p, time, 333., ago);
  if (side >= 1.) return grain(p, time, 421., ago);
  return mix(grain(p, time, 333., ago), grain(p, time, 421., ago), side);
}

void main() {
  vec2 p = uv * SIZE;
  float time = sqrt(max(p.y - FROM, 0.) / DEEP);
  vec3 dark = textureLod(before, uv, 0.).rgb;

  // Three looks at it: two that take turns, and the last, which ends where the photograph has it
  float last = 1. - smoothstep(0., ROUND, left);
  float turn = fract(left / ROUND), other = fract(left / ROUND + .5);
  float a = sin(3.14159 * turn), b = sin(3.14159 * other);
  float rest = sqrt(max(0., 1. - last * last));
  vec3 is = vec3(1.);
  if (last > 0.) is += last * (grains(p, time, min(left, ROUND)) - 1.);
  if (rest > 0.) is += rest * (a * (grains(p, time, turn * ROUND) - 1.) + b * (grains(p, time, other * ROUND) - 1.));

  // The first of it: a few grains, each on its own way a little sooner or later than its neighbour, then more and more
  float way = (p.x - mix(333., 421., smoothstep(338., 416., p.x))) / max(time, .05);
  float here = front - time - .06 * noise(way * .55) - .06 * noise(way * .03 + 3.);
  float full = smoothstep(0., .26, here);
  // They come down with the first of it, and are short, as what falls by itself is
  float alone = noise(vec2(way * .6, (time - front) * 24.));
  float few = smoothstep(1.7 * (1. - full), 1.7 * (1. - full) + .7, dot(is, vec3(.4, .4, .2)) * (.1 + 2. * alone * alone));
  float seen = here <= 0. ? 0. : mix(few * smoothstep(0., .04, here), 1., pow(full, 1.4));

  vec3 light = dark + max(is, 0.) * (calm(p) + LEAST) * seen - LEAST * seen;
  // The part's own edge is the photograph's
  vec2 edge = smoothstep(vec2(0.), vec2(24.), p) * smoothstep(vec2(0.), vec2(24.), SIZE - p);
  color = vec4(clamp(light, 0., 1.), 1.) * edge.x * edge.y;
}`;

function shader(gl, type, source) {
  const it = gl.createShader(type);
  gl.shaderSource(it, source);
  gl.compileShader(it);
  if (!gl.getShaderParameter(it, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(it));
  return it;
}

/** With its smaller, calmer copies. */
function texture(gl, unit, image) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
}

/** The gold alone: the photograph's part, less the same part before. */
function goldOf(photo, before) {
  const canvas = new OffscreenCanvas(GOLD.width, GOLD.height);
  const ctx = canvas.getContext('2d');
  // The photograph may have come in another width
  const by = photo.naturalWidth / 1707;
  ctx.drawImage(photo, GOLD.left * by, GOLD.top * by, GOLD.width * by, GOLD.height * by, 0, 0, GOLD.width, GOLD.height);
  ctx.globalCompositeOperation = 'difference';
  ctx.drawImage(before, 0, 0, GOLD.width, GOLD.height);
  return canvas;
}

/**
 * Makes the gold ready to fall on a canvas that lies over its part of the photograph. Returns null where the browser can't draw it, else:
 *   draw(s)      as it is `s` seconds after it was let go
 *   reaches(y)   after how many seconds the first of it has come down to `y`, px. of the part
 *   seconds      how long it takes, until it hangs still
 *   end()        lets go of what it held
 */
export function goldFall(canvas, photo, before) {
  try {
    const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: false, depth: false });
    if (!gl) return null;
    const program = gl.createProgram();
    gl.attachShader(program, shader(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, shader(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(program, 'at');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    texture(gl, 0, goldOf(photo, before));
    texture(gl, 1, before);
    const uniform = (name) => gl.getUniformLocation(program, name);
    gl.uniform1i(uniform('gold'), 0);
    gl.uniform1i(uniform('before'), 1);
    const front = uniform('front');
    const left = uniform('left');
    return {
      seconds: RUNS + RESTS,
      reaches: (y) => (timeAt(y) + 0.1) / PACE,
      draw(s) {
        const now = fallen(s);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform1f(front, now);
        gl.uniform1f(left, WHOLE - now);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      end: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
    };
  } catch {
    return null;
  }
}
