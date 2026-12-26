import { useEffect } from 'react';

const asked = [];
const write = () => {
  const [now] = asked.slice(-1);
  if (now) document.documentElement.dataset.navGives = now.what;
  else delete document.documentElement.dataset.navGives;
};

/**
 * A page's own part asks the header for its place, while `what` names one or more of these (navbar.css):
 *   'all'     the header goes, and all of its line is free
 *   'middle'  its links and Donate go; the logo and Sign in stay, and presses between them go through
 *   'end'     Sign in, or one's own circle, goes
 * With null it asks nothing. The last to ask is heard. The header stays while the keyboard is in it, and
 * while a menu of its own is open.
 */
export function useNavGives(what) {
  useEffect(() => {
    if (!what) return;
    const ask = { what };
    asked.push(ask);
    write();
    return () => {
      asked.splice(asked.indexOf(ask), 1);
      write();
    };
  }, [what]);
}
