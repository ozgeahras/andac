# andaç

**andaç** /an-dahch/ (Turkish, "keepsake": a thing kept to remember someone or something), noun, software:
a permanent check born from one real, measured failure. It carries the date
and the story of that failure in its own text, and it fails the day that
failure becomes possible again, whoever makes the change.

*Türkçe:* Gerçek ve ölçülmüş tek bir hatadan doğan kalıcı denetim. O hatanın
tarihini ve hikâyesini kendi metninde taşır; o hata yeniden mümkün olduğu gün,
değişikliği kim yaparsa yapsın kırmızı yanar. ([Türkçe README](https://github.com/ozgeahras/andac/blob/main/docs/README.tr.md))

The term was proposed by an AI, Ada, the WomanLeagues engineering session, and chosen by **Özge Ahras**: first *bekçi* (30 November 2026), then *andaç* (1 December 2026).

The essay behind it: [andaç: tests that remember why they exist](https://dev.to/ahrasovic/andac-tests-that-remember-why-they-exist-261i) (December 2026).

## Why

A test says *what* must hold. An andaç also says *why*: the day it broke, what
the reader saw, how much, and what to do if it goes red. A year later the
file still knows what everybody else forgot. That matters more when the
people changing the code are AI agents, which forget between sessions what
the file now remembers.

It has three properties:

1. **Born from an incident.** One failure that really happened, measured with
   a number. No incident, no andaç: a check written "just in case" is an
   ordinary test.
2. **Carries its story.** Date, what broke, the measured number, why, and
   what to do when it is red, written at the top.
3. **Watches the outcome.** It checks the product (the page, the data, the
   bundle), not the person. Human, peer or agent: whoever makes the change
   meets the same rule.

A *hook* stops an actor before it acts. A *andaç* checks the product after
the change. An ordinary *test* checks that code does what its author meant; a
andaç is a test with a past.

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
red andaç is fixed, not silenced; loosening one needs its own dated line. A
andaç is never deleted without reading its story.

## Install

```sh
npm install --save-dev @ozgeahras/andac
```

Node 20 or later. No runtime dependencies; ESLint 9 is an optional peer
for the lint rules.

## Kinds, and the helpers for them

```js
import { withStory, ratchet, quiet } from '@ozgeahras/andac';

const meta = {
  born: '2026-11-30',
  story: '31 register rows rested only on a source we may not use.',
};
```

- **Plain andaç.** Red the moment the failure is possible again.
  `withStory(meta, check)` wraps any check (sync or async) so that its failure
  message starts with the story; the original error stays as `cause`.
- **Ratchet andaç** (*mandallı andaç*). A count that may only fall.
  `ratchet(meta, { actual, ceiling })` throws above the ceiling. It also
  throws below it, asking for the ceiling to be lowered, because a ceiling left
  high lets the count climb back unseen; pass `strict: false` to allow it.
- **Quiet andaç** (*sessiz andaç*). A known, read gap shown grey until a set
  day, then red again so somebody looks again.
  `quiet(meta, { until: '2026-12-15' })` returns `{ quiet: true, daysLeft }`
  until then and throws after.

They only throw, so they work with Vitest, Jest, Mocha and `node:test`.

## Lint rules

```js
// eslint.config.js
import andac from '@ozgeahras/andac/eslint';

export default [
  { files: ['**/*.andac.test.{js,ts}'], ...andac.configs.recommended },
];
```

- `andac/story-first`: the comments above a file's first test must name a
  date, have at least 12 words and state a measured number besides the date.
  Options: `scope: 'test'` (every test carries its own story), `minWords`,
  `requireNumber`, `testNames`. A story inside a `describe`, above its `it`,
  counts.
- `andac/dated-skip`: `it.skip`, `test.skip`, `it.skipIf(...)`, `it.todo`,
  `xit` and the like need a comment with a date right above them.

Apply them to the andaç files, not to every test: an ordinary test
does not have a past to tell.

## How many of your tests remember why they exist?

```sh
npx @ozgeahras/andac count            # this directory
npx @ozgeahras/andac count src --undated
npx @ozgeahras/andac count --json
```

A test file counts when a date from 2000 on stands in its first 60 lines. It
is a reading, not a verdict: a date can sit in a fixture, and a story can sit
lower in the file.

## Measured where it came from

On the WomanLeagues codebase (`main`, 30 November 2026):

- 965 test files; `andac count` reads 746 of them (77%) with a dated story in
  their first 60 lines.
- CI, 28 February to 25 November 2026: 298 red runs. Of the 52 test-step
  failures whose logs could still be read, 42 (81%) had at least one dated
  andaç among the red files, on 36 branches, all before the change reached
  `main`. That is an upper bound: sometimes the red one was the andaç being
  written on that branch.
- `andac/story-first` with its defaults passes 403 of the 965 files, and 585
  without the measured-number requirement. The rule is stricter than the
  practice was, on purpose: it asks for what the definition asks for.

## Claude Code

The package ships a Claude Code skill (`skills/andac/SKILL.md`) and a plugin
manifest (`.claude-plugin/plugin.json`). With it, Claude writes an andaç when
it fixes a real failure, proves it goes red, and reads a red andaç's story
before touching it. To use the skill in one project, copy `skills/andac` into
that project's `.claude/skills/`.

Or install it as a plugin from this repository's own marketplace:

```
/plugin install andac --marketplace ozgeahras/andac
```

On Claude Code before 2.1.275, add the marketplace first: `/plugin marketplace add ozgeahras/andac`, then `/plugin install andac@andac`.

## License

MIT © 2026 Özge Ahras
