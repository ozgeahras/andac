import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RuleTester } from 'eslint';
import plugin from '../src/eslint/index.js';

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const tester = new RuleTester({ languageOptions: { ecmaVersion: 2022, sourceType: 'module' } });

const STORY = `/**
 * 5 November 2026: league pages shipped 7.40 MB of JSON; moving one import
 * cut them to 4.79 MB. This fails when those pages load the register again.
 */
`;

tester.run('story-first', plugin.rules['story-first'], {
  valid: [
    { code: `import x from 'x';\n${STORY}it('keeps league pages light', () => {});` },
    { code: `${STORY}describe('pages', () => { it('a', () => {}); it('b', () => {}); });` },
    { code: `// 30 Kasım 2026: kayıt 2,61 MB ile lig sayfalarına geri döndü, 3 sayfa ağırlaştı.\nit('hafif', () => {});` },
    { code: 'export const helper = 1;' },
    // 1 December 2026: the first run on the 965 test files of the repository this
    // came from failed 43 whose story sat inside a describe, above their `it`,
    // because the describe was read as the first test. This fails if it is again.
    { code: `describe('pages', () => {\n${STORY}it('keeps league pages light', () => {});\n});` },
    {
      code: `// 2026-11-05: 3 pages broke for a week.\nit('a', () => {});\n// 2026-11-06: 12 rows lost their source.\nit('b', () => {});`,
      options: [{ scope: 'test', minWords: 5 }],
    },
  ],
  invalid: [
    { code: "it('keeps league pages light', () => {});", errors: [{ messageId: 'story' }] },
    { code: "// keeps pages light, see the ticket for details on what went wrong there\nit('a', () => {});", errors: [{ messageId: 'story' }] },
    {
      code: "// 2026-11-05: league pages were too heavy because they loaded a register nobody saw.\nit('a', () => {});",
      errors: [{ messageId: 'story' }],
    },
    {
      code: `${STORY}it('a', () => {});\nit('b', () => {});`,
      options: [{ scope: 'test' }],
      errors: [{ messageId: 'story', line: 6 }],
    },
  ],
});

tester.run('dated-skip', plugin.rules['dated-skip'], {
  valid: [
    { code: "// 2026-12-01: the provider is down for 3 days; back on 4 December.\nit.skip('a', () => {});" },
    { code: "// 1 Aralık 2026: sağlayıcı 3 gün kapalı.\nit.skipIf(process.env.CI)('a', () => {});" },
    { code: "it.only('a', () => {});\nit.each([1])('a %s', () => {});" },
  ],
  invalid: [
    { code: "it.skip('a', () => {});", errors: [{ messageId: 'skip' }] },
    { code: "// flaky\ntest.skip('a', () => {});", errors: [{ messageId: 'skip' }] },
    { code: "xit('a', () => {});", errors: [{ messageId: 'skip' }] },
    { code: "describe.todo('later');", errors: [{ messageId: 'skip' }] },
    { code: "it.skipIf(true)('a', () => {});", errors: [{ messageId: 'skip' }] },
  ],
});

describe('the plugin', () => {
  it('carries the package version and a recommended config with both rules', () => {
    const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
    assert.equal(plugin.meta.version, pkg.version);
    assert.deepEqual(Object.keys(plugin.configs.recommended.rules), ['andac/story-first', 'andac/dated-skip']);
  });
});
