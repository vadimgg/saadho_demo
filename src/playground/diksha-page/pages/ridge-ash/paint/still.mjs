/*
  The three lines as they end, drawn by ashPainter.js itself and kept as a picture, for where nothing can be drawn (no script, no WebGL). Run again after ash.py or ashPainter.js has changed,
  with a browser that Playwright can start:

    node src/playground/diksha-page/pages/ridge-ash/paint/still.mjs <the folder of playwright> <the browser>
*/
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const [playwright, executablePath] = process.argv.slice(2);
const { chromium } = createRequire(import.meta.url)(playwright);
const HERE = new URL('../', import.meta.url);
/** How wide the moon is in it, css px; the picture is half as large again. */
const MOON = { wide: 380, narrow: 184 };
const TYPES = { js: 'text/javascript', json: 'application/json', webp: 'image/webp' };

const server = createServer((request, answer) => {
  const name = request.url.slice(1);
  answer.setHeader('content-type', TYPES[name.split('.').at(-1)] ?? 'text/html');
  answer.end(name && name !== 'favicon.ico' ? readFileSync(new URL(name, HERE)) : '<!doctype html><canvas></canvas>');
}).listen(0);
const browser = await chromium.launch({ executablePath });
const page = await browser.newPage({ deviceScaleFactor: 1.5 });
await page.goto(`http://localhost:${server.address().port}/`);
for (const [kind, width] of Object.entries(MOON)) {
  const url = await page.evaluate(async ([kind, width]) => {
    const { ashPainter, ALL_OVER } = await import('/ashPainter.js');
    const hand = (await (await fetch('/hand.json')).json())[kind];
    const [left, top, right, bottom] = hand.box;
    const canvas = document.querySelector('canvas').cloneNode();
    document.body.replaceChildren(canvas);
    Object.assign(canvas.style, { width: `${(right - left) * width}px`, height: `${(bottom - top) * width}px` });
    const painter = await ashPainter(canvas, { ash: `/ash-${kind}.webp`, wall: '/wall.webp', hand });
    // As wide as the page lays the rock (ash-moon.css)
    const wide = kind === 'wide' ? 1920 : 920;
    painter.fit({ moon: { x: -left * width, y: -top * width, width }, stone: { x: (left - (hand.fingers[1][0] + hand.fingers[1][1]) / 2) * width, y: (420 / 1920) * wide - width / 2 + top * width, width: wide } });
    painter.draw(ALL_OVER);
    return canvas.toDataURL();
  }, [kind, width]);
  await sharp(Buffer.from(url.split(',')[1], 'base64')).webp({ quality: 45, alphaQuality: 50 }).toFile(fileURLToPath(new URL(`lines-${kind}.webp`, HERE)));
}
await browser.close();
server.close();
