import { z } from 'astro/zod';

/** An object that names what an editor may write when they write something else: `thing` is what
    the file is ("A talk"), `shape` what it may hold. */
export const strictObject = (thing, shape) =>
  z.strictObject(shape, {
    error: (issue) =>
      issue.code === 'unrecognized_keys'
        ? `doesn't know ${issue.keys.map((k) => `"${k}"`).join(', ')}. ${thing} may have ${Object.keys(shape).join(', ')}`
        : undefined,
  });
