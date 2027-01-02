/*
  The light on the painted moon (WebGL). The moon is one painting, its whole face lit (assets/paintings/moon-face.webp); here the sun goes round it, so it can stand at any
  hour of its waning and pass through all of them, and stay the same painted moon: where the light ends, it ends in the paper's tooth, through umber into the night, as a wash does.
  What isn't lit is only just there, in the light the earth gives back, and hides the sky behind it. Its light lies on the clouds round it (assets/paintings/night-clouds.webp).

    const sky = await moonLight(canvas, { face: url, clouds: url, night: [23, 32, 36] });      null where the browser has no WebGL
    sky.size(width, height, dpr);
    sky.draw(moons, { clouds: { x, y, w, h }, drift });                   as often as something changes

  night     the colour of the night it stands in, of 255: what isn't lit of it is that, a breath lighter
  moons     [{ x, y, r, turn, light }]: its middle and half its width, in the canvas's px; `turn`, how far it has waned: 0 full, 0.5 half, 1 dark, the lit side at the left;
            `light`, 0–1, how far it has come up. One over another, the last on top
  clouds    where the painting of the clouds lies, in the same px: exactly where the page has it
  drift     how far the thin cloud before the moon has gone, in its widths
*/

const MOST = 5;

const PLACE = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const LIGHT = `
precision highp float;
uniform vec2 room;
uniform float px;
uniform sampler2D face;
uniform sampler2D clouds;
uniform vec4 cloudsAt;
uniform float drift;
uniform int many;
uniform vec4 moon[${MOST}];   // x, y, r, turn
uniform float lit[${MOST}];
uniform vec3 night;

const float DISC = 0.47;       // half the disc's width in the painting (paint/face.mjs)
const vec3 GOLD = vec3(0.90, 0.65, 0.33);
const vec3 UMBER = vec3(0.46, 0.27, 0.22);
const vec3 EARTH = vec3(0.54, 0.60, 0.72);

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
float cloudAt(vec2 at) {
  vec2 uv = (at - cloudsAt.xy) / cloudsAt.zw;
  vec2 in0 = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  return texture2D(clouds, uv).a * in0.x * in0.y;
}

void main() {
  vec2 at = vec2(gl_FragCoord.x, room.y - gl_FragCoord.y) / px;
  vec4 all = vec4(0.0);        // premultiplied; light alone has no alpha, and is added to what lies under it
  float cloud = cloudAt(at);

  for (int i = 0; i < ${MOST}; i++) {
    if (i >= many) break;
    vec4 m = moon[i];
    vec2 p = (at - m.xy) / m.z;
    float d = length(p);
    if (d > 4.6 || lit[i] <= 0.0) continue;

    float a = m.w * 3.14159265;
    float full = 0.5 + 0.5 * cos(a);                  // how much of it is lit
    float round_ = 1.0 - smoothstep(0.0, 0.5, m.w);   // full, it shines to every side
    vec3 sun = vec3(-sin(a) * 0.966, sin(a) * 0.259, cos(a));
    vec2 side = normalize(vec2(-0.966, 0.259));

    // ---- What shines round it: most at its lit limb, and in the clouds
    vec2 heart = side * 0.42 * (1.0 - full);
    float far = max(0.0, length(p - heart) - (1.0 - 0.42 * (1.0 - full)));
    float to = mix(smoothstep(-0.5, 0.9, dot(p / max(d, 0.001), side)), 1.0, round_);
    float glow = 0.42 * exp(-far * 7.0) + 0.16 * exp(-far * 2.1);
    float inCloud = cloud * 2.6 * exp(-far * 1.25);
    float shine = lit[i] * pow(full, 0.55) * to * (glow * (0.72 + cloud * 1.6) + inCloud) * (1.0 - smoothstep(3.0, 4.5, d));
    all.rgb += GOLD * shine * (1.0 - all.a);

    // ---- The moon itself
    vec2 uv = p * DISC + 0.5;
    vec4 paint = texture2D(face, clamp(uv, 0.0, 1.0));
    float disc = paint.a * step(d, 1.06);
    if (disc > 0.0) {
      float z = sqrt(max(0.0, 1.0 - d * d));
      float dark = 1.0 - dot(paint.rgb, vec3(0.3, 0.5, 0.2));
      float rough = (tooth(p * 74.0) - 0.5) * 0.045 + (tooth(p * 19.0 + 7.0) - 0.5) * 0.07 - dark * 0.13;
      float high = dot(vec3(p, z), sun);
      float edge = mix(high + rough, 1.0, round_ * round_ * round_);
      float light = smoothstep(-0.07, 0.46, edge);
      light *= mix(0.80 + 0.20 * smoothstep(0.0, 0.9, high), 1.0, round_);
      // Full, it shines so that its seas pale
      vec3 sunlit = mix(paint.rgb, vec3(1.0, 0.95, 0.80), 0.30 * round_) * (1.0 + 0.05 * round_);
      vec3 day = sunlit * mix(UMBER, vec3(1.0), smoothstep(0.0, 0.62, light)) * light;
      // Under the light, the night, and a trace of its face in the earth's
      vec3 earth = EARTH * (0.048 + 0.085 * paint.g * paint.g) * (0.72 + 0.28 * z);
      vec3 shown = day + (night + earth) * (1.0 - smoothstep(0.0, 0.7, light));
      // A thin cloud goes by before it, and takes its light
      vec2 off = vec2(drift, 0.0) * cloudsAt.zw;
      float thin = smoothstep(0.03, 0.26, cloudAt(at - off + vec2(0.13, 0.06) * cloudsAt.zw)) * smoothstep(-0.7, 0.8, p.y);
      shown = mix(shown, mix(night * 1.35, GOLD * 0.62, 0.30 * full + 0.42 * light), 0.5 * thin);
      float cover = disc * lit[i];
      all = vec4(shown * cover, cover) + all * (1.0 - cover);
    }
  }
  // Too fine to see, and no ring shows where the glow thins
  all.rgb += (grain(gl_FragCoord.xy * 0.37) - 0.5) / 255.0 * step(0.001, all.r);
  gl_FragColor = all;
}`;

export const pictured = (url) => {
  const image = new Image();
  image.src = url;
  return image.decode().then(() => image);
};

export function shader(gl, kind, source) {
  const made = gl.createShader(kind);
  gl.shaderSource(made, source);
  gl.compileShader(made);
  if (!gl.getShaderParameter(made, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(made));
  return made;
}

export async function moonLight(canvas, { face, clouds, night }) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const pictures = await Promise.all([pictured(face), pictured(clouds)]);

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

  const at = Object.fromEntries(['room', 'px', 'face', 'clouds', 'cloudsAt', 'drift', 'many', 'moon', 'lit', 'night'].map((name) => [name, gl.getUniformLocation(program, name)]));
  pictures.forEach((picture, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    // Its colour as it was painted, also where it thins out at the edge
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, squared(picture));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });
  gl.uniform1i(at.face, 0);
  gl.uniform1i(at.clouds, 1);
  gl.uniform3fv(at.night, night.map((c) => c / 255));

  let scale = 1;
  return {
    size(width, height, dpr) {
      scale = dpr;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.room, canvas.width, canvas.height);
      gl.uniform1f(at.px, scale);
    },
    draw(moons, { clouds: { x, y, w, h }, drift = 0 }) {
      const shown = moons.slice(-MOST);
      gl.uniform4f(at.cloudsAt, x, y, w, h);
      gl.uniform1f(at.drift, drift);
      gl.uniform1i(at.many, shown.length);
      const places = new Float32Array(MOST * 4), lights = new Float32Array(MOST);
      shown.forEach((m, i) => {
        places.set([m.x, m.y, m.r, m.turn], i * 4);
        lights[i] = m.light;
      });
      gl.uniform4fv(at.moon, places);
      gl.uniform1fv(at.lit, lights);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

/** A picture on a square whose sides are a power of two: the first WebGL makes smaller ones only of those, and without them a small moon would glitter. */
export function squared(picture, side = 1024) {
  const sheet = document.createElement('canvas');
  sheet.width = sheet.height = side;
  sheet.getContext('2d').drawImage(picture, 0, 0, side, side);
  return sheet;
}
