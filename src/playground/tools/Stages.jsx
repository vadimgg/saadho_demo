import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { showStill } from './asIf.js';
import { GROUNDS } from './grounds.js';
import { hush } from './hush.js';
import { ALL } from './look.js';
import { Stage } from './Stage.jsx';
import { begin, setAt, setSpeed, settleAll } from './time.js';
import { useWay } from './useWay.js';
import './stages.css';

const these = (name, all) => (name === ALL ? all.filter((n) => n !== ALL) : [name]);

/** Only as the frame opens: begun again, it is seen to come. */
let hasCome = false;

/** The piece as it is looked at (look.js): in one state on one ground, or in all of them side by side. go(state): a press on it;  onRest(): it has come */
export function Stages({ piece, look, go, onRest }) {
  const { way, isOver, isStill, speed, at } = look;
  const isStopped = speed === '0';
  useLayoutEffect(() => showStill(isStill), [isStill]);
  useLayoutEffect(() => setAt(at), [at]);
  useLayoutEffect(() => setSpeed(Number(speed)), [speed]);
  // It is there at once, whatever way it has of coming
  useEffect(() => {
    (!hasCome && !way ? settleAll() : Promise.resolve()).then(onRest);
    hasCome = true;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const { state: onWay, again, isGoing } = useWay({ way, isOver, isStopped, of: look.shown.join() });
  const root = useRef(null);
  // While it is on a way, a piece that tells where it has come asks for nothing
  const press = useCallback((state) => isGoing.current || go(state), [go, isGoing]);

  // What the tools say to it (useFrame.js)
  useEffect(() => {
    const heard = new AbortController();
    const hear = (what, act) => window.addEventListener(`playground:${what}`, (e) => act(e.detail), { signal: heard.signal });
    hear('again', again);
    hear('begin', begin);
    hear('settle', settleAll);
    hear('at', setAt);
    return () => heard.abort();
  }, [again]);

  const versions = look.shown;
  const shows = typeof piece.shows === 'object' ? piece.shows[versions[0]] : piece.shows;
  const isAlone = versions.length === 1 && look.state !== ALL && look.on !== ALL;
  useLayoutEffect(() => (shows && isAlone && window.parent !== window ? hush(root.current, shows) : undefined), [shows, isAlone]);
  const grounds = these(look.on, look.grounds);
  const states = onWay ? [onWay] : these(look.state, look.states);
  return (
    <div
      className="stages"
      ref={root}
      data-wide={piece.wide}
      data-rows={(!piece.wide && states.length > 1 && versions.length * grounds.length > 1) || undefined}
      style={{ '--states': states.length }}
    >
      {versions.flatMap((version) =>
        grounds.flatMap((on) =>
          states.map((state) => (
            <Stage
              // The same piece goes from state to state, so its own way there is seen
              key={[version, on, states.length > 1 && state].join()}
              Draw={piece.versions[version]}
              name={version}
              state={state}
              props={piece.states[state]}
              on={on}
              wide={piece.wide}
              label={[versions.length > 1 && version, grounds.length > 1 && GROUNDS[on].label, states.length > 1 && state].filter(Boolean).join(', ')}
              go={press}
            />
          )),
        ),
      )}
    </div>
  );
}
