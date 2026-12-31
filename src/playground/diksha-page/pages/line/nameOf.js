/** Whose words they are, without the document's dash before the name: where a name is signed here, the brush's strokes stand for it. */
export const nameOf = (by) => by.replace(/^–\s*/, '');
