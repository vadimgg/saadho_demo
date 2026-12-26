// The bottom bar's painted drawings (assets/icons/tabbar, traced from the client's brush), by the name
// of the tab they are drawn for: what BarIcon sets elsewhere, so a place keyed with the Programs
// lotus wears the very drawing the bar does. They share one artboard (340 x 266).
import home from '#assets/icons/tabbar/home.svg?url';
import lotus from '#assets/icons/tabbar/lotus.svg?url';
import palms from '#assets/icons/tabbar/palms.svg?url';
import sun from '#assets/icons/tabbar/sun.svg?url';

export const BAR_ICONS = { home, satsang: sun, sadhana: lotus, namo: palms };
