/** What seekers say: each a <Voice name="…">with their words</Voice>, and lang="hi" for Hindi. */
export const voices = {
  name: 'Voices',
  designs: {
    // Cards on the sand, leafed through
    carousel: {},
  },
  attrs: {},
  read({ parts }) {
    const said = parts.filter((p) => p.is === 'Voice');
    if (!said.length) throw new Error('needs a <Voice>');
    return {
      items: said.map(({ attrs: { name, lang }, opening }, i) => {
        if (!name || !opening.length) throw new Error(`voice ${i + 1} needs its words and a name`);
        return { text: opening.map((p) => p.text).join('\n'), name, lang };
      }),
    };
  },
};
