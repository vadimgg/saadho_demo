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

export function AskPanel({
  id, content, labels, entryLabel, person, setPerson, send, controllerRef,
  onVisibilityChange,
}) {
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
  const details = usePersonFields(person, setPerson);
  const folding = useFoldingQuestion(controllerRef);
  const submission = usePanelSubmission(send, controllerRef);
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
      heading={{ id: titleId, text: entryLabel, variant: 'label', ref: title, hidden: done }}
      formId={formId}
      controllerRef={controllerRef}
      onVisibilityChange={onVisibilityChange}
      onClosed={onClosed}
      onWidth={() => !done && folding.fit()}
      closeLabel={labels.close}
      bare
      travel={({ label, line }) => done ? [] : [
        { el: () => title.current, from: () => rectOf(label), as: 'move' },
        { el: () => folding.refs.line.current, from: () => rectOf(line), as: 'stretch' },
      ]}
      busy={submission.busy && !done}
      error={!done && submission.failed ? labels.failure : undefined}
      onSubmit={onSubmit}
      footer={
        <PanelAction
          type={done ? 'button' : 'submit'}
          form={formId}
          onClick={done ? () => controllerRef.current.close() : undefined}
          face={step}
          busy={submission.busy && !done}
          sending={labels.sending}
          faces={{
            question: { label: content.continue, icon: <ArrowIcon /> },
            details: { label: content.send, icon: <ArrowIcon /> },
            done: { label: labels.close },
          }}
          data-rise
        />
      }
    >
      <RuledQuestion
        id={`${id}-question`}
        refs={folding.refs}
        question={question}
        content={content}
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
        <PersonFields id={id} content={labels.person} {...details} />
      </div>
      <PanelResult id={doneId} titleRef={doneTitle} hidden={!done} content={content.done} />
    </UnfoldSheet>
  );
}
