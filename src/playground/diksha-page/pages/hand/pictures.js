import { parse } from 'yaml';
import told from '/assets/images.yaml?raw';

const ABOUT = parse(told);
const FILES = import.meta.glob(
  ['/assets/photos/{folded-hands-close,sangha-bow}.jpg', '/assets/photos/seva/{seva-circle,seva-serving}.jpg', '/assets/photos/glimpses/offering.jpg', '/assets/paintings/{misty-mountains,linga-no-ring}.webp'],
  { eager: true, import: 'default' },
);

/** A picture by its name in assets/images.yaml. On the site a section's `read` hands it over, in several widths (lib/images.js); the playground has the one file. */
export function picture(name) {
  const { file, ...about } = ABOUT[name];
  const { src, width, height } = FILES[`/assets/${file}`];
  return { ...about, name, src, width, height };
}
