# bekçi

**bekçi** /bek-chee/ (Turkish, "watchman"), noun, software:
a permanent check born from one real, measured failure. It carries the date
and the story of that failure in its own text, and it fails the day that
failure becomes possible again, whoever makes the change.

*Türkçe:* Gerçek ve ölçülmüş tek bir hatadan doğan kalıcı denetim. O hatanın
tarihini ve hikâyesini kendi metninde taşır; o hata yeniden mümkün olduğu gün,
değişikliği kim yaparsa yapsın kırmızı yanar. ([Türkçe README](README.tr.md))

Term and idea: **Özge Ahras**, 30 November 2026.
Implementation: WomanLeagues Engineering.

## Why

A test says *what* must hold. A bekçi also says *why*: the day it broke, what
the reader saw, how much, and what to do if it goes red. A year later the
file still knows what everybody else forgot. That matters more when the
people changing the code are AI agents, which forget between sessions what
the file now remembers.

It has three properties:

1. **Born from an incident.** One failure that really happened, measured with
   a number. No incident, no bekçi: a check written "just in case" is an
   ordinary test.
2. **Carries its story.** Date, what broke, the measured number, why, and
   what to do when it is red, written at the top.
3. **Watches the outcome.** It checks the product (the page, the data, the
   bundle), not the person. Human, peer or agent: whoever makes the change
   meets the same rule.

A *hook* stops an actor before it acts. A *bekçi* checks the product after
the change. An ordinary *test* checks that code does what its author meant; a
bekçi is a test with a past.

## Writing one

The story first, then the check:

```ts
/**
 * 5 November 2026: league pages shipped 7.40 MB of JSON; moving one import cut
 * them to 4.79 MB. They loaded the athletes' register they never showed.
 *
 * This fails when those pages import the register again. If it goes red,
 * read the small file written from the register instead.
 */
it('league pages never load the athletes register', () => {
  // the check, on the built output
});
```

Rules: the date is the incident's, not the commit's. Every number was
counted. The check reads the product, not whether a function was called. A
red bekçi is fixed, not silenced; loosening one needs its own dated line. A
bekçi is never deleted without reading its story.

## Install

```sh
npm install --save-dev @ozgeahras/bekci
```

Node 18.17 or later. No runtime dependencies; ESLint 9 is an optional peer
for the lint rules.

## Kinds, and the helpers for them

```js
import { withStory, ratchet, quiet } from '@ozgeahras/bekci';

const meta = {
  born: '2026-11-30',
  story: '31 register rows rested only on a source we may not use.',
};
```

- **Plain bekçi.** Red the moment the failure is possible again.
  `withStory(meta, check)` wraps any check (sync or async) so that its failure
  message starts with the story; the original error stays as `cause`.
- **Ratchet bekçi** (*mandallı bekçi*). A count that may only fall.
  `ratchet(meta, { actual, ceiling })` throws above the ceiling. It also
  throws below it, asking for the ceiling to be lowered, because a ceiling left
  high lets the count climb back unseen; pass `strict: false` to allow it.
- **Quiet bekçi** (*sessiz bekçi*). A known, read gap shown grey until a set
  day, then red again so somebody looks again.
  `quiet(meta, { until: '2026-12-15' })` returns `{ quiet: true, daysLeft }`
  until then and throws after.

They only throw, so they work with Vitest, Jest, Mocha and `node:test`.

## Lint rules

```js
// eslint.config.js
import bekci from '@ozgeahras/bekci/eslint';

export default [
  { files: ['**/*.bekci.test.{js,ts}'], ...bekci.configs.recommended },
];
```

- `bekci/story-first`: the comments above a file's first test must name a
  date, have at least 12 words and state a measured number besides the date.
  Options: `scope: 'test'` (every test carries its own story), `minWords`,
  `requireNumber`, `testNames`. A story inside a `describe`, above its `it`,
  counts.
- `bekci/dated-skip`: `it.skip`, `test.skip`, `it.skipIf(...)`, `it.todo`,
  `xit` and the like need a comment with a date right above them.

Apply them to the files that are bekçiler, not to every test: an ordinary test
does not have a past to tell.

## How many of your tests remember why they exist?

```sh
npx @ozgeahras/bekci count            # this directory
npx @ozgeahras/bekci count src --undated
npx @ozgeahras/bekci count --json
```

A test file counts when a date from 2000 on stands in its first 60 lines. It
is a reading, not a verdict: a date can sit in a fixture, and a story can sit
lower in the file.

## Measured where it came from

On the WomanLeagues codebase (`main`, 30 November 2026):

- 965 test files; `bekci count` reads 746 of them (77%) with a dated story in
  their first 60 lines.
- CI, 28 February to 25 November 2026: 298 red runs. Of the 52 test-step
  failures whose logs could still be read, 42 (81%) had at least one dated
  bekçi among the red files, on 36 branches, all before the change reached
  `main`. That is an upper bound: sometimes the red one was the bekçi being
  written on that branch.
- `bekci/story-first` with its defaults passes 403 of the 965 files, and 585
  without the measured-number requirement. The rule is stricter than the
  practice was, on purpose: it asks for what the definition asks for.

## Claude Code

The package ships a Claude Code skill (`skills/bekci/SKILL.md`) and a plugin
manifest (`.claude-plugin/plugin.json`). With it, Claude writes a bekçi when
it fixes a real failure, proves it goes red, and reads a red bekçi's story
before touching it. To use the skill in one project, copy `skills/bekci` into
that project's `.claude/skills/`.

## License

MIT © 2026 Özge Ahras
