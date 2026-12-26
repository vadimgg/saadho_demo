import { useRef, useState } from 'react';
import { FormButton } from '#forms/FormButton.jsx';
import { island } from '#lib/island.jsx';
import { formatDay, formatSatsangTime, sessionStatus, upcomingSatsangs } from '#lib/satsang.js';
import { usePreviewNow } from '#lib/preview.js';
import { PageHero } from '#sections/Hero/PageHero.jsx';
import { SatsangStrip } from './SatsangStrip.jsx';

/**
 * Satsang's opening (PageHero): Join and Ask, and the next Satsang's facts along the bottom. Each
 * opens its form from its button, and while one is open the words dissolve and the photo stays.
 * From half an hour before a Satsang until it ends, Join leads to it instead (live).
 *
 * content: PageHero's; join, ask: { form, label }; live: { label, href }
 */
export function SatsangHero({ content, join, ask, live }) {
  // Nothing until the browser is there: what depends on the day is then filled in at once
  const now = usePreviewNow();
  // The next Sunday, and the one after it (the strip names its language)
  const [next, following] = now ? upcomingSatsangs(now, 2) : [];
  const status = next && sessionStatus(next, now);
  const when = next && [`${formatDay(next.start)}, ${formatSatsangTime(next.start)}`, next.language].filter(Boolean).join(' · ');

  const column = useRef(null);
  const [scene, setScene] = useState(undefined);
  const during = (name) => (active) => setScene(active ? name : undefined);

  return (
    <PageHero
      content={content}
      scene={scene}
      columnRef={column}
      actions={[
        <FormButton
          key="join"
          id="satsang-join-panel"
          {...join}
          when={when}
          link={next && status !== 'upcoming' ? live : undefined}
          column={column}
          onActiveChange={during('join')}
        />,
        <FormButton key="ask" id="satsang-ask-panel" {...ask} column={column} onActiveChange={during('ask')} />,
      ]}
      facts={<SatsangStrip session={next} following={following} status={status} now={now} arrive />}
    />
  );
}

export default island(SatsangHero);
