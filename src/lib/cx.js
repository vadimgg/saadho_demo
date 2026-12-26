/** Joins class names, skipping falsy ones: cx('a', on && 'b', null) → 'a b' (or 'a'). */
export const cx = (...names) => names.filter(Boolean).join(' ');
