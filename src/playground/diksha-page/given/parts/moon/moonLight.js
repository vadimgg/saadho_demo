/*
  The full moon and its light (WebGL). As it comes up its light falls on the clouds round it, the nearest of them stand before its foot, and a thin one goes by over it
  and takes some of its light.

    const light = await moonLight(canvas, { face, clouds, sky, isFine, night });      null where the browser has no WebGL
    light.size(width, height, dpr);
    light.draw({ x, y, r, light, turn, tilt }, { clouds: { x, y, w, h }, drift });      as often as something changes

  face      the picture of the moon, an <img> that has loaded;  clouds: the address of the picture of the clouds;  sky: what kind of sky it is (pictures.js, SKIES)
  isFine    the moon is drawn so large that its picture is kept twice as fine
  night     the colour of the night it stands in, of 255: what it is before its light comes
  x, y, r   its middle and half its width, in the canvas's px;  light: 0–1, how far it has come up
  turn      how far it has waned: 0 (left out) full, 0.5 half, 1 dark. What isn't lit of it isn't drawn: there one sees what it stands before
  tilt      where its light is left: 0 at the left, more of it lower (radians)
  clouds    where the picture of the clouds lies, in the same px. Of a sky with clouds `behind` that is exactly where the page has it: where it is light a cloud shines, where it is
            dark, low before the moon, it is thick. `veils` are drawn here alone
  drift     how far the thin cloud before the moon has gone, in the picture's widths
*/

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
uniform vec3 moon;
uniform float lit;
uniform float bank;            // 1: clouds of the page, behind the moon and before its foot; 0: thin ones, drawn here
uniform float thick;
uniform float glowing;
uniform float ring;
uniform float silver;
uniform float rounded;
uniform vec3 night;
uniform float turn;            // 0 full … 1 dark
uniform float tilt;

const float DISC = 0.47;       // half the disc's width in the picture (paint/face.mjs)
const vec3 GOLD = vec3(0.90, 0.65, 0.33);
const vec3 IVORY = vec3(1.0, 0.87, 0.64);
const vec3 WARM = vec3(1.0, 0.76, 0.56);      // thin over slate, where gold would turn to olive
const vec3 EMBER = vec3(1.0, 0.84, 0.66);     // what the air leaves of its first light
const vec3 SILVER = vec3(0.88, 0.89, 0.86);
const vec3 BRONZE = vec3(0.47, 0.38, 0.27);
const vec3 SLATE = vec3(0.33, 0.37, 0.39);

float grain(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
// How light the clouds are there: 0 in the night between them, and past the picture
float cloudAt(vec2 at) {
  vec2 uv = (at - cloudsAt.xy) / cloudsAt.zw;
  vec2 in0 = step(vec2(0.0), uv) * step(uv, vec2(1.0));
  float seen = dot(texture2D(clouds, uv).rgb, vec3(0.3, 0.5, 0.2));
  return mix(seen, max(0.0, seen - 0.12) * 1.14, bank) * in0.x * in0.y;
}

void main() {
  vec2 at = vec2(gl_FragCoord.x, room.y - gl_FragCoord.y) / px;
  vec2 p = (at - moon.xy) / moon.z;
  float d = length(p);
  vec4 all = vec4(0.0);        // premultiplied; light alone has little alpha: it is laid over what is under it
  if (d < 4.6 && lit > 0.0) {
    // Waning: the sun goes round it, and what it lights is less and less, at the left
    float a = turn * 3.14159265;
    float whole = 1.0 - smoothstep(0.0, 0.14, turn);
    float full = 0.5 + 0.5 * cos(a);
    vec2 side = vec2(-cos(tilt), sin(tilt));
    vec2 off = vec2(drift, 0.0) * cloudsAt.zw;
    float cloud = cloudAt(at - off * (1.0 - bank)) * (1.0 - 0.4 * ring);
    // The dark bank stands before its foot and keeps its light back: there the picture itself is seen. Its thin edge lets both through
    float before = bank * (1.0 - smoothstep(0.05, 0.3, cloud)) * smoothstep(0.3, 0.7, p.y);

    // ---- What shines round it, most in the clouds
    float aside = 0.42 * (1.0 - full);             // its light comes from what is left of it
    float far = max(0.0, length(p - side * aside) - (1.0 - aside));
    float to = mix(smoothstep(-0.5, 0.9, dot(p / max(d, 0.001), side)), 1.0, whole) * mix(pow(full, 0.55), 1.0, whole);
    float glow = glowing * (0.30 * exp(-far * 15.0) + 0.16 * exp(-far * 4.5) + 0.06 * exp(-far * 1.6));
    float inCloud = cloud * mix(0.34, 0.6, bank) * exp(-far * 2.0);
    float shine = glow * (0.72 + cloud) * (1.0 - 0.9 * before) + inCloud;
    vec3 colour = mix(mix(GOLD, IVORY, exp(-far * 6.0)), SILVER, silver * 0.8);
    // In a high veil it is one wide breath of warm ivory, which has gone out before it reaches the words over and under the moon
    vec3 light = colour * shine * (1.0 - smoothstep(3.0, 4.5, d));
    float out1 = 1.0 - smoothstep(0.9, 1.56, d);
    light = mix(light, colour * inCloud + (IVORY * 0.34 * exp(-far * 16.0) + WARM * 0.2 * out1 * out1) * (0.85 + 0.5 * cloud), ring) * pow(lit, 1.8) * to;
    // Light on light: it comes near white and never past it
    all = vec4(light, 0.85 * max(light.r, max(light.g, light.b)));

    // ---- The moon itself
    vec4 seen = texture2D(face, clamp(p * DISC + 0.5, 0.0, 1.0));
    float disc = seen.a * step(d, 1.06);
    if (disc > 0.0) {
      // Full, it shines so that its seas pale
      vec3 shown = mix(seen.rgb, vec3(1.0, 0.93, 0.77), 0.16) * 1.05;
      shown = mix(shown, dot(shown, vec3(0.3, 0.5, 0.2)) * vec3(1.01, 1.0, 0.95), silver);
      shown *= 1.0 - rounded * smoothstep(0.5, -1.1, dot(p, vec2(0.95, -0.3))) * 0.75;
      // A thin cloud goes by before it, and takes its light
      float thin = mix(smoothstep(0.0, 0.8, cloud), smoothstep(0.04, 0.5, cloudAt(at - off + vec2(0.13, 0.06) * cloudsAt.zw)) * smoothstep(-0.7, 0.8, p.y), bank);
      shown = mix(shown, mix(mix(BRONZE, SLATE, silver), mix(IVORY, SILVER, silver), mix(0.25, 0.5, bank)), thick * thin);
      // One never sees through a moon: it is whole from its first light on, only dim then, and warm, and hides the clouds behind it. What it
      // lights comes after it, never before (the clouds of the page too: useMoonRise, cloudsLit)
      vec3 dim = mix(night, shown * mix(EMBER, vec3(1.0), lit), pow(lit, 0.8));
      // What isn't lit is the dark it stands before: no disc is left there
      float high = dot(vec3(p, sqrt(max(0.0, 1.0 - d * d))), vec3(side * sin(a), cos(a)));
      float day = mix(smoothstep(0.0, mix(0.22, 0.07, turn), high - 0.1 * (1.0 - turn) * (1.0 - dot(seen.rgb, vec3(0.3, 0.5, 0.2)))), 1.0, whole);
      all *= 1.0 - disc * (1.0 - day);
      float cover = disc * (1.0 - before) * smoothstep(0.0, 0.08, lit) * day;
      all = vec4(dim * cover, cover) + all * (1.0 - cover);
    }
  }
  // Too fine to see, and no ring shows where the glow thins
  all.rgb += (grain(gl_FragCoord.xy * 0.37) - 0.5) / 255.0 * step(0.001, all.r);
  gl_FragColor = all;
}`;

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

export async function moonLight(canvas, { face, clouds, sky, isFine, night }) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const pictures = [face, await pictured(clouds)];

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

  const at = Object.fromEntries(['room', 'px', 'face', 'clouds', 'cloudsAt', 'drift', 'moon', 'lit', 'bank', 'thick', 'glowing', 'ring', 'silver', 'rounded', 'night', 'turn', 'tilt'].map((name) => [name, gl.getUniformLocation(program, name)]));
  pictures.forEach((picture, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    // Its colour as it is, also where it thins out at the edge
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, squared(picture, unit === 0 && isFine ? 2048 : 1024));
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  });
  gl.uniform1i(at.face, 0);
  gl.uniform1i(at.clouds, 1);
  gl.uniform1f(at.bank, sky.behind ? 1 : 0);
  gl.uniform1f(at.thick, sky.thick);
  gl.uniform1f(at.glowing, sky.glow);
  gl.uniform1f(at.ring, sky.ring);
  gl.uniform1f(at.silver, sky.silver);
  gl.uniform1f(at.rounded, sky.round);
  gl.uniform3fv(at.night, night.map((c) => c / 255));

  return {
    size(width, height, dpr) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.room, canvas.width, canvas.height);
      gl.uniform1f(at.px, dpr);
    },
    draw({ x, y, r, light, turn = 0, tilt = 0 }, { clouds: c, drift = 0 }) {
      gl.uniform4f(at.cloudsAt, c.x, c.y, c.w, c.h);
      gl.uniform1f(at.drift, drift);
      gl.uniform3f(at.moon, x, y, r);
      gl.uniform1f(at.lit, light);
      gl.uniform1f(at.turn, turn);
      gl.uniform1f(at.tilt, tilt);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

/** A picture on a square whose sides are a power of two: the first WebGL makes smaller ones only of those, and without them a small moon would glitter. */
function squared(picture, side) {
  const sheet = document.createElement('canvas');
  sheet.width = sheet.height = side;
  sheet.getContext('2d').drawImage(picture, 0, 0, side, side);
  return sheet;
}
