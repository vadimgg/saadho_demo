import end from './end.avif';
import face from './face.webp';
import lit from './lit.avif';
import near from './near.webp';
import sign from './sign.webp';
import unlit from './unlit.avif';

const at = (file) => file.src ?? file;

/** The sky of "What is Diksha?" in its two lights, and what stands in it (paint/vibhuti.py says what each is). */
export const SKY = { lit: at(lit), unlit: at(unlit), near: at(near), sign: at(sign), face: at(face) };
/** The same sky with the three lines in it, as it is at the end. */
export const END = { src: at(end), width: 1672, height: 1201 };
