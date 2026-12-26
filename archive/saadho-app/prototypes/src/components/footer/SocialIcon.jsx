/**
 * One social mark, in the colour of the text round it: the brands' own logos are solid (YouTube,
 * Facebook, LinkedIn), Instagram's and the email's are line drawings.
 * name: 'youtube' | 'instagram' | 'facebook' | 'linkedin' | 'email'. A name it doesn't know
 * draws nothing.
 */
const MARKS = {
  youtube: (
    <path
      fillRule="evenodd"
      d="M4.5 5.5h15A3 3 0 0 1 22.5 8.5v7a3 3 0 0 1-3 3h-15a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3zM10 9.2v5.6l4.8-2.8z"
    />
  ),
  linkedin: (
    <>
      <circle cx="6" cy="5.8" r="1.9" />
      <path d="M4.5 9.5h3v10h-3zM10 9.5h2.9v1.4c.5-.9 1.6-1.6 3.1-1.6 3 0 3.6 2 3.6 4.5v5.7h-3v-5c0-1.2-.1-2.7-1.7-2.7s-1.9 1.3-1.9 2.6v5.1h-3z" />
    </>
  ),
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" />
    </>
  ),
  facebook: <path d="M14.5 21v-8h2.6l.4-3h-3V8.2c0-.9.3-1.5 1.6-1.5H17.6V4.1c-.3 0-1.2-.1-2.2-.1-2.3 0-3.9 1.4-3.9 4v2H9v3h2.5v8z" />,
  email: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7.5 8 6 8-6" />
    </>
  ),
};

const SOLID = new Set(['youtube', 'facebook', 'linkedin']);

export function SocialIcon({ name, className }) {
  const mark = MARKS[name];
  if (!mark) return null;
  const solid = SOLID.has(name);
  return (
    <svg className={className} viewBox="0 0 24 24" fill={solid ? 'currentColor' : 'none'} stroke={solid ? 'none' : 'currentColor'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" data-mark={name}>
      {mark}
    </svg>
  );
}
