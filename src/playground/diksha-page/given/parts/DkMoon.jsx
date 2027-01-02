import { useMemo } from 'react';
import { cx } from '#lib/cx.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { TitleMark } from '#sections/parts/TitleMark.jsx';
import { MoonSky } from './moon/MoonSky.jsx';
import { NIGHT_RANGE, SKIES, skyWith } from './moon/pictures.js';
import './dk-moon.css';

/* For each layout: the sky it has if none is named, and how wide the picture of its moon is, on a laptop and narrower (dk-moon.css, --moon-w) */
const LAYOUTS = {
  under: { sky: 'broken', widths: [330, 224] },
  left: { sky: 'clear', widths: ['62vw', '137vw'] },
  beside: { sky: 'range', widths: [170, 128], range: NIGHT_RANGE },
  between: { sky: 'ring', widths: [426, 256] },
};
const sizesOf = ([wide, narrow], size) => {
  const length = (w) => (typeof w === 'string' ? `${parseFloat(w) * size}vw` : `${Math.ceil(w * size)}px`);
  return `(min-width: 900px) ${length(wide)}, ${length(narrow)}`;
};

/**
 * "What is Diksha?" under the full moon, which comes up as one reaches it. The disciple's declaration: first all of it in Hindi, then all of it in English.
 *
 * words:   words.what. The name (`by`) isn't shown, as the owner asked
 * layout:  'under'    the moon in the middle under the title, between broken clouds lit from behind; then the Hindi, then the English
 *          'left'     the moon near and very large, cut by the right edge of the screen, in a clear sky with a thin cloud before its limb; the words at its left. On a phone they begin under it
 *          'beside'   the moon small and high, over mountains it comes up from behind; at their foot the Hindi left and the English right, each sentence level with its own
 *          'between'  first the Hindi, then the moon in a high veil with a breath of warm light round it, then the English
 * size:    1 is the width the layout gives it; 1.2 a fifth larger
 * place:   moved from where the layout has it, `{ x, y }`, CSS lengths
 * sky:     another than the layout's: 'broken' | 'clear' | 'range' (two thin clouds) | 'ring', or a picture of clouds of your own, `{ src, width, height, focus: { x, y } }`, lit by a moon
 *          at its focus, and as dark as the night (--night-painted) where no cloud is. The same object each time
 * range:   a picture to lie before the moon (MoonSky's `range`): `beside` has the mountains of the Path by night; null, none
 * titleSize: 'small': the title a step smaller, where the declaration is larger than it
 * scene:    a sky of the design's own (an element) in the place of the part's moon and sky
 * children: the declaration as the page sets it, in place of the part's own
 */
export function DkMoon({ words, layout = 'under', size = 1, place, sky = LAYOUTS[layout].sky, range = LAYOUTS[layout].range, titleSize, scene, children }) {
  const { heading, hindi, lead, vow } = words;
  const inSky = useMemo(() => (typeof sky === 'string' ? SKIES[sky] : skyWith(sky)), [sky]);
  const moon = (
    <div className="dk-moon__room">
      {scene ?? <MoonSky sky={inSky} sizes={sizesOf(LAYOUTS[layout].widths, size)} range={range} />}
    </div>
  );
  return (
    <Section id="what" surface="night" column={false} className={cx('dk-moon', `dk-moon--${layout}`)} style={{ '--moon-size': size, '--moon-x': place?.x, '--moon-y': place?.y }}>
      <SectionHead
        id="what"
        className="dk-moon__head"
        eyebrow={<span lang="hi" className="dk-moon__asks">{hindi}</span>}
        title={heading}
        titleSize={titleSize}
        align="center"
        mark={<TitleMark name="rule-m" className="dk-moon__mark" />}
      />
      {layout !== 'between' && moon}
      {children ?? (
        <div className="dk-moon__words">
          <div className="dk-moon__tongue" lang="hi">
            <p className="dk-moon__hindi t-statement-m">{lead.hindi}</p>
            {vow.map(({ hindi: said }) => (
              <p key={said} className="dk-moon__hindi dk-moon__hindi--said t-statement-m">{said}</p>
            ))}
          </div>
          {layout === 'between' && moon}
          <div className="dk-moon__tongue">
            <p className="dk-moon__lead t-body">{lead.english}</p>
            {vow.map(({ english }) => (
              <p key={english} className="t-statement-m">{english}</p>
            ))}
          </div>
        </div>
      )}
    </Section>
  );
}
