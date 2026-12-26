// The bottom bar's painted drawings (nav/tabbar/brush/, traced from the client's brush), by the name
// of the tab they are drawn for: what BarIcon sets elsewhere, so a place keyed with the Programs
// lotus wears the very drawing the bar does. They share one artboard (340 x 266).
import home from '../nav/tabbar/brush/home.svg';
import lotus from '../nav/tabbar/brush/lotus.svg';
import palms from '../nav/tabbar/brush/palms.svg';
import sun from '../nav/tabbar/brush/sun.svg';

export const BAR_ICONS = { home, satsang: sun, sadhana: lotus, namo: palms };
