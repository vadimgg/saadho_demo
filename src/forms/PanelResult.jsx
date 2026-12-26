import { useEffect, useRef, useState } from 'react';
import { Emblem } from '#components/icons/Emblem.jsx';
import './panel-result.css';

const COPY_CONFIRMATION_MS = 2400;

/**
 * What the panel says once it is sent: an emblem painted on, a line or two, and the link it was
 * answered with, if any.
 * content: the form's `done` words. when: what its note's {when} stands for (the next Satsang's day
 * and time); a note that needs it is left out without it.
 */
export function PanelResult({ id, titleRef, content, hidden, inviteUrl, when }) {
  const [copiedUrl, setCopiedUrl] = useState(null);
  const address = useRef(null);
  const note = (when || !content.note?.includes('{when}')) && content.note?.replace('{when}', when);

  useEffect(() => {
    if (!copiedUrl) return;
    const timer = setTimeout(() => setCopiedUrl(null), COPY_CONFIRMATION_MS);
    return () => clearTimeout(timer);
  }, [copiedUrl]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedUrl(inviteUrl);
    } catch {
      window.getSelection()?.selectAllChildren(address.current);
    }
  }

  return (
    <div className="hp-done" hidden={hidden}>
      <div data-rise>
        <Emblem className="hp-done__emblem" name={content.emblem} drawn={!hidden} />
      </div>
      <h2 className="hp-done__title t-heading" id={id} ref={titleRef} tabIndex={-1} data-rise>{content.title}</h2>
      <p className="hp-done__text t-body" data-rise>{content.text}</p>
      {inviteUrl && (
        <>
          <div className="hp-link t-body-s" data-rise>
            <span ref={address}>{inviteUrl.replace(/^https:\/\//, '')}</span>
            <button type="button" className="t-meta t-strong" onClick={copy} aria-live="polite">
              {copiedUrl === inviteUrl ? content.copied : content.copy}
            </button>
          </div>
          {note && <p className="hp-done__note t-meta" data-rise>{note}</p>}
        </>
      )}
    </div>
  );
}
