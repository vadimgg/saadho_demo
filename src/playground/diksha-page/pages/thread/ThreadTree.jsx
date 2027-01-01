import bark from './bark.webp?url';
import foot from './foot.webp?url';
import './thread-tree.css';

/** The tree, in watercolour (paint/bark.py), as tall as it is given room: one painting over and over, and its foot, where the colour runs out. Over it
    what the thread is drawn on (useWinding). */
export function ThreadTree({ tree, laid, alive }) {
  return (
    <div className="thread-tree" ref={tree} aria-hidden="true">
      <div className="thread-tree__bark" style={{ backgroundImage: `url(${bark})` }} />
      <div className="thread-tree__foot" style={{ backgroundImage: `url(${foot})` }} />
      <canvas className="thread-tree__laid" ref={laid} />
      <canvas className="thread-tree__alive" ref={alive} />
    </div>
  );
}
