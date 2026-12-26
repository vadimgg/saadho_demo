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

export function JoinPanel({
  id, content, labels, entryLabel, when, person, setPerson, send,
  controllerRef, onVisibilityChange,
}) {
  const formId = `${id}-form`;
  const titleId = `${id}-title`;
  const doneId = `${id}-done`;
  const pill = useRef(null);
  const entryFace = useRef(null);
  const groupFace = useRef(null);
  const doneTitle = useRef(null);
  const received = useRef(null);
  const [inviteUrl, setInviteUrl] = useState(null);
  const details = usePersonFields(person, setPerson);
  const submission = usePanelSubmission(send, controllerRef);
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
      heading={{ id: titleId, text: content.title, hidden: done }}
      when={!done && when}
      formId={formId}
      controllerRef={controllerRef}
      onVisibilityChange={onVisibilityChange}
      onClosed={() => {
        if (received.current) setInviteUrl(received.current);
        submission.reset();
      }}
      closeLabel={labels.close}
      travel={({ button }) => [{ el: () => pill.current, from: () => rectOf(button), as: 'widen' }]}
      swapWords={() => done ? { from: entryFace.current, to: groupFace.current } : null}
      busy={submission.busy && !done}
      error={!done && submission.failed ? labels.failure : undefined}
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
          sending={labels.sending}
          faces={{
            entry: { label: entryLabel, icon: <ArrowIcon />, ref: entryFace },
            group: { label: content.done.action, icon: <ArrowIcon />, ref: groupFace },
          }}
          face={done ? 'group' : 'entry'}
        />
      }
    >
      <div hidden={done}>
        <p className="join-panel__intro t-body-s" data-rise>{content.intro}</p>
        <PersonFields id={id} content={labels.person} {...details} first />
      </div>
      <PanelResult id={doneId} titleRef={doneTitle} hidden={!done} content={content.done} inviteUrl={inviteUrl} when={when} />
    </UnfoldSheet>
  );
}
