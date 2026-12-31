import { useRef } from 'react';
import { RichText } from '#components/RichText.jsx';
import { LineStep } from './LineStep.jsx';
import { LineLight, LineThread } from './LineThread.jsx';
import { useWalkedLine } from './useWalkedLine.js';
import './line-way.css';

/**
 * The way one walks: the line grows with one's own scrolling, a light at its end, and each step takes its light as that passes. After the last step it goes
 * on a little, to where it ends; there the light stays, whatever one does.
 */
export function LineWay({ steps, mail, photos }) {
  const way = useRef(null);
  const line = useRef(null);
  const light = useRef(null);
  const marks = useRef([]);
  const { reached, isCome } = useWalkedLine({ way, line, light, marks });
  return (
    <div ref={way} className="line-way">
      <LineThread ref={line} className="line-way__line" />
      <LineLight ref={light} isAtRest={isCome} className="line-way__light" />
      <ol className="line-way__steps">
        {steps.map(({ step, title, text, link }, i) => (
          <LineStep
            key={step}
            markRef={(el) => (marks.current[i] = el)}
            isLit={i < reached}
            side={i % 2 ? 'right' : 'left'}
            photos={photos[i]}
            label={step}
            title={title}
            text={text}
            link={link}
            // The address stands under the last step in the document
            after={i === steps.length - 1 && <RichText value={[{ text: mail.label, href: mail.href }]} />}
          />
        ))}
      </ol>
    </div>
  );
}
