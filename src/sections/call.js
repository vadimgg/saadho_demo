/**
 * The call a section makes with <Cta />: the page's own (its `cta`), or the words and the address
 * the tag gives it. Nothing without the tag.
 */
export function callIn(parts, page) {
  const tag = parts.find((p) => p.is === 'Cta');
  if (!tag) return undefined;
  const cta = { ...page.cta, ...tag.attrs };
  if (!cta.label || !cta.href) throw new Error('has a <Cta />, but neither it nor the page says its label and href');
  return { label: cta.label, href: cta.href };
}

/** The words of a section's <Note> (one without a label), a quiet line at its foot. */
export const noteIn = (parts) => parts.find((p) => p.is === 'Note' && !p.attrs.label)?.opening[0]?.text;
