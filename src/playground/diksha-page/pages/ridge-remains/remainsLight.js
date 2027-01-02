/*
  The sky of "What is left of the moon", drawn at any moment of it (WebGL). One painting in two lights, gold and night (paint/remains.py), and between its clouds the true moon, which wanes
  from the right as the moon does; its light leaves the clouds on that side first, and the far ones before the near. Across it lie three strokes of ash. They are always there: where the moon
  shines they are hardly more than it is, and where it has gone dark one sees them.

    const sky = await remainsLight(canvas, { sky: SKY, ash: ASH, face: FACE });      null where the browser has no WebGL
    sky.size(width, height, dpr);
    sky.draw(gone, { x, y, w });      gone: 0 the full moon, 1 only the ash;  x, y, w: where the painting lies on the canvas, in its px

  At 1 it is the very picture that stands in the page without it (RemainsSky.jsx): night, stars, ash.
*/
import { pictured, shader, squared } from '../moon/moonLight.js';

const PLACE = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const number = (n) => n.toFixed(5);
const light = (sky, ash, face) => `
precision highp float;
uniform vec2 room;
uniform float px;
uniform vec3 frame;          // where the painting lies: x, y, how wide
uniform float gone;
uniform sampler2D litAt, nightAt, nearAt, starsAt, ashAt, faceAt;

const float SHAPE = ${number(sky.height / sky.width)};
const vec3 MOON = vec3(${number(sky.moon.x)}, ${number(sky.moon.y)}, ${number(sky.moon.r)});
const vec2 ASH = vec2(${number(ash.wide)}, ${number((ash.wide * ash.height) / ash.width)});
const float DISC = ${number(face.disc)};
const vec3 GOLD = vec3(0.90, 0.64, 0.33);
const vec3 UMBER = vec3(0.50, 0.30, 0.20);
const vec3 EARTH = vec3(0.54, 0.60, 0.68);
const vec2 SUN = normalize(vec2(-0.966, 0.259));      // where its light stays longest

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

void main() {
  vec2 at = vec2(gl_FragCoord.x, room.y - gl_FragCoord.y) / px;
  vec2 uv = (at - frame.xy) / vec2(frame.z, frame.z * SHAPE);
  vec2 p = (uv - MOON.xy) * vec2(1.0, SHAPE) / MOON.z;      // from the moon's middle, in half widths of it
  float d = length(p);

  float turn = smoothstep(0.05, 0.80, gone) * 0.35 + 0.65 * clamp((gone - 0.05) / 0.75, 0.0, 1.0);
  float a = turn * 3.14159265;
  float full = 0.5 + 0.5 * cos(a);
  float round_ = 1.0 - smoothstep(0.0, 0.42, turn);
  float shines = pow(full, 0.62) * (1.0 - smoothstep(0.90, 1.0, turn));
  float side = mix(smoothstep(-0.75, 0.95, dot(p / max(d, 0.001), SUN)), 1.0, max(round_, 0.55 * smoothstep(1.3, 0.2, d)));

  // ---- The clouds: gold as far as the moon's light reaches
  vec3 lit = texture2D(litAt, uv).rgb;
  vec3 sky = texture2D(nightAt, uv).rgb;
  float near = texture2D(nearAt, uv).r;
  float reach = mix(0.6, 9.0, full * full);
  float gold = shines * side * mix(1.0 - smoothstep(reach * 0.45, reach * 1.25, d), 1.0, round_ * full);
  // The brightest of a cloud keeps its gold longest
  float bright = dot(lit, vec3(0.3, 0.5, 0.2));
  gold = clamp(gold * (1.0 + 0.5 * (bright - 0.3) * (1.0 - gold)), 0.0, 1.0);
  vec3 clouds = mix(sky, lit, gold);
  float stars = texture2D(starsAt, uv).a;
  clouds = mix(clouds, texture2D(starsAt, uv).rgb / max(stars, 0.001), stars * smoothstep(0.55, 0.98, gone));

  // ---- What shines about the moon, and the cloud before it takes a little of that
  vec2 heart = SUN * 0.42 * (1.0 - full);
  float off = max(0.0, length(p - heart) - (1.0 - 0.42 * (1.0 - full)));
  float glow = shines * side * (0.40 * exp(-off * 7.5) + 0.12 * exp(-off * 2.0));
  vec3 behind = 1.0 - (1.0 - clouds) * (1.0 - GOLD * glow);
  vec3 before = 1.0 - (1.0 - clouds) * (1.0 - GOLD * glow * 0.34);

  // ---- The moon
  float lights = clamp(gold + glow, 0.0, 1.0);        // how much light there is at this place: the ash is seen where there is little
  vec3 scene = behind;
  // Both are read everywhere, also where they aren't: at the edge of a branch the picture's smallest self would show as a line
  vec4 paint = texture2D(faceAt, p * DISC + 0.5);
  vec2 on = p / (ASH * 2.0) + 0.5;
  vec4 ash = texture2D(ashAt, on);                    // premultiplied
  if (d < 1.06) {
    float z = sqrt(max(0.0, 1.0 - d * d));
    float grey = 1.0 - dot(paint.rgb, vec3(0.3, 0.5, 0.2));
    float rough = (tooth(p * 74.0) - 0.5) * 0.04 + (tooth(p * 19.0 + 7.0) - 0.5) * 0.06 - grey * 0.07;
    float high = dot(vec3(p, z), vec3(SUN * sin(a), cos(a)));
    float day = smoothstep(-0.08, 0.62, mix(high + rough, 1.0, round_ * round_ * round_));
    day *= mix(0.82 + 0.18 * smoothstep(0.0, 0.9, high), 1.0, round_);
    // Its seas are warm earth, its bright land is cream, as the painter's gold about it asks
    float land = 1.0 - grey;
    vec3 warm = mix(mix(vec3(0.44, 0.35, 0.28), vec3(0.79, 0.69, 0.55), smoothstep(0.15, 0.68, land)), vec3(1.0, 0.95, 0.83), clamp((land - 0.56) / 0.50, 0.0, 1.0));
    warm *= mix(vec3(1.0), vec3(0.98, 0.90, 0.76), 0.8 * d * d * d) * (1.0 + 0.05 * round_);
    vec3 shown = warm * mix(UMBER, vec3(1.0), smoothstep(0.0, 0.62, day)) * day;
    // Unlit it is the night, and a trace of its face in the earth's light
    vec3 earth = EARTH * (0.035 + 0.075 * paint.g * paint.g) * (0.7 + 0.3 * z);
    shown += (sky * 0.62 + earth) * (1.0 - smoothstep(0.0, 0.7, day));
    float there = smoothstep(1.0, 0.985, d) * (1.0 - smoothstep(0.74, 0.94, gone));
    scene = mix(behind, shown, there);
    lights = mix(lights, day, there);
  }
  scene = mix(scene, before, near);
  lights = mix(lights, lights * 0.8, near);

  // ---- The ash
  if (on.x > 0.0 && on.x < 1.0 && on.y > 0.0 && on.y < 1.0) {
    float seen = mix(1.0, mix(0.30, 0.12, round_), smoothstep(0.02, 0.62, lights));
    vec3 colour = ash.rgb * mix(vec3(1.0), vec3(1.08, 1.0, 0.86), smoothstep(0.0, 0.5, shines));
    scene = scene * (1.0 - ash.a * seen) + colour * seen;
  }
  scene += (grain(gl_FragCoord.xy * 0.37) - 0.5) / 255.0;
  gl_FragColor = vec4(scene, 1.0);
}`;

export async function remainsLight(canvas, { sky, ash, face }) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const pictures = await Promise.all([sky.lit, sky.night, sky.near, sky.stars, ash.src, face.src].map(pictured));
  if (gl.isContextLost()) return null;

  const program = gl.createProgram();
  gl.attachShader(program, shader(gl, gl.VERTEX_SHADER, PLACE));
  gl.attachShader(program, shader(gl, gl.FRAGMENT_SHADER, light(sky, ash, face)));
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const at = Object.fromEntries(['room', 'px', 'frame', 'gone'].map((name) => [name, gl.getUniformLocation(program, name)]));
  // The ash and the face are drawn smaller than they are: they need their smaller selves (squared)
  ['litAt', 'nightAt', 'nearAt', 'starsAt', 'ashAt', 'faceAt'].forEach((name, unit) => {
    const isSmaller = unit > 3;
    gl.uniform1i(gl.getUniformLocation(program, name), unit);
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, unit === 3 || unit === 4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, isSmaller ? squared(pictures[unit], name === 'ashAt' ? 2048 : 1024) : pictures[unit]);
    if (isSmaller) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, isSmaller ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });

  return {
    size(width, height, dpr) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.room, canvas.width, canvas.height);
      gl.uniform1f(at.px, dpr);
    },
    draw(gone, { x, y, w }) {
      gl.uniform1f(at.gone, gone);
      gl.uniform3f(at.frame, x, y, w);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
