import { useId } from 'react';
import { cx } from '#lib/cx.js';
import './brand-icon.css';

/* The brands' own marks, in the colour round them: each brand's true shape, solid but for Instagram's, which is lines. The
   one place they are drawn, for sharing (the footer has its own prints: iconSet.js). The envelope and the link are nobody's
   brand, but stand among them. A mark is
     [its box, its shape, the brush's width, its strokes as a hand would write it, one after another]
   Each box is cut so that, set to one width, they all look one size. The strokes only have to go over the shape: what of it
   they miss is there again as the last is done. */
export const MARKS = {
  whatsapp: [
    '-0.09 -0.09 32.18 32.18',
    <>
      <path
        fillRule="evenodd"
        d="M16 30C23.732 30 30 23.732 30 16C30 8.268 23.732 2 16 2C8.268 2 2 8.268 2 16C2 18.511 2.661 20.867 3.818 22.905L2 30L9.315 28.304C11.301 29.385 13.579 30 16 30ZM16 27.846C22.543 27.846 27.846 22.543 27.846 16C27.846 9.458 22.543 4.154 16 4.154C9.458 4.154 4.154 9.458 4.154 16C4.154 18.526 4.945 20.868 6.292 22.79L5.231 26.769L9.28 25.757C11.189 27.075 13.505 27.846 16 27.846Z"
      />
      <path
        d="M12.5 9.5C12.167 8.831 11.657 8.891 11.141 8.891C10.219 8.891 8.781 9.995 8.781 12.05C8.781 13.734 9.523 15.578 12.024 18.336C14.438 20.998 17.609 22.375 20.242 22.328C22.875 22.281 23.417 20.015 23.417 19.25C23.417 18.911 23.206 18.742 23.061 18.696C22.164 18.265 20.509 17.463 20.133 17.312C19.756 17.162 19.56 17.366 19.438 17.477C19.096 17.802 18.419 18.761 18.188 18.977C17.956 19.192 17.61 19.083 17.467 19.002C16.937 18.789 15.503 18.151 14.36 17.043C12.945 15.672 12.862 15.2 12.596 14.78C12.383 14.444 12.539 14.238 12.617 14.148C12.922 13.797 13.343 13.254 13.531 12.984C13.72 12.715 13.57 12.305 13.48 12.05C13.094 10.953 12.766 10.035 12.5 9.5Z"
      />
    </>,
    7,
    ['M4 29 4.6 22A13 13 0 1 1 10 27.5L2 30', 'M11 8.5C9 16 15 21.5 23.5 20'],
  ],
  facebook: [
    '-0.56 1.43 25.31 25.31',
    <path
      key="f"
      d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v7.98Z"
    />,
    6.5,
    ['M19 6C13 5.5 11.3 7 11.3 12V25', 'M5 13.9H19'],
  ],
  x: [
    '-4.76 -4.76 33.52 33.52',
    <>
      <path fillRule="evenodd" d="M7.251 0H.258L16.749 24h6.993ZM3.076 1.56h3.182L20.906 22.511h-3.182Z" />
      <path d="M22.977 0h-2.072L13.014 9.174l.92 1.338Z" />
      <path d="M9.726 12.993.258 24H2.33l8.316-9.668Z" />
    </>,
    8,
    ['M2.5-2 21.5 26', 'M23-1 0 25'],
  ],
  telegram: [
    '3.51 5.11 15.08 15.08',
    <path
      key="plane"
      d="M16.906 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635Z"
    />,
    6,
    ['M3.5 13.5 18 7 15.5 18 9 13.5 17 8'],
  ],
  // The back, the lid that lies in the pocket's neck, and the pocket: what is seen between the two is the back
  email: [
    '0.6 0.5 22.8 22.8',
    <>
      <path className="brand-icon__inside" d="M4.2 5.2H19.8A1.2 1.2 0 0 1 21 6.4V16.4A2.2 2.2 0 0 1 18.8 18.6H5.2A2.2 2.2 0 0 1 3 16.4V6.4A1.2 1.2 0 0 1 4.2 5.2Z" />
      <path d="M3.6 5.2H20.4C20.6 5.5 20.5 5.9 20.3 6.1L13.1 11.8A1.8 1.8 0 0 1 10.9 11.8L3.7 6.1C3.5 5.9 3.4 5.5 3.6 5.2Z" />
      <path d="M3 7.9 10.7 13.7A2.2 2.2 0 0 0 13.3 13.7L21 7.9V16.4A2.2 2.2 0 0 1 18.8 18.6H5.2A2.2 2.2 0 0 1 3 16.4Z" />
    </>,
    7,
    ['M4 6V17H20V7', 'M2 6 12 13 22 6'],
  ],
  youtube: [
    '0 0 24 24',
    <path key="screen" fillRule="evenodd" d="M4.5 5.5h15A3 3 0 0 1 22.5 8.5v7a3 3 0 0 1-3 3h-15a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3zM10 9.2v5.6l4.8-2.8z" />,
    7,
    ['M2 8H22V16H1', 'M3 12H21'],
  ],
  linkedin: [
    '0 0 24 24',
    <>
      <circle cx="6" cy="5.8" r="1.9" />
      <path d="M4.5 9.5h3v10h-3zM10 9.5h2.9v1.4c.5-.9 1.6-1.6 3.1-1.6 3 0 3.6 2 3.6 4.5v5.7h-3v-5c0-1.2-.1-2.7-1.7-2.7s-1.9 1.3-1.9 2.6v5.1h-3z" />
    </>,
    4.6,
    ['M6 9V20.5', 'M4 5.8H8.5', 'M11.5 9V20.5', 'M11.5 13C12 9 18 8 18.1 13V20.5'],
  ],
  instagram: [
    '0 0 24 24',
    <g key="camera" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" />
    </g>,
    3.4,
    ['M4 12V7Q4 3 8 3H16Q21 3 21 8V16Q21 21 16 21H8Q3 21 3 16V11', 'M12 8A4 4 0 1 1 11.9 8', 'M16 6.8H18.5'],
  ],
  // For rows of signs (talks/ShareRow.jsx, the playground's): a link elsewhere is the site's own icon (iconSet.js)
  link: [
    '0 0 20 20',
    <g key="link" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.4 11.8C9.6 13 11.6 13 12.9 11.8L15.7 9C16.9 7.7 16.9 5.7 15.6 4.5 14.4 3.3 12.4 3.3 11.2 4.5L10 5.7" />
      <path d="M11.6 8.2C10.4 7 8.4 7 7.1 8.2L4.3 11C3.1 12.3 3.1 14.3 4.4 15.5 5.6 16.7 7.6 16.7 8.8 15.5L10 14.3" />
    </g>,
    3.4,
    ['M8.4 11.8C9.6 13 11.6 13 12.9 11.8L15.7 9C16.9 7.7 16.9 5.7 15.6 4.5 14.4 3.3 12.4 3.3 11.2 4.5L10 5.7', 'M11.6 8.2C10.4 7 8.4 7 7.1 8.2L4.3 11C3.1 12.3 3.1 14.3 4.4 15.5 5.6 16.7 7.6 16.7 8.8 15.5L10 14.3'],
  ],
};

/** The names of all the marks. */
export const BRAND_NAMES = Object.keys(MARKS);

/**
 * name: one of MARKS. Its size is the parent's to set (--brand, 24px without).
 * In a link or button with data-greets it is written again as one comes near, and as it is sent (brand-icon.css): it is seen
 * through a mask, which is all of it at rest, and over a trace of itself the hand's strokes while they go.
 */
export function BrandIcon({ name, className }) {
  const [box, shape, brush, strokes] = MARKS[name];
  const [x, y, width, height] = box.split(' ');
  const id = `mark${useId().replace(/\W/g, '')}`;
  return (
    <svg className={cx('brand-icon', className)} viewBox={box} fill="currentColor" aria-hidden="true" focusable="false" data-mark={name} style={{ '--of': strokes.length }}>
      <mask id={id} maskUnits="userSpaceOnUse" x={x} y={y} width={width} height={height}>
        <rect className="brand-icon__trace" x={x} y={y} width={width} height={height} fill="#fff" />
        {strokes.map((d, i) => (
          <path key={d} className="brand-icon__stroke" d={d} pathLength="1" fill="none" stroke="#fff" strokeWidth={brush} strokeLinecap="round" strokeLinejoin="round" style={{ '--i': i }} />
        ))}
      </mask>
      <g mask={`url(#${id})`}>{shape}</g>
    </svg>
  );
}
