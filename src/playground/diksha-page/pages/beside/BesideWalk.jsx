import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { useNear } from '#lib/hooks.js';
import { headingId } from '#sections/parts/SectionHead.jsx';
import { useMistLifts } from './useMistLifts.js';
import { LAYERS } from './mistWay.js';
import dawn from './dawn.webp';
import far from './far.webp';
import hill from './hill.webp';
import mistFar from './mist-far.webp';
import mistLow from './mist-low.webp';
import mistMid from './mist-mid.webp';
import mistNear from './mist-near.webp';
import guru from './guru.webp';
import sadhak from './sadhak.webp';
import './beside-walk.css';

const MIST = { far: mistFar, mid: mistMid, low: mistLow, near: mistNear };
const srcOf = (file) => file.src ?? file;

/** The remembrance in which one sees who is beside them: “The Guru does not walk for you. But the Guru walks with you …” */
const WITH_YOU = 5;

/**
 * The eight remembrances over one painting: somebody stands on a hill in the mist. The painting stays while the words go by, one at a time, and the mist thins. At the sixth
 * it lifts beside them, and somebody is there, has been there all along; at the eighth the day is clear and the two look into it. The hill's foot is the earth of the
 * section after it.
 *
 * The painting is made of layers (paint/), and only their light, and for the one who walks the place, is changed (useMistLifts).
 * Without script the words stand first, all of them, and the painting after them, clear.
 */
export function BesideWalk({ id, words }) {
  const { heading, intro, items } = words;
  const scene = useRef(null);
  const isNear = useNear(scene);
  const { parts, isSeen } = useMistLifts(WITH_YOU);
  const mist = (name) => (
    <div key={name} ref={(el) => void (parts.mist.current[name] = el)} className={cx('beside-walk__mist', `beside-walk__mist--${name}`)}>
      <img src={srcOf(MIST[name])} alt="" decoding="async" />
    </div>
  );
  return (
    <section id={id} className="beside-walk" aria-labelledby={headingId(id)} data-seen={isSeen || undefined} data-near={isNear || undefined}>
      <img className="beside-walk__dawn" src={srcOf(dawn)} alt="" decoding="async" aria-hidden="true" />
      <div className="beside-walk__way">
        <div ref={scene} className="beside-walk__scene" aria-hidden="true">
          <div className="beside-walk__plate">
            <img className="beside-walk__layer" src={srcOf(far)} alt="" decoding="async" />
            {LAYERS.slice(0, 3).map(mist)}
            <img className="beside-walk__hill" src={srcOf(hill)} alt="" decoding="async" />
            <div ref={parts.walker} className="beside-walk__two">
              <img className="beside-walk__guru" src={srcOf(guru)} alt="" decoding="async" />
              <img className="beside-walk__sadhak" src={srcOf(sadhak)} alt="" decoding="async" />
            </div>
            {mist('near')}
          </div>
        </div>
        <div className="beside-walk__words container">
          <header className="beside-walk__head">
            <h2 id={headingId(id)} className="t-title">{heading}</h2>
            <p className="beside-walk__intro t-lede">{intro}</p>
          </header>
          <ol ref={parts.words} className="beside-walk__list">
            {items.map(({ first, rest }, i) => (
              <li key={first} className={cx('beside-walk__item', i === WITH_YOU && 'beside-walk__item--with')}>
                <div ref={(el) => void (parts.said.current[i] = el)} className="beside-walk__said">
                  <p className="beside-walk__first t-title-s">{first}</p>
                  <p className="beside-walk__rest t-body-l">{rest}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
