import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';

/* What each kind of form (its `kind` in content/forms) is drawn with: its panel, fetched once the
   page is up so that a page only carries the forms it has, and the button the panel unfolds from,
   which is part of its motion. */
const KINDS = {
  // Clay, which becomes the panel's own button
  join: { panel: () => import('./JoinPanel.jsx').then((m) => m.JoinPanel), button: { iconAfter: <ArrowIcon /> } },
  // Words on a line, which becomes the line to write on
  ask: { panel: () => import('./AskPanel.jsx').then((m) => m.AskPanel), button: { variant: 'text' } },
};

/**
 * A button that opens a form: everything a page needs to have one. The panel unfolds from the button
 * and folds back into it.
 *
 *   <FormButton form={form} label="Ask Gurudev" />
 *
 * In a page's MDX it is a section's call: <Cta form="ask" label="Ask Gurudev" />. In a React section,
 * its definition's `read` hands it the form: form: await formNamed('ask').
 *
 * form:   its name and its words (formNamed)
 * label:  the button's words, which the panel takes with it
 * when:   (join) when what is joined next takes place, for the panel's head and its last note
 * link:   { label, href }: the button leads there instead, and opens nothing. A panel already open
 *         stays until it is closed
 * column: a ref to the column of words the button closes. On a wide screen the panel stands over it,
 *         from its left edge; without one it stands centred on the button
 * onActiveChange: called with true as the panel starts to open and false as it starts to close, for a
 *         scene that changes with it (PageHero's words dissolve)
 * id:     the panel's id, when something outside must know it
 */
export function FormButton({ form, label, when, link, column, onActiveChange, id }) {
  const ownId = useId();
  const panelId = id ?? `${form.name}-panel${ownId}`;
  const { panel, button } = KINDS[form.kind];
  const words = useRef(null);
  const line = useRef(null);
  const sheet = useRef(null);
  // A press that came before the panel did
  const pressed = useRef(null);
  const [Panel, setPanel] = useState(null);
  // The sheet's: closed, opening, open, closing
  const [state, setState] = useState('closed');
  const active = state === 'opening' || state === 'open';

  // If it can't be fetched (the connection dropped), the next press tries again
  const fetchPanel = () => panel().then((P) => setPanel(() => P), () => {});
  useEffect(() => {
    fetchPanel();
  }, []);

  useEffect(() => {
    if (!Panel || !pressed.current) return;
    sheet.current.open(pressed.current);
    pressed.current = null;
  }, [Panel]);

  function open(e) {
    const from = {
      button: e.currentTarget,
      label: words.current,
      line: line.current,
      column: column?.current,
      touch: e.nativeEvent.pointerType === 'touch',
    };
    if (sheet.current) return sheet.current.open(from);
    pressed.current = from;
    fetchPanel();
  }

  function onStateChange(next) {
    setState(next);
    onActiveChange?.(next === 'opening' || next === 'open');
  }

  return (
    <>
      {link && state === 'closed' ? (
        <Button {...button} href={link.href}>
          {link.label}
        </Button>
      ) : (
        <Button
          {...button}
          labelRef={words}
          lineRef={line}
          onClick={open}
          aria-haspopup="dialog"
          aria-controls={panelId}
          aria-expanded={active}
        >
          {label}
        </Button>
      )}
      {/* On <body>, so it takes nothing from the section its button stands in: not its colours, nor
          its alignment */}
      {Panel && createPortal(
        <Panel id={panelId} form={form} label={label} when={when} controllerRef={sheet} onStateChange={onStateChange} />,
        document.body,
      )}
    </>
  );
}
