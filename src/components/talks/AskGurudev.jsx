import { arrives } from '#components/arrive/arrives.js';
import { cx } from '#lib/cx.js';
import { FormButton } from '#forms/FormButton.jsx';
import { PartRule } from './PartRule.jsx';
import { QuestionMark } from './QuestionMark.jsx';
import './ask-gurudev.css';

/**
 * The way to bring Gurudev a question, at the end of a talk and of the talks' list: a line, the sign, what it says and the press.
 * words: { question, askSub, ask } (talks.yaml, talk);  form: the form it opens
 */
export const AskGurudev = ({ words, form, className, hidden }) => (
  <section className={cx('ask-gurudev', className)} ref={arrives} hidden={hidden}>
    <PartRule />
    <QuestionMark invitation />
    <h2 className="t-heading">{words.question}</h2>
    <p className="ask-gurudev__sub t-body-s">{words.askSub}</p>
    <FormButton form={form} label={words.ask} className="btn--clay" />
  </section>
);
