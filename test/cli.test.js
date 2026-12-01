import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { count, hasDatedHeader } from '../src/cli.js';

describe('bekci count', () => {
  let root;
  before(() => {
    root = mkdtempSync(join(tmpdir(), 'bekci-count-'));
    mkdirSync(join(root, 'src'));
    mkdirSync(join(root, 'node_modules', 'dep'), { recursive: true });
    writeFileSync(join(root, 'src', 'a.test.ts'), "// 30 November 2026: 3 pages broke.\nit('a', () => {});\n");
    writeFileSync(join(root, 'src', 'b.spec.js'), "it('b', () => {});\n");
    writeFileSync(join(root, 'src', 'c.test.mjs'), "const born = '1991-10-28';\nit('c', () => {});\n");
    writeFileSync(join(root, 'src', 'helper.ts'), '// 2026-11-30: not a test file\n');
    writeFileSync(join(root, 'node_modules', 'dep', 'x.test.js'), '// 2026-11-30: a dependency\n');
  });
  after(() => rmSync(root, { recursive: true, force: true }));

  it('counts test files with a dated header, skipping dependencies and non-test files', () => {
    const result = count(root);
    assert.equal(result.testFiles, 3);
    assert.equal(result.dated, 1);
    assert.deepEqual(result.undated, [join('src', 'b.spec.js'), join('src', 'c.test.mjs')]);
  });

  it('runs as a command, from a path with a space in it too', () => {
    const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));
    const spaced = join(root, 'with space');
    mkdirSync(spaced);
    writeFileSync(join(spaced, 'd.test.js'), "// 2026-12-01: 1 file.\nit('d', () => {});\n");
    const out = execFileSync(process.execPath, [cli, 'count', spaced], { encoding: 'utf8' });
    assert.match(out, /test files: 1\nwith a dated story in their first 60 lines: 1 \(100%\)/);
  });

  it('reads only the first 60 lines', () => {
    assert.equal(hasDatedHeader(`${'\n'.repeat(59)}// 2026-11-30: x`), true);
    assert.equal(hasDatedHeader(`${'\n'.repeat(60)}// 2026-11-30: x`), false);
  });
});
