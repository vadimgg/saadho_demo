/*
  The sky as its stars come (WebGL): light alone, added to the night it lies on.

    const sky = starLight(canvas);                       null where the browser has no WebGL
    sky.size(width, height, dpr);
    sky.draw({ come, middle, from, moon: { x, y, r } });       as often as something changes

  come     how far the moon has waned, 0–1: each star comes at its own time, softly, the bright ones first; with the faintest comes the light of those too faint to be seen singly
  middle   the middle of the sky, in the canvas's px
  moon     nothing is seen through the moon, whether it is lit or not
  from     how far down the canvas the stars begin: over them is the title. The sky grows light from the canvas's upper edge on, so slowly that no edge is seen
*/
import { FIELD, starField } from './starField.js';

const STAR = {
  place: `
attribute vec4 star;      // x, y, how wide, how bright
attribute vec2 kind;      // how warm, when
uniform vec2 room;
uniform vec3 moon;
uniform float px, come, middle, from;
varying vec4 light;
varying float seed;
void main() {
  vec2 at = vec2(star.x + middle, star.y);
  float there = smoothstep(kind.y, kind.y + 0.1, come) * step(moon.z * 1.08, distance(at, moon.xy)) * smoothstep(from, from + 44.0, at.y);
  vec3 warm = mix(vec3(0.96, 0.95, 0.9), kind.x > 0.0 ? vec3(1.0, 0.84, 0.62) : vec3(0.72, 0.84, 1.0), abs(kind.x));
  light = vec4(warm, star.w * there);
  seed = fract(abs(star.x) * 0.37 + star.y * 0.11) * 6.28;
  gl_PointSize = there > 0.0 ? (star.z + 1.0) * px : 0.0;
  gl_Position = vec4(at * px / room * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}`,
  // A grain of paint: soft, and not quite round
  light: `
precision mediump float;
varying vec4 light;
varying float seed;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  p = mat2(cos(seed), sin(seed), -sin(seed), cos(seed)) * p;
  float d = length(p * vec2(1.0, 1.0 + 0.22 * fract(seed * 7.0)));
  float a = light.a * (0.78 * smoothstep(0.62, 0.1, d) + 0.22 * smoothstep(1.0, 0.0, d));
  gl_FragColor = vec4(light.rgb * a, 0.0);
}`,
};

const VEIL = {
  place: 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }',
  light: `
precision highp float;
uniform vec2 room;
uniform vec2 field;
uniform float px, come, middle, from;
uniform sampler2D thick;
void main() {
  vec2 at = vec2(gl_FragCoord.x, room.y - gl_FragCoord.y) / px;
  float here = texture2D(thick, vec2((at.x - middle) / field.x + 0.5, at.y / field.y)).r;
  float much = (0.5 + 0.6 * here) * (0.72 + 0.45 * at.y / room.y * px) * smoothstep(0.0, from + 40.0, at.y) * smoothstep(0.2, 1.0, come);
  // Finer than the eye sees, so that the dark has no steps
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  gl_FragColor = vec4(vec3(0.068, 0.088, 0.104) * much + grain * 1.6 / 255.0 * step(0.02, much), 0.0);
}`,
};

function made(gl, { place, light }) {
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, place], [gl.FRAGMENT_SHADER, light]]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return { program, at: (name) => gl.getUniformLocation(program, name), takes: (name) => gl.getAttribLocation(program, name) };
}

export function starLight(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const { stars, thick } = starField();
  const veil = made(gl, VEIL), star = made(gl, STAR);
  const held = (data) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return buffer;
  };
  const sheet = held(new Float32Array([-1, -1, 3, -1, -1, 3])), points = held(stars);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, thick.across, thick.down, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, Uint8Array.from(thick.grid, (v) => Math.round(v * 255)));
  for (const [what, how] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, what, how);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);

  let px = 1;
  function use({ program, at }, { come, middle, from }) {
    gl.useProgram(program);
    gl.uniform2f(at('room'), canvas.width, canvas.height);
    gl.uniform1f(at('px'), px);
    gl.uniform1f(at('come'), come);
    gl.uniform1f(at('middle'), middle);
    gl.uniform1f(at('from'), from);
  }
  return {
    size(width, height, dpr) {
      px = dpr;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(now) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      use(veil, now);
      gl.uniform2f(veil.at('field'), FIELD.width, FIELD.height);
      const corner = veil.takes('a');
      gl.bindBuffer(gl.ARRAY_BUFFER, sheet);
      gl.enableVertexAttribArray(corner);
      gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      use(star, now);
      gl.uniform3f(star.at('moon'), now.moon.x, now.moon.y, now.moon.r);
      const place = star.takes('star'), kind = star.takes('kind');
      gl.bindBuffer(gl.ARRAY_BUFFER, points);
      gl.enableVertexAttribArray(place);
      gl.vertexAttribPointer(place, 4, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(kind);
      gl.vertexAttribPointer(kind, 2, gl.FLOAT, false, 24, 16);
      gl.drawArrays(gl.POINTS, 0, stars.length / 6);
    },
  };
}
