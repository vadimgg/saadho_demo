/*
  The two skies the moon goes over, out of paintings of ours:

    node src/playground/diksha-page/pages/moon/paint/clouds.mjs <Midnight Nebula Mist.png>

  night-clouds   only the clouds of that painting, as a veil one sees through (how light it is there has become how thick the veil is), so it lies on any night
  moonless-sky   the storm clouds of tripundra-mist-dusk with their gold gone out, and without its three lines: what lies round the moon when it is dark
*/
import sharp from 'sharp';

const [nebula] = process.argv.slice(2);
const CLOUD = [150, 170, 180]; // the slate of `dusk`, lit

async function veil(light, { width, height }, floor, gain, most, out) {
  const data = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const x = (i % width) / width, y = Math.floor(i / width) / height;
    // It ends before its edges do
    const edge = Math.min(1, x / 0.12, (1 - x) / 0.12) * Math.min(1, y / 0.2, (1 - y) / 0.24);
    const soft = Math.max(0, edge) ** 2 * (3 - 2 * Math.max(0, edge));
    data.set([...CLOUD, 255 * soft * Math.min(most, Math.max(0, light(i) - floor) * gain)], i * 4);
  }
  await sharp(data, { raw: { width, height, channels: 4 } }).resize(1280).webp({ quality: 40, alphaQuality: 92 }).toFile(out);
  console.log(out);
}

// (A breath softer than they were painted: seen by the moon's light alone, every scale of the paint would shine)
const grey = (image) => image.clone().removeAlpha().greyscale().blur(2.4).raw().toBuffer({ resolveWithObject: true });

if (nebula) {
  const { data, info } = await grey(sharp(nebula));
  await veil((i) => data[i] / 255, info, 0.075, 2.1, 0.42, 'assets/paintings/night-clouds.webp');
}

const storm = sharp('assets/paintings/tripundra-mist-dusk.png');
const { data, info } = await grey(storm);
// Measured against how light it is all round, the glow goes and the clouds stay
const { data: round } = await sharp(data, { raw: { width: info.width, height: info.height, channels: 1 } }).blur(70).greyscale().raw().toBuffer({ resolveWithObject: true });
// The three lines (and the light they gave) lie at its middle, 22.9% down: the sky from beside them is laid over
const lines = (i) => {
  const x = (i % info.width) / info.width - 0.5, y = (Math.floor(i / info.width) / info.height - 0.229) * (info.height / info.width);
  return Math.max(0, 1 - ((x / 0.085) ** 2 + (y / 0.05) ** 2));
};
const clear = (i) => data[i] / (round[i] + 26);
const beside = Math.round(info.width * 0.2);
await veil((i) => {
  const over = Math.min(1, lines(i) * 2);
  return over ? clear(i) * (1 - over) + clear(i - beside) * over : clear(i);
}, info, 0.46, 0.36, 0.3, 'assets/paintings/moonless-sky.webp');
