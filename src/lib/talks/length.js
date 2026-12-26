/* A talk's length as people write it, "12:12" or "1:02:03", and in seconds. */

const LENGTH = /^(?:(\d+):)?(\d{1,2}):(\d{2})$/;

/** "12:12" → 732; "1:02:03" → 3723. null if it isn't a length. */
export function lengthToSeconds(length) {
  const m = LENGTH.exec(length);
  if (!m) return null;
  const [, hours = '0', minutes, seconds] = m;
  if (+seconds > 59 || (m[1] !== undefined && +minutes > 59)) return null;
  const total = +hours * 3600 + +minutes * 60 + +seconds;
  return total > 0 ? total : null;
}

/** 732 → "12:12"; 3723 → "1:02:03". */
export function secondsToLength(total) {
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, '0');
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}` : `${minutes}:${seconds}`;
}
