import { FaqAsk } from '#sections/Faq/FaqAsk.jsx';
import './hand-ask.css';

// The site's own words for it (sections/Faq/faq.js)
const SHOW_ALL = 'Show all answers';
const HIDE_ALL = 'Hide all answers';

/** The questions, as on both program pages (FaqAsk, on the night), and the document's one line for all other questions, under them on the same night. */
export function HandAsk({ words }) {
  const { heading, hindi, items, more } = words;
  return (
    <>
      <FaqAsk
        id="faq"
        surface="night"
        eyebrow={<span lang="hi">{hindi}</span>}
        title={heading}
        items={items.map(({ question, answer }) => ({ q: question, a: answer }))}
        showAll={SHOW_ALL}
        hideAll={HIDE_ALL}
      />
      <div className="hand-ask__more" data-nav="dark">
        <p className="container t-body-s">
          {more.text} <a className="hand-ask__mail t-strong" href={more.href}>{more.mail}</a>
        </p>
      </div>
    </>
  );
}
