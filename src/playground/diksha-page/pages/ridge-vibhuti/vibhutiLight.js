/*
  One sky in one light (WebGL): the full moon in its clouds, its waning, the clouds without gold, and the three lines of ash that shine where it stood.
  All of it is painted (paint/vibhuti.py); here it is only said how much of each light there is, and where.

    const light = await vibhutiLight(canvas, SKY);                null where the browser has no WebGL
    light.size(width, height, dpr, { x, y, w, h });               the canvas, and where in it the painting lies, in px
    light.draw({ turn, moon, gold, sign, point, even });          as often as something changes

  turn   how far the moon has waned: 0 full, 0.5 half, 1 dark, the lit side at the left;   moon   1 it is there, 0 it is gone
  gold   how far its gold reaches over the clouds: 1 over all of them, 0 nowhere. It goes from outside inwards
  sign   how far the lines have come, from their middle outwards, and the clouds' light with them: 0 to 1;   point   the same of the point between them, which is there first
  even   1: nothing goes over the sky, all of a light comes and goes at once (reduced motion)
*/

const PLACE = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const LIGHT = `
precision highp float;
uniform vec2 room;
uniform float px;
uniform vec4 frame;
uniform sampler2D litSky;
uniform sampler2D unlitSky;
uniform sampler2D near;
uniform sampler2D signs;
uniform sampler2D face;
uniform float turn, moon, gold, sign_, point, even;

// In the painting's points (paint/vibhuti.py)
const vec2 SIZE = vec2(1672.0, 1201.0);
const vec2 MOON = vec2(836.0, 486.0);
const float R = 150.0;
const vec2 SIGN = vec2(836.0, 480.0);
const vec2 HALF = vec2(236.0, 78.0);
const float DISC = 0.47;       // half the disc's width in its picture

const vec3 SPARK = vec3(0.98, 0.72, 0.36);
const vec3 AMBER = vec3(0.72, 0.42, 0.16);
const vec3 IVORY = vec3(1.0, 0.94, 0.76);
const vec3 UMBER = vec3(0.50, 0.30, 0.20);

float grain(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float tooth(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(grain(i), grain(i + vec2(1, 0)), f.x), mix(grain(i + vec2(0, 1)), grain(i + vec2(1, 1)), f.x), f.y);
}
float lightOf(vec3 c) { return dot(c, vec3(0.3, 0.55, 0.15)); }
vec3 over(vec3 under, vec3 light) { return 1.0 - (1.0 - under) * (1.0 - clamp(light, 0.0, 1.0)); }

void main() {
  vec2 at = vec2(gl_FragCoord.x, room.y - gl_FragCoord.y) / px;
  vec2 uv = (at - frame.xy) / frame.zw;
  // It goes out into the night of the page before the picture ends
  float shown = smoothstep(0.0, 0.16, uv.y) * smoothstep(1.0, 0.60, uv.y) * smoothstep(0.0, 0.12, uv.x) * smoothstep(1.0, 0.88, uv.x);
  if (shown <= 0.0) { gl_FragColor = vec4(0.0); return; }

  vec2 spot = uv * SIZE;
  vec3 lit = texture2D(litSky, uv).rgb;
  vec3 unlit = texture2D(unlitSky, uv).rgb;
  float before = texture2D(near, uv).r;
  float L = lightOf(lit);
  float uneven = tooth(spot / 46.0) * 0.7 + tooth(spot / 17.0) * 0.3 - 0.5;

  vec2 p = (spot - MOON) / R;
  float d = length(p);
  float a = turn * 3.14159265;
  float full = 0.5 + 0.5 * cos(a);
  float whole = 1.0 - smoothstep(0.0, 0.42, turn);      // full, it shines to every side
  vec2 side = normalize(vec2(-0.966, 0.259));
  float to = mix(smoothstep(-0.75, 0.9, dot(p / max(d, 1.0), side)), 1.0, whole);

  // ---- The clouds: the gold of the moon goes from outside inwards, soonest where its shadow comes from, and stays longest on the crests
  float away = d * (1.0 + 0.16 * dot(p / max(d, 1.0), -side) * (1.0 - whole)) - L * 1.5 + uneven * 1.3;
  float fromMoon = mix(smoothstep(0.0, 2.2, gold * 9.4 - 1.2 - away), gold, even) * mix(0.25 + 0.75 * to, 1.0, max(whole, even)) * smoothstep(0.0, 0.16, gold);
  float later = smoothstep(0.22, 1.0, sign_);      // the lines first, then what they shine on
  float fromSign = mix(smoothstep(0.0, 5.0, later * 13.0 - 1.0 - away + uneven * 0.7) * smoothstep(0.0, 0.5, later), later, even);
  vec3 c = mix(unlit, lit, max(fromMoon, fromSign));

  vec3 behind = c;

  // ---- What shines round the moon, in the clouds more than in the sky, and in the edges of those before it
  vec2 heart = side * 0.42 * (1.0 - full);
  float far = max(0.0, length(p - heart) - (1.0 - 0.42 * (1.0 - full)));
  float halo = (0.34 * exp(-far * 4.6) + 0.50 * exp(-far * 1.3)) * (0.30 + 2.5 * L + 0.25 * uneven) * to * pow(full, 0.6) * moon;
  halo *= mix(1.0, 0.62, before);
  c = over(c, mix(AMBER, SPARK, clamp(exp(-far * 3.0), 0.0, 1.0)) * halo);

  // ---- The moon
  vec4 paint = texture2D(face, clamp(p * DISC + 0.5, 0.0, 1.0));
  float disc = paint.a * step(d, 1.06) * (1.0 - before);
  if (disc * moon > 0.0) {
    vec3 sun = vec3(-sin(a) * 0.966, sin(a) * 0.259, cos(a));
    float z = sqrt(max(0.0, 1.0 - d * d));
    float dark = 1.0 - lightOf(paint.rgb);
    float rough = (tooth(p * 74.0) - 0.5) * 0.04 + (tooth(p * 19.0 + 7.0) - 0.5) * 0.06 - dark * 0.10;
    float high = dot(vec3(p, z), sun);
    float light = smoothstep(-0.08, 0.50, mix(high + rough, 1.0, whole * whole * whole));
    light *= mix(0.80 + 0.20 * smoothstep(0.0, 0.9, high), 1.0, whole);
    vec3 day = mix(paint.rgb, vec3(1.0, 0.95, 0.79), 0.16 * whole) * vec3(1.05, 1.02, 0.97) * mix(UMBER, vec3(1.0), smoothstep(0.0, 0.62, light)) * light;
    // A little rounder to its limb, and the haze of the clouds comes up over its foot
    day *= 0.90 + 0.14 * z;
    day = mix(day, vec3(1.0, 0.80, 0.53) * 0.94 * light, 0.42 * smoothstep(0.30, 1.0, p.y));
    // What isn't lit is the night's own clouds, and a trace of its face while there is light enough
    vec3 earth = mix(unlit, behind, 0.25) * 0.66 + vec3(0.06, 0.072, 0.09) * paint.g * (0.5 + 0.5 * z) * smoothstep(0.0, 0.25, full);
    vec3 seen = day + earth * (1.0 - smoothstep(0.0, 0.7, light));
    c = mix(c, seen, disc * moon * mix(smoothstep(0.0, 0.05, full), 1.0, even));
  }

  // ---- The three lines, and the point between them
  vec2 s = (spot - SIGN) / HALF;
  if (sign_ + point > 0.0) {
    float grows = smoothstep(0.08, 0.95, sign_);
    float come = mix(smoothstep(0.0, 0.55, sign_ * 1.75 - abs(s.x) - 0.10 * abs(s.y) + uneven * 0.12) * smoothstep(0.0, 0.5, sign_), sign_, even);
    vec3 ash = texture2D(signs, s * 0.5 + 0.5).rgb * step(abs(s.x), 1.0) * step(abs(s.y), 1.0);
    // The point is there first, in a light of its own
    float from = length(spot - SIGN - vec2(1.0, 0.0));
    ash.r *= mix(come, point, smoothstep(17.0, 11.0, from));
    c = over(c, SPARK * point * (1.0 - grows) * (0.34 * exp(-from / 9.0) + 0.16 * exp(-from / 34.0)));
    float wide = mix(0.45 + 0.55 * sign_, 1.0, even);
    float breath = exp(-pow(length(spot - MOON) / (128.0 * wide), 1.5)) * mix(grows, sign_, even);
    ash.gb *= mix(come, grows, 0.35);
    vec3 glow = AMBER * (0.34 * breath + 0.40 * ash.b) + SPARK * 0.42 * ash.g;
    c = over(c, glow * (0.5 + 1.7 * L));
    vec3 ink = mix(SPARK, IVORY, smoothstep(0.25, 0.95, ash.r));
    c = mix(c, max(ink, c), ash.r);
  }

  // Too fine to see, and no band shows where a light thins out
  c += (grain(gl_FragCoord.xy * 0.37) - 0.5) / 128.0;
  gl_FragColor = vec4(c * shown, shown);
}`;

const NAMES = ['room', 'px', 'frame', 'litSky', 'unlitSky', 'near', 'signs', 'face', 'turn', 'moon', 'gold', 'sign_', 'point', 'even'];

const pictured = (url) => {
  const image = new Image();
  image.src = url;
  return image.decode().then(() => image);
};

function shader(gl, kind, source) {
  const made = gl.createShader(kind);
  gl.shaderSource(made, source);
  gl.compileShader(made);
  if (!gl.getShaderParameter(made, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(made));
  return made;
}

export async function vibhutiLight(canvas, { lit, unlit, near, sign, face }) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const pictures = await Promise.all([lit, unlit, near, sign, face].map(pictured));

  const program = gl.createProgram();
  gl.attachShader(program, shader(gl, gl.VERTEX_SHADER, PLACE));
  gl.attachShader(program, shader(gl, gl.FRAGMENT_SHADER, LIGHT));
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const at = Object.fromEntries(NAMES.map((name) => [name, gl.getUniformLocation(program, name)]));
  pictures.forEach((picture, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    // The moon's sides are a power of two: only of those the first WebGL makes smaller ones, and it is drawn much smaller than it is
    const isMoon = picture.naturalWidth === picture.naturalHeight;
    if (isMoon) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, isMoon ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });
  ['litSky', 'unlitSky', 'near', 'signs', 'face'].forEach((name, unit) => gl.uniform1i(at[name], unit));

  return {
    size(width, height, dpr, { x, y, w, h }) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.room, canvas.width, canvas.height);
      gl.uniform1f(at.px, dpr);
      gl.uniform4f(at.frame, x, y, w, h);
    },
    draw({ turn, moon, gold, sign, point, even }) {
      gl.uniform1f(at.turn, turn);
      gl.uniform1f(at.moon, moon);
      gl.uniform1f(at.gold, gold);
      gl.uniform1f(at.sign_, sign);
      gl.uniform1f(at.point, point);
      gl.uniform1f(at.even, even);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    end() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
