/*
  Draws one sheet being painted over: two pictures of it are laid over a first, each point at its own time (the map `when`, made with the strokes themselves: paint/night.py). So a stroke is seen going over
  the sheet, with the edge the brush gave it.
*/
const VERTEX = `
attribute vec2 at;
varying vec2 uv;
void main() { uv = vec2(at.x, 1.0 - at.y); gl_Position = vec4(at * 2.0 - 1.0, 0.0, 1.0); }`;

const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D moon, dark, ash, when;
uniform float light, night, powder;
/* A stroke comes over a point in this much of the whole time; the light on the clouds after the ash (late in its map) far more slowly */
const float STROKE = 0.045, POWDER = 0.02, LIGHT = 0.1;
float over(float time, float soft, float now) { return smoothstep(time - soft, time + soft, now * (1.0 + 2.0 * soft) - soft); }
void main() {
  float y = clamp(uv.y, 0.001, 0.999) * 0.5;
  float one = texture2D(when, vec2(uv.x, y)).r, two = texture2D(when, vec2(uv.x, y + 0.5)).r;
  vec3 none = texture2D(dark, uv).rgb;
  /* The light comes in the same strokes, from the foot of the sheet and its sides to the moon */
  vec3 c = mix(none, texture2D(moon, uv).rgb, over(0.62 * one + 0.38 * (1.0 - uv.y), STROKE, light));
  c = mix(c, none, over(one, STROKE, night));
  c = mix(c, texture2D(ash, uv).rgb, over(two, mix(POWDER, LIGHT, smoothstep(0.66, 0.78, two)), powder));
  gl_FragColor = vec4(c, 1.0);
}`;

const PICTURES = ['moon', 'dark', 'ash', 'when'];

/**
 * pictures: { moon, dark, ash, when }, images that are there; or none yet, and each is given when it has come.
 * Returns { give(name, image), size(w, h), draw(night, powder, light), end() }, each 0 to 1 (`light`: how much of the moonlight has come, all of it if nothing is said), or null where there is no WebGL.
 */
export function paintedOver(canvas, pictures = {}) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, 'at');
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const most = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  const give = (name, image) => {
    const i = PICTURES.indexOf(name);
    if (Math.max(image.naturalWidth ?? image.width, image.naturalHeight ?? image.height) > most) throw new Error('too large a picture');
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    for (const [what, how] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, what, how);
    gl.uniform1i(gl.getUniformLocation(program, name), i);
  };
  Object.entries(pictures).forEach(([name, image]) => give(name, image));
  const light = gl.getUniformLocation(program, 'light');
  const night = gl.getUniformLocation(program, 'night');
  const powder = gl.getUniformLocation(program, 'powder');
  return {
    give,
    size(w, h) {
      canvas.width = Math.round(w);
      canvas.height = Math.round(h);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(one, two, lit = 1) {
      gl.uniform1f(light, lit);
      gl.uniform1f(night, one);
      gl.uniform1f(powder, two);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    end: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}
