import { getEntry } from 'astro:content';

// Every image's address, by its file. Vite serves them, named by their contents, so a changed
// image is never shown from an old copy
const URLS = import.meta.glob('/assets/{photos,paintings,icons}/**/*.{jpg,png,webp,svg}', { eager: true, query: '?url', import: 'default' });

/**
 * An image by its name in assets/images.yaml: { src, alt?, position?, focus?, … }, as the
 * components take a photo or a painting. A name or a file that isn't there stops the build.
 */
export async function imageNamed(name) {
  const entry = await getEntry('images', name);
  if (!entry) throw new Error(`there is no image named "${name}" in assets/images.yaml`);
  const { file, ...about } = entry.data;
  const src = URLS[`/assets/${file}`];
  if (!src) throw new Error(`the image "${name}" is in assets/images.yaml, but its file assets/${file} isn't there`);
  return { src, ...about };
}

/** Where a painting's subject is ("50% 23%": across, then down), as { x, y }. */
const focusOf = (focus) => {
  const [x, y] = focus.split(' ');
  return { x, y };
};

/** A painting by its name, as the sections take a backdrop: its focus as { x, y }. */
export async function paintingNamed(name) {
  const { focus, ...painting } = await imageNamed(name);
  return { ...painting, ...(focus && { focus: focusOf(focus) }) };
}

/** A photograph by its name. It must say what it shows, for people who can't see it. */
export async function photoNamed(name) {
  const photo = await imageNamed(name);
  if (!photo.alt) throw new Error(`the photo "${name}" needs its alt in assets/images.yaml: what it shows, for people who can't see it`);
  return photo;
}

/** The images of a section's small tags of one kind (<Photo name="…" />), in order. */
export const picturesIn = (parts, tag, named) => Promise.all(parts.filter((p) => p.is === tag).map((p) => named(p.attrs.name)));
