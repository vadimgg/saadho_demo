/**
 * Prototype: the paths of a wave edge, drawn in code as a stand-in for the artist's own
 * (saadho-animations). The edge is the top of the section below, laid over the foot of the
 * one above: a filled wave whose lower edge is the section's. 'line' adds one tapered brush
 * stroke riding above it; 'double' a second, paler wave behind the first, like a wash.
 */
const W = 1200;
const H = 60;
const Y = 40;
const AMP = 8;
const FREQ = 1.2;
const PHASE = 0.4;

const waveY = (x, y0, phase = PHASE) => y0 + Math.sin((x / W) * Math.PI * 2 * FREQ + phase) * AMP;
const f = (n) => n.toFixed(1);

// The wave filled down to the section's top
function fill(y0, phase) {
  let d = '';
  for (let x = 0; x <= W; x += 10) d += `${x ? 'L' : 'M'}${x} ${f(waveY(x, y0, phase))} `;
  return `${d}L${W} ${H} L0 ${H}Z`;
}

// One stroke that swells from nothing in the middle outward and tapers at both ends, as a
// brush lifts at each end
function stroke(y0, weight) {
  const top = [];
  const bot = [];
  for (let x = 0; x <= W; x += 10) {
    const half = (weight * Math.pow(Math.sin((x / W) * Math.PI), 0.6)) / 2;
    const y = waveY(x, y0);
    top.push(`${x} ${f(y - half)}`);
    bot.push(`${x} ${f(y + half)}`);
  }
  return `M${top.join('L')}L${bot.reverse().join('L')}Z`;
}

export function waveEdge(kind) {
  if (kind === 'wave-double') return { band: fill(Y - 9, PHASE - 0.5), edge: fill(Y + 3, PHASE) };
  return { edge: fill(Y, PHASE), line: stroke(Y - 12, 3.4) };
}

export const WAVE_EDGE_SIZE = { width: W, height: H };
