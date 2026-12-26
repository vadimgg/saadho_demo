import { useHimalayaBackdrop } from '../../components/backdrop/useHimalayaBackdrop.js';
import { AskPanel } from '../../components/satsang/AskPanel.jsx';
import { JoinPanel } from '../../components/satsang/JoinPanel.jsx';
import { useReveal } from '../../lib/hooks.js';
import { sessionStatus, upcomingSatsangs } from '../../lib/satsang.js';
import { hero, satsangPanelCopy } from './content.js';
import { previewJoin, previewQuestion } from './panelPrototype.js';
import { useSatsangPanels } from './useSatsangPanels.js';
import { Hero } from './Hero.jsx';
import { Intro } from './Intro.jsx';
import { Transmission } from './Transmission.jsx';
import { LiveSatsangs } from './LiveSatsangs.jsx';
import { ForEveryone } from './ForEveryone.jsx';
import { Testimonials } from './Testimonials.jsx';
import { JoinSection } from './JoinSection.jsx';
import './satsang-page.css';

/**
 * Satsang page, the state outside Sunday 7:30–10:00 AM IST.
 * backdrop: the air the page rests in, which its photos dissolve into (--mist): 'paper' (the
 *   page itself) | 'mountains' (the page sits in the Himalayas, useHimalayaBackdrop: the
 *   scene descends as you scroll and the page ends at dusk above the ashram). Sections that
 *   would otherwise lay down sand follow data-backdrop on <main>.
 * dusk: with the mountains, the evening the page ends in ('warm' | 'alpenglow').
 */
export function SatsangPage({ now, backdrop = 'mountains', dusk = 'warm' }) {
  // The next Sunday, and the one after it (the hero names its language)
  const sessions = upcomingSatsangs(now, 2);
  const next = sessions[0];
  const status = sessionStatus(next, now);
  const ref = useReveal();
  const mountains = backdrop === 'mountains';
  // Softened a little mid-page (veil), so the words read over the ranges
  useHimalayaBackdrop(mountains ? { dusk, veil: 0.4 } : null);
  const panels = useSatsangPanels(next, status);

  return (
    <main id="main" className="satsang-page" ref={ref} data-backdrop={backdrop}>
      <Hero content={hero} next={next} following={sessions[1]} status={status} now={now} panels={panels.hero} />
      <Intro />
      <Transmission />
      <LiveSatsangs />
      <ForEveryone />
      <Testimonials />
      <JoinSection next={next} status={status} now={now} panels={panels.closing} />

      <JoinPanel {...panels.join} labels={satsangPanelCopy} content={satsangPanelCopy.join} entryLabel={hero.join} send={previewJoin} />
      <AskPanel {...panels.ask} labels={satsangPanelCopy} content={satsangPanelCopy.ask} entryLabel={hero.ask} send={previewQuestion} />
    </main>
  );
}
