// Reading an andaç's story: the date of the incident and the words around it.
//
// An andaç carries the date and the story of the failure it was born from
// (the definition). People write that date three ways in the repository this
// package came from: ISO ("2026-11-30"), English ("30 November 2026") and
// Turkish ("30 Kasım 2026"). All three are read here, and nothing else is
// guessed: "last week" or "Nov 30" is not a date a reader a year later can use.

const MONTHS = [
  ['january', 'ocak'],
  ['february', 'şubat'],
  ['march', 'mart'],
  ['april', 'nisan'],
  ['may', 'mayıs'],
  ['june', 'haziran'],
  ['july', 'temmuz'],
  ['august', 'ağustos'],
  ['september', 'eylül'],
  ['october', 'ekim'],
  ['november', 'kasım'],
  ['december', 'aralık'],
];

const MONTH_INDEX = new Map(MONTHS.flatMap((names, i) => names.map((n) => [n, i])));
const NAMES = MONTHS.flat().join('|');

// Not preceded or followed by a letter or digit, so "2026-11-300" and
// "130 November 2026" are not dates. Years from 2000 on only: a 1990s date in
// a test file is a fixture (a birth date), not an incident; read on our own
// repository, the three files a wider year matched were all fixtures.
const DATE = new RegExp(
  `(?<![\\p{L}\\d])(?:(20\\d{2})-(\\d{2})-(\\d{2})|(\\d{1,2}) (${NAMES}) (20\\d{2}))(?![\\p{L}\\d])`,
  'giu',
);

/** The month a name stands for. Turkish lower-casing first ("Kasım"), then the plain one ("APRIL"). */
function monthOf(name) {
  return MONTH_INDEX.get(name.toLocaleLowerCase('tr')) ?? MONTH_INDEX.get(name.toLowerCase());
}

function utc(year, monthIndex, day) {
  const date = new Date(Date.UTC(year, monthIndex, day));
  // 31 February rolls over into March; a date that rolled over was never a date.
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== monthIndex || date.getUTCDate() !== day) return null;
  return date;
}

/**
 * Every date written in the text, in order, as UTC midnights, with the text
 * that held it. Impossible dates (31 February) are left out.
 * @param {string} text
 * @returns {{ date: Date, text: string, index: number }[]}
 */
export function findDates(text) {
  const found = [];
  for (const m of text.matchAll(DATE)) {
    const date = m[1]
      ? utc(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
      : utc(Number(m[6]), monthOf(m[5]), Number(m[4]));
    if (date) found.push({ date, text: m[0], index: m.index });
  }
  return found;
}

/** The first date in the text, or null. */
export function findDate(text) {
  return findDates(text)[0]?.date ?? null;
}

/** "2026-11-30" for a UTC date. */
export function isoDay(date) {
  return date.toISOString().slice(0, 10);
}

/**
 * What a story says and what it lacks.
 *
 * - `date`: the first date it names (the incident's, by the definition's rule).
 * - `words`: how many words it has besides comment markers.
 * - `hasNumber`: whether it states a number other than its dates; an andaç is
 *   born from a failure "measured with a number".
 * - `problems`: what a reviewer would send back, in plain words. Empty means
 *   the story is enough.
 *
 * @param {string} text the comment text, markers included or not
 * @param {{ minWords?: number, requireNumber?: boolean, today?: Date }} [options]
 */
export function readStory(text, { minWords = 12, requireNumber = true, today = new Date() } = {}) {
  const plain = text.replace(/^\s*(\/\*\*?|\*\/|\*|\/\/)/gm, ' ');
  const dates = findDates(plain);
  const words = plain.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
  let rest = plain;
  for (const d of [...dates].reverse()) rest = rest.slice(0, d.index) + ' ' + rest.slice(d.index + d.text.length);
  const hasNumber = /\d/.test(rest);
  const date = dates[0]?.date ?? null;

  const problems = [];
  if (!date) problems.push('no date: write the day the failure happened ("2026-11-30" or "30 November 2026")');
  if (date && date.getTime() > today.getTime()) problems.push(`the date ${isoDay(date)} is in the future: write the day the failure happened`);
  if (words < minWords) problems.push(`the story has ${words} words, fewer than ${minWords}: say what broke, the measured number and why`);
  if (requireNumber && !hasNumber) problems.push('no measured number besides the date: how many rows, pages, bytes or days did the failure touch?');
  return { date, words, hasNumber, problems };
}
