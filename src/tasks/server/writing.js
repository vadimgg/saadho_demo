import { closeSync, lstatSync, mkdirSync, openSync, readFileSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/*
  How anything is written in tasks/, whoever writes: the tasks (files.js), the looks that are kept in the studies (looks.js), and the
  ratings of the designs (ratings.js).
*/

/** Hidden, so it is never taken for a task: a file is written here first, then takes its place in one step. Each server has its own, since
    those of several worktrees write in one folder. */
const HALF_WRITTEN = `.being-written-${process.pid}`;
/** There while somebody writes, whichever server or command it is, so that two never write at once. */
const WRITES = '.somebody-writes';
/** Nobody writes for so long (ms): whoever left it there is gone. */
const GONE = 5000;

/** A change that isn't made, and why, in words for the page. */
export class Refused extends Error {
  constructor(why, status = 400) {
    super(why);
    this.status = status;
  }
}

export const isFile = (path) => lstatSync(path, { throwIfNoEntry: false })?.isFile() ?? false;

/** What a file says; of one that isn't there, nothing. */
export const textOf = (path) => (isFile(path) ? readFileSync(path, 'utf8') : '');

/** Only ever something of its own that isn't needed any more. */
function removed(path) {
  if (isFile(path)) unlinkSync(path);
}

export function writingIn(folder) {
  const half = join(folder, HALF_WRITTEN);

  /**
   * Does what is to be done to the files while nobody else does: another server, or the command. Whoever writes by hand doesn't know of
   * it, so each file is still looked at again before it is changed (rewrite).
   */
  function alone(what) {
    mkdirSync(folder, { recursive: true });
    const sign = join(folder, WRITES);
    for (;;) {
      try {
        closeSync(openSync(sign, 'wx'));
        break;
      } catch (error) {
        if (error.code !== 'EEXIST') throw error;
        const since = statSync(sign, { throwIfNoEntry: false })?.mtimeMs;
        if (since && Date.now() - since > GONE) removed(sign);
        // A moment, and nothing else is done in it: a change takes a few of them
        else Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 3);
      }
    }
    try {
      return what();
    } finally {
      removed(half);
      removed(sign);
    }
  }

  /** A file is whole from the first moment it is there. */
  function write(path, what) {
    writeFileSync(half, what);
    renameSync(half, path);
  }

  /** Changes a file as it is at this moment. Where someone else writes it in the same moment, theirs is read and changed. */
  function rewrite(path, how) {
    for (;;) {
      const before = textOf(path);
      const after = how(before);
      if (after === before) return;
      writeFileSync(half, after);
      if (textOf(path) === before) {
        renameSync(half, path);
        return;
      }
    }
  }

  return { alone, write, rewrite };
}
