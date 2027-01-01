import { useRef } from 'react';
import { useArrival } from '#lib/hooks.js';
import { ClosingCall } from '#sections/Closing/ClosingCall.jsx';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import tree from './bark-near.webp?url';
import { useTied } from './useTied.js';
import './thread-tied.css';

/**
 * The page's last words, under the same tree, near. The thread is tied here. One sees it only draw close, by itself: nobody is there.
 */
export function ThreadTied({ lines: [text, ...note] }) {
  const under = useRef(null);
  const { arrived, still } = useArrival(under);
  const canvas = useTied(arrived, still);
  return (
    <ClosingCall
      className="thread-tied"
      text={text}
      note={note}
      mark={
        <div className="thread-tied__picture" aria-hidden="true">
          {/* As this comes on the screen the knot is well in sight, and begins to close */}
          <span className="thread-tied__under" ref={under} />
          <Lamplight lit={arrived} />
          <img className="thread-tied__tree" src={tree} alt="" width="1054" height="1292" loading="lazy" decoding="async" />
          <canvas className="thread-tied__thread" ref={canvas} />
        </div>
      }
    />
  );
}
