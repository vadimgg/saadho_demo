import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { MARK_SETS } from '#components/icons/markSets.js';
import { formWords } from '#forms/words.js';
import { checkTags } from '#lib/pageTags.js';
import { talkFiles, transcriptFiles } from '#lib/talks/loaders.js';
import { talk } from '#lib/talks/talk.js';
import { talksPage as talksPageWords } from '#lib/talks/features.js';
import { taxonomy as taxonomyShape } from '#lib/talks/taxonomy.js';
import { transcript } from '#lib/talks/transcript.js';
import * as site from '#nav/navSchema.js';

/* What content/ and assets/images.yaml may hold. A file that doesn't fit stops the build and is
   named, with what is wrong in it. What a page's sections may hold is with each section
   (src/sections/<Kind>/<kind>.js). */

/** The pages' files, their tags checked before anything is made of them (lib/pageTags.js). */
function pageFiles() {
  const files = glob({ base: './content/pages', pattern: '**/*.mdx', generateId: ({ entry }) => entry.replace(/\.mdx$/, '') });
  return {
    ...files,
    async load(context) {
      await files.load(context);
      for (const page of context.store.values()) await checkTags(page);
    },
  };
}

const link = z.strictObject({ label: z.string(), href: z.string() });

/** A page: content/pages/programs/mahashivratri.mdx is /programs/mahashivratri. */
const pages = defineCollection({
  loader: pageFiles(),
  schema: z.strictObject({
    title: z.string(),
    // For search engines and shared links
    description: z.string().optional(),
    // Still being worked on: built and reachable, but search engines are asked to leave it out
    draft: z.boolean().default(false),
    // Its colours: a page theme in src/styles/theme.css. Without one, the site's own
    theme: z.enum(['dusk', 'nightfall']).optional(),
    // How its flames and beads are drawn (src/components/icons/markSets.js)
    marks: z.enum(Object.keys(MARK_SETS)).default('brush'),
    // The navigation section it belongs to (content/site/navigation.yaml), marked as current
    section: z.string().optional(),
    // The page's one call: the hero's and the closing's, and every <Cta /> without words of its own
    cta: link.optional(),
    // Along the foot of the hero, and what they are about, for screen readers. Another page that
    // points to this one shows the first (<Related>)
    facts: z.array(z.strictObject({ label: z.string(), value: z.string(), sub: z.string().optional() })).default([]),
    factsLabel: z.string().optional(),
  }),
});

const share = z.string().regex(/^\d+(\.\d+)?% \d+(\.\d+)?%$/, 'is "across% down%", like "50% 30%"');
/** Images by name: what each field is for is at the top of assets/images.yaml. */
export const image = z.strictObject({
  file: z.string(),
  alt: z.string().optional(),
  position: share.optional(),
  positionNarrow: share.optional(),
  focus: share.optional(),
  width: z.number().positive().optional(),
  height: z.number().positive().optional(),
  lift: z.number().optional(),
  liftNarrow: z.number().optional(),
  night: z.string().regex(/^#[0-9a-f]{6}$/i, 'is a colour, like "#1a242a"').optional(),
  blank: z.strictObject({ top: z.number(), bottom: z.number() }).optional(),
});
const images = defineCollection({ loader: file('assets/images.yaml'), schema: image });

/** The forms' words: content/forms/ask.yaml is the form "ask"; shared.yaml, what they all say. */
const forms = defineCollection({ loader: glob({ base: './content/forms', pattern: '*.yaml' }), schema: formWords });

/** The words every page shares, a file each in content/site (src/nav/readNav.js reads them). */
const siteFile = (name, schema) => defineCollection({ loader: glob({ base: './content/site', pattern: `${name}.yaml` }), schema });
const navigation = siteFile('navigation', site.navigation);
const footer = siteFile('footer', site.footer);
const signIn = siteFile('sign-in', site.signIn);
const notReady = siteFile('not-ready', site.notReady);

const taxonomy = siteFile('taxonomy', taxonomyShape);
const talksPage = siteFile('talks', talksPageWords);

/** A talk: content/talks/<slug>.yaml is /talks/<slug>. What is said in it: content/transcripts/<slug>.yaml. */
const talks = defineCollection({ loader: talkFiles(), schema: talk });
const transcripts = defineCollection({ loader: transcriptFiles(), schema: transcript });

export const collections = { pages, images, forms, navigation, footer, signIn, notReady, taxonomy, talksPage, talks, transcripts };
