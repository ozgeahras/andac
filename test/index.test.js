import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { AndacError, checkMeta, quiet, ratchet, withStory } from '../src/index.js';

const meta = { born: '2026-11-30', story: 'The age gate brought the 2.61 MB register back onto the league pages.' };

describe('withStory', () => {
  it('starts the failure message with the story and keeps the original error', () => {
    const original = new Error('expected 7.40 MB to be below 5 MB');
    const check = withStory(meta, () => {
      throw original;
    });
    assert.throws(check, (error) => {
      assert.ok(error instanceof AndacError);
      assert.match(error.message, /^andaç, born 2026-11-30: The age gate/);
      assert.match(error.message, /expected 7\.40 MB/);
      assert.equal(error.cause, original);
      return true;
    });
  });

  it('does the same for an async check, and passes a result through', async () => {
    await assert.rejects(withStory(meta, async () => Promise.reject(new Error('404')))(), /born 2026-11-30[\s\S]*404/);
    assert.equal(await withStory(meta, async () => 7)(), 7);
    assert.equal(withStory(meta, (a, b) => a + b)(2, 3), 5);
  });

  it('refuses an andaç without its past', () => {
    assert.throws(() => checkMeta({ born: '2026-11-30', story: ' ' }), /story/);
    assert.throws(() => checkMeta({ born: 'last week', story: 'x' }), /born/);
    assert.throws(() => checkMeta({ born: '2099-01-01', story: 'x' }), /future/);
  });
});

describe('ratchet', () => {
  it('holds at the ceiling', () => {
    assert.equal(ratchet(meta, { actual: 31, ceiling: 31 }), 31);
  });

  it('goes red when a new case comes in', () => {
    assert.throws(() => ratchet(meta, { actual: 32, ceiling: 31 }), /above the ceiling 31/);
  });

  it('asks for the ceiling to come down when the count falls, unless told not to', () => {
    assert.throws(() => ratchet(meta, { actual: 29, ceiling: 31 }), /Lower the ceiling from 31 to 29/);
    assert.equal(ratchet(meta, { actual: 29, ceiling: 31, strict: false }), 29);
  });
});

describe('quiet', () => {
  const period = { until: '2026-12-08' };

  it('stays grey until the set day, and says how long', () => {
    assert.deepEqual(quiet(meta, { ...period, today: new Date(Date.UTC(2026, 11, 1)) }), { quiet: true, daysLeft: 7 });
    assert.deepEqual(quiet(meta, { ...period, today: new Date(Date.UTC(2026, 11, 8, 23)) }), { quiet: true, daysLeft: 0 });
  });

  it('turns red the day after', () => {
    assert.throws(() => quiet(meta, { ...period, today: new Date(Date.UTC(2026, 11, 9)) }), /ended on 2026-12-08, 1 day/);
  });
});
