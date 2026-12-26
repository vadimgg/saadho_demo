import sharp from 'sharp';

/* Which of a film's three frames is the best to show: a face, not much lettering (a slide), not
   dark, not blurred. The face's place is kept, so that the square picture can be cut around it. */

/** { dark, blur, bars }: how dark a small frame is, how soft, and whether black bars frame it. */
export async function qualityOf(bytes) {
  const grey = sharp(bytes).greyscale();
  const { channels } = await grey.clone().stats();
  const edges = await grey.clone().convolve({ width: 3, height: 3, kernel: [0, 1, 0, 1, -4, 1, 0, 1, 0] }).stats();
  const { data, info } = await grey.clone().raw().toBuffer({ resolveWithObject: true });
  const rowMean = (y) => data.subarray(y * info.width, (y + 1) * info.width).reduce((a, b) => a + b, 0) / info.width;
  const band = Math.round(info.height * 0.06);
  const bars = Array.from({ length: band }, (_, y) => rowMean(y) + rowMean(info.height - 1 - y)).reduce((a, b) => a + b, 0) / (2 * band) < 10;
  return { dark: channels[0].mean, blur: edges.channels[0].stdev, bars };
}

/** How good a frame is; higher is better. `seen`: { n, faces, face, text }; `quality`: from qualityOf. */
export function score(seen, quality) {
  let k = (seen.faces === 1 ? 3 : seen.faces ? 1.2 : 0) - seen.text * 18 + (seen.n === 2 ? 0.3 : seen.n === 3 ? 0.2 : 0);
  if (seen.face) {
    const width = seen.face[2];
    k += -Math.abs(width - 0.13) * 6 - Math.abs(seen.face[0] + width / 2 - 0.5) * 4;
  }
  if (quality.dark < 25) k -= 2;
  if (quality.bars) k -= 1.5;
  if (quality.blur < 6) k -= 1;
  return k;
}

/** The frame to use: [{ seen, quality }] for frames 1–3 → the one with the highest score. */
export function best(frames) {
  return frames.reduce((top, f) => (top && score(top.seen, top.quality) >= score(f.seen, f.quality) ? top : f), null);
}
