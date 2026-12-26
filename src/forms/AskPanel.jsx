import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PersonFields } from '#forms/fields/PersonFields.jsx';
import { usePersonFields } from '#forms/fields/usePersonFields.js';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { rectOf } from '#forms/sheet/unfoldSheet.js';
import { PanelAction } from './PanelAction.jsx';
import { PanelResult } from './PanelResult.jsx';
import { RuledQuestion } from './RuledQuestion.jsx';
import { useFoldingQuestion } from './useFoldingQuestion.js';
import { usePanelSubmission } from './usePanelSubmission.js';
import './ask-panel.css';

/**
 * A question, then the person's details (a form of the kind 'ask'): Ask Gurudev. The words it opens
 * from become the sheet's heading, and the line under them the first line to write on.
 * Drawn by FormButton, which says what its props are.
 */
export function AskPanel({ id, form, label, controllerRef, onStateChange }) {
  const { words, shared } = form;
  const formId = `${id}-form`;
  const titleId = `${id}-title`;
  const doneId = `${id}-done`;
  const title = useRef(null);
  const doneTitle = useRef(null);
  const fieldsRegion = useRef(null);
  const sent = useRef(false);
  const [step, setStep] = useState('question');
  const [question, setQuestion] = useState('');
  const [error, setError] = useState(false);
  const details = usePersonFields();
  const folding = useFoldingQuestion(controllerRef);
  const submission = usePanelSubmission(form.name, controllerRef);
  const done = step === 'done';

  async function onSubmit(e) {
    e.preventDefault();
    if (submission.busy || folding.turning.current || done) return;
    if (!question.trim()) {
      setError(true);
      folding.refs.text.current.focus();
      return;
    }
    if (step === 'question') {
      folding.refs.text.current.blur();
      const changed = await folding.turn(true, () => flushSync(() => setStep('details')), fieldsRegion.current);
      if (changed && matchMedia('(pointer: fine)').matches) details.fields.name.current.focus({ preventScroll: true });
      return;
    }
    const answers = details.validate();
    if (!answers) return;
    submission.submit({ question: question.trim(), ...answers }, async () => {
      sent.current = true;
      const sheet = controllerRef.current;
      const changed = await sheet.change(() => flushSync(() => setStep('done')), { leaving: sheet.lines });
      if (changed && sheet.state === 'open') doneTitle.current.focus({ preventScroll: true });
    });
  }

  function onClosed() {
    folding.settle();
    submission.reset();
    if (!sent.current) return;
    sent.current = false;
    setQuestion('');
    setError(false);
    setStep('question');
    details.resetErrors();
  }

  return (
    <UnfoldSheet
      id={id}
      labelledBy={done ? doneId : titleId}
      heading={{ id: titleId, text: label, variant: 'label', ref: title, hidden: done }}
      formId={formId}
      controllerRef={controllerRef}
      onStateChange={onStateChange}
      onClosed={onClosed}
      onWidth={() => !done && folding.fit()}
      closeLabel={shared.close}
      bare
      travel={(from) => done ? [] : [
        { el: () => title.current, from: () => rectOf(from.label), as: 'move' },
        { el: () => folding.refs.line.current, from: () => rectOf(from.line), as: 'stretch' },
      ]}
      busy={submission.busy && !done}
      error={!done && submission.failed ? shared.failure : undefined}
      onSubmit={onSubmit}
      footer={
        <PanelAction
          type={done ? 'button' : 'submit'}
          form={formId}
          onClick={done ? () => controllerRef.current.close() : undefined}
          face={step}
          busy={submission.busy && !done}
          sending={shared.sending}
          faces={{
            question: { label: words.continue, icon: <ArrowIcon /> },
            details: { label: words.send, icon: <ArrowIcon /> },
            done: { label: shared.close },
          }}
          data-rise
        />
      }
    >
      <RuledQuestion
        id={`${id}-question`}
        refs={folding.refs}
        question={question}
        content={words}
        error={error}
        step={step}
        onInput={(e) => {
          setQuestion(e.target.value);
          if (e.target.value.trim()) setError(false);
          folding.onInput();
        }}
        onEdit={() => folding.turn(false, () => flushSync(() => setStep('question')), fieldsRegion.current)}
        onScroll={folding.onScroll}
      />
      <div className="ask-panel__details" ref={fieldsRegion} hidden={step !== 'details'}>
        <PersonFields id={id} content={shared.fields} {...details} />
      </div>
      <PanelResult id={doneId} titleRef={doneTitle} hidden={!done} content={words.done} />
    </UnfoldSheet>
  );
}
