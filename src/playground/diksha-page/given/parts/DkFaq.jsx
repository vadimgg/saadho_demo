import { RichText } from '#components/RichText.jsx';
import { FaqAsk } from '#sections/Faq/FaqAsk.jsx';
import './dk-faq.css';

// The site's own words for the control (sections/Faq/faq.js)
const SHOW_ALL = 'Show all answers';
const HIDE_ALL = 'Hide all answers';

/**
 * The questions, as on both program pages (FaqAsk, the Hindi of the heading as its line over the title, as large as the Hindi over "What is Diksha?"), and the document's one line for all other questions, on a line of its own
 * under them on the same ground, so that it isn't one more question.
 *
 * words:   words.faq
 * surface: 'night' (default) or 'sand'
 * painted: 'night' only: the page's night, --night-painted, is its ground instead of the first screen's, so that it meets another night with no edge
 */
export function DkFaq({ words, surface = 'night', painted = false }) {
  const { heading, hindi, items, more } = words;
  return (
    <Ground painted={painted && surface === 'night'}>
      <FaqAsk
        id="faq"
        surface={surface}
        eyebrow={<span lang="hi" className="dk-faq__hindi">{hindi}</span>}
        title={heading}
        items={items.map(({ question, answer }) => ({ q: question, a: answer }))}
        showAll={SHOW_ALL}
        hideAll={HIDE_ALL}
      />
      <div className={`dk-faq__more dk-faq__more--${surface}`} data-nav={surface === 'night' ? 'dark' : undefined}>
        <p className="container t-body">
          <RichText value={[`${more.text} `, { text: more.mail, href: more.href }]} />
        </p>
      </div>
    </Ground>
  );
}

/** The page's night in place of the first screen's, or nothing round it */
const Ground = ({ painted, children }) => (painted ? <div className="dk-faq--painted">{children}</div> : children);
