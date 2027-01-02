/*
  What a piece's file says under a field, without running it: so a list of all pieces is read before any of them is loaded, and a command can read it.
*/

/** Stands for whatever the file has under a name, so that a list can be read without it. */
const anything = new Proxy(() => {}, { get: () => anything, apply: () => anything });
export const scope = new Proxy({}, { has: () => true, get: (_, key) => (key === Symbol.unscopables ? undefined : anything) });

/** text: the file's;  given: what stands for the names in it */
export function written(text, field, given) {
  const [, said] = text.match(new RegExp(`^  ${field}: ([\\s\\S]*?),\\n(?=  \\w|};)`, 'm')) ?? [];
  try {
    return said && (given ? new Function('scope', `with (scope) return (${said})`)(given) : new Function(`return (${said})`)());
  } catch {
    // It takes something of the file's own: unsaid, as far as one can tell from here
    return undefined;
  }
}
