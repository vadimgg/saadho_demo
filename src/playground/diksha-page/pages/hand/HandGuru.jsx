import { BloomPhoto } from '#components/BloomPhoto.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead, headingId } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section-item.css';
import { RequestButton } from '../../given/RequestButton.jsx';
import { picture } from './pictures.js';
import './hand-guru.css';

const BOWED = { ...picture('sangha-bow'), position: '69% 40%', focus: '50% 30%' };

/**
 * The one who asks: a sheet laid on the page, as Mahashivratri's preparation is (RelatedSheet), a man bowed into his folded hands at one side, the words and the
 * request at the other. Under it what is important to know, three short things in a row.
 */
export function HandGuru({ words, request, know }) {
  return (
    <Section id="request" column={false} className="hand-guru">
      <div className="hand-guru__frame">
        <div className="hand-guru__sheet">
          <div className="hand-guru__plate">
            <BloomPhoto className="hand-guru__photo" photo={BOWED} sizes="(min-width: 48rem) 60rem, 150vw" inView />
          </div>
          <div className="hand-guru__words">
            <h2 id={headingId('request')} className="hand-guru__title t-title">{words.heading}</h2>
            <p className="hand-guru__lead t-highlight">{words.lead}</p>
            <p className="hand-guru__text t-body">{words.text}</p>
            <p className="hand-guru__text t-body">{words.closing}</p>
            <div className="hand-guru__call">
              <RequestButton words={request} className="hand-guru__button" />
            </div>
          </div>
        </div>
      </div>
      <div className="hand-guru__know">
        <SectionHead id="know" title={know.heading} titleSize="small" align="center" />
        <ul className="hand-guru__facts">
          {know.items.map(({ title, text }) => (
            <li key={title}>
              <h3 className="section-item__name t-heading">{title}</h3>
              <p className="section-item__words t-body">{text}</p>
            </li>
          ))}
        </ul>
        <MoreLink className="hand-guru__link" label={know.link.label} href={know.link.href} />
      </div>
    </Section>
  );
}
