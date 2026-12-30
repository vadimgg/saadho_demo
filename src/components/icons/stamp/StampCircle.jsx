import { OpenCircle } from '#components/talks/OpenCircle.jsx';

/* The play button of the site's icons: the open circle (components/talks/OpenCircle.jsx) as a stamped block of clay. A square of 100; the bead stands at 78 17. */

const drawnAs = (drawn) => function Circle(props) {
  return <OpenCircle {...props} drawn={drawn} />;
};

/** A round block of clay, with a little gold at its edge and the sign cut out of it. */
const cut = (d) => <path d={d} fill="var(--paper-painted)" />;
export const StampCircle = drawnAs({
  strokes: (
    <>
      <path d="M49 6C74 5 94 25 94 50C93 75 74 94 50 94C25 93 6 74 6 50C7 26 25 7 49 6Z" fill="var(--stamp-clay, var(--clay-600))" />
      <path d="M12 44Q17 18 44 11Q22 22 12 44Z" fill="var(--pigment-gold)" opacity=".85" />
    </>
  ),
  bead: <circle cx="78" cy="17" r="6.4" fill="var(--pigment-gold)" />,
  play: cut('M37.4 32.6Q37.6 29 41 30.6Q56 37.6 68.4 47.6Q71 50 68.4 52.4Q56 62.4 41 69.4Q37.6 71 37.4 67.4Q36.4 50 37.4 32.6Z'),
  left: cut('M35.6 33.4Q35.8 31.4 37.8 31.4L43.8 31.4Q45.8 31.4 46 33.4Q46.8 50 46 66.6Q45.8 68.6 43.8 68.6L37.8 68.6Q35.8 68.6 35.6 66.6Q34.8 50 35.6 33.4Z'),
  right: cut('M54 33.4Q54.2 31.4 56.2 31.4L62.2 31.4Q64.2 31.4 64.4 33.4Q65.2 50 64.4 66.6Q64.2 68.6 62.2 68.6L56.2 68.6Q54.2 68.6 54 66.6Q53.2 50 54 33.4Z'),
  stop: cut('M35.6 38Q35.8 35.8 38 35.6Q50 34.8 62 35.6Q64.2 35.8 64.4 38Q65.2 50 64.4 62Q64.2 64.2 62 64.4Q50 65.2 38 64.4Q35.8 64.2 35.6 62Q34.8 50 35.6 38Z'),
});

