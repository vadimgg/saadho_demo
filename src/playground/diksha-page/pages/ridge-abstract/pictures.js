import evening1600 from './evening-1600.avif';
import evening2880 from './evening-2880.avif';
import firstLight1600 from './first-light-1600.avif';
import firstLight2880 from './first-light-2880.avif';
import mist1600 from './mist-1600.avif';
import mist2880 from './mist-2880.avif';
import morning1600 from './morning-1600.avif';
import morning2880 from './morning-2880.avif';
import night1600 from './night-1600.avif';
import night2880 from './night-2880.avif';

const at = (file) => file.src ?? file;
const painted = (small, large, height) => ({ src: at(small), srcSet: `${at(small)} 1600w, ${at(large)} 2880w`, width: 1600, height });

/**
 * The same ridge at four hours, and the mist between night and day, each with as few strokes as will do (paint/range.py, paint/mist.py). The mountain is never painted: it is the
 * bare sheet between them. `peak`: how far down the picture the highest point is, in all of them. The pillar of light is the page's own.
 */
export const PAINTINGS = {
  night: { ...painted(night1600, night2880, 900), peak: 0.446 },
  mist: painted(mist1600, mist2880, 440),
  morning: painted(morning1600, morning2880, 900),
  evening: painted(evening1600, evening2880, 900),
  firstLight: painted(firstLight1600, firstLight2880, 900),
};
