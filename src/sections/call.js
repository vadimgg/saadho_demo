import { formNamed } from '#forms/formNamed.js';
import { leadsTo } from '#lib/leadsTo.js';

/**
 * The call a section makes with <Cta />, as Call draws it: the page's own (its `cta`), or the words
 * and the address the tag gives it, or with form="ask", the form it opens. Nothing without the tag.
 */
export async function callIn(parts, page) {
  const tag = parts.find((p) => p.is === 'Cta');
  if (!tag) return undefined;
  const { form, label, href } = tag.attrs;
  if (form) {
    if (!label || href) throw new Error(`has a <Cta form="${form}" />, which needs a label, the button's words, and no href`);
    return { label, form: await formNamed(form) };
  }
  const cta = { ...page.cta, ...tag.attrs };
  if (!cta.label || !cta.href) throw new Error('has a <Cta />, but neither it nor the page says its label and href');
  await leadsTo(cta.href, page);
  return { label: cta.label, href: cta.href };
}

/** The words of a section's <Note> (one without a label), a quiet line at its foot. */
export const noteIn = (parts) => parts.find((p) => p.is === 'Note' && !p.attrs.label)?.opening[0]?.text;
