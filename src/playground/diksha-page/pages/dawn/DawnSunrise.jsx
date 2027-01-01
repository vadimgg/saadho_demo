import daybreak from './daybreak.webp?url';

/**
 * The morning under the pillar of light: the same gold, lying down. A low sun between hills, exactly under the pillar, between the page's night and the sand of the questions.
 * The painting is valley-at-dusk (assets/paintings/), its plum turned to this page's slate and its rose to gold, its light gathered round the sun. Decorative.
 */
export function DawnSunrise() {
  return (
    <div className="dawn-sunrise" aria-hidden="true">
      <img src={daybreak} alt="" width={2172} height={724} loading="lazy" decoding="async" />
    </div>
  );
}
