/** What seekers say: each a <Voice name="…">with their words</Voice>, and lang="hi" for Hindi. */
export const voices = {
  name: 'Voices',
  designs: {
    // Cards on the sand, leafed through
    carousel: {},
  },
  attrs: {},
  holds: { parts: { Voice: Infinity } },
  read({ parts }) {
    const said = parts.filter((p) => p.is === 'Voice');
    if (!said.length) throw new Error('needs a <Voice>');
    return {
      items: said.map(({ attrs: { name, lang }, opening }) => {
        if (!opening.length) throw new Error(`has a <Voice name="${name}"> without words`);
        return { text: opening.map((p) => p.text).join('\n'), name, lang };
      }),
    };
  },
};
