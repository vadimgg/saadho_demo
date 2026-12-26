import { AskPanel } from '../../components/satsang/AskPanel.jsx';
import { JoinPanel } from '../../components/satsang/JoinPanel.jsx';
import { sessionStatus, upcomingSatsangs } from '../../lib/satsang.js';
import { hero, satsangPanelCopy } from './content.js';
import { previewJoin, previewQuestion } from './panelPrototype.js';
import { useSatsangPanels } from './useSatsangPanels.js';
import { Hero } from './Hero.jsx';

/**
 * Satsang page, the state outside Sunday 7:30–10:00 AM IST: the full-bleed photo hero, and
 * the Join and Ask panels it opens. The first, longer design is kept in the
 * satsang-v1 archive (see README).
 */
export function SatsangPage({ now }) {
  // The next Sunday, and the one after it (the hero names its language)
  const sessions = upcomingSatsangs(now, 2);
  const next = sessions[0];
  const status = sessionStatus(next, now);
  const panels = useSatsangPanels(next, status);

  return (
    <main id="main" className="satsang-page">
      <Hero content={hero} next={next} following={sessions[1]} status={status} now={now} panels={panels.hero} />

      <JoinPanel {...panels.join} labels={satsangPanelCopy} content={satsangPanelCopy.join} entryLabel={hero.join} send={previewJoin} />
      <AskPanel {...panels.ask} labels={satsangPanelCopy} content={satsangPanelCopy.ask} entryLabel={hero.ask} send={previewQuestion} />
    </main>
  );
}
