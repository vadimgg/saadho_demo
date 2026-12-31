import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { RequestButton } from '../../given/RequestButton.jsx';
import { SILENT } from './pictures.js';
import './vow-ink.css';
import './vow-guru.css';
import './vow-request.css';

/** Gurudev in the dark, silent, his face lifted; beside him what he sees and we do not, and the request. The window is the disciple's own declaration (vow-request.css). */
export function VowGuru({ heading, lead, text, closing, request }) {
  return (
    <Section id="ready" surface="night" column={false} className="vow-guru">
      <Photo photo={SILENT} sizes="(min-width: 861px) 60vw, 130vw" className="vow-guru__photo" />
      <div className="vow-guru__words">
        <SectionHead id="ready" title={heading} mark={<TitleMark name="rule-m" className="vow-guru__mark" />} />
        <p className="t-statement-m">{lead}</p>
        <p className="vow-guru__text t-body">{text}</p>
        <p className="vow-guru__text t-body">{closing}</p>
        <div className="vow-guru__call">
          <RequestButton words={request} />
        </div>
      </div>
    </Section>
  );
}
