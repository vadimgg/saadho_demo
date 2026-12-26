import { z } from 'astro/zod';

/*
  What content/site may hold (src/content.config.js). Each file explains itself to whoever edits it;
  here is what stops the build, said in the same words. What one file says about another (the
  footer's terms stand under a section) is checked where they are brought together, readNav.js.
*/

/** Keys the navigation itself uses, for its own levels and cards. */
const RESERVED = ['account', 'signin'];
/** The bottom bar has five places: these, then Menu. */
const TAB_PLACES = 4;
/** The drawings a place may have (tabbar/tab-icon.css), and the footer's marks (footer/SocialIcon.jsx). */
const TAB_ICONS = ['home', 'satsang', 'sadhana', 'namo'];
const SOCIAL_MARKS = ['youtube', 'instagram', 'facebook', 'linkedin', 'email'];

const words = z.string().trim().min(1, 'is empty');
const address = z
  .string()
  .regex(/^(\/(?!\/)|https?:\/\/|mailto:|tel:)/, 'is an address: a page of this site, like "/programs", or a whole one, like "https://…"');
const key = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'is small letters, numbers and dashes, like "meet-gurudev"');

const link = z.strictObject({ label: words, href: address });
const page = link.extend({ note: words.optional() });

/** A page, or a small title over pages of its own. */
const item = z
  .strictObject({ label: words, note: words.optional(), href: address.optional(), items: z.array(page).min(1, 'has no pages').optional() })
  .refine((i) => Boolean(i.href) !== Boolean(i.items), 'is either a page, with an address (href), or a title over pages (items)');

/** A section's pages in their groups, as every list of them shows them: those before the first
    title, or between two, stand in a group without one. */
function grouped(items) {
  const groups = [];
  for (const { items: pages, label, ...rest } of items) {
    if (pages) groups.push({ label, items: pages });
    else if (groups.at(-1)?.label === '') groups.at(-1).items.push({ label, ...rest });
    else groups.push({ label: '', items: [{ label, ...rest }] });
  }
  return groups;
}

const section = {
  label: words,
  href: address,
  items: z.array(item).default([]),
  more: link.extend({ hint: words }).optional(),
  photo: z.string().optional(),
};
const withGroups = ({ items, ...rest }) => ({ ...rest, groups: grouped(items) });

/** content/site/navigation.yaml */
export const navigation = z
  .strictObject({
    sections: z.array(z.strictObject({ key, ...section }).transform(withGroups)).min(1, 'has no sections'),
    donate: z.strictObject(section).transform((s) => ({ key: 'donate', ...withGroups(s) })),
    live: z.strictObject({ section: key, label: words, href: address }),
    tabBar: z
      .array(
        z
          .strictObject({ section: key.optional(), key: key.optional(), label: words.optional(), href: address.optional(), icon: z.enum(TAB_ICONS) })
          .refine((t) => (t.section ? !t.key && !t.href : t.key && t.label && t.href), 'is either a section, by its key, or a page: { key, label, href }'),
      )
      .max(TAB_PLACES, `has room for ${TAB_PLACES} places: Menu is the fifth`),
    menu: z.strictObject({ label: words, open: words, close: words }),
  })
  .superRefine(({ sections, live, tabBar }, ctx) => {
    const wrong = (path, message) => ctx.addIssue({ code: 'custom', path, message });
    const taken = new Set([...RESERVED, 'donate']);
    const claim = (name, path) => {
      if (taken.has(name)) wrong(path, `"${name}" is already used: each key is used once`);
      taken.add(name);
    };
    const known = sections.map((s) => s.key);
    const find = (name, path) => known.includes(name) || wrong(path, `there is no section "${name}": they are ${known.join(', ')}`);

    sections.forEach((s, i) => claim(s.key, ['sections', i, 'key']));
    find(live.section, ['live', 'section']);
    tabBar.forEach((t, i) => {
      if (!t.section) return claim(t.key, ['tabBar', i, 'key']);
      find(t.section, ['tabBar', i, 'section']);
      if (tabBar.findIndex((u) => u.section === t.section) < i) wrong(['tabBar', i, 'section'], `"${t.section}" is already in the bar`);
    });
  });

/** content/site/footer.yaml */
export const footer = z.strictObject({
  quote: words,
  social: z.array(z.strictObject({ key: z.enum(SOCIAL_MARKS), label: words, href: address.or(z.literal('')) })).default([]),
  moreLinks: words,
  fewerLinks: words,
  copyright: words,
  terms: z.strictObject({ under: key, label: words, links: z.array(link).min(1, 'has no links') }).optional(),
});

/** content/site/sign-in.yaml */
export const signIn = z.strictObject({
  signIn: z.strictObject({
    label: words,
    title: words.optional(),
    lede: words.optional(),
    form: z.strictObject({
      mobile: words,
      mobileExample: words,
      mobileHelp: words,
      mobileForeign: words,
      useEmail: words,
      email: words,
      emailExample: words,
      emailHelp: words,
      useMobile: words,
      sendCode: words,
      codeSent: words,
      emailCodeHelp: words,
      changeMobile: words,
      changeEmail: words,
      resend: words,
      submit: words,
      done: words,
    }),
    agree: words,
    links: z.array(link).min(1, 'names no pages'),
  }),
  account: z.strictObject({ label: words, href: address, items: z.array(link).min(1, 'has no pages'), signOut: words }),
});

/** content/site/not-ready.yaml */
export const notReady = z.strictObject({ title: words, text: words, link });
