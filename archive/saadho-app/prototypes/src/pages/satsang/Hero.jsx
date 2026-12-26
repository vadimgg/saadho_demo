import { Button } from '../../components/Button.jsx';
import { ArrowIcon } from '../../components/icons/BrushIcons.jsx';
import { SatsangStrip } from '../../components/satsang/SatsangStrip.jsx';
import { PageHero } from '../../components/hero/PageHero.jsx';

/**
 * Satsang's opening (PageHero): Join and Ask, and the next Satsang's facts along the bottom.
 * Join and Ask open their panels from the buttons (`panels`); while one is open the words
 * dissolve.
 */
export function Hero({ content: hero, next, following, status, now, panels }) {
  return (
    <PageHero
      content={hero}
      scene={panels.active}
      columnRef={panels.column}
      actions={[
        <Button key="join" {...panels.joinTrigger} iconAfter={<ArrowIcon />}>
          {status === 'upcoming' ? hero.join : hero.joinLive}
        </Button>,
        <Button key="ask" variant="text" {...panels.askTrigger}>
          {hero.ask}
        </Button>,
      ]}
      facts={<SatsangStrip session={next} following={following} status={status} now={now} arrive />}
    />
  );
}
