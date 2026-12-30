import { TalkTool } from '#components/talks/TalkTool.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { SubjectsEyebrow } from '#components/talks/SubjectsEyebrow.jsx';
import { useSharing } from '#components/talks/useSharing.jsx';
import { FaceTitle } from './FaceCard.jsx';
import './card-head.css';

/** What heads a card's words: its subjects as an eyebrow, then its title with Share beside it.
    role: the title's;  children: the title, with words in it lit */
export function CardHead({ talk, role, children }) {
  const { words, features, subject } = useTalksContext();
  const { share, near, panel } = useSharing(talk);
  return (
    <div className="card-head">
      <SubjectsEyebrow subjects={[...new Set(talk.tags)].map((key) => ({ key, link: subject(key).link, children: subject(key).name }))} />
      <div className="card-head__row">
        <FaceTitle talk={talk} role={role}>
          {children}
        </FaceTitle>
        {features.share && (
          <TalkTool icon="share" bare aria-label={words.sharing.share} aria-expanded={false} onPointerEnter={near} onFocus={near} onClick={(e) => share(e.currentTarget)} />
        )}
      </div>
      {panel()}
    </div>
  );
}
