import { useNow } from '../../../lib/hooks.js';
import { BloomPhoto } from '../../../components/BloomPhoto.jsx';
import { Button } from '../../../components/Button.jsx';
import { ArrowIcon } from '../../../components/icons/BrushIcons.jsx';
import { Ornament } from '../../../components/icons/Ornament.jsx';
import { daysUntil, inDays } from './closingDays.js';
import './closing-vow.css';

// The count of days left is a day's count: checked again each hour, never ticking
const RECOUNT = 60 * 60 * 1000;

/**
 * A program page's last word over a photograph, as a campaign ends on its picture: the
 * content's photo of a vow being made (a seeker tying red thread to a tree) printed onto an
 * inset sheet, opening in black and white and blooming into colour as it comes into view
 * (BloomPhoto), with the dark of the evening gathered at its foot. There, in cream: the
 * line, its note and the call, across the sheet on a phone; at the top, how long is left,
 * on a pane of frosted glass led by the content's marker, as a game marks a time-limited
 * offer. On a phone the sheet is tall and the words lie over the photo's foot; on a laptop
 * the photo takes the sheet's left and the words stand beside it, on the evening it fades
 * into. The sheet is inset, with paper all round it, so the painted footer's sky still begins
 * on bare paper. Without a photo it is the dark evening alone.
 *
 * text, note?, cta?, mark?, deadline?: as ClosingMala.
 * photo?: { src, alt, position, focus } (assets.js), what the call is made over.
 */
export function ClosingVow({ text, note, cta, mark, deadline, photo }) {
  const now = useNow(RECOUNT);
  const left = deadline ? daysUntil(deadline.on, now) : -1;
  return (
    <section className="closing-vow">
      <div className="container closing-vow__frame">
        <div className="closing-vow__sheet">
          {photo && (
            <div className="closing-vow__print">
              <BloomPhoto className="closing-vow__photo" photo={photo} inView />
            </div>
          )}
          <div className="closing-vow__shade" aria-hidden="true" />
          {left >= 0 && (
            <p className="closing-vow__left t-meta">
              <Ornament className="closing-vow__left-mark" name={mark ?? 'dot'} />
              {deadline.label} {inDays(left)}
            </p>
          )}
          <div className="closing-vow__words">
            <p className="closing-vow__text t-statement-l">{text}</p>
            {note && <p className="closing-vow__note t-body">{note}</p>}
            {cta && (
              <div className="closing-vow__cta">
                <Button href={cta.href} iconAfter={<ArrowIcon />}>
                  {cta.label}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
