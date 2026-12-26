import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PersonFields } from '#forms/fields/PersonFields.jsx';
import { usePersonFields } from '#forms/fields/usePersonFields.js';
import { UnfoldSheet } from '#forms/sheet/UnfoldSheet.jsx';
import { rectOf } from '#forms/sheet/unfoldSheet.js';
import { PanelAction } from './PanelAction.jsx';
import { PanelResult } from './PanelResult.jsx';
import { usePanelSubmission } from './usePanelSubmission.js';
import './join-panel.css';

/**
 * The person's details, answered with a link (a form of the kind 'join'): Join the Sunday Satsang.
 * The pill it opens from becomes the sheet's own button, and once it is sent, the link itself.
 * Drawn by FormButton, which says what its props are.
 */
export function JoinPanel({ id, form, label, when, controllerRef, onStateChange }) {
  const { words, shared } = form;
  const formId = `${id}-form`;
  const titleId = `${id}-title`;
  const doneId = `${id}-done`;
  const pill = useRef(null);
  const entryFace = useRef(null);
  const groupFace = useRef(null);
  const doneTitle = useRef(null);
  const received = useRef(null);
  const [inviteUrl, setInviteUrl] = useState(null);
  const details = usePersonFields();
  const submission = usePanelSubmission(form.name, controllerRef);
  const done = Boolean(inviteUrl);

  function onSubmit(e) {
    e.preventDefault();
    if (submission.busy || done) return;
    const answers = details.validate();
    if (!answers) return;
    submission.submit(answers, async ({ inviteUrl: url }) => {
      received.current = url;
      const sheet = controllerRef.current;
      const changed = await sheet.change(() => flushSync(() => setInviteUrl(url)), { leaving: sheet.lines });
      if (changed && sheet.state === 'open') doneTitle.current.focus({ preventScroll: true });
    });
  }

  return (
    <UnfoldSheet
      id={id}
      labelledBy={done ? doneId : titleId}
      heading={{ id: titleId, text: words.title, hidden: done }}
      when={!done && when}
      formId={formId}
      controllerRef={controllerRef}
      onStateChange={onStateChange}
      onClosed={() => {
        if (received.current) setInviteUrl(received.current);
        submission.reset();
      }}
      closeLabel={shared.close}
      travel={({ button }) => [{ el: () => pill.current, from: () => rectOf(button), as: 'widen' }]}
      swapWords={() => done ? { from: entryFace.current, to: groupFace.current } : null}
      busy={submission.busy && !done}
      error={!done && submission.failed ? shared.failure : undefined}
      onSubmit={onSubmit}
      footer={
        <PanelAction
          ref={pill}
          href={inviteUrl || undefined}
          target={done ? '_blank' : undefined}
          rel={done ? 'noreferrer' : undefined}
          type={done ? undefined : 'submit'}
          form={done ? undefined : formId}
          busy={submission.busy && !done}
          sending={shared.sending}
          faces={{
            entry: { label, icon: <ArrowIcon />, ref: entryFace },
            group: { label: words.done.action, icon: <ArrowIcon />, ref: groupFace },
          }}
          face={done ? 'group' : 'entry'}
        />
      }
    >
      <div hidden={done}>
        <p className="join-panel__intro t-body-s" data-rise>{words.intro}</p>
        <PersonFields id={id} content={shared.fields} {...details} first />
      </div>
      <PanelResult id={doneId} titleRef={doneTitle} hidden={!done} content={words.done} inviteUrl={inviteUrl} when={when} />
    </UnfoldSheet>
  );
}
