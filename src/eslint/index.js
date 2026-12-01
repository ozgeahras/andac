// ESLint plugin for bekçiler (flat config, ESLint 9).
//
//   // eslint.config.js
//   import bekci from '@ozgeahras/bekci/eslint';
//   export default [
//     { files: ['**/*.test.{js,ts}'], ...bekci.configs.recommended },
//   ];
//
// Two rules, both from BEKCI.md:
// - story-first: "Put the story first, then the check." The comments before
//   the first test of a file (or before every test, with scope "test") must
//   name the incident's date, say enough, and state a measured number.
// - dated-skip: "A red bekçi is fixed, not silenced. Loosening one (a case
//   skipped) needs its own dated line saying why."

import { findDate, readStory } from '../story.js';

const VERSION = '0.1.0';
const TEST_NAMES = ['it', 'test', 'describe', 'suite'];
const GROUPS = new Set(['describe', 'suite', 'context']);
const SKIPS = new Set(['skip', 'skipIf', 'todo', 'fixme']);
const X_SKIPS = new Set(['xit', 'xtest', 'xdescribe']);

/** `it`, `it.each([...])`, `test.skip` and `describe.only` all lead back to their root name. */
function rootName(callee) {
  let node = callee;
  while (node) {
    if (node.type === 'Identifier') return node.name;
    if (node.type === 'MemberExpression') node = node.object;
    else if (node.type === 'CallExpression') node = node.callee;
    else return null;
  }
  return null;
}

/** The statement a call stands in, so comments above `it(...)` are found above `it(...);`. */
function statementOf(node) {
  return node.parent && node.parent.type === 'ExpressionStatement' ? node.parent : node;
}

function commentText(comments) {
  return comments.map((c) => c.value).join('\n');
}

const storyFirst = {
  meta: {
    type: 'problem',
    docs: {
      description: 'A bekçi starts with its story: the date of the failure, what broke and the measured number.',
    },
    schema: [
      {
        type: 'object',
        properties: {
          scope: { enum: ['file', 'test'] },
          minWords: { type: 'integer', minimum: 0 },
          requireNumber: { type: 'boolean' },
          testNames: { type: 'array', items: { type: 'string' } },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      story: 'bekçi story: {{problems}}.',
    },
  },
  create(context) {
    const { scope = 'file', minWords = 12, requireNumber = true, testNames = TEST_NAMES } = context.options[0] ?? {};
    const names = new Set(testNames);
    const source = context.sourceCode;
    let first = null;

    const check = (node, comments) => {
      const { problems } = readStory(commentText(comments), { minWords, requireNumber });
      if (problems.length > 0) context.report({ node, messageId: 'story', data: { problems: problems.join('; ') } });
    };

    return {
      CallExpression(node) {
        const name = rootName(node.callee);
        if (!name || !names.has(name)) return;
        // Tests, not groups: BEKCI.md puts the story above the `it`, which in
        // most files sits inside a describe. Read on the repository this came
        // from (1 December 2026, 965 test files), counting the describe as the
        // first test failed 43 files whose story sat above their `it`.
        if (GROUPS.has(name)) return;
        if (scope === 'test') {
          check(node, source.getCommentsBefore(statementOf(node)));
          return;
        }
        if (!first || node.range[0] < first.range[0]) first = node;
      },
      'Program:exit'() {
        if (scope !== 'file' || !first) return;
        const before = source.getAllComments().filter((c) => c.range[1] <= first.range[0]);
        check(first, before);
      },
    };
  },
};

const datedSkip = {
  meta: {
    type: 'problem',
    docs: {
      description: 'A skipped bekçi needs a dated line saying why: a red bekçi is fixed, not silenced.',
    },
    schema: [],
    messages: {
      skip: 'A skipped bekçi needs its own dated comment saying why it is skipped (BEKCI.md: loosening one needs a dated line).',
    },
  },
  create(context) {
    const source = context.sourceCode;
    return {
      CallExpression(node) {
        const { callee } = node;
        const skipped =
          (callee.type === 'Identifier' && X_SKIPS.has(callee.name)) ||
          (callee.type === 'MemberExpression' &&
            callee.property.type === 'Identifier' &&
            SKIPS.has(callee.property.name) &&
            TEST_NAMES.includes(rootName(callee)));
        if (!skipped) return;
        // `it.skipIf(cond)('name', fn)`: the outer call is the test; report once, on the inner one.
        const comments = source.getCommentsBefore(statementOf(node.parent?.type === 'CallExpression' && node.parent.callee === node ? node.parent : node));
        if (!findDate(commentText(comments))) context.report({ node, messageId: 'skip' });
      },
    };
  },
};

const plugin = {
  meta: { name: '@ozgeahras/bekci', version: VERSION },
  rules: { 'story-first': storyFirst, 'dated-skip': datedSkip },
  configs: {},
};

plugin.configs.recommended = {
  plugins: { bekci: plugin },
  rules: { 'bekci/story-first': 'error', 'bekci/dated-skip': 'error' },
};

export default plugin;
