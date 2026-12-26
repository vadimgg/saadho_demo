import { cx } from '../../../lib/cx.js';
import { Photo } from '../../Photo.jsx';
import './window-stage.css';

/**
 * The stage of opening windows, which the window gallery and its variants share: one photo in
 * the middle of a stage that runs to the screen's edges, whole and in its own shape, in its
 * light; either side of it, a gap away, the photos before and after as slivers, tall narrow
 * windows onto the middle of each, unlit, as many deep as there is room for, the outermost cut
 * by the screen's edge where the row goes on. Moving on, the next sliver opens into its whole
 * photo as the last closes into a sliver on the other side; a jump, and every move under
 * reduced motion, crossfades the stage instead (useWindow lays the windows and moves them).
 *
 * A hand can hold it too: a finger drawn across it, or a trackpad's sideways swipe. Held, the
 * windows follow the hand, the next one opening and coming toward its light as far as the hand
 * has drawn it, and let go, they go on or settle back from there, easing out (useWindow;
 * useStageDrag, useStageWheel). A mouse drags nothing: it has the arrows, and the slivers to
 * click. Under reduced motion nothing follows the hand: a swipe steps once.
 *
 * The design around it draws the head, the caption and the controls, from the same useWindow
 * (taking its `moving || dragging` as moving). It makes its section the stage's measure:
 * `container-type: inline-size` and `overflow-x: clip` on the section, which the stage runs out
 * across to the screen's edges.
 *
 * stageRef: the stage's ref, the one given to useWindow
 * photos, shapes: the gallery's photos, and each one's width over its height
 * win:      what useWindow returned
 * lit:      whether the stage has arrived (useArrival), so the centre comes into its light
 * still:    whether it arrived unseen, so the centre stands lit at once until the reader moves
 * labelledBy: the heading's id, which names the stage
 * widest:   the shape the stage's height is fitted to (a landscape at most)
 * hint:     -1 or 1 to lift the nearest sliver on that side a little toward its light, while a
 *           control that goes that way is hovered or focused (0, or left out: none; none while
 *           a hand holds the stage, whose light follows the hand)
 */
export function WindowStage({ stageRef, photos, shapes, win, lit, still, labelledBy, widest, hint = 0, className }) {
  const { moving, dragging, moved, release, layers, fetched, tap, stageProps } = win;
  const count = photos.length;
  const many = count > 1;
  return (
    <div
      ref={stageRef}
      // Held, it follows the hand; let go (or stepped), it moves on by itself
      className={cx('window-stage', lit && 'is-lit', dragging ? 'is-dragging' : moving && 'is-moving', className)}
      // Let go, the rest of its move is paced by the way it has left
      style={{ '--window-widest': widest, '--window-left': release ?? undefined }}
      data-move={release === null ? undefined : 'release'}
      // Reached unseen, the centre stands in its light at once, until the reader first moves
      data-arrived={still && !moved ? 'still' : undefined}
      data-hint={dragging || !hint ? undefined : hint < 0 ? 'before' : 'after'}
      {...(many && {
        role: 'group',
        'aria-roledescription': 'carousel',
        'aria-labelledby': labelledBy,
        'aria-keyshortcuts': 'ArrowLeft ArrowRight Home End',
        tabIndex: 0,
        ...stageProps,
      })}
    >
      {layers.map(
        (layer) =>
          layer.places && (
            <div
              key={layer.key}
              className={cx('window-stage__layer', layer.fresh && 'is-new', layer.leaving && 'is-leaving')}
              inert={layer.leaving}
              aria-hidden={layer.leaving || undefined}
            >
              {layer.places.map(({ i, rank, x, w, win: opening, fade, hidden }) => {
                const centre = rank === 0;
                const sliver = !centre && !hidden;
                const side = i < layer.at ? 'before' : i > layer.at ? 'after' : undefined;
                return (
                  <div
                    key={i}
                    className="window-stage__pane"
                    data-place={centre ? 'centre' : sliver ? 'sliver' : 'out'}
                    // How far out a sliver stands: the nearest lifts toward its light, as a
                    // control or a hand would bring it in
                    data-rank={sliver ? rank : undefined}
                    data-side={side}
                    // Its settled place (a hand holding the stage draws it from there: useWindow)
                    style={{ '--ratio': shapes[i], '--w': `${w}px`, '--x': `${x}px`, '--win': `${opening}px`, '--fade': fade }}
                    {...(centre
                      ? many && { role: 'group', 'aria-roledescription': 'slide', 'aria-label': `${i + 1} of ${count}` }
                      : { 'aria-hidden': true })}
                    onClick={sliver ? () => tap(i) : undefined}
                  >
                    {/* Once the reader is moving, a photo coming into sight is fetched at once */}
                    {fetched(i) && <Photo className="window-stage__photo" photo={photos[i]} eager={moved} />}
                  </div>
                );
              })}
            </div>
          ),
      )}
    </div>
  );
}
