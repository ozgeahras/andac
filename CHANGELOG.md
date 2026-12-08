# Changelog

## Unreleased

- Releases are staged (8 December 2026): a pushed tag stages the version on npm through trusted publishing, and the maintainer approves it with 2FA before it is public (`npm stage publish`; npm recommends this over direct publishing from a workflow).

## 0.1.1 (2 December 2026)

- The npm page showed the Turkish README: the package carried both READMEs and npm picked README.tr.md. npm packs every README* at the root whatever `files` says, so the Turkish README moved to docs/README.tr.md; README.md links to it on GitHub.
- README: the essay on dev.to, and installing from this repository's own Claude Code marketplace (`/plugin install andac --marketplace ozgeahras/andac`).
- `.claude-plugin/marketplace.json`.
- The ESLint plugin reads its version from package.json (it still said 0.1.0); a test holds package.json, plugin.json and marketplace.json to one version.
- Releases publish from a pushed tag (`.github/workflows/publish.yml`, npm trusted publishing), so the npm page follows the repository.

## 0.1.0 (1 December 2026)

First release. The term was proposed by an AI (Ada, the WomanLeagues engineering session) and chosen by Özge Ahras; it was called bekçi until 1 December 2026, when the plain npm name turned out to be another tool's.

- `withStory`, `ratchet`, `quiet`: helpers for the plain, ratchet and quiet kinds; a failing andaç's message starts with its story.
- ESLint 9 plugin `@ozgeahras/andac/eslint`: `story-first` and `dated-skip`, and a `recommended` config.
- `andac count`: how many test files carry a dated story in their first 60 lines.
- Claude Code skill (`skills/andac`) and plugin manifest.
- Dates are read as ISO, English or Turkish, years from 2000 on.
