#!/usr/bin/env node
// andac count [dir] [--json] [--undated]
//
// How many of a repository's test files remember why they exist: a test file
// counts when a date ("2026-11-30", "30 November 2026", "30 Kasım 2026")
// stands in its first 60 lines. That is the measure behind the README's
// "Measured where it came from" (746 of 965 test files on 30 November 2026).
// It is a reading, not a verdict: a date can sit in a fixture, and a story
// can sit lower in the file. `--undated` lists the files without one.

import { readdirSync, readFileSync, realpathSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findDate } from './story.js';

const TEST_FILE = /\.(test|spec)\.[cm]?[jt]sx?$/;
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'coverage', '.next', '.open-next', '.turbo', '.cache']);
const HEADER_LINES = 60;

/** Test files under `root`, relative paths, sorted. */
export function testFiles(root) {
  const out = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) walk(join(dir, entry.name));
      } else if (entry.isFile() && TEST_FILE.test(entry.name)) {
        out.push(relative(root, join(dir, entry.name)));
      }
    }
  };
  walk(root);
  return out.sort();
}

/** Whether a file's first 60 lines name a date. */
export function hasDatedHeader(text) {
  return findDate(text.split('\n', HEADER_LINES).join('\n')) !== null;
}

/** The count for a directory. */
export function count(root) {
  const files = testFiles(root);
  const undated = files.filter((f) => !hasDatedHeader(readFileSync(join(root, f), 'utf8')));
  return { testFiles: files.length, dated: files.length - undated.length, undated };
}

function main(argv) {
  const [command = 'count', ...rest] = argv;
  if (command !== 'count') {
    console.error('usage: andac count [dir] [--json] [--undated]');
    return 2;
  }
  const dir = rest.find((a) => !a.startsWith('--')) ?? '.';
  const result = count(dir);
  if (rest.includes('--json')) {
    console.log(JSON.stringify(result, null, 1));
    return 0;
  }
  const share = result.testFiles ? Math.round((result.dated / result.testFiles) * 100) : 0;
  console.log(`test files: ${result.testFiles}`);
  console.log(`with a dated story in their first ${HEADER_LINES} lines: ${result.dated} (${share}%)`);
  if (rest.includes('--undated')) for (const f of result.undated) console.log(`  undated: ${f}`);
  return 0;
}

// Run as a command (node src/cli.js, or the npx/bin link, which resolves to this file), not on import.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
