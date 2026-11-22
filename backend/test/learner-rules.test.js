// Tests the pure functions of scripts/check-learner-rules.js on synthetic strings (not on the repo's own content).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  wordCount, capForStep, sourceCapFor, looksLikeChildText, findBanned, isLaneLabel, twoDirection, classSize, smallTargetClasses,
  smallTargets, extractTexts, playBranchProblems, playShellCloseProblems, isAllowed
} from '../scripts/check-learner-rules.js';

test('word caps: Grade 1 steps are 5 words, Grades 2-3 are 8', () => {
  assert.equal(capForStep({ id: '1C1' }), 5);
  assert.equal(capForStep({ id: '2A3' }), 8);
  assert.equal(capForStep({ id: '3W2' }), 8);
  assert.equal(wordCount('  Look at the two sets. '), 5);
  assert.ok(wordCount('Look at the two sets of things.') > capForStep({ id: '1C1' }));
  assert.equal(sourceCapFor('engine/packs/maths/numberSense/sorting.ts'), 5);
  assert.equal(sourceCapFor('engine/tools/placeValue/BaseTen.tsx'), 5);
  assert.equal(sourceCapFor('engine/packs/maths/fractions/items.ts'), 8);
  assert.equal(sourceCapFor('engine/packs/maths/groups/items.ts'), 8);
  assert.equal(sourceCapFor('engine/packs/maths/wordBank.ts'), 5);
  assert.equal(sourceCapFor('components/learner/quiz/Card.tsx'), 8);
});

test('child text detection keeps real sentences and skips classes, paths and identifiers', () => {
  assert.equal(looksLikeChildText('Tap the biggest one now'), true);
  assert.equal(looksLikeChildText('flex items-center gap-2 rounded-full'), false);
  assert.equal(looksLikeChildText('relative flex block truncate'), false);
  assert.equal(looksLikeChildText('some_long_identifier another_one third_one'), false);
  assert.equal(looksLikeChildText('https://example.com/a b c'), false);
  assert.equal(looksLikeChildText('1 2 3 4'), false);
  assert.equal(looksLikeChildText('one'), false);
});

test('banned phrases, lane labels and two-direction lines are found', () => {
  assert.deepEqual(findBanned('Well done! Next one please'), ['Well done', 'Next one']);
  assert.deepEqual(findBanned('Let us count.'), ['Let us']);
  assert.deepEqual(findBanned('Press Show me to start'), ['Press Show me']);
  assert.deepEqual(findBanned('Count the shells.'), []);
  assert.equal(isLaneLabel('Smallest to biggest'), true);
  assert.equal(isLaneLabel(' biggest to smallest. '), true);
  assert.equal(isLaneLabel('Put them from smallest to biggest today'), false);
  assert.equal(twoDirection('Down is ten more. Up is ten less.'), 'up and down');
  assert.equal(twoDirection('Right is one more. Left is one less.'), 'left and right');
  assert.equal(twoDirection('Hop up to ten.'), null);
  assert.equal(twoDirection('Up and down are two ways to move on the chart today for every single child here'), null);
});

test('small target classes: 9 to 13 and small arbitrary px are flagged unless a larger min size wins', () => {
  assert.deepEqual(smallTargetClasses('h-10 w-10 rounded-full'), ['h-10', 'w-10']);
  assert.deepEqual(smallTargetClasses('min-h-11 px-4'), ['min-h-11']);
  assert.deepEqual(smallTargetClasses('md:h-12'), ['md:h-12']);
  assert.deepEqual(smallTargetClasses('h-[40px]'), ['h-[40px]']);
  assert.deepEqual(smallTargetClasses('h-14 w-14'), []);
  assert.deepEqual(smallTargetClasses('h-10 min-h-14'), []);
  assert.deepEqual(smallTargetClasses('h-[64px] min-h-14'), []);
  assert.deepEqual(smallTargetClasses('h-5 w-5'), []);
  assert.deepEqual(classSize('h-14 w-16'), { h: 56, w: 64 });
});

test('small targets are only reported on clickable elements', () => {
  const src = [
    'export const A = () => (',
    '  <div>',
    '    <button type="button" className="h-10 w-10 rounded">x</button>',
    '    <span className="h-10 w-10">y</span>',
    '    <div onClick={go} className={`min-h-11 ${on ? "a" : "b"}`}>z</div>',
    '    <button className="h-14 w-14">ok</button>',
    '  </div>',
    ')'
  ].join('\n');
  const hits = smallTargets(src);
  assert.deepEqual(hits.map((h) => h.line), [3, 5]);
});

test('source text extraction skips comments, class names, imports and console messages', () => {
  const src = [
    "import { Thing } from 'some library with many words here';",
    '// A comment that has many many words in it for sure',
    'const cls = "flex items-center gap-2 rounded-full p-4";',
    "console.log('This is a debug message for the developer');",
    "const line = 'Touch each one once and count them';",
    'const t = `Count by ${n}s from ${start} up`;',
    'export const B = () => (',
    '  <div className="flex w-full gap-2 items-center justify-center">',
    "    <p>Don't touch the red one yet</p>",
    '    <img alt="a long alternative text for the picture" />',
    '  </div>',
    ')'
  ].join('\n');
  const texts = extractTexts(src).map((t) => t.text);
  assert.deepEqual(texts, ['Touch each one once and count them', 'Count by §s from § up', "Don't touch the red one yet"]);
});

test('structure helpers read the play branch and the PlayShell close button', () => {
  const good = 'const x = 1\n  if (focus && (step.ball || autoAdvance)) {\n    return <PlayShell><Tool /></PlayShell>\n  }\n  if (focus) {\n    return <SunButton>{isLast ? \'Done\' : \'Next\'}</SunButton>\n  }\n';
  assert.deepEqual(playBranchProblems(good), []);
  const bad = 'if (focus && (step.ball || autoAdvance)) {\n  return <PlayShell><SunButton>Next</SunButton><ModePill /></PlayShell>\n}\n';
  assert.equal(playBranchProblems(bad).length, 3);
  assert.equal(playBranchProblems('nothing here').length, 1);
  const shell = (cls) => `export const PlayShell = () => (\n  <div>\n    <Link to="/learner" aria-label="Close lesson" className="${cls}">x</Link>\n  </div>\n)\nexport const Other = 1\n`;
  assert.deepEqual(playShellCloseProblems(shell('h-14 w-14 rounded')), []);
  assert.equal(playShellCloseProblems(shell('h-12 w-14 rounded')).length, 1);
  assert.equal(playShellCloseProblems(shell('rounded')).length, 2);
});

test('allowlist entries match by rule, file or step, and optional text', () => {
  const v = { rule: 'word-cap-source', key: 'frontend/src/a.tsx', text: '(9 words, cap 5) a long line' };
  assert.equal(isAllowed([{ rule: 'word-cap-source', where: 'frontend/src/a.tsx', reason: 'x' }], v), true);
  assert.equal(isAllowed([{ rule: 'word-cap-source', where: 'frontend/src/a.tsx', contains: 'long line', reason: 'x' }], v), true);
  assert.equal(isAllowed([{ rule: 'word-cap-source', where: 'frontend/src/a.tsx', contains: 'other', reason: 'x' }], v), false);
  assert.equal(isAllowed([{ rule: 'banned-wording', where: 'frontend/src/a.tsx', reason: 'x' }], v), false);
});
