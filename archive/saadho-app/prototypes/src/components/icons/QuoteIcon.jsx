/**
 * An opening quotation mark in the round form: two balls, each with a tail curling up and to the
 * right, filled in the colour of the text round it. Decorative: the words it opens say it. The
 * parent sizes it (width; the height follows).
 */
export function QuoteIcon({ className }) {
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
