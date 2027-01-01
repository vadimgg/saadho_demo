import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { DkSpoken } from './DkSpoken.jsx';
import './dk-welcome.css';

/**
 * The welcome, a short letter on the paper: its first sentence and its last are spoken (in the serif, in the clay), what stands between them is read.
 *
 * words: words.welcome
 * photo: { src, width, height, alt, position }
 * form:  'letter': centred, the photograph as wide as the page at its foot, where the section ends;
 *        'sheet': a soft sheet laid on the page, the photograph at the left and the words at the right, as the Mahashivratri page's preparation is (RelatedSheet,
 *        without its tag and link); under each other on a phone, the photograph first
 * isCallLarge: 'sheet' only: the call comes out of the sheet and is spoken under the title, as large as a title; the sheet has the rest
 */
export function DkWelcome({ words, photo, form = 'letter', isCallLarge = false }) {
  const { heading, call, text, blessing } = words;
  if (form === 'sheet') {
    // Large, it breaks where its first sentence ends
    const [asks, ...blessed] = call.split(/(?<=\.) /);
    return (
      <Section id="welcome" column={false} className="dk-welcome dk-welcome--sheet">
        <SectionHead id="welcome" title={heading} titleSize="small" align="center" mark={<TitleMark name="rule-m" />} />
        {isCallLarge && <DkSpoken className="dk-welcome__call dk-welcome__call--large" isStill large>{asks} <span className="dk-welcome__blessing">{blessed.join(' ')}</span></DkSpoken>}
        <div className="dk-welcome__frame">
          <div className="dk-welcome__sheet">
            {photo && (
              <div className="dk-welcome__plate">
                <BloomPhoto className="dk-welcome__photo" photo={photo} sizes="(min-width: 48rem) 38rem, 92vw" inView />
              </div>
            )}
            <div className="dk-welcome__words">
              {!isCallLarge && <p className="dk-welcome__call t-statement-m">{call}</p>}
              <p className="t-body">{text}</p>
              <p className="dk-welcome__call t-statement-m">{blessing}</p>
            </div>
          </div>
        </div>
      </Section>
    );
  }
  return (
    <Section id="welcome" column={false} className="dk-welcome dk-welcome--letter">
      <SectionHead id="welcome" title={heading} align="center" mark={<TitleMark name="rule-m" />} />
      <div className="dk-welcome__letter">
        <p className="dk-welcome__call t-statement-m">{call}</p>
        <p className="dk-welcome__text t-body">{text}</p>
        <p className="dk-welcome__call t-statement-m">{blessing}</p>
      </div>
      {photo && <Photo className="dk-welcome__wide" photo={photo} sizes="100vw" />}
    </Section>
  );
}
