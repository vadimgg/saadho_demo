import { useRef } from 'react';
import { useInView } from '#lib/hooks.js';
import { RequestButton } from '../../given/RequestButton.jsx';
import { GAZE } from './pictures.js';
import { SeenSign } from './SeenSign.jsx';
import { useOpening } from './useOpening.js';
import './seen-gaze.css';

const { photo, eyes, face } = GAZE;
const PLACE = { '--eyes-x': eyes.x, '--eyes-y': eyes.y, '--face': face, '--shape': photo.width / photo.height };

/**
 * "The Guru knows when you are ready". Evening comes down over the paper; in the dark a line of light, and as one scrolls it opens, until one sees his eyes and
 * nothing else. So it stays a while. Then it opens wholly, and the words stand beside him, with the request. After it, morning.
 *
 * The photograph is one; two fields of the night lie over it and draw apart. When what happens is in seen-gaze.css; how far it is, in useOpening.js.
 * The heading and the seed's sentence stand once over and under his eyes, and once beside him, where they stay: only those are read out.
 */
export function SeenGaze({ guru, request }) {
  const room = useRef(null);
  const stage = useRef(null);
  useOpening(room);
  const isHere = useInView(stage, 0.2);
  return (
    <section id="request" className="seen-gaze" aria-labelledby="request-title">
      <div className="seen-gaze__evening" />
      <div ref={room} className="seen-gaze__room" data-nav="dark" style={PLACE}>
        <div ref={stage} className="seen-gaze__stage" data-here={isHere || undefined}>
          <img className="seen-gaze__photo" src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" />
          <div className="seen-gaze__first-light" />
          <div className="seen-gaze__sides" />
          <div className="seen-gaze__night seen-gaze__night--over" />
          <div className="seen-gaze__night seen-gaze__night--under" />
          <div className="seen-gaze__line" />
          <p className="seen-gaze__knows t-title" aria-hidden="true">{guru.heading}</p>
          <p className="seen-gaze__seed t-statement-l" aria-hidden="true">{guru.lead}</p>
          <div className="seen-gaze__shade" />
          <div className="seen-gaze__words">
            <h2 id="request-title" className="t-title">{guru.heading}</h2>
            <p className="seen-gaze__gold t-statement-m">{guru.lead}</p>
            <p className="t-body">{guru.text}</p>
            <p className="t-body">{guru.closing}</p>
            <div><RequestButton className="seen-gaze__offer" words={request} sign={() => <SeenSign />} /></div>
          </div>
        </div>
      </div>
      <div className="seen-gaze__morning" />
    </section>
  );
}
