import { withIconDesign } from './iconDesign.jsx';
import { quotationOf } from './stamp/signs.jsx';
import { GOLD, stroke } from './strokes.js';

export const StampQuoteIcon = quotationOf(
  stroke('M11.8 1.7Q13.4 1.2 14 2.7Q14.4 3.9 13.2 4.6Q9.9 6.7 9.7 9.9Q14.6 10.8 14.4 16.2Q14 22.7 7.7 22.7Q1 22.3 1.1 14.5Q1.6 5.2 11.8 1.7Z') +
    stroke('M2.8 13.6Q3.6 7.2 9.6 4.2Q5 8.4 2.8 13.6Z', { fill: GOLD, name: 'texture', light: 0.85 }),
);

/**
 * An opening quotation mark in the round form: two balls, each with a tail curling up and to the
 * right, filled in the colour of the text round it. Decorative: the words it opens say it. The
 * parent sizes it (width; the height follows).
 */
export function BrushQuoteIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 32 24" fill="currentColor" aria-hidden="true" focusable="false">
      {/* The mark is drawn twice (no id to share: the icon stands many times on a page) */}
      <g>
        <circle cx="7.6" cy="16.4" r="6.2" />
        <path d="M1.6 15.6C1.6 7.4 6.2 2.4 12.8 0.8L13.8 3.3C10.4 4.7 8.6 7.2 8.2 10.4Z" />
      </g>
      <g transform="translate(17.4 0)">
        <circle cx="7.6" cy="16.4" r="6.2" />
        <path d="M1.6 15.6C1.6 7.4 6.2 2.4 12.8 0.8L13.8 3.3C10.4 4.7 8.6 7.2 8.2 10.4Z" />
      </g>
    </svg>
  );
}

export const QuoteIcon = withIconDesign(StampQuoteIcon, 'quotation');
