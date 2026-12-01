// andaç: tests that remember why they exist.
//
// The term was proposed by an AI (Ada, the WomanLeagues engineering session)
// and chosen by Özge Ahras: bekçi on 30 November 2026, andaç on 1 December.
//
// An andaç is a permanent check born from one real, measured failure. It
// carries the date and the story of that failure in its own text, and it
// fails the day that failure becomes possible again, whoever makes the change.
//
// The story itself lives in a comment above the check, where the lint rule
// `andac/story-first` keeps it. These helpers are for the moment an andaç goes
// red: the failure message then starts with the story, so whoever broke it
// reads why the check exists before reading what it compared. They work with
// any test runner, because they only throw.

import { findDate, isoDay } from './story.js';

export { findDate, findDates, readStory, isoDay } from './story.js';

/** The error an andaç throws. `born` and `story` are kept for reporters. */
export class AndacError extends Error {
  constructor(meta, message, options) {
    super(`andaç, born ${meta.born}: ${meta.story}\n${message}`, options);
    this.name = 'AndacError';
    this.born = meta.born;
    this.story = meta.story;
  }
}

/**
 * Fails fast on an andaç without its past: the date must be a real day, not in
 * the future, and the story must say something.
 * @param {{ born: string, story: string }} meta
 */
export function checkMeta(meta) {
  if (!meta || typeof meta.story !== 'string' || !meta.story.trim()) {
    throw new TypeError('andaç: `story` is required: what broke, the measured number, why');
  }
  const date = typeof meta.born === 'string' ? findDate(meta.born) : null;
  if (!date) throw new TypeError(`andaç: \`born\` must be the incident's date ("2026-11-30" or "30 November 2026"), got ${JSON.stringify(meta.born)}`);
  if (date.getTime() > Date.now()) throw new TypeError(`andaç: \`born\` ${isoDay(date)} is in the future`);
  return date;
}

/**
 * Wraps a check so that, when it fails, its message starts with the story.
 * The original error is kept as `cause`. Works for sync and async checks.
 *
 *   it('league pages never load the athletes register', withStory({
 *     born: '2026-11-05',
 *     story: 'League pages shipped 7.40 MB of JSON; the register they never showed was 2.61 MB of it.',
 *   }, () => { ... }));
 *
 * @template {(...args: any[]) => any} F
 * @param {{ born: string, story: string }} meta
 * @param {F} check
 * @returns {F}
 */
export function withStory(meta, check) {
  checkMeta(meta);
  const wrap = (error) => {
    if (error instanceof AndacError) return error;
    const message = error instanceof Error ? error.message : String(error);
    return new AndacError(meta, message, { cause: error });
  };
  return /** @type {F} */ (
    function andac(...args) {
      let result;
      try {
        result = check.apply(this, args);
      } catch (error) {
        throw wrap(error);
      }
      if (result && typeof result.then === 'function') {
        return result.then(undefined, (error) => {
          throw wrap(error);
        });
      }
      return result;
    }
  );
}

/**
 * A ratchet andaç (mandallı andaç): a count that may only fall.
 *
 * Throws when `actual` is above `ceiling` (a new case came in). With `strict`
 * (the default) it also throws when `actual` fell below `ceiling`, asking for
 * the ceiling to be lowered: a ceiling left high lets the count climb back
 * unseen. Returns `actual` when it equals the ceiling.
 *
 * @param {{ born: string, story: string }} meta
 * @param {{ actual: number, ceiling: number, strict?: boolean }} counts
 */
export function ratchet(meta, { actual, ceiling, strict = true }) {
  checkMeta(meta);
  if (!Number.isFinite(actual) || !Number.isFinite(ceiling)) {
    throw new TypeError('andaç ratchet: `actual` and `ceiling` must be numbers');
  }
  if (actual > ceiling) {
    throw new AndacError(meta, `The count is ${actual}, above the ceiling ${ceiling}. A ratchet only falls: fix the new case instead of raising the ceiling.`);
  }
  if (strict && actual < ceiling) {
    throw new AndacError(meta, `The count fell to ${actual}. Lower the ceiling from ${ceiling} to ${actual} so it cannot climb back.`);
  }
  return actual;
}

/**
 * A quiet andaç (sessiz andaç): a known gap that was read and is shown grey,
 * not red, until a set day; after that day it is red again, so somebody looks
 * again instead of the gap becoming furniture.
 *
 * Returns `{ quiet: true, daysLeft }` while the grey period lasts (the caller
 * shows it grey: a skipped test, a ⚪ line). Throws after `until`.
 *
 * @param {{ born: string, story: string }} meta
 * @param {{ until: string, today?: Date }} period
 */
export function quiet(meta, { until, today = new Date() }) {
  checkMeta(meta);
  const end = typeof until === 'string' ? findDate(until) : null;
  if (!end) throw new TypeError(`andaç quiet: \`until\` must be a date, got ${JSON.stringify(until)}`);
  const day = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const daysLeft = Math.round((end.getTime() - day) / 86_400_000);
  if (daysLeft < 0) {
    throw new AndacError(meta, `The quiet period ended on ${isoDay(end)}, ${-daysLeft} day(s) ago. Read the gap again: fix it, or set a new date with a dated line saying why.`);
  }
  return { quiet: true, daysLeft };
}
