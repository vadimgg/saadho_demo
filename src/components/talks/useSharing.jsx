import { useEffect } from 'react';
import { useFetched } from '#lib/useFetched.js';
import { useShare } from './useShare.js';

// Only for someone who shares
const importPanel = () => import('./ShareRow.jsx');

/**
 * Sharing a talk, or a line of it (useShare.js), wherever it is watched. Returns
 *   share(button, line)
 *   near()         a hand comes near what shares: its panel is fetched
 *   panel()        the row of places to share to (ShareRow.jsx), to be drawn, while it is wanted
 */
export function useSharing(talk) {
  const { share, asked, end } = useShare();
  const [ShareRow, near] = useFetched(importPanel);
  useEffect(() => {
    if (asked) near();
  }, [asked, near]);
  const panel = () => asked && ShareRow && <ShareRow key={asked.line?.at ?? 'talk'} talk={talk} {...asked} onEnd={end} />;
  return { share, near, panel };
}
