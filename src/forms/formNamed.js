import { getCollection, getEntry } from 'astro:content';
import { hasSend } from './send.js';

/**
 * A form by its name, the name of its file in content/forms, as FormButton takes it:
 * { name, kind, words, shared }. For a section's `read`, beside photoNamed (lib/images.js). A name
 * that isn't there stops the build.
 */
export async function formNamed(name) {
  const entry = await getEntry('forms', name);
  if (!entry || entry.data.kind === 'shared') {
    const forms = (await getCollection('forms')).filter((f) => f.data.kind !== 'shared').map((f) => f.id);
    throw new Error(`there is no form named "${name}" in content/forms. There is ${forms.join(', ')}`);
  }
  if (!hasSend(name)) throw new Error(`the form "${name}" has its words in content/forms, but src/forms/send.js doesn't say where its answers go`);
  const { kind, ...words } = entry.data;
  const { kind: _, ...shared } = (await getEntry('forms', 'shared')).data;
  return { name, kind, words, shared };
}
