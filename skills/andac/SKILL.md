---
name: andac
description: Write an andaç (a permanent check born from one real, measured failure, carrying its date and story) whenever you fix a bug, a regression or an incident that really happened, and read an andaç's story before touching it when one goes red. Trigger on "fix this bug", "it broke again", "regression test", "write a guard", "andaç", a red test whose header names a date, or any fix of a failure someone saw.
---

# andaç

**andaç** /an-dahch/ (Turkish, "keepsake"): a permanent check born from one
real, measured failure. It carries the date and the story of that failure in
its own text, and it fails the day that failure becomes possible again,
whoever makes the change. The term was proposed by an AI and chosen by Özge Ahras.

You forget between sessions. The file does not. An andaç is how a fix you made
today is still defended next month, by whoever (or whatever) edits the code.

## When you fix a failure that really happened

1. **Measure it first.** Before writing the check, have the number: how many
   rows, pages, bytes, days, users. Read it from the product, the logs or the
   data, not from memory. No measured failure, no andaç: a check written
   "just in case" is an ordinary test, and you should not dress it up as one.
2. **Write the story first, then the check**, at the top of the test:

   ```ts
   /**
    * <date of the incident>: <what broke, as the person who saw it saw it>.
    * <The measured number: before, after, how many, which page.>
    * <Why it happened, in one or two sentences.>
    *
    * This fails when <the condition that would let the same failure back in>.
    * If it goes red, <what to do instead of silencing it>.
    */
   it('<the rule, in plain words>', () => {
     // the check, on the outcome
   });
   ```

   - The date is the **incident's**, not today's commit. Write it as
     `2026-11-30` or `30 November 2026`.
   - Every number in the story was **counted**. Never write a number nobody
     measured.
3. **Check the outcome, not the mechanism.** Read the built page, the data
   file, the bundle, the live answer. Do not assert that a function was
   called.
4. **Prove it bites.** Put the failure back (revert the fix, or break the
   condition) and watch the andaç go red. Then restore and watch it go green.
   Report both.

## The three kinds

- **Plain:** red the moment the failure is possible again.
- **Ratchet** (*mandallı*): a count that may only fall. With
  `@ozgeahras/andac`: `ratchet({ born, story }, { actual, ceiling })` throws
  above the ceiling, and below it too until the ceiling is lowered.
- **Quiet** (*sessiz*): a known, read gap shown grey until a set day, then red
  again so somebody looks: `quiet({ born, story }, { until: '2026-12-15' })`.

`withStory({ born, story }, check)` makes any failing check print its story
first, so whoever broke it reads why it exists.

## When an andaç goes red

- **Read its story before anything else.** It says what broke last time and
  what to do instead.
- **Fix the cause; do not silence it.** Do not raise a ceiling, skip the test,
  widen a pattern or delete the check to get green. If loosening is truly
  right, it gets its own dated line saying why (the `andac/dated-skip` lint
  rule asks for it on every skip).
- **Never delete an andaç without reading its story.** If its failure can no
  longer happen (the feature is gone), say so in the commit.
- If the red is the andaç you are writing right now, say so: that is the
  andaç working, not a failure to report as one.

## Lint

```js
// eslint.config.js
import andac from '@ozgeahras/andac/eslint';
export default [{ files: ['**/*.test.{js,ts}'], ...andac.configs.recommended }];
```

`andac/story-first` asks the comments above a file's first test (or every
test, with `scope: 'test'`) for a date, at least 12 words and a measured
number. `andac/dated-skip` asks every skipped test for a dated reason.

`npx @ozgeahras/andac count` tells how many of a repository's test files carry
a dated story.
