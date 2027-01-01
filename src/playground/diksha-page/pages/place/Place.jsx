import { DkClosing } from '../../given/parts/DkClosing.jsx';
import { DkFaq } from '../../given/parts/DkFaq.jsx';
import { DkHero } from '../../given/parts/DkHero.jsx';
import { DkInitiation } from '../../given/parts/DkInitiation.jsx';
import { DkKnow } from '../../given/parts/DkKnow.jsx';
import { DkPath } from '../../given/parts/DkPath.jsx';
import { DkPrayer } from '../../given/parts/DkPrayer.jsx';
import { DkRemember } from '../../given/parts/DkRemember.jsx';
import { DkWelcome } from '../../given/parts/DkWelcome.jsx';
import { DkWhat } from '../../given/parts/DkWhat.jsx';
import { PlaceGather } from './PlaceGather.jsx';
import { PlaceSky } from './PlaceSky.jsx';
import { DAWN, LINGA, MOUNTAINS, POURING, WELCOME } from './pictures.js';
import './place.css';

export const theme = 'nightfall';
export const marks = 'leaf-gold';

/**
 * Diksha as the place that is kept for one: the others sit with Gurudev already, and one seat before him is free.
 *
 * The course of its light is half of it. From the welcome to the prayer the page is day; then evening comes, and in the one night, darker than any other on the site, lies the
 * request (PlaceGather). Morning comes after it, and from there on there is no dark any more, not for the questions either.
 */
export default function Place({ words }) {
  const { hero, what, welcome, path, prayer, guru, know, remember, initiation, faq, closing, request } = words;
  return (
    <main className="place-page">
      <div className="page-part"><DkHero words={hero} know={know} photo={POURING} /></div>
      <div className="page-part"><DkWhat words={what} /></div>
      <div className="page-part"><DkWelcome words={welcome} photo={WELCOME} /></div>
      <div className="page-part"><DkPath words={path} drawings="petals" backdrop={MOUNTAINS} /></div>
      <div className="page-part"><DkPrayer words={prayer} /></div>
      <div className="page-part">
        <PlaceSky hour="evening" />
        <PlaceGather id="ready" words={guru} request={request} />
      </div>
      <div className="page-part place-know"><DkKnow words={know} /></div>
      <div className="page-part"><PlaceSky hour="morning" /></div>
      <div className="page-part place-remember"><DkRemember words={remember} surface="sand" /></div>
      <div className="page-part"><DkInitiation words={initiation} form="clay" surface="dawn" foot={DAWN} /></div>
      <div className="page-part"><DkFaq words={faq} surface="sand" /></div>
      <div className="page-part"><DkClosing words={closing} painting={LINGA} /></div>
    </main>
  );
}
