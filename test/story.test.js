import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { findDate, findDates, isoDay, readStory } from '../src/story.js';

const day = (text) => {
  const d = findDate(text);
  return d && isoDay(d);
};

describe('reading the date of a story', () => {
  it('reads the three ways the source repository writes a date', () => {
    assert.equal(day('2026-11-30: the page answered 404.'), '2026-11-30');
    assert.equal(day('On 30 November 2026 the page answered 404.'), '2026-11-30');
    assert.equal(day('30 Kasım 2026: sayfa 404 verdi.'), '2026-11-30');
    assert.equal(day('1 Şubat 2026'), '2026-02-01');
    assert.equal(day('5 Ağustos 2026'), '2026-08-05');
  });

  it('reads month names in any case, Turkish dotless i included', () => {
    assert.equal(day('30 KASIM 2026'.toLocaleLowerCase('tr')), '2026-11-30');
    assert.equal(day('3 APRIL 2026'), '2026-04-03');
    assert.equal(day('3 april 2026'), '2026-04-03');
  });

  it('leaves out impossible days and numbers that only look like dates', () => {
    assert.equal(day('31 February 2026'), null);
    assert.equal(day('2026-13-01'), null);
    assert.equal(day('2026-11-300'), null);
    assert.equal(day('130 November 2026'), null);
    assert.equal(day('Nov 30 2026'), null);
  });

  /**
   * 1 December 2026: the first run of `andac count` on the repository this
   * package came from read 749 dated test files where the measure behind
   * the definition page read 746. All 3 extra files held a 1990s date and no story: two
   * birth dates ("28 October 1991") and two ISO fixtures ("1998-10-16",
   * "1990-01-01"). A fixture's date is not an incident's.
   *
   * This fails when a year before 2000 is read as a date again. If it goes
   * red, keep fixture dates out of the count rather than widening the year.
   */
  it('reads years from 2000 on only, so a fixture birth date is not a story', () => {
    assert.equal(day('born 28 October 1991'), null);
    assert.equal(day("{ birth: '1998-10-16' }"), null);
    assert.equal(day('2000-01-01'), '2000-01-01');
  });

  it('finds every date, in order', () => {
    const found = findDates('2026-11-05: cut to 4.79 MB. On 30 November 2026 it came back.');
    assert.deepEqual(found.map((d) => isoDay(d.date)), ['2026-11-05', '2026-11-30']);
  });
});

describe('what a story lacks', () => {
  const today = new Date(Date.UTC(2026, 11, 1));
  const good = `/**
   * 5 November 2026: league pages shipped 7.40 MB of JSON; moving one import cut
   * them to 4.79 MB. This fails when the register is imported by those pages again.
   */`;

  it('accepts a dated story with a measured number', () => {
    assert.deepEqual(readStory(good, { today }).problems, []);
  });

  it('asks for the date, the words and the number', () => {
    assert.match(readStory('// keeps the pages light', { today }).problems.join(' '), /no date/);
    assert.match(readStory('// 2026-11-05: light', { today }).problems.join(' '), /fewer than 12/);
    const noNumber = '// 2026-11-05: league pages were too heavy because they loaded a register they never showed to anyone.';
    assert.match(readStory(noNumber, { today }).problems.join(' '), /no measured number/);
    assert.deepEqual(readStory(noNumber, { today, requireNumber: false }).problems, []);
  });

  it('does not count the date itself as the measured number', () => {
    const onlyDate = '// 30 November 2026: the age gate let the register back onto the league pages unnoticed by everyone.';
    assert.equal(readStory(onlyDate, { today }).hasNumber, false);
  });

  it('refuses a date in the future', () => {
    assert.match(readStory('// 2027-01-01: 3 pages broke and nobody saw it for a whole week, then it was fixed.', { today }).problems.join(' '), /future/);
  });
});
