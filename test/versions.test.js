// andaç, 2 December 2026. Release 0.1.1 found the ESLint plugin still saying
// '0.1.0' (a hand-kept copy of the version), and the Claude Code manifests each
// carry their own number. Three files, one release: this fails the day they
// disagree, before a tag publishes a package whose parts name different versions.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));

test('package.json, plugin.json and marketplace.json name one version', () => {
  const { version } = read('package.json');
  assert.equal(read('.claude-plugin/plugin.json').version, version);
  const entry = read('.claude-plugin/marketplace.json').plugins.find((p) => p.name === 'andac');
  assert.equal(entry.version, version);
});
