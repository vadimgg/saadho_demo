/*
  What a change does to the tasks as the page has them: it is seen at once, before the files say so too (server/files.js does the
  same to them).
*/

export const ARCHIVE = 'archive';
/** What the button of that name writes on a task, so that who made it finds it there. */
export const LOOKS_GOOD = 'Looks good.';

/** Now, as the files say it: 2026-12-27 14:32. */
function now() {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16).replace('T', ' ');
}

const ORDER = ['review', 'progress', 'done'];
/** The task a part is talked about in, as the server finds it (server/files.js, openAbout). */
const openAbout = (tasks, part, called) => tasks.filter((task) => task.part === part && !task.isArchived && (!called || task.title === called))
  .sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state) || (b.changed ?? '').localeCompare(a.changed ?? ''))[0];

export function changed(tasks, change) {
  const { id, task: name, part, to, says, unsays, on = '', title, isCalled, changed: when, picture, forgets } = change;
  if (part !== undefined) {
    const about = openAbout(tasks, part, isCalled && title);
    const { part: _, title: __, isCalled: ___, ...rest } = change;
    const all = about ? tasks : [...tasks, { name: id, title, state: 'progress', area: 'Your own', part, oddPart: '', changed: now(), links: [], pictures: [], references: [], answers: [], words: [], feedback: [] }];
    return changed(all, { ...rest, task: about?.name ?? id });
  }
  if (title !== undefined) {
    if (tasks.some((task) => task.title === title && task.state === 'progress' && !task.isArchived)) return tasks;
    return [...tasks, { name: id, title, state: 'progress', area: 'Your own', changed: now(), links: [], pictures: [], answers: [], words: [], feedback: says ? [{ who: 'You', when: now(), words: says }] : [] }];
  }
  return tasks.map((task) => {
    if (task.name !== name) return task;
    // comes: it has no file yet (keptPictures.js)
    if (picture) return { ...task, references: [...(task.references ?? []), { ...picture, comes: id }] };
    if (forgets !== undefined) return { ...task, references: task.references.filter(({ file }) => file !== forgets) };
    const last = task.feedback.at(-1);
    const isSaid = last?.who === 'You' && last.words === (says ?? unsays) && (unsays !== undefined || (last.on ?? '') === on);
    const feedback = says && !isSaid ? [...task.feedback, { who: 'You', when: now(), on, words: says }] : unsays && isSaid ? task.feedback.slice(0, -1) : task.feedback;
    if (to === ARCHIVE) return { ...task, feedback, isArchived: true };
    return { ...task, feedback, isArchived: false, state: to, changed: when || (task.state === to ? task.changed : now()) };
  });
}
