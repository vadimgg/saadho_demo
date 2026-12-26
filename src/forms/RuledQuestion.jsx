import { InkLine } from '#components/icons/BrushIcons.jsx';
import { cx } from '#lib/cx.js';
import './ruled-question.css';

export function RuledQuestion({ id, refs, question, content, error, step, onInput, onEdit, onScroll }) {
  return (
    <div
      className={cx('hp-write', step === 'details' && 'is-folded', error && 'is-wrong')}
      ref={refs.write}
      hidden={step === 'done'}
      data-stay
      data-sheet-field
    >
      <textarea
        id={id}
        ref={refs.text}
        className="t-statement-s"
        name="question"
        value={question}
        onChange={onInput}
        onScroll={onScroll}
        aria-label={content.question}
        aria-describedby={`${id}-error`}
        aria-invalid={error}
        aria-required="true"
        placeholder={content.question}
        data-first
        data-rise
      />
      <InkLine className="ink-line--writing" ref={refs.line} />
      <span ref={refs.rules} aria-hidden="true" />
      <div ref={refs.mirror} className="hp-write__mirror t-statement-s" aria-hidden="true" />
      <div ref={refs.words} className="hp-write__words t-statement-s" aria-hidden="true" />
      <button className="hp-asked" type="button" ref={refs.asked} onClick={onEdit} data-first>
        <span className="hp-asked__text t-statement-s" ref={refs.quote} />
        <span className="hp-asked__edit t-meta t-strong">{content.edit}</span>
      </button>
      <span className="hp-write__error t-meta" id={`${id}-error`} aria-live="polite">{error ? content.missing : ''}</span>
    </div>
  );
}
